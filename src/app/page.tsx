import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-background to-secondary">
      <div className="max-w-3xl">
        <h1 className="font-headline text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
          Cymbal Retail Virtual Try-On
        </h1>
        <p className="mt-6 text-lg leading-8 text-muted-foreground">
          Welcome to the future of fashion. Choose your experience below to begin.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
          <Button asChild size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transform hover:scale-105 transition-transform">
            <Link href="/audience">
              Audience View
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto shadow-lg transform hover:scale-105 transition-transform">
            <Link href="/showcase">
              Showcase View
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
