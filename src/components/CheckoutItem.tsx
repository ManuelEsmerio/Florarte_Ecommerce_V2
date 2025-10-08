// src/components/CheckoutItem.tsx
'use client';

import Image from 'next/image';
import { CalendarIcon, ClockIcon, AlertTriangle, Trash2, Camera } from 'lucide-react';
import type { CartItem } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';

interface CheckoutItemProps {
  item: CartItem;
  isOutOfStock: boolean;
  onRemove: () => void;
  isValidating: boolean; // Nuevo prop para manejar el estado de carga
}

const CheckoutItemSkeleton = () => (
    <div className="flex items-start p-4 space-x-4 border-b last:border-b-0 animate-pulse">
        <Skeleton className="w-16 h-16 rounded-md flex-shrink-0" />
        <div className="flex-1 space-y-2">
            <Skeleton className="h-5 rounded w-3/4" />
            <Skeleton className="h-4 rounded w-1/2" />
        </div>
        <div className="text-right flex flex-col items-end gap-2">
             <Skeleton className="h-6 w-20 rounded" />
        </div>
    </div>
);

const CheckoutItem = ({ item, isOutOfStock, onRemove, isValidating }: CheckoutItemProps) => {
    const itemTotal = item.price * item.quantity;
    const isComplement = item.category?.slug === 'complementos';
    const hasPhoto = !!item.customPhotoUrl;

    if (isValidating) {
        return <CheckoutItemSkeleton />;
    }

  return (
    <div className={cn(
        "flex justify-between items-start bg-muted/50 p-4 rounded-lg transition-opacity",
        isOutOfStock && "opacity-60 bg-destructive/10"
    )}>
      <div className="flex items-start gap-4">
        <Image
          src={item.image}
          alt={item.name}
          width={64}
          height={64}
          className="rounded-md"
        />
        <div className="flex-1">
          <p className="font-semibold">{item.name} {hasPhoto && <span className="font-normal text-primary">(con Mini Foto)</span>}</p>
          <div className="text-sm text-muted-foreground mt-1 space-y-1">
              <p>Cantidad: {item.quantity}</p>
              <p className="font-mono">SKU: {item.code}</p>
          </div>
           {isOutOfStock && (
                <div className="mt-2 flex flex-col sm:flex-row gap-2">
                    <Badge variant="destructive" className="items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        No disponible
                    </Badge>
                     <Button variant="link" size="sm" className="text-destructive h-auto p-0" onClick={onRemove}>
                        <Trash2 className="w-3 h-3 mr-1" />
                        Eliminar
                    </Button>
                </div>
           )}
        </div>
      </div>
      <div className='text-right'>
        <p className="font-semibold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(itemTotal)}</p>
      </div>
    </div>
  );
};

export default CheckoutItem;
