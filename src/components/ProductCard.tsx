
// src/components/ProductCard.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product, ProductRow } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { Heart, Eye, ShoppingCart, Percent, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/context/CartContext';
import { ToastAction } from '@/components/ui/toast';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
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
  const { addToCart, deliveryDate } = useCart();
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

  const handleAddToCartClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Si no hay fecha de entrega seleccionada, abrimos la vista rápida para que la elijan
    if (!deliveryDate || deliveryDate.includes('No especificada')) {
        onQuickViewOpen?.(product);
        return;
    }

    // Si tiene variantes, abrimos vista rápida para que elijan una
    if (product.has_variants) {
        onQuickViewOpen?.(product);
        return;
    }

    // Si todo está listo, agregamos directamente
    await addToCart({
        product: product as any,
        quantity: 1,
        deliveryDate: deliveryDate
    });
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

  const tagToDisplay = hasSale ? 'OFERTA' : (product.tags?.[0]?.name.toUpperCase() || null);

  return (
    <Card 
        className={cn(
            "group relative overflow-hidden rounded-[2rem] bg-white dark:bg-zinc-900/50 transition-all duration-500 hover:translate-y-[-4px] border border-transparent dark:border-white/5 shadow-xl flex flex-col h-full animate-fade-in-up"
        )}
        style={{ animationDelay: `${index * 100}ms` }}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onContextMenu={(e) => e.preventDefault()}
    >
        {/* Top Badges and Media */}
        <div className="relative h-72 overflow-hidden">
            {/* Tag - Top Left */}
            {tagToDisplay && (
                <div className="absolute top-4 left-4 z-20">
                    <span className={cn(
                        "text-[10px] font-bold tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xl border",
                        hasSale 
                            ? "bg-white/95 dark:bg-white text-slate-900 border-primary/20" 
                            : "bg-primary text-white border-transparent"
                    )}>
                        {hasSale ? <Percent className="w-3 h-3 text-primary" /> : <Sparkles className="w-3 h-3" />}
                        {tagToDisplay}
                    </span>
                </div>
            )}

            {/* Heart Button - Top Right - Always Visible */}
            <button 
                onClick={handleWishlistToggle}
                className={cn(
                    "absolute top-4 right-4 z-20 w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95 group/heart shadow-lg",
                    isProductInWishlist 
                        ? "bg-primary text-white" 
                        : "bg-white/20 dark:bg-black/20 text-white hover:bg-white/40"
                )}
                aria-label="Añadir a favoritos"
            >
                <Heart className={cn("h-5 w-5 transition-colors", isProductInWishlist && "fill-current")} />
            </button>

            {/* Quick View Button - Center/Bottom - Hover Only */}
            <button 
                onClick={handleQuickViewClick}
                className="absolute inset-0 m-auto z-10 w-12 h-12 bg-white/90 dark:bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-slate-900 dark:text-white opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 shadow-2xl hover:bg-primary hover:text-white"
                aria-label="Vista rápida"
            >
                <Eye className="h-6 w-6" />
            </button>

            {/* Image Carousel */}
            <Carousel className="w-full h-full" opts={{ loop: productImages.length > 1 }}>
                <CarouselContent className="h-full ml-0">
                {productImages.map((image, idx) => (
                    <CarouselItem key={image?.id || idx} className="pl-0 h-full">
                         <Link href={`/products/${product.slug}`} className="block h-full relative group/img">
                            <Image
                                src={image.src || '/placehold.webp'}
                                alt={image.alt || product.name}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                        </Link>
                    </CarouselItem>
                ))}
                </CarouselContent>
            </Carousel>
        </div>

        {/* Info Content */}
        <CardContent className="p-6 relative flex flex-col flex-grow">
            <Link href={`/products/${product.slug}`} className="block mb-2 pr-10">
                <h3 className="font-headline text-2xl font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors leading-tight line-clamp-2">
                    {product.name}
                </h3>
            </Link>

            <div className="mt-auto flex items-baseline gap-2">
                <span className="text-3xl font-bold text-primary tracking-tight font-sans">
                    ${(salePriceAsNumber || priceAsNumber).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">MXN</span>
                {hasSale && (
                    <span className="text-xs text-muted-foreground line-through opacity-50 ml-1">
                        ${priceAsNumber.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </span>
                )}
            </div>

            {/* Add to Cart Button - Bottom Right - Always Visible */}
            <button 
                onClick={handleAddToCartClick}
                className="absolute bottom-6 right-6 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 transition-all hover:scale-110 active:scale-95 hover:shadow-primary/50 group/add"
                aria-label="Agregar al carrito"
            >
                <ShoppingCart className="h-5 w-5" />
            </button>
        </CardContent>
    </Card>
  );
}
