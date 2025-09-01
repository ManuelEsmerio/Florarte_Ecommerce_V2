
// src/components/AddedToCartModal.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { CheckCircle, Gift, PlusCircle, X } from 'lucide-react';
import Image from 'next/image';
import type { CartItem, Product } from '@/lib/definitions';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Card, CardContent } from './ui/card';
import { cn } from '@/lib/utils';
import { Checkbox } from './ui/checkbox';
import Link from 'next/link';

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
  const { cart, toggleComplement, isTogglingComplement } = useCart();
  const router = useRouter();

  const handleGoToCart = () => {
    onOpenChange(false);
    router.push('/cart');
  };

  const handleContinueShopping = () => {
    onOpenChange(false);
  };
  
  const isComplementSelected = (complementId: number) => {
    if (!cart) return false;
    return cart.some(item => 
      item.id === complementId && 
      item.isComplement && 
      item.parentCartItemId?.toString() === parentCartItemId
    );
  };
  
  const handleToggle = (complement: Product) => {
    if (!parentCartItemId) return; // Guard clause
    toggleComplement(complement, parentCartItemId);
  }

  const randomComplements = complementProducts.filter(c => c.stock > 0).slice(0, 7);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-2xl" 
        onPointerDownOutside={(e) => e.preventDefault()}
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
                <Button variant="link" asChild>
                    <Link href="/products/all?view=secondary">Ver más</Link>
                </Button>
            </div>
            
            <Carousel opts={{ align: "start", loop: false }} className="w-full">
              <CarouselContent className="-ml-2">
                {randomComplements.map(complement => (
                   <CarouselItem key={complement.id} className="basis-1/2 sm:basis-1/3 md:basis-1/4 pl-2">
                     <Card 
                        className="relative group overflow-hidden cursor-pointer transition-all h-full flex flex-col"
                        onClick={() => handleToggle(complement)}
                     >
                       <CardContent className="p-0 flex-grow flex flex-col">
                         <Image src={complement.image} alt={complement.name} width={150} height={150} className="w-full h-auto object-cover aspect-square"/>
                         <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
                           <p className="text-sm truncate font-medium">{complement.name}</p>
                           <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                         </div>
                         <Button variant="default" size="icon" className={cn(
                            "absolute top-2 right-2 h-7 w-7 rounded-full transition-opacity duration-300",
                            isComplementSelected(complement.id) ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                         )}>
                           <PlusCircle className="h-4 w-4"/>
                         </Button>
                       </CardContent>
                     </Card>
                   </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="absolute -left-3 top-1/2 -translate-y-1/2" />
              <CarouselNext className="absolute -right-3 top-1/2 -translate-y-1/2" />
            </Carousel>
          </div>
        </div>
        <DialogFooter className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={handleContinueShopping}>Seguir explorando</Button>
          <Button onClick={handleGoToCart}>Ir al carrito</Button>
        </DialogFooter>
         <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="absolute top-4 right-4 h-6 w-6"><X className="h-4 w-4" /><span className="sr-only">Cerrar</span></Button>
      </DialogContent>
    </Dialog>
  );
}
