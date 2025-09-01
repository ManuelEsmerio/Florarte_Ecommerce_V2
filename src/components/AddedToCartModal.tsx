
// src/components/AddedToCartModal.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { CheckCircle, Gift, Loader2, PlusCircle, Trash2, Check, Eye } from 'lucide-react';
import Image from 'next/image';
import type { CartItem, Product, ProductCategory } from '@/lib/definitions';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Card, CardContent } from './ui/card';
import Link from 'next/link';
import { useState, useMemo, useCallback } from 'react';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { ComplementQuickView } from './ComplementQuickView';
import { useProductContext } from '@/context/ProductContext';
import { cn } from '@/lib/utils';


interface AddedToCartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: CartItem;
}

export function AddedToCartModal({
  isOpen,
  onOpenChange,
  product,
}: AddedToCartModalProps) {
  const { cart, toggleComplement, isTogglingComplement } = useCart();
  const { products: allProducts, categories, isLoading: isContextLoading } = useProductContext();
  const router = useRouter();
  const [isAllComplementsModalOpen, setIsAllComplementsModalOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);

  const complementProducts = useMemo(() => {
    if (isContextLoading || !allProducts.length || !categories.length) return [];
    
    const complementParentCategory = categories.find(c => c.slug === 'complemento');
    if (!complementParentCategory) return [];

    const complementChildCategoryIds = categories
      .filter(c => c.parent_id === complementParentCategory.id)
      .map(c => c.id);

    return allProducts
      .filter(p => complementChildCategoryIds.includes(p.category.id))
      .slice(0, 7);
  }, [allProducts, categories, isContextLoading]);

  const handleGoToCart = () => {
    onOpenChange(false);
    router.push('/cart');
  };

  const handleContinueShopping = () => {
    onOpenChange(false);
  };
  
  const handleToggle = async (e: React.MouseEvent, complement: Product) => {
    e.stopPropagation();
    setActiveComplement(complement);
    await toggleComplement(complement);
    setActiveComplement(null);
  }
  
  const handleOpenQuickView = (e: React.MouseEvent, complement: Product) => {
    e.stopPropagation();
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  };

  const isComplementSelected = (complementId: number) => {
    if (!cart || !product.cartItemId) return false;
    // Un complemento está seleccionado si su `parentCartItemId` coincide con el del producto principal recién agregado
    return cart.some(item => 
      item.id === complementId && 
      item.isComplement && 
      item.parentCartItemId?.toString() === product.cartItemId
    );
  };
  
  const isActionLoading = (complementId: number) => {
    return isTogglingComplement && activeComplement?.id === complementId;
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-3xl" 
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-green-500" />
              <DialogTitle className="text-xl font-bold">Agregaste al carrito</DialogTitle>
            </div>
          </DialogHeader>
          <div className="py-4 space-y-6">
            <div className="flex items-center gap-4 border-b pb-4">
              <Image
                src={product.image}
                alt={product.name}
                width={80}
                height={80}
                className="rounded-md object-cover"
              />
              <p className="font-semibold">{product.name}</p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Complementa tu regalo</h3>
                  <Button variant="link" onClick={() => setIsAllComplementsModalOpen(true)}>Ver todos</Button>
              </div>
              
              <Carousel opts={{ align: "start", loop: false }} className="w-full">
                <CarouselContent className="-ml-2">
                  {complementProducts.map(complement => {
                    const isSelected = isComplementSelected(complement.id);
                    return (
                    <CarouselItem key={complement.id} className="pl-2 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                      <Card 
                          className="relative group overflow-hidden cursor-pointer transition-all h-full flex flex-col"
                          onClick={(e) => handleOpenQuickView(e, complement)}
                      >
                        <CardContent className="p-0 flex-grow flex flex-col">
                          <Image src={complement.image || 'https://placehold.co/150x150.png'} alt={complement.name} width={150} height={150} className="w-full h-auto object-cover aspect-square"/>
                          <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
                            <p className="text-sm truncate font-medium">{complement.name}</p>
                            <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                          </div>
                           <button
                              className={cn(
                                "w-full rounded-none rounded-b-lg transition-colors duration-200 h-9 text-sm font-medium inline-flex items-center justify-center gap-2",
                                isSelected ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-primary text-primary-foreground hover:bg-primary/90",
                                isTogglingComplement && "cursor-not-allowed opacity-70"
                              )}
                              onClick={(e) => handleToggle(e, complement)}
                              disabled={isTogglingComplement}
                              aria-label={isSelected ? "Quitar complemento" : "Agregar complemento"}
                            >
                              {isActionLoading(complement.id) ? (
                                <Loader2 className="h-4 w-4 animate-spin"/>
                              ) : isSelected ? (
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
                           </button>
                        </CardContent>
                         <div
                            className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => handleOpenQuickView(e, complement)}
                          >
                           <Eye className="h-6 w-6 text-white"/>
                          </div>
                      </Card>
                    </CarouselItem>
                  )})}
                </CarouselContent>
                <CarouselPrevious className="absolute -left-3 top-1/2 -translate-y-1/2 hidden sm:flex" />
                <CarouselNext className="absolute -right-3 top-1/2 -translate-y-1/2 hidden sm:flex" />
              </Carousel>
            </div>
          </div>
          <DialogFooter className="grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={handleContinueShopping}>Seguir explorando</Button>
            <Button onClick={handleGoToCart}>Ir al carrito</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <ComplementCategoryModal
        isOpen={isAllComplementsModalOpen}
        onOpenChange={setIsAllComplementsModalOpen}
        parentCartItemId={product.cartItemId}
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
