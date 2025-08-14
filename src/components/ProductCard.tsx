
// src/components/ProductCard.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/lib/definitions';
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
  product: Product;
  index?: number;
  onQuickViewOpen?: (product: Product) => void;
  variant?: 'default' | 'compact';
}

export function ProductCard({ product, index = 0, onQuickViewOpen, variant = 'default' }: ProductCardProps) {
  const { toast } = useToast();
  const { toggleWishlist, wishlist } = useAuth();
  const isProductInWishlist = wishlist.some(item => item.id === product.id);
  const pressTimer = useRef<NodeJS.Timeout>();

  const isCompact = variant === 'compact';

  // --- FIX START: Logic to determine the correct price to display ---
  let displayPrice: number;
  let displaySalePrice: number | null = null;
  let pricePrefix = '';

  if (product.has_variants && product.variants && product.variants.length > 0) {
    // If it has variants, use the price of the first variant as the base display price
    const firstVariant = product.variants[0];
    displayPrice = firstVariant.price;
    displaySalePrice = firstVariant.sale_price ?? null;
    pricePrefix = 'Desde ';
  } else {
    // Otherwise, use the product's own price
    displayPrice = product.price;
    displaySalePrice = product.sale_price ?? null;
  }

  const priceAsNumber = parseFloat(displayPrice as any);
  const salePriceAsNumber = displaySalePrice ? parseFloat(displaySalePrice as any) : null;
  const hasSale = salePriceAsNumber !== null && salePriceAsNumber < priceAsNumber;
  // --- FIX END ---

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id, product);
    toast({
        title: isProductInWishlist ? 'Eliminado de la wishlist' : 'Añadido a la wishlist',
        description: `${product.name} ha sido ${isProductInWishlist ? 'eliminado de' : 'añadido a'} tu lista de deseos.`,
        action: <ToastAction altText="Ver Wishlist" asChild><Link href="/wishlist">Ver Wishlist</Link></ToastAction>,
    })
  }

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickViewOpen?.(product);
  }

  // On mobile, a long press (500ms) will trigger the quick view.
  const handlePressStart = (e: React.TouchEvent | React.MouseEvent) => {
    if ('touches' in e) { // Touch event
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
    : [{ src: product.image, alt: product.name }];

  const tagToDisplay = hasSale ? 'Oferta' : (product.tags?.[0] || null);
  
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
            "overflow-hidden rounded-lg shadow-sm transition-all duration-300 group flex flex-col animate-fade-in-up"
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
                    <CarouselItem key={idx}>
                         <Link href={`/products/${product.slug}`} passHref>
                            <div className="aspect-square w-full h-full relative">
                                <Image
                                    src={image.src}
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
                    "absolute top-3 left-3 z-10 h-12 w-12 flex flex-col items-center justify-center rounded-full text-xs font-bold leading-tight shadow-md",
                    getTagColorClass(tagToDisplay)
                  )}
                >
                  {tagToDisplay.includes(' ') ? (
                    <>
                      <span>{tagToDisplay.split(' ')[0]}</span>
                      <span>{tagToDisplay.split(' ')[1]}</span>
                    </>
                  ) : (
                    tagToDisplay
                  )}
                </div>
            )}

            <Button 
                variant="ghost" 
                size="icon"
                onClick={handleWishlistToggle}
                aria-label="Añadir a la lista de deseos"
                className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-background/80 text-foreground backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-background"
            >
                <Heart className={cn("h-5 w-5 transition-colors", isProductInWishlist && "fill-primary text-primary")} />
            </Button>
             <Button 
                variant="secondary" 
                size="icon"
                className="absolute bottom-3 right-3 z-10 h-8 w-8 rounded-full bg-primary/80 text-primary-foreground backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-primary"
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
        <div className="flex flex-col mt-2">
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
