
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { ProductCategory } from '@/lib/definitions';

interface CategoriesProps {
    categories: ProductCategory[];
    isLoading?: boolean;
}

export function Categories({ categories, isLoading }: CategoriesProps) {
  const mainCategories = categories.filter(c => c.show_on_home && !c.parent_id && c.slug !== 'complementos');

  if (!isLoading && mainCategories.length === 0) {
    return null;
  }

  return (
    <section className="bg-secondary/20 py-12 md:py-20 3xl:py-32 overflow-hidden">
      <div className="max-w-[1800px] mx-auto px-4 md:px-8">
         <div className="text-center mb-10 md:mb-16 3xl:mb-24 animate-fade-in-up">
            <h2 className="text-2xl md:text-4xl 3xl:text-6xl font-bold font-headline mb-4 text-slate-900 dark:text-white">Explora Nuestras Colecciones</h2>
            <p className="text-muted-foreground text-sm md:text-lg 3xl:text-xl max-w-2xl 3xl:max-w-4xl mx-auto font-medium">Entregas el mismo día, de lunes a domingo, en Tequila y toda la Región Valles.</p>
         </div>
        
        <Carousel
          opts={{
            align: 'start',
            loop: false,
            skipSnaps: true
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4 lg:-ml-6">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                 <CarouselItem key={index} className="basis-[70%] sm:basis-1/3 lg:basis-1/4 3xl:basis-1/5 pl-2 md:pl-4 lg:pl-6">
                    <Card className="overflow-hidden aspect-[4/5] rounded-[2.5rem]">
                        <Skeleton className="h-full w-full" />
                    </Card>
                </CarouselItem>
              ))
            ) : (
              mainCategories.map((category, index) => (
                 <CarouselItem key={category.id} className="basis-[70%] sm:basis-1/3 lg:basis-1/4 3xl:basis-1/5 pl-2 md:pl-4 lg:pl-6 animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                    <Link href={`/categories/${category.slug}`} className="group relative block h-full">
                        <Card className="overflow-hidden h-full aspect-[4/5] rounded-[2.5rem] shadow-md transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-2 border-none">
                            <Image
                                src={category.image_url || '/placehold.webp'}
                                alt={`Colección de ${category.name}`}
                                fill
                                className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                                data-ai-hint={category.name.toLowerCase()}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-8 flex flex-col justify-end items-center text-center transition-all duration-500 group-hover:via-black/40">
                                <h3 className="text-2xl md:text-3xl 3xl:text-4xl font-bold text-white mb-1 drop-shadow-md">{category.name}</h3>
                                <div className="h-1.5 w-10 bg-primary rounded-full transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                            </div>
                        </Card>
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
