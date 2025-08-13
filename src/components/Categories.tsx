

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import type { ProductCategory } from '@/lib/product-data';
import { Skeleton } from './ui/skeleton';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

interface CategoriesProps {
  initialCategories?: ProductCategory[];
  title?: string;
  subtitle?: string;
}

export function Categories({ 
  initialCategories,
  title = "Explora Nuestras Colecciones",
  subtitle = "Encuentra el detalle perfecto para cada momento especial."
}: CategoriesProps) {
  const [categories, setCategories] = useState<ProductCategory[]>(initialCategories || []);
  const [isLoading, setIsLoading] = useState(!initialCategories);

  useEffect(() => {
    if (initialCategories) return;

    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories?is_primary=true');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        const data: ProductCategory[] = await response.json();
        
        const desiredOrder = ["arreglos", "ramos", "plantas", "paquetes", "complemento"];
        const sortedData = data.sort((a, b) => {
          const indexA = desiredOrder.indexOf(a.slug);
          const indexB = desiredOrder.indexOf(b.slug);
          
          if (indexA === -1 && indexB === -1) return 0;
          if (indexA === -1) return 1;
          if (indexB === -1) return -1;
          return indexA - indexB;
        });

        setCategories(sortedData);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, [initialCategories]);

  return (
    <section className="py-16 bg-secondary">
      <div className="container mx-auto px-4 text-center">
        {title && <h2 className="text-3xl font-bold font-headline text-foreground mb-2">{title}</h2>}
        {subtitle && <p className="text-lg text-muted-foreground mb-12">{subtitle}</p>}
        <Carousel
          opts={{
            align: "start",
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <CarouselItem key={index} className="pl-4 basis-full sm:basis-1/2 lg:basis-1/4">
                  <div className="p-1">
                    <Card className="overflow-hidden">
                      <Skeleton className="h-48 w-full" />
                      <CardContent className="p-6 space-y-2">
                          <Skeleton className="h-6 w-3/4 mx-auto" />
                          <Skeleton className="h-4 w-full mx-auto" />
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))
            ) : (
              categories.map((category) => (
                <CarouselItem key={category.slug} className="pl-4 basis-full sm:basis-1/2 lg:basis-1/4">
                  <div className="p-1 h-full">
                     <Link href={`/categories/${category.slug}`} passHref className="h-full">
                      <Card className="overflow-hidden text-center transition-transform duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl group flex flex-col h-full">
                        <div className="relative h-48 w-full">
                          <Image
                            src={category.image_url || 'https://placehold.co/400x300.png'}
                            alt={`Colección de ${category.name}`}
                            fill
                            className="object-cover transition-filter duration-300 group-hover:brightness-90"
                            data-ai-hint={category.name}
                          />
                        </div>
                        <CardContent className="p-6 flex flex-col flex-grow">
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary">{category.name}</h3>
                          <p className="text-sm text-muted-foreground mt-2 flex-grow">{category.description}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  </div>
                </CarouselItem>
              ))
            )}
          </CarouselContent>
          <CarouselPrevious className="hidden sm:flex" />
          <CarouselNext className="hidden sm:flex" />
        </Carousel>
      </div>
    </section>
  );
}
