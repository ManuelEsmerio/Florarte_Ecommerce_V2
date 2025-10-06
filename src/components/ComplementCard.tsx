// src/components/ComplementCard.tsx
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { PlusCircle, Loader2, Check } from 'lucide-react';
import Image from 'next/image';

interface ComplementCardProps {
  complement: Product;
  parentCartItemId?: string;
  onQuickView: () => void;
}

export function ComplementCard({ complement, parentCartItemId, onQuickView }: ComplementCardProps) {
  const { cart, toggleComplement, isTogglingComplement, updatingItemId } = useCart();
  
  const isSelected = cart.some(item => 
    item.id === complement.id && 
    item.isComplement && 
    (parentCartItemId ? item.parentCartItemId?.toString() === parentCartItemId : true)
  );

  const isUpdatingThis = isTogglingComplement && updatingItemId === `comp-${complement.id}`;

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleComplement(complement, parentCartItemId);
  };

  return (
    <Card className="relative group overflow-hidden transition-all h-full flex flex-col">
      <CardContent className="p-0 flex-grow flex flex-col">
        <div className="relative cursor-pointer" onClick={onQuickView}>
          <Image
            src={complement.image || '/placehold.webp'}
            alt={complement.name}
            width={150}
            height={150}
            className="w-full h-auto object-cover aspect-square"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
          <p className="text-sm truncate font-medium">{complement.name}</p>
          <p className="text-sm font-bold text-primary">
            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}
          </p>
        </div>
        <Button
          size="icon"
          className={cn(
            "absolute top-2 right-2 h-7 w-7 rounded-full transition-all duration-200",
            isSelected ? "bg-green-500 hover:bg-green-600 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
          onClick={handleToggle}
          disabled={isTogglingComplement}
          aria-label={isSelected ? "Quitar complemento" : "Agregar complemento"}
        >
          {isUpdatingThis ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : isSelected ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <PlusCircle className="h-3.5 w-3.5" />
          )}
        </Button>
      </CardContent>
    </Card>
  );
}


export const ComplementCardSkeleton = () => (
    <Card className="flex flex-col h-full overflow-hidden">
        <Skeleton className="w-full aspect-square" />
        <CardContent className="p-2 text-center flex-grow flex flex-col justify-center">
            <div className="space-y-2 flex-grow">
                <Skeleton className="h-4 w-3/4 mx-auto" />
                <Skeleton className="h-5 w-1/2 mx-auto" />
            </div>
        </CardContent>
    </Card>
);
