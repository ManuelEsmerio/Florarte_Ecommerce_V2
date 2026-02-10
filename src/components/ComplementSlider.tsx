// src/components/ComplementSlider.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/definitions';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { ComplementQuickView } from './ComplementQuickView';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { ComplementCard, ComplementCardSkeleton } from './ComplementCard';

interface ComplementSliderProps {
  product: Product;
  parentCartItemId?: string;
}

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
      <div className="space-y-3">
        <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Complementa tu regalo</h3>
            {showMoreCard && (
                 <Button variant="link" className="text-xs text-primary p-0 h-auto" onClick={() => setIsCategoryModalOpen(true)}>Ver todo</Button>
            )}
        </div>
        <div className="relative">
            <Carousel opts={{ align: 'start', skipSnaps: true }} className="w-full">
                <CarouselContent className="-ml-2">
                    {isLoading ? (
                        Array.from({ length: 4 }).map((_, index) => (
                           <CarouselItem key={index} className="pl-2 basis-1/3 sm:basis-1/4">
                                <ComplementCardSkeleton />
                            </CarouselItem>
                        ))
                    ) : (
                        <>
                        {itemsToShow.map((complement) => (
                           <CarouselItem key={complement.id} className="pl-2 basis-1/3 sm:basis-1/4">
                                <ComplementCard
                                    complement={complement}
                                    onQuickView={() => handleQuickView(complement)}
                                    parentCartItemId={parentCartItemId}
                                />
                            </CarouselItem>
                        ))}
                        </>
                    )}
                </CarouselContent>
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
