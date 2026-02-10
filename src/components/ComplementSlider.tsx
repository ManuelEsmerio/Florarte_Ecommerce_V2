// src/components/ComplementSlider.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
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

  const itemsToShow = complements.slice(0, 3);
  const hasMoreItems = complements.length > 0;

  return (
    <>
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Complementa tu regalo</h3>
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
                        {hasMoreItems && (
                            <CarouselItem className="pl-2 basis-1/3 sm:basis-1/4">
                                <div 
                                    className="bg-muted/40 rounded-xl p-2 border border-dashed hover:border-primary/40 transition-all text-center h-full flex flex-col items-center justify-center cursor-pointer"
                                    onClick={() => setIsCategoryModalOpen(true)}
                                    role="button"
                                    aria-label="Ver más complementos"
                                >
                                    <PlusCircle className="h-6 w-6 text-muted-foreground mb-2"/>
                                    <p className="text-xs font-bold text-muted-foreground uppercase">Ver más</p>
                                </div>
                            </CarouselItem>
                        )}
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
