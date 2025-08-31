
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
import { PlusCircle, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';

interface ComplementQuickViewProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  complement: Product;
  parentCartItemId: string | null;
}

export function ComplementQuickView({
  isOpen,
  onOpenChange,
  complement,
  parentCartItemId
}: ComplementQuickViewProps) {
  const { cart, addToCart, removeFromCart, isAddingToCart } = useCart();
  const { toast } = useToast();

  const cartItem = cart.find(item => item.id === complement.id && item.parentCartItemId?.toString() === parentCartItemId);
  const isSelected = !!cartItem;

  const handleAction = async () => {
    if (!parentCartItemId) {
      toast({
        title: 'Error',
        description: 'No se pudo encontrar el producto principal para añadir el complemento.',
        variant: 'destructive',
      });
      return;
    }
    
    if (isSelected) {
      await removeFromCart(cartItem.cartItemId);
    } else {
      await addToCart({
        product: { ...complement, isComplement: true },
        quantity: 1,
        isComplement: true,
        parentCartItemId: Number(parentCartItemId),
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{complement.name}</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <div className="relative aspect-square w-2/3 mx-auto overflow-hidden rounded-lg mb-4">
            <Image
              src={complement.image}
              alt={complement.name}
              fill
              className="object-cover"
            />
          </div>
          <div className='text-center space-y-2'>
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
          <Button onClick={handleAction} className="w-full" size="lg" loading={isAddingToCart}>
            {isSelected ? (
              <>
                <Trash2 className="mr-2 h-5 w-5" />
                Quitar
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-5 w-5" />
                Agregar
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
