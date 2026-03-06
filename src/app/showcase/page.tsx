"use client";

import * as React from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Video, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GoogleCloudLogo } from "@/components/ui/google-cloud-logo";

export default function ShowcasePage() {
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const [focusMode, setFocusMode] = React.useState(false);
  const [focusedGridItem, setFocusedGridItem] = React.useState<number | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = React.useState(false);
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  const carouselImages = PlaceHolderImages.filter((img) => img.id.startsWith("showcase-carousel-"));
  const gridImages = PlaceHolderImages.filter((img) => img.id.startsWith("showcase-grid-"));

  // Carousel state and autoplay
  React.useEffect(() => {
    if (!carouselApi) return;

    setCount(carouselApi.scrollSnapList().length);
    setCurrent(carouselApi.selectedScrollSnap());

    carouselApi.on("select", () => {
      setCurrent(carouselApi.selectedScrollSnap());
    });
    
    const interval = setInterval(() => {
      if (document.hidden) return;
      if (carouselApi.canScrollNext()) {
        carouselApi.scrollNext();
      } else {
        carouselApi.scrollTo(0);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [carouselApi]);

  // Focus mode logic
  React.useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (focusMode) {
      interval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * gridImages.length);
        setFocusedGridItem(randomIndex);
      }, 4000);
    } else {
      setFocusedGridItem(null);
    }
    return () => {
      if(interval) clearInterval(interval);
    };
  }, [focusMode, gridImages.length]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Video Player Overlay */}
      {showVideoPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 animate-fade-in">
          <video
            src="https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/1080/Big_Buck_Bunny_1080_10s_10MB.mp4"
            controls
            autoPlay
            loop
            className="w-full max-w-6xl h-auto aspect-video"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white hover:text-white hover:bg-white/10 rounded-full"
            onClick={() => setShowVideoPlayer(false)}
          >
            <X className="h-8 w-8" />
          </Button>
        </div>
      )}

      {/* Google Cloud Logo */}
      <div className="fixed top-6 right-6 z-40">
        <GoogleCloudLogo className="w-36" />
      </div>

      {/* Video Toggle Button */}
      <Button
        variant="secondary"
        className="fixed top-6 left-6 z-40 rounded-full shadow-lg h-12 w-12"
        onClick={() => setShowVideoPlayer(true)}
        aria-label="Show video player"
      >
        <Video className="h-6 w-6" />
      </Button>

      {/* Live Showcase Carousel */}
      <section className="py-24 px-4 md:px-8 lg:px-16 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center mb-12">
          <h2 className="font-headline text-4xl font-bold">Live Showcase</h2>
          <p className="mt-4 text-xl text-muted-foreground">
            See the latest virtual try-ons from our event.
          </p>
        </div>
        <Carousel
          setApi={setCarouselApi}
          className="w-full"
          opts={{
            loop: true,
            align: "center",
          }}
        >
          <CarouselContent className="-ml-4 items-center">
            {carouselImages.map((image, index) => {
              const circularDistance = Math.min(Math.abs(current - index), count - Math.abs(current - index));
              
              let imageContainerClasses = "relative w-full rounded-xl overflow-hidden transition-all duration-500 ease-in-out";
              let zIndexClass = "";

              if (circularDistance === 0) {
                // Center item
                imageContainerClasses += " h-[450px] shadow-2xl";
                zIndexClass = "z-30";
              } else if (circularDistance === 1) {
                // Adjacent items
                imageContainerClasses += " h-[400px] shadow-lg blur-sm opacity-90";
                zIndexClass = "z-20";
              } else {
                // Outer items
                imageContainerClasses += " h-[350px] shadow-md blur-md opacity-70";
                zIndexClass = "z-10";
              }

              return (
                <CarouselItem
                  key={`${image.id}-${index}`}
                  className={cn(
                    "md:basis-1/3 lg:basis-1/5 pl-4",
                    zIndexClass,
                  )}
                >
                  <div className="p-1">
                    <div className={cn(imageContainerClasses)}>
                      <Image
                        src={image.imageUrl}
                        alt={image.description}
                        fill
                        className="object-cover"
                        data-ai-hint={image.imageHint}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 33vw, 20vw"
                      />
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>
      </section>

      {/* Grid Section */}
      <section className="py-24 px-4 md:px-8 lg:px-16 bg-secondary">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-headline text-4xl font-bold text-center mb-12">
            Event Gallery
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {gridImages.map((image, index) => (
              <Card
                key={image.id}
                className={cn(
                  "overflow-hidden transition-all duration-500 ease-in-out border-0 shadow-lg hover:shadow-2xl",
                  focusedGridItem === index && "scale-105 shadow-2xl z-20"
                )}
              >
                <CardContent className="p-0">
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={image.imageUrl}
                      alt={image.description}
                      fill
                      className="object-cover"
                      data-ai-hint={image.imageHint}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Focus Mode Switch */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-background/80 backdrop-blur-sm p-3 rounded-full shadow-lg border">
        <div className="flex items-center space-x-3">
          <Switch
            id="focus-mode"
            checked={focusMode}
            onCheckedChange={setFocusMode}
          />
          <Label htmlFor="focus-mode" className="font-medium cursor-pointer">
            Focus Mode
          </Label>
        </div>
      </div>
    </div>
  );
}
