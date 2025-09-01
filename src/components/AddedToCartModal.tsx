
// src/components/AddedToCartModal.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Check, CheckCircle, Gift, Loader2 } from 'lucide-react';
import Image from 'next/image';
import type { CartItem, Product } from '@/lib/definitions';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Card, CardContent } from './ui/card';
import { cn } from '@/lib/utils';
import { Checkbox } from './ui/checkbox';
import Link from 'next/link';
import { useState } from 'react';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { ComplementQuickView } from './ComplementQuickView';


interface AddedToCartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: CartItem;
  parentCartItemId: string | null;
  complementProducts: Product[];
}

export function AddedToCartModal({
  isOpen,
  onOpenChange,
  product,
  parentCartItemId,
  complementProducts,
}: AddedToCartModalProps) {
  const { cart, toggleComplement, addComplementsToCart, isTogglingComplement } = useCart();
  const router = useRouter();
  const [isAllComplementsModalOpen, setIsAllComplementsModalOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);

  const handleGoToCart = () => {
    onOpenChange(false);
    router.push('/cart');
  };

  const handleContinueShopping = () => {
    onOpenChange(false);
  };
  
  const isComplementSelected = (complementId: number) => {
    if (!cart || !parentCartItemId) return false;
    return cart.some(item => 
      item.id === complementId && 
      item.isComplement && 
      item.parentCartItemId?.toString() === parentCartItemId
    );
  };
  
  const handleToggle = (e: React.MouseEvent, complement: Product) => {
    e.stopPropagation();
    if (!parentCartItemId) return;
    toggleComplement(complement, parentCartItemId);
  }
  
  const handleConfirmComplements = (newSelection: Product[]) => {
    if (addComplementsToCart && parentCartItemId) {
      addComplementsToCart(parentCartItemId, newSelection);
    }
  };
  
  const handleOpenQuickView = (e: React.MouseEvent, complement: Product) => {
    e.stopPropagation();
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  };

  const randomComplements = complementProducts.filter(c => c.stock > 0).slice(0, 7);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-2xl" 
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
                  <Button variant="link" onClick={() => setIsAllComplementsModalOpen(true)}>Ver más</Button>
              </div>
              
              <Carousel opts={{ align: "start", loop: false }} className="w-full">
                <CarouselContent className="-ml-2">
                  {randomComplements.map(complement => {
                    const isSelected = isComplementSelected(complement.id);
                    const isLoading = isTogglingComplement && cart.find(c => c.id === complement.id && c.parentCartItemId?.toString() === parentCartItemId) !== undefined;

                    return (
                    <CarouselItem key={complement.id} className="basis-1/2 sm:basis-1/4 pl-2">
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
                              type="button"
                              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-primary/80 text-primary-foreground flex items-center justify-center transition-colors hover:bg-primary"
                              onClick={(e) => handleToggle(e, complement)}
                              disabled={isTogglingComplement}
                              aria-label={isSelected ? "Quitar complemento" : "Agregar complemento"}
                            >
                              {isLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className={cn("h-4 w-4 transition-opacity", isSelected ? "opacity-100" : "opacity-0")} />}
                           </button>
                        </CardContent>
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
      
      {parentCartItemId && (
        <ComplementCategoryModal
          isOpen={isAllComplementsModalOpen}
          onOpenChange={setIsAllComplementsModalOpen}
          onConfirm={handleConfirmComplements}
          parentCartItemId={parentCartItemId}
          startView="all"
        />
      )}

      {activeComplement && parentCartItemId && (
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
