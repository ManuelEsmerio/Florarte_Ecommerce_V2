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
import { CheckCircle, Gift, Loader2, PlusCircle, Check, Eye, Trash2 } from 'lucide-react';
import Image from 'next/image';
import type { CartItem, Product, ProductCategory } from '@/lib/definitions';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Card, CardContent } from './ui/card';
import Link from 'next/link';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { ComplementQuickView } from './ComplementQuickView';
import { cn } from '@/lib/utils';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { Skeleton } from './ui/skeleton';


interface AddedToCartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: CartItem;
}

const ComplementSkeleton = () => (
    <CarouselItem className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
        <Card className="flex flex-col overflow-hidden rounded-lg">
            <Skeleton className="w-full aspect-square" />
            <CardContent className="p-2 text-center flex-grow flex flex-col justify-center">
                <Skeleton className="h-5 w-3/4 mx-auto" />
                <Skeleton className="h-5 w-1/2 mx-auto mt-2" />
            </CardContent>
            <Skeleton className="h-9 w-full rounded-none rounded-b-lg" />
        </Card>
    </CarouselItem>
);

export function AddedToCartModal({
  isOpen,
  onOpenChange,
  product,
}: AddedToCartModalProps) {
  const { cart, toggleComplement, isTogglingComplement, updatingItemId } = useCart();
  const router = useRouter();
  
  const [complementProducts, setComplementProducts] = useState<Product[]>([]);
  const [isLoadingComplements, setIsLoadingComplements] = useState(true);
  const [isAllComplementsModalOpen, setIsAllComplementsModalOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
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
  
  const handleToggle = async (e: React.MouseEvent, complement: Product) => {
    e.stopPropagation();
    await toggleComplement(complement, product.cartItemId);
  }
  
  const handleOpenQuickView = (complement: Product) => {
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  };

  const isComplementSelected = (complementId: number) => {
    if (!cart || !product.cartItemId) return false;
    return cart.some(item => 
      item.id === complementId && 
      item.isComplement && 
      item.parentCartItemId?.toString() === product.cartItemId
    );
  };
  
  // Determina la imagen a mostrar
  const imageToShow = useMemo(() => {
    if (product.variants && product.variants.length > 0 && product.variants[0].images && product.variants[0].images.length > 0) {
      return product.variants[0].images[0].src;
    }
    if (product.images && product.images.length > 0) {
      return product.images[0].src;
    }
    return product.image || '/placehold.webp';
  }, [product]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-3xl" 
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-green-500" />
              <DialogTitle className="text-xl font-bold">Agregaste al carrito</DialogTitle>
            </div>
          </DialogHeader>
          <div className="py-4 space-y-6">
            <div className="flex items-center gap-4 border-b pb-4">
              <Image
                src={imageToShow}
                alt={product.name}
                width={80}
                height={80}
                className="rounded-md object-cover"
              />
              <p className="font-semibold">{product.name}</p>
            </div>

            <div className="relative">
              <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Complementa tu regalo</h3>
                  <Button variant="link" onClick={() => setIsAllComplementsModalOpen(true)}>Ver todos</Button>
              </div>
              
              <div className="mx-auto w-full">
                <Carousel opts={{ align: "start", loop: false }} className="w-full">
                    <CarouselContent className="-ml-4">
                    {isLoadingComplements ? (
                        Array.from({ length: 4 }).map((_, i) => <ComplementSkeleton key={i} />)
                    ) : (
                        complementProducts.map(complement => {
                            const isSelected = isComplementSelected(complement.id);
                            const isUpdatingThis = updatingItemId === `comp-${complement.id}`;
                            return (
                            <CarouselItem key={complement.id} className="pl-4 basis-1/2 sm:basis-1/3 lg:basis-1/4">
                                <Card 
                                    className="relative group overflow-hidden transition-all h-full flex flex-col"
                                >
                                    <CardContent className="p-0 flex-grow flex flex-col">
                                    <div className="relative" onClick={() => handleOpenQuickView(complement)}>
                                            <Image src={complement.image || '/placehold.webp'} alt={complement.name} width={150} height={150} className="w-full h-auto object-cover aspect-square cursor-pointer"/>
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Eye className="h-6 w-6 text-white"/>
                                            </div>
                                        </div>
                                    <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
                                        <p className="text-sm truncate font-medium">{complement.name}</p>
                                        <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                                    </div>
                                    <button
                                        className={cn(
                                            "w-full rounded-none rounded-b-lg transition-colors duration-200 h-9 text-sm font-medium inline-flex items-center justify-center gap-2",
                                            isSelected ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-primary text-primary-foreground hover:bg-primary/90",
                                            isUpdatingThis && "cursor-not-allowed opacity-70"
                                        )}
                                        onClick={(e) => handleToggle(e, complement)}
                                        disabled={isTogglingComplement}
                                        aria-label={isSelected ? "Quitar complemento" : "Agregar complemento"}
                                        >
                                        {isUpdatingThis ? (
                                            <Loader2 className="h-4 w-4 animate-spin"/>
                                        ) : isSelected ? (
                                            <>
                                            <Check className="h-4 w-4" />
                                            Agregado
                                            </>
                                        ) : (
                                            <>
                                            <PlusCircle className="h-4 w-4" />
                                            Agregar
                                            </>
                                        )}
                                    </button>
                                    </CardContent>
                                </Card>
                            </CarouselItem>
                        )})
                    )}
                    </CarouselContent>
                    <CarouselPrevious className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
                    <CarouselNext className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background/80" />
                </Carousel>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleContinueShopping} className="w-full sm:w-auto">Seguir explorando</Button>
            <Button onClick={handleGoToCart} className="w-full sm:w-auto">Ir al carrito</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <ComplementCategoryModal
        isOpen={isAllComplementsModalOpen}
        onOpenChange={setIsAllComplementsModalOpen}
        parentCartItemId={product.cartItemId}
      />

      {activeComplement && (
        <ComplementQuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            complement={activeComplement}
            parentCartItemId={product.cartItemId}
        />
     )}
    </>
  );
}
