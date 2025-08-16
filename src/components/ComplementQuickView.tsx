
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Product } from '@/lib/product-data';
import Image from 'next/image';
import { Button } from './ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';

interface ComplementQuickViewProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  complement: Product;
  isSelected: boolean;
  onToggleComplement: (complement: Product) => void;
}

export function ComplementQuickView({
  isOpen,
  onOpenChange,
  complement,
  isSelected,
  onToggleComplement,
}: ComplementQuickViewProps) {
  const handleAction = () => {
    onToggleComplement(complement);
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
        <DialogFooter>
          <Button onClick={handleAction} className="w-full" size="lg">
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
