// src/components/Hero.tsx
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { ShippingDateSelector } from './ShippingDateSelector';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import * as React from 'react';

const slides = [
    {
        src: '/assets/banner/banner-florarte-2.png',
        alt: 'Arreglos florales para toda ocasión',
        title: 'Flores que Hablan por Ti',
        description: 'Encuentra el arreglo perfecto para cada ocasión. Entregas en Tequila, Jalisco y toda la Región Valles.',
        buttonText: 'Ver Catálogo',
        buttonLink: '/products/all',
        dataAiHint: 'vibrant flower arrangement'
    },
    {
        src: 'https://placehold.co/1920x800.png',
        alt: 'Regalos y complementos para cumpleaños',
        title: 'Envía Alegría Hoy Mismo',
        description: 'Sorprende a esa persona especial con un detalle inolvidable. Envío el mismo día disponible.',
        buttonText: 'Regalos de Cumpleaños',
        buttonLink: '/categories/paquetes',
        dataAiHint: 'birthday gifts flowers'
    },
    {
        src: 'https://placehold.co/1920x800.png',
        alt: 'Ramos de rosas para aniversarios',
        title: 'Celebra el Amor y la Amistad',
        description: 'Nuestros ramos y arreglos son el lenguaje perfecto para expresar tus sentimientos.',
        buttonText: 'Ver Ramos de Amor',
        buttonLink: '/categories/amor',
        dataAiHint: 'romantic roses bouquet'
    }
];

export const Hero = () => {
  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  return (
    <section className="relative w-full bg-secondary text-white">
      <Carousel
        plugins={[plugin.current]}
        className="w-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem key={index}>
              <div className="relative h-[60vh] lg:h-[70vh]">
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  layout="fill"
                  objectFit="cover"
                  className="brightness-90"
                  priority={index === 0}
                  data-ai-hint={slide.dataAiHint}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-4">
                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-headline leading-tight mb-4 animate-fade-in-up text-shadow-lg">
                    {slide.title}
                  </h1>
                  <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-8 animate-fade-in-up text-shadow-md" style={{ animationDelay: '150ms' }}>
                    {slide.description}
                  </p>
                  <Button asChild size="lg" className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                    <Link href={slide.buttonLink}>{slide.buttonText}</Link>
                  </Button>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20 text-white bg-black/30 hover:bg-black/50 border-white/50" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20 text-white bg-black/30 hover:bg-black/50 border-white/50" />
      </Carousel>

      <div className="bg-transparent w-full -mt-20 relative z-20">
        <ShippingDateSelector />
      </div>
    </section>
  );
};
