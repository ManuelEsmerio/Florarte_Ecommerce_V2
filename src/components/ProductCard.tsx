
// src/components/ProductCard.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product, ProductRow } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { Heart, Eye, Zap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useRef } from 'react';

interface ProductCardProps {
  product: ProductRow;
  index?: number;
  onQuickViewOpen?: (product: ProductRow) => void;
  variant?: 'default' | 'compact';
}

export function ProductCard({ product, index = 0, onQuickViewOpen, variant = 'default' }: ProductCardProps) {
  const { toast } = useToast();
  const { toggleWishlist, wishlist } = useAuth();
  const isProductInWishlist = wishlist.some(item => item.id === product.id);
  const pressTimer = useRef<NodeJS.Timeout>();

  const isCompact = variant === 'compact';

  let displayPrice: number;
  let displaySalePrice: number | null = null;
  let pricePrefix = '';

  if (product.has_variants && product.variants && product.variants.length > 0) {
    const firstVariant = product.variants[0];
    displayPrice = firstVariant.price;
    displaySalePrice = firstVariant.sale_price ?? null;
    pricePrefix = 'Desde ';
  } else {
    displayPrice = product.price;
    displaySalePrice = product.sale_price ?? null;
  }

  const priceAsNumber = parseFloat(displayPrice as any);
  const salePriceAsNumber = displaySalePrice ? parseFloat(displaySalePrice as any) : null;
  const hasSale = salePriceAsNumber !== null && salePriceAsNumber < priceAsNumber;

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await toggleWishlist(product.id, product);
    
    if (result.success) {
      toast({
          title: result.type === 'added' ? 'Añadido a la wishlist' : 'Eliminado de la wishlist',
          description: `${product.name} ha sido ${result.type === 'added' ? 'añadido a' : 'eliminado de'} tu lista de deseos.`,
          action: <ToastAction altText="Ver Wishlist" asChild><Link href="/wishlist">Ver Wishlist</Link></ToastAction>,
      })
    }
  }

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickViewOpen?.(product);
  }

  const handlePressStart = (e: React.TouchEvent | React.MouseEvent) => {
    if ('touches' in e) { 
        pressTimer.current = setTimeout(() => {
            onQuickViewOpen?.(product);
        }, 500);
    }
  };

  const handlePressEnd = () => {
    clearTimeout(pressTimer.current);
  };
  
  const productImages = product.images && product.images.length > 0 
    ? product.images 
    : [{ src: product.image, alt: product.name, is_primary: true }];

  const tagToDisplay = hasSale ? 'Oferta' : (product.tags?.[0]?.name || null);
  
  const getTagColorClass = (tag: string | null): string => {
    if (!tag) return 'bg-secondary text-secondary-foreground';
    switch (tag.toLowerCase()) {
      case 'oferta':
        return 'bg-destructive text-destructive-foreground';
      case 'nuevo':
        return 'bg-blue-500 text-white';
      case 'más vendido':
        return 'bg-yellow-400 text-black';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <Card 
        className={cn(
            "overflow-hidden rounded-lg shadow-sm transition-all duration-300 group flex flex-col h-full animate-fade-in-up"
        )}
        style={{ animationDelay: `${index * 100}ms` }}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onContextMenu={(e) => e.preventDefault()}
    >
        <div className="overflow-hidden relative">
            <Carousel className="w-full" opts={{ loop: productImages.length > 1 }}>
                <CarouselContent>
                {productImages.map((image, idx) => (
                    <CarouselItem key={image?.id || idx}>
                         <Link href={`/products/${product.slug}`} passHref>
                            <div className="aspect-square w-full h-full relative">
                                <Image
                                    src={image.src || 'https://placehold.co/400x400.png'}
                                    alt={image.alt}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>
                        </Link>
                    </CarouselItem>
                ))}
                </CarouselContent>
                {productImages.length > 1 && !isCompact && (
                    <>
                        <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </>
                )}
            </Carousel>

            {tagToDisplay && !isCompact && (
                <div
                  className={cn(
                    "absolute top-3 left-3 z-10 flex h-auto min-h-[3rem] w-auto min-w-[3rem] flex-col items-center justify-center rounded-full px-2 py-1 text-center text-xs font-bold leading-tight shadow-md",
                    getTagColorClass(tagToDisplay)
                  )}
                >
                  {tagToDisplay.includes(' ') ? (
                    <>
                      <span>{tagToDisplay.split(' ')[0]}</span>
                      <span>{tagToDisplay.split(' ')[1]}</span>
                    </>
                  ) : (
                    <span>{tagToDisplay}</span>
                  )}
                </div>
            )}

            <Button 
                variant="ghost" 
                size="icon"
                onClick={handleWishlistToggle}
                aria-label="Añadir a la lista de deseos"
                className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-white/90 text-slate-600 shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:text-primary"
            >
                <Heart className={cn("h-5 w-5 transition-colors", isProductInWishlist && "fill-primary text-primary")} />
            </Button>
             <Button 
                variant="secondary" 
                size="icon"
                className="absolute bottom-3 right-3 z-10 h-9 w-9 rounded-full bg-primary text-white shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary hover:scale-110 active:scale-95"
                onClick={handleQuickViewClick}
                aria-label="Vista Rápida"
            >
                <Eye className="h-5 w-5" />
            </Button>
        </div>
      <CardContent className={cn("flex-grow flex flex-col", isCompact ? 'p-3' : 'p-4')}>
        <h3 className={cn("font-bold truncate flex-grow", isCompact ? 'text-base' : 'text-lg')}>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="flex flex-col justify-end mt-2 min-h-[3rem]">
            {hasSale && salePriceAsNumber ? (
                <>
                <p className={cn("font-bold text-primary", isCompact ? 'text-lg' : 'text-xl')}>
                    {pricePrefix}${salePriceAsNumber.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">MXN</span>
                </p>
                <p className="text-sm line-through text-muted-foreground">
                    ${priceAsNumber.toFixed(2)}
                </p>
                </>
            ) : (
                <p className={cn("font-bold text-primary", isCompact ? 'text-lg' : 'text-xl')}>
                    {pricePrefix}${priceAsNumber.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">MXN</span>
                </p>
            )}
        </div>
        {!isCompact && (
            <div className="mt-2 h-6 flex items-center">
                <Badge variant="outline" className="font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-green-600 border-green-500/50">
                    <Zap className="h-3 w-3 mr-1.5" />
                    Entrega todos los días
                </Badge>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
