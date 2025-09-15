
// src/components/ProductImageCarousel.tsx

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
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {/* Thumbnail Carousel (vertical on md+) */}
      {images.length > 1 && (
        <div className="md:col-span-1 md:order-1 order-2">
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
                <CarouselContent className="-mt-2 h-full">
                    {images.map((image, index) => (
                    <CarouselItem key={image.id || index} className="pt-2 basis-1/4">
                        <div
                            onClick={() => onThumbClick(index)}
                            className={cn(
                                "aspect-square relative cursor-pointer rounded-md overflow-hidden transition-all",
                                selectedIndex === index ? "border-2 border-primary ring-2 ring-primary/50" : "border border-border/50"
                            )}
                        >
                        <Image
                            src={image.src || 'https://placehold.co/100x100.png'}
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
             <div className="md:hidden">
                <Carousel
                    setApi={thumbApi ? undefined : setThumbApi} // Only set API once
                    opts={{ containScroll: 'keepSnaps', dragFree: true, align: 'start' }}
                    className="w-full"
                >
                    <CarouselContent className="-ml-2">
                        {images.map((image, index) => (
                        <CarouselItem key={image.id || index} className="pl-2 basis-1/4">
                            <div
                                onClick={() => onThumbClick(index)}
                                className={cn(
                                    "aspect-square relative cursor-pointer rounded-md overflow-hidden transition-all",
                                    selectedIndex === index ? "border-2 border-primary ring-2 ring-primary/50" : "border border-border/50"
                                )}
                            >
                            <Image
                                src={image.src || 'https://placehold.co/100x100.png'}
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
      <div className="relative md:col-span-4 md:order-2 order-1">
        <Carousel className="w-full" setApi={setMainApi} opts={{ loop: true }}>
          <CarouselContent>
            {images.map((image, index) => (
              <CarouselItem key={image.id || index}>
                <Card className="overflow-hidden rounded-lg">
                  <CardContent className="flex aspect-square items-center justify-center p-0">
                    <Image
                      src={image.src || 'https://placehold.co/600x600.png'}
                      alt={image.alt}
                      width={600}
                      height={600}
                      className="h-full w-full object-cover"
                      priority={index === 0}
                      data-ai-hint={image.hint}
                    />
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 sm:left-4" />
          <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 sm:right-4" />
        </Carousel>
      </div>

    </div>
  );
};

export default ProductImageCarousel;
