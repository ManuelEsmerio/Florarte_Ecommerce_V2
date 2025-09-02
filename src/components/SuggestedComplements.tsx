
'use client';

import { useMemo, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useProductContext } from '@/context/ProductContext';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2, Check, Eye } from 'lucide-react';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { ComplementQuickView } from './ComplementQuickView';
import { cn } from '@/lib/utils';
import type { Product } from '@/lib/definitions';

export default function SuggestedComplements() {
  const { products, categories, isLoading: isContextLoading } = useProductContext();
  const { cart, toggleComplement, isTogglingComplement, updatingItemId } = useCart();
  const [isComplementModalOpen, setIsComplementModalOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const suggestedComplements = useMemo(() => {
    if (isContextLoading || !products.length || !categories.length) {
      return [];
    }

    const complementParentCategory = categories.find(c => c.slug === 'complementos');
    if (!complementParentCategory) {
      return [];
    }

    const complementCategoryIds = categories
      .filter(c => c.parent_id === complementParentCategory.id)
      .map(c => c.id);

    const cartProductIds = new Set(cart.map(item => item.id));

    return products
      .filter(p => complementCategoryIds.includes(p.category.id) && !cartProductIds.has(p.id))
      .slice(0, 8); // Limit to 8 suggestions

  }, [products, categories, cart, isContextLoading]);

  const isSelected = (complementId: number) => {
    return cart.some(item => item.id === complementId && item.isComplement);
  };
  
  const handleOpenQuickView = (e: React.MouseEvent, complement: Product) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  };
  
  const handleToggle = (e: React.MouseEvent, complement: Product) => {
    e.stopPropagation();
    e.preventDefault();
    toggleComplement(complement);
  };

  if (isContextLoading) {
    return null; // Don't show skeleton, just hide until ready
  }

  return (
    <>
      <div className="bg-background rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Agrega un detalle</h2>
          <Button variant="link" onClick={() => setIsComplementModalOpen(true)}>Ver más</Button>
        </div>
        
        <Carousel opts={{ align: "start", loop: false }} className="w-full">
          <CarouselContent className="-ml-2">
            {suggestedComplements.map(complement => {
              const selected = isSelected(complement.id);
              const isUpdatingThis = isTogglingComplement && updatingItemId === `comp-${complement.id}`;
              return (
                <CarouselItem key={complement.id} className="pl-2 basis-1/2 sm:basis-1/3 md:basis-1/4">
                  <Card className="relative group overflow-hidden transition-all h-full flex flex-col">
                    <CardContent className="p-0 flex-grow flex flex-col">
                      <div className="relative cursor-pointer" onClick={(e) => handleOpenQuickView(e, complement)}>
                        <Image
                          src={complement.image || 'https://placehold.co/150x150.png'}
                          alt={complement.name}
                          width={150}
                          height={150}
                          className="w-full h-auto object-cover aspect-square"
                        />
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="h-6 w-6 text-white"/>
                        </div>
                      </div>
                      <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
                        <p className="text-sm truncate font-medium">{complement.name}</p>
                        <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                      </div>
                       <Button 
                            className={cn(
                                "w-full rounded-none rounded-b-lg transition-colors duration-200 h-9 text-sm font-medium inline-flex items-center justify-center gap-2",
                                selected ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-primary text-primary-foreground hover:bg-primary/90"
                            )}
                            onClick={(e) => handleToggle(e, complement)}
                            disabled={isTogglingComplement}
                            aria-label={selected ? "Quitar complemento" : "Agregar complemento"}
                        >
                           {isUpdatingThis ? (
                              <Loader2 className="h-4 w-4 animate-spin"/>
                            ) : selected ? (
                              <>
                                <Check className="h-4 w-4" />
                                Agregado
                              </>
                            ) : (
                              <>
                                <PlusCircle className="h-4 w-4" />
                                Agregar
                              </>
                            )}
                          </Button>
                    </CardContent>
                  </Card>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious className="absolute -left-3 top-1/2 -translate-y-1/2 hidden sm:flex" />
          <CarouselNext className="absolute -right-3 top-1/2 -translate-y-1/2 hidden sm:flex" />
        </Carousel>
      </div>

      <ComplementCategoryModal
        isOpen={isComplementModalOpen}
        onOpenChange={setIsComplementModalOpen}
      />
      {activeComplement && (
        <ComplementQuickView
          isOpen={isQuickViewOpen}
          onOpenChange={setIsQuickViewOpen}
          complement={activeComplement}
        />
      )}
    </>
  );
}
