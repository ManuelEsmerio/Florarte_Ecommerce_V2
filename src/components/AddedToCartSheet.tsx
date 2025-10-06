// src/components/AddedToCartSheet.tsx
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from './ui/button';
import { CheckCircle, X } from 'lucide-react';
import Image from 'next/image';
import type { CartItem } from '@/lib/definitions';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Separator } from './ui/separator';
import { ComplementSlider } from './ComplementSlider';
import Link from 'next/link';

interface AddedToCartSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: CartItem;
}

export function AddedToCartSheet({
  isOpen,
  onOpenChange,
  product,
}: AddedToCartSheetProps) {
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
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent className="flex flex-col p-0" side="bottom">
          <SheetHeader className="p-4 border-b">
            <div className="flex justify-between items-center">
                <SheetTitle className="sr-only">Producto agregado al carrito</SheetTitle>
                 <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 sm:h-20 sm:w-20 flex-shrink-0">
                        <Image
                            src={imageToShow}
                            alt={product.name}
                            fill
                            className="rounded-md object-cover"
                        />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h3 className="text-base sm:text-lg font-semibold">Agregaste al carrito</h3>
                            <CheckCircle className="h-5 w-5 text-green-500" />
                        </div>
                        <p className="text-muted-foreground text-sm sm:text-base">{productName}</p>
                    </div>
                 </div>
                <SheetClose asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Cerrar</span>
                    </Button>
                </SheetClose>
            </div>
          </SheetHeader>
          
          <div className="flex-grow overflow-y-auto px-4 py-6">
            <ComplementSlider product={product} parentCartItemId={product.cartItemId} />
          </div>

          <SheetFooter className="p-4 border-t bg-background flex-col sm:flex-col sm:space-x-0 gap-2">
            <Button onClick={handleGoToCart} className="w-full" size="lg">Ir al carrito</Button>
            <Button variant="ghost" onClick={handleContinueShopping} className="w-full text-primary">Seguir explorando</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
