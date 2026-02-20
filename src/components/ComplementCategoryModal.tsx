
// src/components/ComplementCategoryModal.tsx
'use client';

import React, { useCallback, useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import type { ProductCategory, Product } from '@/lib/definitions';
import { 
  Gift, 
  Heart, 
  Loader2, 
  Wind, 
  Wine,
  Package,
  X,
  Minus,
  Plus,
  ChevronRight,
  PlusCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useCart } from '@/context/CartContext';

interface ComplementCategoryModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  parentCartItemId?: string;
}

const categoryIcons: { [key: string]: React.ElementType } = {
    'globos': Wind,
    'peluches': Heart,
    'chocolates-dulces': Gift,
    'vinos-licores': Wine,
    'complementos': Package,
    'cajas-decorativas': Package,
};

export function ComplementCategoryModal({
  isOpen,
  onOpenChange,
  parentCartItemId
}: ComplementCategoryModalProps) {
  const { cart, toggleComplement, isTogglingComplement, updatingItemId, updateQuantity } = useCart();
  const { toast } = useToast();
  
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(null);
  const [productsByCategory, setProductsByCategory] = useState<Record<string, Product[]>>({});
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  // Totales de complementos seleccionados
  const selectedComplements = useMemo(() => {
    return cart.filter(item => item.isComplement);
  }, [cart]);

  const complementsTotal = useMemo(() => {
    return selectedComplements.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [selectedComplements]);

  // Cargar categorías al abrir
  useEffect(() => {
    const fetchCategories = async () => {
      if (isOpen && categories.length === 0) {
        setIsLoadingCategories(true);
        try {
          const res = await fetch('/api/categories');
          const allCats = await handleApiResponse(res, []);
          
          const parent = allCats.find((c: ProductCategory) => c.slug === 'complementos');
          if (parent) {
            const subs = allCats.filter((c: ProductCategory) => c.parent_id === parent.id);
            setCategories(subs);
            if (subs.length > 0) setActiveCategorySlug(subs[0].slug);
          }
        } catch (error) {
          console.error("Failed to fetch categories", error);
        } finally {
          setIsLoadingCategories(false);
        }
      }
    };
    fetchCategories();
  }, [isOpen, categories.length]);

  // Cargar productos cuando cambia la categoría activa
  useEffect(() => {
    const fetchProducts = async () => {
      if (activeCategorySlug && !productsByCategory[activeCategorySlug]) {
        setIsLoadingProducts(true);
        try {
          const res = await fetch(`/api/products?category=${activeCategorySlug}`);
          const data = await handleApiResponse(res);
          setProductsByCategory(prev => ({
            ...prev,
            [activeCategorySlug]: data.products || []
          }));
        } catch (error) {
          console.error("Failed to fetch products", error);
        } finally {
          setIsLoadingProducts(false);
        }
      }
    };
    if (isOpen) fetchProducts();
  }, [activeCategorySlug, isOpen, productsByCategory]);

  const activeProducts = useMemo(() => {
    return activeCategorySlug ? productsByCategory[activeCategorySlug] || [] : [];
  }, [activeCategorySlug, productsByCategory]);

  const getCartItem = (productId: number) => {
    return cart.find(item => 
        item.id === productId && 
        item.isComplement && 
        (parentCartItemId ? item.parentCartItemId?.toString() === parentCartItemId : true)
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-5xl p-0 overflow-hidden border-none shadow-2xl rounded-3xl bg-background dark:bg-[#121212] flex flex-col h-[90vh] md:h-[80vh]"
        onPointerDownOutside={(e) => e.preventDefault()}
        hideCloseButton={true}
      >
        {/* Header */}
        <DialogHeader className="px-8 py-6 border-b border-gray-200 dark:border-white/5 flex flex-row items-center justify-center relative shrink-0">
          <DialogTitle className="font-headline text-2xl md:text-4xl text-gray-900 dark:text-white text-center w-full">
            Complementa tu Regalo
          </DialogTitle>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onOpenChange(false)}
            className="absolute right-6 top-6 rounded-full text-slate-400 dark:text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-white/10 transition-all duration-300 h-10 w-10"
          >
            <X className="h-6 w-6" />
          </Button>
        </DialogHeader>
        
        {/* Main Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Navigation */}
          <div className="w-1/3 border-r border-gray-200 dark:border-white/5 p-4 overflow-y-auto custom-scrollbar">
            <nav className="space-y-3">
              {isLoadingCategories ? (
                  Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-16 w-full bg-muted animate-pulse rounded-2xl" />
                  ))
              ) : (
                  categories.map((category) => {
                      const Icon = categoryIcons[category.slug] || Package;
                      const isActive = activeCategorySlug === category.slug;
                      return (
                          <button 
                              key={category.id}
                              onClick={() => setActiveCategorySlug(category.slug)}
                              className={cn(
                                  "w-full flex items-center gap-4 p-4 rounded-2xl transition-all group",
                                  isActive 
                                      ? "bg-primary/10 border border-primary/20 pink-glow" 
                                      : "bg-transparent border border-transparent hover:bg-gray-100 dark:hover:bg-white/5"
                              )}
                          >
                              <Icon className={cn(
                                  "h-6 w-6 transition-all",
                                  isActive ? "text-primary scale-110" : "text-primary/60"
                              )} />
                              <div className="text-left hidden sm:block">
                                  <span className={cn(
                                      "block font-medium truncate",
                                      isActive ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400"
                                  )}>
                                      {category.name}
                                  </span>
                              </div>
                              <ChevronRight className={cn(
                                  "ml-auto h-4 w-4 transition-all",
                                  isActive ? "text-primary" : "text-gray-400"
                              )} />
                          </button>
                      )
                  })
              )}
            </nav>
          </div>

          {/* Product Grid Area */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-gray-50/50 dark:bg-white/[0.02]">
            {isLoadingProducts ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeProducts.map((complement) => {
                        const cartItem = getCartItem(complement.id);
                        const isUpdating = updatingItemId === `comp-${complement.id}`;
                        
                        return (
                            <div 
                                key={complement.id}
                                className="bg-white dark:bg-white/5 rounded-2xl p-4 border border-gray-100 dark:border-white/10 hover:border-primary/50 transition-all flex flex-col group shadow-sm"
                            >
                                <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-gray-100 dark:bg-gray-800">
                                    <Image
                                        src={complement.image || '/placehold.webp'}
                                        alt={complement.name}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>
                                <div className="flex flex-col flex-1">
                                    <h3 className="text-gray-900 dark:text-white font-medium mb-1 line-clamp-1">{complement.name}</h3>
                                    <p className="text-primary font-bold mb-4">{formatCurrency(complement.price)}</p>
                                    
                                    {cartItem ? (
                                        <div className="mt-auto flex items-center justify-between bg-primary/10 rounded-xl px-2 py-1">
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-primary hover:bg-primary hover:text-white rounded-lg transition-colors"
                                                onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity - 1)}
                                                disabled={isTogglingComplement}
                                            >
                                                <Minus className="h-4 w-4" />
                                            </Button>
                                            <span className="font-bold text-gray-900 dark:text-white">{cartItem.quantity}</span>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-primary hover:bg-primary hover:text-white rounded-lg transition-colors"
                                                onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity + 1)}
                                                disabled={isTogglingComplement}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button
                                            className="mt-auto w-full py-2.5 rounded-xl border-2 border-primary text-primary bg-transparent font-semibold hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2"
                                            onClick={() => toggleComplement(complement, parentCartItemId)}
                                            disabled={isTogglingComplement}
                                        >
                                            {isUpdating ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <PlusCircle className="h-5 w-5" />
                                                    Agregar
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
          </div>
        </div>
       
        {/* Footer */}
        <div className="px-8 py-6 bg-gray-50 dark:bg-white/[0.02] border-t border-gray-200 dark:border-white/5 flex items-center justify-between shrink-0">
          <div className="hidden md:block">
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Artículos seleccionados: <span className="text-gray-900 dark:text-white font-semibold">{selectedComplements.length}</span>
            </p>
            <p className="text-xs text-gray-400">Total adicionales: <span className="text-primary font-bold">{formatCurrency(complementsTotal)}</span></p>
          </div>
          <Button 
            onClick={() => onOpenChange(false)} 
            className="w-full md:w-auto px-12 py-3.5 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/25"
          >
            Listo
          </Button>
        </div>
      </DialogContent>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 45, 117, 0.2);
            border-radius: 10px;
        }
        .pink-glow {
            box-shadow: 0 0 15px rgba(255, 45, 117, 0.15);
        }
      `}</style>
    </Dialog>
  );
}
