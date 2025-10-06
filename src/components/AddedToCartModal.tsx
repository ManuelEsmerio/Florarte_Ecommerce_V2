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
import { CheckCircle } from 'lucide-react';
import Image from 'next/image';
import type { CartItem } from '@/lib/definitions';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Separator } from './ui/separator';
import { ComplementSlider } from './ComplementSlider';
import Link from 'next/link';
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
  const router = useRouter();

  const handleGoToCart = () => {
    onOpenChange(false);
    router.push('/cart');
  };

  const handleContinueShopping = () => {
    onOpenChange(false);
  };
  
  const imageToShow = useMemo(() => {
    if (product.customPhotoUrl) return product.customPhotoUrl;
    if (product.variants && product.variants.length > 0 && product.variants[0].images && product.variants[0].images.length > 0) {
      return product.variants[0].images[0].src;
    }
    if (product.images && product.images.length > 0) {
      return product.images[0].src;
    }
    return product.image || '/placehold.webp';
  }, [product]);

  const productName = useMemo(() => {
    const hasCustomPhoto = !!product.customPhotoUrl;
    if (hasCustomPhoto) {
      return `${product.name} (con mini foto)`;
    }
    return product.name;
  }, [product.name, product.customPhotoUrl]);


  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-3xl p-4 sm:p-6" 
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle className="sr-only">Producto agregado al carrito</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-6">
            <div className="flex items-center gap-4">
               <div className="relative h-20 w-20 sm:h-24 sm:w-24 flex-shrink-0">
                  <Image
                    src={imageToShow}
                    alt={product.name}
                    fill
                    className="rounded-md object-cover"
                  />
               </div>
               <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <h3 className="text-lg font-bold">Agregaste al carrito</h3>
                  </div>
                  <p className="text-muted-foreground text-sm sm:text-base">{productName}</p>
               </div>
            </div>

            <Separator />

            <ComplementSlider product={product} parentCartItemId={product.cartItemId} />

          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleContinueShopping} className="w-full sm:w-auto">Seguir explorando</Button>
            <Button onClick={handleGoToCart} className="w-full sm:w-auto">Ir al carrito</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
