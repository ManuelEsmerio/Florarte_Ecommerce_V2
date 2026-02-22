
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
import { Card } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { Occasion } from '@/lib/definitions';

interface OccasionsProps {
  occasions: Occasion[];
  isLoading?: boolean;
}

const OccasionSkeleton = () => (
    <CarouselItem className="basis-[45%] sm:basis-1/3 lg:basis-1/4 xl:basis-1/5 3xl:basis-1/6 pl-2 md:pl-4">
        <Skeleton className="h-full w-full aspect-square rounded-full" />
    </CarouselItem>
)

export function Occasions({ occasions, isLoading }: OccasionsProps) {
  const homeOccasions = occasions.filter(o => o.show_on_home);

  if (!isLoading && homeOccasions.length === 0) {
    return null;
  }

  return (
    <section className="bg-background py-16 md:py-24 3xl:py-32 overflow-hidden">
      <div className="max-w-[1800px] mx-auto px-4 md:px-8">
        <div className="text-center mb-12 3xl:mb-20 animate-fade-in-up">
            <h2 className="text-3xl md:text-5xl 3xl:text-6xl font-bold font-headline mb-4 text-slate-900 dark:text-white">Regala Momentos</h2>
            <p className="text-muted-foreground text-sm md:text-lg 3xl:text-xl max-w-2xl 3xl:max-w-4xl mx-auto font-medium">Diseñamos sentimientos para cada historia que quieras contar.</p>
        </div>
        
        <Carousel
          opts={{
            align: 'start',
            loop: false,
            skipSnaps: true
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4 lg:-ml-8">
            {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => <OccasionSkeleton key={i} />)
            ) : (
                homeOccasions.map((occasion, index) => (
                <CarouselItem key={occasion.id} className="basis-[45%] sm:basis-1/3 lg:basis-1/4 xl:basis-1/5 3xl:basis-1/6 pl-2 md:pl-4 lg:pl-8 animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                    <Link href={`/products/all?occasion=${occasion.slug}`} className="group block h-full text-center">
                        <div className="relative aspect-square w-full rounded-full overflow-hidden mb-6 border-4 border-transparent group-hover:border-primary/40 group-hover:ring-8 group-hover:ring-primary/10 transition-all duration-500 shadow-lg group-hover:shadow-2xl">
                            <Image
                                src={occasion.image_url || '/placehold.webp'}
                                alt={`Flores para ${occasion.name}`}
                                fill
                                className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                                data-ai-hint={occasion.name}
                            />
                            <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        </div>
                        <h3 className="text-lg md:text-xl 3xl:text-2xl font-bold font-headline group-hover:text-primary transition-colors duration-300 text-slate-800 dark:text-slate-200">{occasion.name}</h3>
                    </Link>
                </CarouselItem>
                ))
            )}
          </CarouselContent>
          <div className="hidden lg:flex items-center justify-center gap-6 mt-12">
            <CarouselPrevious className="static translate-y-0 h-12 w-12 border-primary/20 hover:bg-primary hover:text-white" />
            <CarouselNext className="static translate-y-0 h-12 w-12 border-primary/20 hover:bg-primary hover:text-white" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
