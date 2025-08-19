
"use client";

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

type ProductImageCarouselProps = {
  images: { src: string; alt: string, hint?: string }[];
};

const ProductImageCarousel = ({ images }: ProductImageCarouselProps) => {
  return (
    <Carousel className="w-full max-w-xl mx-auto" opts={{ loop: true }}>
      <CarouselContent>
        {images.map((image, index) => (
          <CarouselItem key={index}>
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
  );
};

export default ProductImageCarousel;
