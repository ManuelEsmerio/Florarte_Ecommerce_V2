
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { useProductContext } from '@/context/ProductContext';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

export function Categories() {
  const { categories, isLoading } = useProductContext();

  const mainCategories = categories.filter(c => !c.parent_id);

  const categoriesToShow = mainCategories.filter(c => ['arreglos', 'plantas'].includes(c.slug));
  const paquetesCategory = mainCategories.find(c => c.slug === 'paquetes');
  const postresCategory = { id: 99, name: 'Postres y más', slug: '#', image_url: 'https://placehold.co/381x381.png', description: 'Postres', prefix: 'POST' };
  
  if (paquetesCategory) {
    categoriesToShow.push(paquetesCategory);
  }
  categoriesToShow.push(postresCategory);

  return (
    <section className="bg-secondary py-12">
      <div className="mx-auto px-4">
         <h2 className="text-xl font-semibold text-center mb-8">Entregas el mismo día, de lunes a domingo, a todo la Región Valles</h2>
        <Carousel
          opts={{
            align: 'start',
            loop: false,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                 <CarouselItem key={index} className="md:basis-1/3 lg:basis-1/4 pl-4">
                    <Card className="overflow-hidden aspect-square rounded-xl">
                    <Skeleton className="h-full w-full" />
                    </Card>
                </CarouselItem>
              ))
            ) : (
              categoriesToShow.map((category, index) => (
                 <CarouselItem key={category.id} className="md:basis-1/3 lg:basis-1/4 pl-4">
                    <Link href={`/categories/${category.slug === '#' ? 'all' : category.slug}`} passHref className="group relative block h-full">
                    <Card className="overflow-hidden text-center h-full aspect-square rounded-xl">
                        <Image
                            src={category.image_url || 'https://placehold.co/381x381.png'}
                            alt={`Colección de ${category.name}`}
                            fill
                            className="object-cover w-full h-full rounded-xl"
                            data-ai-hint={category.name.toLowerCase()}
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-transparent p-4 flex items-start justify-start">
                            <h3 className="text-2xl font-bold text-white" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>{category.name}</h3>
                        </div>
                    </Card>
                    </Link>
                </CarouselItem>
              ))
            )}
          </CarouselContent>
          <CarouselPrevious className="absolute -left-4 top-1/2 -translate-y-1/2 hidden sm:flex" />
          <CarouselNext className="absolute -right-4 top-1/2 -translate-y-1/2 hidden sm:flex" />
        </Carousel>
      </div>
    </section>
  );
}
