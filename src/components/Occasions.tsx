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
import { useProductContext } from '@/context/ProductContext';
import { Skeleton } from './ui/skeleton';
import { useEffect, useState } from 'react';
import { Occasion } from '@/lib/definitions';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';

const OccasionSkeleton = () => (
    <CarouselItem className="md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4">
        <Skeleton className="h-full w-full aspect-[4/5] rounded-xl" />
    </CarouselItem>
)

export function Occasions() {
  const { apiFetch } = useAuth();
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOccasions = async () => {
      try {
        const res = await apiFetch('/api/admin/occasions');
        const data = await handleApiResponse(res, []);
        setOccasions(data);
      } catch (error) {
        console.error("Failed to fetch occasions", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOccasions();
  }, [apiFetch]);
  
  const homeOccasions = occasions.filter(o => o.show_on_home);

  if (!isLoading && homeOccasions.length === 0) {
    return null;
  }

  return (
    <section className="bg-background py-16">
      <div className="mx-auto px-4">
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
            {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <OccasionSkeleton key={i} />)
            ) : (
                <>
                {homeOccasions.map((occasion) => (
                <CarouselItem key={occasion.id} className="md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4">
                    <Link href={`/products/all?occasion=${occasion.slug}`} passHref className="group relative block h-full">
                    <Card className="overflow-hidden text-center h-full aspect-[4/5] rounded-xl">
                        <Image
                        src={occasion.image_url || '/placehold.webp'}
                        alt={`Flores para ${occasion.name}`}
                        fill
                        className="object-cover w-full h-full rounded-xl"
                        data-ai-hint={occasion.name}
                        />
                        <div className="absolute inset-0 p-4 flex items-end justify-center rounded-xl">
                        <h3 className="text-xl font-bold text-white text-center">{occasion.name}</h3>
                        </div>
                    </Card>
                    </Link>
                </CarouselItem>
                ))}
                </>
            )}
          </CarouselContent>
          <CarouselPrevious className="absolute -left-4 top-1/2 -translate-y-1/2 hidden sm:flex" />
          <CarouselNext className="absolute -right-4 top-1/2 -translate-y-1/2 hidden sm:flex" />
        </Carousel>
      </div>
    </section>
  );
}
