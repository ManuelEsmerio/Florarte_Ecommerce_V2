
// src/components/Occasions.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from './ui/card';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/button';

const occasions = [
  {
    name: 'Cumpleaños',
    href: '/products/all?occasion=cumpleanos',
    imageSrc: 'https://placehold.co/381/381',
    imageHint: 'birthday celebration',
  },
  {
    name: 'Amor/Aniversario',
    href: '/products/all?occasion=amor-aniversario',
    imageSrc: 'https://placehold.co/381/381',
    imageHint: 'romantic anniversary',
  },
  {
    name: 'Condolencias',
    href: '/products/all?occasion=condolencias',
    imageSrc: 'https://placehold.co/381/381',
    imageHint: 'sympathy flowers',
  },
  {
    name: 'Gracias',
    href: '/products/all?occasion=gracias',
    imageSrc: 'https://placehold.co/381/381',
    imageHint: 'thank you gift',
  },
];

const SpecialCard = () => (
    <Card className="overflow-hidden bg-secondary h-full flex flex-col rounded-xl aspect-[4/5] transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl">
        <CardContent className="p-6 flex-grow flex flex-col items-center justify-center text-center">
            <h3 className="text-2xl font-bold text-foreground">Desde $249</h3>
            <p className="text-muted-foreground mt-2">Detalles que enamoran a un precio increíble.</p>
            <div className="relative w-full aspect-square mt-4">
                 <Image 
                    src="https://placehold.co/381/381"
                    alt="Regalos económicos" 
                    width={381}
                    height={381}
                    className="object-cover rounded-md"
                    data-ai-hint="small gift"
                />
            </div>
            <Button variant="link" className="mt-4 text-primary" asChild>
                <Link href="/products/all?price=250">
                    Ver opciones
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </Button>
        </CardContent>
    </Card>
);

export function Occasions() {
  return (
    <section className="bg-background py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold font-headline text-center mb-12">
          Ocasiones
        </h2>
        <Carousel
          opts={{
            align: 'start',
            loop: false,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {occasions.map((occasion) => (
              <CarouselItem key={occasion.name} className="md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4">
                <Link href={occasion.href} passHref className="group relative block h-full">
                  <Card className="overflow-hidden text-center h-full aspect-[4/5] rounded-xl transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl">
                    <Image
                      src={occasion.imageSrc}
                      alt={`Flores para ${occasion.name}`}
                      fill
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                      data-ai-hint={occasion.imageHint}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent p-4 flex items-end justify-center">
                      <h3 className="text-xl font-bold text-white text-center">{occasion.name}</h3>
                    </div>
                  </Card>
                </Link>
              </CarouselItem>
            ))}
             <CarouselItem className="md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4">
                <SpecialCard />
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious className="absolute -left-4 top-1/2 -translate-y-1/2 hidden sm:flex" />
          <CarouselNext className="absolute -right-4 top-1/2 -translate-y-1/2 hidden sm:flex" />
        </Carousel>
      </div>
    </section>
  );
}
