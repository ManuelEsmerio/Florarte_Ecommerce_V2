// src/components/ComplementSlider.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Eye, PlusCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/definitions';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { ComplementQuickView } from './ComplementQuickView';

interface ComplementSliderProps {
  product: Product;
  parentCartItemId?: string;
}

const ComplementCardSkeleton = () => (
    <CarouselItem className="pl-2 basis-1/3 sm:basis-1/4 lg:basis-1/5">
        <Card className="flex flex-col h-full overflow-hidden">
            <Skeleton className="w-full aspect-square" />
            <CardContent className="p-2 text-center flex-grow flex flex-col justify-between">
                <div className="space-y-2 flex-grow">
                    <Skeleton className="h-4 w-3/4 mx-auto" />
                    <Skeleton className="h-5 w-1/2 mx-auto" />
                </div>
            </CardContent>
        </Card>
    </CarouselItem>
);

export function ComplementSlider({ product, parentCartItemId }: ComplementSliderProps) {
  const [complements, setComplements] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchComplements = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/products/${product.slug}/complements`);
        const data = await handleApiResponse(res, { complements: [] });
        setComplements(data.complements.slice(0, 5) || []);
      } catch (error) {
        console.error("Failed to fetch complements:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchComplements();
  }, [product.slug]);

  const handleQuickView = (complement: Product) => {
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  };
  
  if (!isLoading && complements.length === 0) {
    return null;
  }

  return (
    <>
      <div className="space-y-4">
        <h3 className="text-base font-semibold">Complementa tu regalo</h3>
        <Carousel opts={{ align: 'start' }} className="w-full">
          <CarouselContent className="-ml-2">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <ComplementCardSkeleton key={index} />
              ))
            ) : (
              <>
                {complements.map((complement) => (
                  <CarouselItem key={complement.id} className="pl-2 basis-1/3 sm:basis-1/4 lg:basis-1/5">
                    <Card
                      onClick={() => handleQuickView(complement)}
                      className="flex flex-col h-full overflow-hidden cursor-pointer group"
                    >
                      <div className="relative aspect-square w-full">
                        <Image
                          src={complement.image}
                          alt={complement.name}
                          fill
                          className="object-cover"
                        />
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="h-6 w-6 text-white"/>
                        </div>
                      </div>
                      <CardContent className="p-2 text-center flex-grow flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-medium truncate">{complement.name}</p>
                          <p className="text-sm font-bold text-primary">
                            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
                 <CarouselItem className="pl-2 basis-1/3 sm:basis-1/4 lg:basis-1/5">
                   <Link href="/categories/complementos" className="h-full">
                     <Card className="flex flex-col h-full items-center justify-center bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                        <PlusCircle className="h-8 w-8 mb-2" />
                        <span className="text-sm font-semibold text-center">Ver más</span>
                    </Card>
                   </Link>
                </CarouselItem>
              </>
            )}
          </CarouselContent>
          <CarouselPrevious className="absolute -left-2 top-1/2 -translate-y-1/2 hidden sm:flex" />
          <CarouselNext className="absolute -right-2 top-1/2 -translate-y-1/2 hidden sm:flex" />
        </Carousel>
      </div>

      {activeComplement && (
        <ComplementQuickView
          isOpen={isQuickViewOpen}
          onOpenChange={setIsQuickViewOpen}
          complement={activeComplement}
          parentCartItemId={parentCartItemId}
        />
      )}
    </>
  );
}
