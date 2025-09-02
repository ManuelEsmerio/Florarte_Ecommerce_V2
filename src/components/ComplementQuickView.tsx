// src/components/ComplementQuickView.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Product } from '@/lib/definitions';
import Image from 'next/image';
import { Button } from './ui/button';
import { PlusCircle, Trash2, Loader2, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Card, CardContent } from './ui/card';
import { cn } from '@/lib/utils';

interface ComplementQuickViewProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  complement: Product;
  parentCartItemId?: string;
}

export function ComplementQuickView({
  isOpen,
  onOpenChange,
  complement,
  parentCartItemId
}: ComplementQuickViewProps) {
  const { cart, toggleComplement, isTogglingComplement, updatingItemId } = useCart();

  const isSelected = cart.some(item => 
    item.id === complement.id && 
    item.isComplement &&
    (parentCartItemId ? item.parentCartItemId?.toString() === parentCartItemId : true)
  );

  const handleAction = async () => {
    await toggleComplement(complement, parentCartItemId);
    onOpenChange(false);
  };
  
  const productImages = complement.images && complement.images.length > 0 
    ? complement.images 
    : [{ src: complement.image, alt: complement.name, is_primary: true }];

  const isUpdatingThis = isTogglingComplement && updatingItemId === `comp-${complement.id}`;


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{complement.name}</DialogTitle>
        </DialogHeader>
        <div className="py-2">
            <Carousel className="w-full max-w-xs mx-auto" opts={{ loop: productImages.length > 1 }}>
                <CarouselContent>
                    {productImages.map((image, index) => (
                    <CarouselItem key={image?.id || index}>
                         <div className="relative aspect-square w-full overflow-hidden rounded-lg">
                            <Image
                                src={image.src || 'https://placehold.co/200x200.png'}
                                alt={image.alt}
                                fill
                                className="object-cover"
                            />
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                 {productImages.length > 1 && (
                    <>
                        <CarouselPrevious className="absolute -left-2 top-1/2 -translate-y-1/2" />
                        <CarouselNext className="absolute -right-2 top-1/2 -translate-y-1/2" />
                    </>
                 )}
            </Carousel>
          
          <div className='text-center space-y-2 mt-4'>
            <p className="text-2xl font-bold text-primary">
              {new Intl.NumberFormat('es-MX', {
                style: 'currency',
                currency: 'MXN',
              }).format(complement.sale_price || complement.price)}
            </p>
            {complement.description && (
              <p className="text-sm text-muted-foreground">{complement.description}</p>
            )}
          </div>
        </div>
        <div className="pt-4">
          <Button
            onClick={handleAction}
            className={cn("w-full", isSelected && "bg-green-600 hover:bg-green-700")}
            size="lg"
            disabled={isTogglingComplement}
          >
            {isUpdatingThis ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : isSelected ? (
              <>
                <Check className="mr-2 h-5 w-5" />
                Agregado
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-5 w-5" />
                Agregar al pedido
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
