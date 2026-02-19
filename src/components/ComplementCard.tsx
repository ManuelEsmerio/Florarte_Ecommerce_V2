// src/components/ComplementCard.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { PlusCircle, Loader2, Check, Plus } from 'lucide-react';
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
        className="bg-muted/30 rounded-[1.5rem] p-3 border border-transparent hover:border-primary/20 transition-all text-center cursor-pointer h-full flex flex-col group"
        onClick={onQuickView}
    >
        <div className="rounded-2xl mb-3 overflow-hidden aspect-square relative shadow-sm">
            <Image
                src={complement.image || '/placehold.webp'}
                alt={complement.name}
                fill
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <Button
                size="icon"
                className={cn(
                    "absolute top-2 right-2 h-7 w-7 rounded-full transition-all duration-300 shadow-md",
                    isSelected ? "bg-green-500 hover:bg-green-600 text-white" : "bg-primary text-white hover:bg-primary/90"
                )}
                onClick={handleToggle}
                disabled={isTogglingComplement}
            >
                {isUpdatingThis ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSelected ? (
                    <Check className="h-4 w-4" />
                ) : (
                    <Plus className="h-4 w-4" />
                )}
            </Button>
        </div>
        <h4 className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-wider truncate mb-1">{complement.name}</h4>
        <p className="text-xs font-bold text-primary mt-auto">
            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}
        </p>
    </div>
  );
}

export const ComplementCardSkeleton = () => (
    <div className="bg-muted/30 rounded-[1.5rem] p-3 h-full flex flex-col">
        <Skeleton className="w-full aspect-square rounded-2xl mb-3" />
        <div className="space-y-2">
            <Skeleton className="h-3 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
        </div>
    </div>
);
