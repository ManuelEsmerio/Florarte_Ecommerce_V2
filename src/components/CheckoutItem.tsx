
'use client';

import Image from 'next/image';
import { CalendarIcon, ClockIcon, AlertTriangle, Trash2, Camera } from 'lucide-react';
import { CartItem } from '@/lib/product-data';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface CheckoutItemProps {
  item: CartItem;
  isOutOfStock: boolean;
  onRemove: () => void;
}

const CheckoutItem = ({ item, isOutOfStock, onRemove }: CheckoutItemProps) => {
    const itemTotal = item.price * item.quantity;
    const isComplement = item.category.slug === 'complemento';
    const hasPhoto = item.photoOption === 'Con Foto' && item.customPhotoUrl;

  return (
    <div className={cn(
        "flex justify-between items-center bg-muted/50 p-4 rounded-lg transition-opacity",
        isOutOfStock && "opacity-60 bg-destructive/10"
    )}>
      <div className="flex items-center gap-4">
        <Image
          src={item.image}
          alt={item.name}
          width={64}
          height={64}
          className="rounded-md"
        />
        <div>
          <p className="font-semibold">{item.name} {hasPhoto && <span className="font-normal text-primary">(con Mini Foto)</span>}</p>
          {!isComplement && !isOutOfStock && (
            <div className="text-sm text-muted-foreground flex flex-col md:flex-row items-start md:items-center gap-x-4 gap-y-1 mt-1">
                <div className="flex items-center gap-1.5">
                    <CalendarIcon className="w-4 h-4" />
                    <span>{item.deliveryDate}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <ClockIcon className="w-4 h-4" />
                    <span>{item.deliveryTime}</span>
                </div>
            </div>
           )}
           {isOutOfStock && (
                <div className="mt-1 flex flex-col sm:flex-row gap-2">
                    <Badge variant="destructive" className="items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        Sin existencias
                    </Badge>
                     <Button variant="destructive" size="sm" className="h-auto p-1.5" onClick={onRemove}>
                        <Trash2 className="w-4 h-4 mr-1" />
                        Eliminar
                    </Button>
                </div>
           )}
        </div>
      </div>
      <div className='text-right'>
        <p className="font-semibold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(itemTotal)}</p>
        <p className="text-sm text-muted-foreground">Cant: {item.quantity}</p>
      </div>
    </div>
  );
};

export default CheckoutItem;
