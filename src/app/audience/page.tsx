"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Camera, Download, PartyPopper, Bot, RefreshCcw } from "lucide-react";
import Image from "next/image";
import { getUploadUrlAction } from "./actions";
import { doc, onSnapshot } from "firebase/firestore"; // Add this
import { db } from "./firebase"; // Add this

type Step = "hero" | "form" | "progress" | "result" | "thankyou";

export default function AudiencePage() {
  const [step, setStep] = useState<Step>("hero");
  const [email, setEmail] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [finalImageUrl, setFinalImageUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Initialize/Recover Session and State on Load
  useEffect(() => {
    let id = localStorage.getItem("vtos_session_id");
    const savedStep = localStorage.getItem("vtos_step") as Step | null;
    const savedEmail = localStorage.getItem("vtos_email");

    if (!id) {
      id = `user_${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem("vtos_session_id", id);
    }
    
    setSessionId(id);

    // Auto-resume if the user was in the middle of a generation
    if (savedStep === "progress" || savedStep === "result") {
      setStep(savedStep);
      if (savedEmail) setEmail(savedEmail);
    }
  }, []);

  // 2. Persist Step changes to localStorage
  useEffect(() => {
    if (step !== "hero") {
      localStorage.setItem("vtos_step", step);
    }
  }, [step]);

  // 3. Prevent tab close during generation
  useEffect(() => {
    if (step === "progress") {
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = "Your AI image is generating! Please don't close the tab.";
      };
      window.addEventListener("beforeunload", handleBeforeUnload);
      return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }
  }, [step]);

  // 4. NEW: Firestore Listener (Replaces Polling)
  useEffect(() => {
    let unsubscribe: () => void;

    if (step === "progress" && sessionId) {
      console.log("Listening for Firestore document:", sessionId);
      
      // Listen to databases/results/documents/results/{sessionId}
      const docRef = doc(db, "results", sessionId);

      unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          
          if (data.status === "complete" && data.url) {
            setFinalImageUrl(data.url); // This is the Signed URL from the Worker
            setProgress(100);
            setTimeout(() => setStep("result"), 800);
          } else if (data.status === "error") {
             toast({ 
               variant: "destructive", 
               title: "Generation Failed", 
               description: "The AI encountered an error. Please try again." 
             });
             setStep("form");
          }
        }
      });
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [step, sessionId]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelfieFile(file);
      setSelfiePreview(URL.createObjectURL(file));
    }
  };

  const handleGenerate = async () => {
    if (!selfieFile || !email) {
      toast({ variant: "destructive", title: "Missing Info", description: "Email and Selfie are required." });
      return;
    }

    // Save metadata so it survives a refresh
    localStorage.setItem("vtos_email", email);
    setStep("progress");
    setProgress(10);

    try {
      const fileName = `${sessionId}.jpg`;
      const { url, error } = await getUploadUrlAction(fileName, email);
      
      if (error || !url) throw new Error(error);

      const uploadRes = await fetch(url, {
        method: 'PUT',
        body: selfieFile,
        headers: { 
            'Content-Type': 'image/jpeg',
            'x-goog-meta-email': email 
        }
      });

      if (!uploadRes.ok) throw new Error("Upload to Cloud Storage failed");

      setProgress(30);

    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
      // If upload fails, let them try again
      localStorage.removeItem("vtos_step");
      setStep("form");
    }
  };

  // Reset function to allow a brand new session/user
  const handleStartOver = () => {
    localStorage.removeItem("vtos_session_id");
    localStorage.removeItem("vtos_step");
    localStorage.removeItem("vtos_email");
    window.location.reload(); // Refresh to trigger a clean useEffect init
  };

  const renderStep = () => {
    switch (step) {
      case "hero":
        return (
          <div className="text-center animate-fade-in">
            <Image src="/cymbal-logo.png" alt="Cymbal Activewear" width={280} height={80} priority />
            <Button size="lg" className="mt-8" onClick={() => setStep("form")}>Get Started</Button>
          </div>
        );

      case "form":
        return (
          <Card className="w-full max-w-md shadow-2xl">
            <CardHeader><CardTitle className="text-center">Create Your Look</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <Input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" capture="user" onChange={handleFileChange} />
              <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
                <Camera className="mr-2 h-4 w-4" /> {selfieFile ? "Change Selfie" : "Upload Selfie"}
              </Button>
              {selfiePreview && (
                <div className="relative w-32 h-32 mx-auto rounded-lg overflow-hidden border-2 border-accent">
                  <Image src={selfiePreview} alt="Preview" fill className="object-cover" />
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={handleGenerate} disabled={!selfieFile || !email}>Generate Magic</Button>
            </CardFooter>
          </Card>
        );

      case "progress":
        return (
          <div className="text-center space-y-4 w-full max-w-md">
            <Bot className="mx-auto h-12 w-12 animate-bounce text-primary" />
            <h2 className="text-3xl font-bold">Processing...</h2>
            <p className="text-muted-foreground italic">Please do not close this tab. Our AI is working on your photo.</p>
            <Progress value={progress} className="w-full" />
            <div className="flex flex-col gap-2 pt-4">
               <p className="text-sm">Status: Queued & Processing</p>
               <Button variant="ghost" size="sm" onClick={handleStartOver} className="text-xs text-muted-foreground">
                  <RefreshCcw className="mr-1 h-3 w-3" /> Cancel & Start Over
               </Button>
            </div>
          </div>
        );

      case "result":
        return (
          <Card className="w-full max-w-md shadow-2xl">
            <CardHeader><CardTitle className="text-center">Your Transformation!</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="relative aspect-square w-full rounded-lg overflow-hidden border">
                {finalImageUrl && (
                  <Image 
                    src={finalImageUrl} // Uses the dynamic Signed URL from Firestore
                    alt="Result" 
                    fill 
                    className="object-cover" 
                    unoptimized 
                  />
                )}
              </div>
              <Button 
                variant="secondary" 
                className="w-full" 
                onClick={async () => {
                  const response = await fetch(finalImageUrl!);
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `Cymbal_Transformation_${sessionId}.jpg`;
                  link.click();
                }}
              >
                <Download className="mr-2 h-4 w-4" /> Download High Res
              </Button>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button className="w-full" onClick={() => setStep("thankyou")}>Done</Button>
              <Button variant="outline" className="w-full" onClick={handleStartOver}>
                Try with Another Photo
              </Button>
            </CardFooter>
          </Card>
        );
        
      case "thankyou":
        return (
          <div className="text-center space-y-4">
            <PartyPopper className="mx-auto h-16 w-16 text-accent" />
            <h2 className="text-4xl font-bold">Thank You!</h2>
            <p className="text-muted-foreground">Check your email for your photo as well!</p>
            <Button variant="outline" onClick={handleStartOver}>Create New Image</Button>
          </div>
        ); 
      default: return null;
    }
  };

  // return (
  //   <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-br from-background via-secondary to-background">
  //     {renderStep()}
  //   </main>
  // );

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden">
      {/* 1. Background GIF Layer */}
      <div className="absolute inset-0 z-0 opacity-10"> {/* Adjust opacity as needed */}
        <Image src="/bg-design.gif" alt="Background" fill className="object-cover" unoptimized />
      </div>

      {/* 2. Top Navigation Logos */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-20 pointer-events-none">
        <Image src="/google-cloud-logo.png" alt="Google Cloud" width={100} height={40} className="object-contain" />
        <Image src="/ai-live-labs-logo.png" alt="AI Live+Labs" width={100} height={40} className="object-contain" />
      </div>

      {/* 3. Existing Step Content */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {renderStep()}
      </div>
    </main>
  );
}