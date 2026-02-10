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
    <div 
        className="bg-muted/40 rounded-xl p-2 border border-transparent hover:border-primary/40 transition-all text-center cursor-pointer h-full flex flex-col"
        onClick={onQuickView}
    >
        <div className="rounded-lg mb-1.5 overflow-hidden aspect-square relative">
            <Image
                src={complement.image || '/placehold.webp'}
                alt={complement.name}
                fill
                className="w-full h-full object-cover"
            />
            <Button
                size="icon"
                className={cn(
                    "absolute top-1 right-1 h-6 w-6 rounded-full transition-all duration-200",
                    isSelected ? "bg-green-500 hover:bg-green-600 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
                onClick={handleToggle}
                disabled={isTogglingComplement}
                aria-label={isSelected ? "Quitar complemento" : "Agregar complemento"}
            >
                {isUpdatingThis ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                ) : isSelected ? (
                    <Check className="h-3 w-3" />
                ) : (
                    <PlusCircle className="h-3 w-3" />
                )}
            </Button>
        </div>
        <h4 className="text-[10px] font-bold text-muted-foreground uppercase truncate leading-tight">{complement.name}</h4>
        <p className="text-xs font-bold text-primary">+{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
    </div>
  );
}


export const ComplementCardSkeleton = () => (
    <div className="bg-muted/40 rounded-xl p-2 h-full flex flex-col">
        <Skeleton className="w-full aspect-square rounded-lg mb-1.5" />
        <div className="space-y-1">
            <Skeleton className="h-3 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
        </div>
    </div>
);
