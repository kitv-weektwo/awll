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

export default function ShowcasePage() {
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const [focusMode, setFocusMode] = React.useState(false);
  const [focusedGridItem, setFocusedGridItem] = React.useState<number | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = React.useState(false);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const carouselImages = PlaceHolderImages.filter((img) => img.id.startsWith("showcase-carousel-"));
  const gridImages = PlaceHolderImages.filter((img) => img.id.startsWith("showcase-grid-"));

  // Carousel autoplay and selected index tracking
  React.useEffect(() => {
    if (!carouselApi) return;

    const onSelect = () => {
      setSelectedIndex(carouselApi.selectedScrollSnap());
    };

    carouselApi.on("select", onSelect);
    carouselApi.on("reInit", onSelect);
    onSelect(); // Set initial index

    const interval = setInterval(() => {
      if (document.hidden) return;
      if (carouselApi.canScrollNext()) {
        carouselApi.scrollNext();
      } else {
        carouselApi.scrollTo(0);
      }
    }, 4000);

    return () => {
      clearInterval(interval);
      if (carouselApi) {
        carouselApi.off("select", onSelect);
        carouselApi.off("reInit", onSelect);
      }
    };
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

      {/* Video Toggle Button */}
      <Button
        variant="secondary"
        className="fixed top-6 right-6 z-40 rounded-full shadow-lg h-12 w-12"
        onClick={() => setShowVideoPlayer(true)}
        aria-label="Show video player"
      >
        <Video className="h-6 w-6" />
      </Button>

      {/* Showcase Carousel */}
      <section className="py-24 px-4 md:px-8 lg:px-16 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center mb-12">
          <h1 className="font-headline text-5xl font-bold">Live Showcase</h1>
          <p className="mt-2 text-xl text-muted-foreground">
            See the latest virtual try-ons from our event.
          </p>
        </div>
        <Carousel
          setApi={setCarouselApi}
          className="w-full"
          opts={{
            loop: true,
            align: "center",
            slidesToScroll: 1,
          }}
        >
          <CarouselContent className="h-[450px] flex items-center">
            {carouselImages.map((image, index) => {
              const totalSlides = carouselImages.length;
              const dist = Math.abs(selectedIndex - index);
              const loopedDistance = Math.min(dist, totalSlides - dist);

              let blurAmount = 16;
              let scale = "scale-75";
              let zIndex = "z-0";
              let shadow = "shadow-lg";
              let heightClass = "h-1/2";
              let opacity = "opacity-50";

              if (loopedDistance === 0) {
                blurAmount = 0;
                scale = "scale-100";
                zIndex = "z-30";
                shadow = "shadow-2xl";
                heightClass = "h-full";
                opacity = "opacity-100";
              } else if (loopedDistance === 1) {
                blurAmount = 4;
                scale = "scale-90";
                zIndex = "z-20";
                shadow = "shadow-xl";
                heightClass = "h-5/6";
                opacity = "opacity-90";
              } else if (loopedDistance === 2) {
                blurAmount = 8;
                scale = "scale-80";
                zIndex = "z-10";
                shadow = "shadow-lg";
                heightClass = "h-4/6";
                opacity = "opacity-70";
              }

              return (
                <CarouselItem
                  key={image.id}
                  className="basis-1/2 md:basis-1/3 lg:basis-1/5"
                >
                  <div className="p-1 h-full flex items-center justify-center">
                    <div
                      className={cn(
                        "relative aspect-[3/4] transition-all duration-500 ease-in-out transform",
                        heightClass,
                        scale,
                        zIndex,
                        shadow,
                        opacity
                      )}
                      style={{
                        filter: `blur(${blurAmount}px)`,
                      }}
                    >
                      <Image
                        src={image.imageUrl}
                        alt={image.description}
                        fill
                        className="object-cover rounded-xl"
                        data-ai-hint={image.imageHint}
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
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
