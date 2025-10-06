// src/components/AddedToCartModal.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { CheckCircle, Eye, PlusCircle } from 'lucide-react';
import Image from 'next/image';
import type { CartItem, Product } from '@/lib/definitions';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import Link from 'next/link';
import { useState, useMemo, useEffect } from 'react';
import { ComplementQuickView } from './ComplementQuickView';
import { ComplementCard, ComplementCardSkeleton } from './ComplementCard';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { Separator } from './ui/separator';
import { ComplementCategoryModal } from './ComplementCategoryModal';

interface AddedToCartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: CartItem;
}

export function AddedToCartModal({
  isOpen,
  onOpenChange,
  product,
}: AddedToCartModalProps) {
  const router = useRouter();
  const [complementProducts, setComplementProducts] = useState<Product[]>([]);
  const [isLoadingComplements, setIsLoadingComplements] = useState(true);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);

  useEffect(() => {
    const fetchComplements = async () => {
        if (isOpen && product) {
            setIsLoadingComplements(true);
            try {
                const res = await fetch(`/api/products/${product.slug}/complements`);
                const data = await handleApiResponse(res);
                setComplementProducts(data.complements || []);
            } catch (error) {
                console.error("Failed to fetch complements:", error);
                setComplementProducts([]);
            } finally {
                setIsLoadingComplements(false);
            }
        }
    };
    fetchComplements();
  }, [isOpen, product]);


  const handleGoToCart = () => {
    onOpenChange(false);
    router.push('/cart');
  };

  const handleContinueShopping = () => {
    onOpenChange(false);
  };
  
  const handleOpenQuickView = (complement: Product) => {
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  };
  
  const imageToShow = useMemo(() => {
    if (product.customPhotoUrl) return product.customPhotoUrl;
    if (product.variants && product.variants.length > 0 && product.variants[0].images && product.variants[0].images.length > 0) {
      return product.variants[0].images[0].src;
    }
    if (product.images && product.images.length > 0) {
      return product.images[0].src;
    }
    return product.image || '/placehold.webp';
  }, [product]);

  const productName = useMemo(() => {
    const hasCustomPhoto = !!product.customPhotoUrl;
    if (hasCustomPhoto) {
      return `${product.name} (con mini foto)`;
    }
    return product.name;
  }, [product.name, product.customPhotoUrl]);


  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-3xl" 
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle className="sr-only">Producto agregado al carrito</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-6">
            <div className="flex items-center gap-4">
               <div className="relative h-24 w-24 flex-shrink-0">
                  <Image
                    src={imageToShow}
                    alt={product.name}
                    fill
                    className="rounded-md object-cover"
                  />
               </div>
               <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <h3 className="text-lg font-bold">Agregaste al carrito</h3>
                  </div>
                  <p className="text-muted-foreground">{productName}</p>
               </div>
            </div>

            <Separator />

            <div className="relative">
              <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Complementa tu regalo</h3>
                  <Button variant="link" onClick={() => setIsCategoryModalOpen(true)}>Ver más</Button>
              </div>
              
              <Carousel
                opts={{ align: "start", loop: false }}
                className="w-full"
              >
                <CarouselContent className="-ml-4">
                  {isLoadingComplements
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <CarouselItem key={i} className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                          <ComplementCardSkeleton />
                        </CarouselItem>
                      ))
                    : complementProducts.map(complement => (
                        <CarouselItem key={complement.id} className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                          <ComplementCard
                            complement={complement}
                            parentCartItemId={product.cartItemId}
                            onQuickView={() => handleOpenQuickView(complement)}
                          />
                        </CarouselItem>
                      ))}
                </CarouselContent>
                <CarouselPrevious className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
                <CarouselNext className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
              </Carousel>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleContinueShopping} className="w-full sm:w-auto">Seguir explorando</Button>
            <Button onClick={handleGoToCart} className="w-full sm:w-auto">Ir al carrito</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {activeComplement && (
        <ComplementQuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            complement={activeComplement}
            parentCartItemId={product.cartItemId}
        />
     )}

     <ComplementCategoryModal 
        isOpen={isCategoryModalOpen}
        onOpenChange={setIsCategoryModalOpen}
        parentCartItemId={product.cartItemId}
     />
    </>
  );
}
