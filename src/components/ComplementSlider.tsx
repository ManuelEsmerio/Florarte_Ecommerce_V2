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
        <div className="relative">
            <Carousel opts={{ align: 'start' }} className="w-full">
            <CarouselContent className="-ml-4">
                {isLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                    <CarouselItem key={index} className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                        <ComplementCardSkeleton />
                    </CarouselItem>
                ))
                ) : (
                <>
                    {complements.map((complement) => (
                    <CarouselItem key={complement.id} className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                        <ComplementCard
                            complement={complement}
                            onQuickView={() => handleQuickView(complement)}
                            parentCartItemId={parentCartItemId}
                        />
                    </CarouselItem>
                    ))}
                    <CarouselItem className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                       <Card 
                            className="flex flex-col h-full items-center justify-center bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            onClick={() => setIsCategoryModalOpen(true)}
                        >
                            <PlusCircle className="h-8 w-8 mb-2" />
                            <span className="text-sm font-semibold text-center">Ver más</span>
                        </Card>
                    </CarouselItem>
                </>
                )}
            </CarouselContent>
            <CarouselPrevious className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
            <CarouselNext className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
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
