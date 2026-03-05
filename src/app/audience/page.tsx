
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Camera, Download, PartyPopper, Bot } from "lucide-react";
import Image from "next/image";
import { generateTryOnAction } from "./actions";
import type { GeneratePersonalizedVirtualTryOnOutput } from "@/ai/flows/generate-personalized-virtual-try-on";

type Step = "hero" | "form" | "progress" | "result" | "thankyou";

export default function AudiencePage() {
  const [step, setStep] = useState<Step>("hero");
  const [email, setEmail] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratePersonalizedVirtualTryOnOutput | null>(null);
  const [progress, setProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step !== "progress" || isGenerating) return;

    setProgress(0);
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(timer);
          return prev;
        }
        return prev + 5;
      });
    }, 800);

    return () => clearInterval(timer);
  }, [step, isGenerating]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelfieFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelfiePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleGenerate = async () => {
    if (!selfieFile || !selfiePreview) {
      toast({
        variant: "destructive",
        title: "No selfie selected",
        description: "Please upload a selfie to continue.",
      });
      return;
    }
    
    setIsGenerating(true);
    setStep("progress");

    const response = await generateTryOnAction(selfiePreview);

    if (response.error || !response.data) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: response.error || "An unknown error occurred.",
      });
      setStep("form");
    } else {
      setResult(response.data);
      setProgress(100);
      setTimeout(() => setStep("result"), 500);
    }
    setIsGenerating(false);
  };
  
  const resetState = () => {
    setStep("hero");
    setEmail("");
    setSelfieFile(null);
    setSelfiePreview(null);
    setResult(null);
    setProgress(0);
  };
  
  const renderStep = () => {
    switch (step) {
      case "hero":
        return (
          <div className="text-center animate-fade-in">
            <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight">
              Virtual Try-On
            </h1>
            <p className="mt-4 text-muted-foreground text-lg">
              Experience the future of fashion.
            </p>
            <Button
              size="lg"
              className="mt-8 bg-accent hover:bg-accent/90 text-accent-foreground px-10 py-6 text-lg shadow-lg"
              onClick={() => setStep("form")}
            >
              Get Started
            </Button>
          </div>
        );

      case "form":
        return (
          <Card className="w-full max-w-md animate-fade-in-up shadow-2xl">
            <CardHeader>
              <CardTitle className="font-headline text-2xl text-center">Create Your Look</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Input
                type="email"
                placeholder="Email (Optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-base"
              />
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
              <Button
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="mr-2 h-4 w-4" />
                {selfieFile ? "Change Selfie" : "Upload a Selfie"}
              </Button>
              {selfiePreview && (
                <div className="relative w-32 h-32 mx-auto rounded-lg overflow-hidden border-2 border-accent shadow-md">
                  <Image
                    src={selfiePreview}
                    alt="Selfie preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button
                className="w-full bg-primary text-primary-foreground"
                onClick={handleGenerate}
                disabled={!selfieFile || isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate Magic"}
              </Button>
            </CardFooter>
          </Card>
        );

      case "progress":
        return (
          <div className="text-center space-y-4 animate-fade-in w-full max-w-md">
            <Bot className="mx-auto h-12 w-12 animate-bounce text-primary" />
            <h2 className="font-headline text-3xl">Magic in Progress...</h2>
            <p className="text-muted-foreground">
              Our AI is crafting your unique look.
            </p>
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-muted-foreground">Position in Queue: 1</p>
          </div>
        );

      case "result":
        return (
          <Card className="w-full max-w-md animate-fade-in-up shadow-2xl">
            <CardHeader>
              <CardTitle className="font-headline text-2xl text-center">Your Virtual Try-On!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result?.tryOnImageUrl && (
                <div>
                  <h3 className="font-medium mb-2 text-center">Your Image</h3>
                  <div className="relative aspect-square w-full rounded-lg overflow-hidden border">
                    <Image
                      src={result.tryOnImageUrl}
                      alt="Generated try-on"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <Button variant="secondary" className="w-full mt-2" asChild>
                    <a href={result.tryOnImageUrl} download="virtual-try-on.png">
                      <Download className="mr-2 h-4 w-4" /> Download Image
                    </a>
                  </Button>
                </div>
              )}
              {result?.tryOnVideoUrl && (
                <div className="mt-4">
                   <h3 className="font-medium mb-2 text-center">Your Video</h3>
                   <video src={result.tryOnVideoUrl} controls autoPlay muted loop className="w-full rounded-lg border bg-black"></video>
                   <Button variant="secondary" className="w-full mt-2" asChild>
                    <a href={result.tryOnVideoUrl} download="virtual-try-on.mp4">
                      <Download className="mr-2 h-4 w-4" /> Download Video
                    </a>
                  </Button>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => setStep("thankyou")}>Done</Button>
            </CardFooter>
          </Card>
        );
        
      case "thankyou":
        return (
          <div className="text-center space-y-4 animate-fade-in">
            <PartyPopper className="mx-auto h-16 w-16 text-accent" />
            <h2 className="font-headline text-4xl">Thank You!</h2>
            <p className="text-muted-foreground">
              We hope you enjoyed the experience.
            </p>
            <Button variant="outline" onClick={resetState}>
              Start Over
            </Button>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-background via-secondary to-background">
      {renderStep()}
    </main>
  );
}
