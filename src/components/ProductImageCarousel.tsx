"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';

type ProductImageCarouselProps = {
  images: { id?: number, src: string; alt: string, hint?: string }[];
};

const ProductImageCarousel = ({ images }: ProductImageCarouselProps) => {
  const [mainApi, setMainApi] = useState<CarouselApi>();
  const [thumbApi, setThumbApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onThumbClick = useCallback(
    (index: number) => {
      if (!mainApi || !thumbApi) return;
      mainApi.scrollTo(index);
    },
    [mainApi, thumbApi]
  );

  const onSelect = useCallback(() => {
    if (!mainApi || !thumbApi) return;
    setSelectedIndex(mainApi.selectedScrollSnap());
    thumbApi.scrollTo(mainApi.selectedScrollSnap());
  }, [mainApi, thumbApi]);
  
  useEffect(() => {
    if (!mainApi) {
      return;
    }
    onSelect();
    mainApi.on("select", onSelect);
    mainApi.on("reInit", onSelect);
  }, [mainApi, onSelect]);


  return (
    <div className="flex flex-col md:flex-row gap-4 w-full">
      {/* Thumbnail Carousel (vertical on md+) */}
      {images.length > 1 && (
        <div className="md:w-24 w-full order-2 md:order-1">
            <Carousel
                setApi={setThumbApi}
                opts={{
                    containScroll: 'keepSnaps',
                    dragFree: true,
                    align: 'start',
                }}
                orientation="vertical"
                className="w-full h-full hidden md:block"
            >
                <CarouselContent className="-mt-4 h-full">
                    {images.map((image, index) => (
                    <CarouselItem key={image.id || index} className="pt-4 basis-1/4">
                        <div
                            onClick={() => onThumbClick(index)}
                            className={cn(
                                "aspect-square relative cursor-pointer rounded-xl overflow-hidden transition-all duration-300",
                                selectedIndex === index 
                                    ? "border-2 border-primary premium-glow ring-2 ring-primary/20 scale-105" 
                                    : "border border-border/50 opacity-70 hover:opacity-100"
                            )}
                        >
                        <Image
                            src={image.src || '/placehold.webp'}
                            alt={image.alt}
                            fill
                            className="object-cover"
                        />
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
             {/* Thumbnail Carousel (horizontal on mobile) */}
             <div className="md:hidden mt-2">
                <Carousel
                    setApi={thumbApi ? undefined : setThumbApi}
                    opts={{ containScroll: 'keepSnaps', dragFree: true, align: 'start' }}
                    className="w-full"
                >
                    <CarouselContent className="-ml-3">
                        {images.map((image, index) => (
                        <CarouselItem key={image.id || index} className="pl-3 basis-1/4">
                            <div
                                onClick={() => onThumbClick(index)}
                                className={cn(
                                    "aspect-square relative cursor-pointer rounded-xl overflow-hidden transition-all",
                                    selectedIndex === index ? "border-2 border-primary premium-glow" : "border border-border/50 opacity-70"
                                )}
                            >
                            <Image
                                src={image.src || '/placehold.webp'}
                                alt={image.alt}
                                fill
                                className="object-cover"
                            />
                            </div>
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
             </div>
        </div>
      )}

      {/* Main Carousel */}
      <div className="relative flex-grow order-1 md:order-2">
        <Carousel className="w-full" setApi={setMainApi} opts={{ loop: true }}>
          <CarouselContent>
            {images.map((image, index) => (
              <CarouselItem key={image.id || index}>
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl premium-glow bg-muted/20">
                    <Image
                      src={image.src || '/placehold.webp'}
                      alt={image.alt}
                      fill
                      className="h-full w-full object-cover"
                      priority={index === 0}
                      data-ai-hint={image.hint}
                    />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20" />
          <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20" />
        </Carousel>
      </div>

    </div>
  );
};

export default ProductImageCarousel;