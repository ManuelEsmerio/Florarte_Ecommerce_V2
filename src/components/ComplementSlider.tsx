// src/components/ComplementSlider.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { Eye, PlusCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/definitions';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { ComplementQuickView } from './ComplementQuickView';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { ComplementCard } from './ComplementCard';
import { Skeleton } from './ui/skeleton';

interface ComplementSliderProps {
  product: Product;
  parentCartItemId?: string;
}

const ComplementCardSkeleton = () => (
    <CarouselItem className="pl-3 basis-1/2 sm:basis-1/3 md:basis-1/4">
        <Card className="flex flex-col h-full overflow-hidden">
            <Skeleton className="w-full aspect-square" />
            <CardContent className="p-2 text-center flex-grow flex flex-col justify-center">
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
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchComplements = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/products/${product.slug}/complements`);
        const data = await handleApiResponse(res, { complements: [] });
        // Fetch more than 4 to know if "Ver más" is needed
        setComplements(data.complements || []);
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

  const itemsToShow = complements.slice(0, 4);
  const showMoreCard = complements.length > 4;

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-base font-semibold">Complementa tu regalo</h3>
        </div>
        <div className="relative -mx-2">
            <Carousel opts={{ align: 'start', skipSnaps: true }} className="w-full">
            <CarouselContent className="-ml-3">
                {isLoading ? (
                    Array.from({ length: 4 }).map((_, index) => (
                        <ComplementCardSkeleton key={index} />
                    ))
                ) : (
                    <>
                    {itemsToShow.map((complement) => (
                        <CarouselItem key={complement.id} className="pl-3 basis-1/2 sm:basis-1/3 md:basis-1/4">
                            <ComplementCard
                                complement={complement}
                                onQuickView={() => handleQuickView(complement)}
                                parentCartItemId={parentCartItemId}
                            />
                        </CarouselItem>
                    ))}
                     {showMoreCard && (
                       <CarouselItem className="pl-3 basis-1/2 sm:basis-1/3 md:basis-1/4">
                            <Card className="h-full flex items-center justify-center bg-secondary hover:bg-muted transition-colors cursor-pointer" onClick={() => setIsCategoryModalOpen(true)}>
                                <div className="text-center p-2">
                                    <p className="font-bold text-primary">Ver más</p>
                                    <p className="text-xs text-muted-foreground">Explora todos los complementos</p>
                                </div>
                            </Card>
                        </CarouselItem>
                     )}
                    </>
                )}
            </CarouselContent>
            <CarouselPrevious className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
            <CarouselNext className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
            </Carousel>
        </div>
      </div>

      {activeComplement && (
        <ComplementQuickView
          isOpen={isQuickViewOpen}
          onOpenChange={setIsQuickViewOpen}
          complement={activeComplement}
          parentCartItemId={parentCartItemId}
        />
      )}
      <ComplementCategoryModal
        isOpen={isCategoryModalOpen}
        onOpenChange={setIsCategoryModalOpen}
        parentCartItemId={parentCartItemId}
      />
    </>
  );
}
