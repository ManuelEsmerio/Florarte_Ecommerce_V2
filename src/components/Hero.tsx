
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { ShippingDateSelector } from './ShippingDateSelector';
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
        src: 'https://picsum.photos/seed/hero2/1920/1080',
        alt: 'Regalos y complementos para cumpleaños',
        title: 'Envía Alegría Hoy Mismo',
        description: 'Sorprende a esa persona especial con un detalle inolvidable. Envío el mismo día disponible.',
        buttonText: 'Regalos de Cumpleaños',
        buttonLink: '/categories/paquetes',
        dataAiHint: 'birthday gifts flowers'
    },
    {
        src: 'https://picsum.photos/seed/hero3/1920/1080',
        alt: 'Ramos de rosas para aniversarios',
        title: 'Celebra el Amor y la Amistad',
        description: 'Nuestros ramos y arreglos son el lenguaje perfecto para expresar tus sentimientos.',
        buttonText: 'Ver Ramos de Amor',
        buttonLink: '/categories/ramos-florales',
        dataAiHint: 'romantic roses bouquet'
    }
];

export const Hero = () => {
  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  return (
    <section className="relative w-full bg-background overflow-visible">
      {/* Wrapper for Carousel and Card */}
      <div className="relative">
        <Carousel
          plugins={[plugin.current]}
          className="w-full"
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
        >
          <CarouselContent>
            {slides.map((slide, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[60vh] lg:h-[75vh] 3xl:h-[80vh]">
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    className="object-cover brightness-75 md:brightness-90"
                    priority={index === 0}
                    data-ai-hint={slide.dataAiHint}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 md:from-black/40" />
                  <div className="relative z-10 h-full max-w-[1800px] mx-auto px-4 md:px-8 flex flex-col items-center justify-center text-center pb-32 md:pb-0">
                    <h1 className="text-2xl sm:text-5xl md:text-6xl 3xl:text-8xl font-bold font-headline leading-tight mb-2 md:mb-4 animate-fade-in-up text-white text-shadow-lg max-w-5xl">
                      {slide.title}
                    </h1>
                    <p className="text-sm sm:text-lg md:text-xl 3xl:text-2xl text-white/90 max-w-2xl 3xl:max-w-4xl mx-auto mb-6 md:mb-8 animate-fade-in-up text-shadow-md px-4 font-medium" style={{ animationDelay: '150ms' }}>
                      {slide.description}
                    </p>
                    <Button asChild size="lg" className="h-11 md:h-14 3xl:h-16 3xl:px-12 px-8 rounded-2xl font-bold text-base md:text-lg 3xl:text-xl animate-fade-in-up active:scale-95 transition-all shadow-xl shadow-primary/20" style={{ animationDelay: '300ms' }}>
                      <Link href={slide.buttonLink}>{slide.buttonText}</Link>
                    </Button>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-8 top-1/2 -translate-y-1/2 z-20 text-white bg-black/20 hover:bg-black/40 border-white/20 hidden 2xl:flex h-12 w-12" />
          <CarouselNext className="absolute right-8 top-1/2 -translate-y-1/2 z-20 text-white bg-black/20 hover:bg-black/40 border-white/20 hidden 2xl:flex h-12 w-12" />
        </Carousel>

        {/* Card positioned relative to Carousel area */}
        <div className="absolute bottom-0 left-0 w-full z-30 transform translate-y-1/2">
          <div className="max-w-[1800px] mx-auto px-4 md:px-8">
            <ShippingDateSelector />
          </div>
        </div>
      </div>

      {/* Increased Spacer to ensure next section is clear of the absolute card */}
      <div className="h-64 md:h-48 lg:h-56 3xl:h-64 bg-background transition-all duration-300" />
    </section>
  );
};
