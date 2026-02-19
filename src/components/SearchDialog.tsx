
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, PlusCircle, Eye, ShoppingBag, CircleMinus, X, ArrowRight } from 'lucide-react';
import { Product, ProductVariant, ProductRow } from '@/lib/definitions';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from './ui/badge';
import { useDebounce } from '@/hooks/use-debounce';
import { handleApiResponse } from '@/utils/handleApiResponse';
import QuickView from './QuickView';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { Skeleton } from './ui/skeleton';
import { useAuth } from '@/context/AuthContext';

type SearchResult = Product & {
  isVariant?: boolean;
  variantName?: string;
  variantId?: number;
};

const SearchResultItemSkeleton = () => (
    <div className="flex items-center gap-4 p-3 border-b border-border/50 animate-pulse">
      <Skeleton className="h-16 w-16 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4 rounded-md" />
        <div className='flex gap-2'><Skeleton className="h-3 w-16 rounded-md" /><Skeleton className="h-3 w-12 rounded-md" /></div>
      </div>
      <Skeleton className="h-8 w-8 rounded-full" />
    </div>
  );

export function SearchDialog() {
  const { cart, addToCart, removeFromCartByProductId } = useCart();
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [processingProductId, setProcessingProductId] = useState<string | null>(null);
  
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    const fetchProducts = async () => {
      if (isOpen && allProducts.length === 0 && !isLoadingProducts) {
        setIsLoadingProducts(true);
        try {
          const res = await apiFetch('/api/products?all=true');
          const data = await handleApiResponse(res);
          setAllProducts(data.products || []);
        } catch (error) {
          console.error("Error fetching products for search:", error);
        } finally {
          setIsLoadingProducts(false);
        }
      }
    };
    fetchProducts();
  }, [isOpen, allProducts.length, isLoadingProducts, apiFetch]);


  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setResults([]);
    }
  }, [isOpen]);

  const handleQuickView = (product: ProductRow) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };
  
  const handleCartAction = async (item: SearchResult) => {
    const processingId = item.isVariant ? `${item.id}-${item.variantId}` : `${item.id}`;
    setProcessingProductId(processingId);

    const productInContext = allProducts.find(p => p.id === item.id);
    if (!productInContext) return;

    if (isProductInCart(item.id, item.variantId)) {
        if (item.has_variants) {
            handleQuickView(productInContext as any);
        } else if (removeFromCartByProductId) {
            await removeFromCartByProductId(item.id);
            toast({ title: 'Producto eliminado' });
        }
    } else {
        if (item.has_variants) {
          handleQuickView(productInContext as any);
        } else if (addToCart) {
           await addToCart({ product: item, quantity: 1 });
        }
    }
    setProcessingProductId(null);
  };

  const isProductInCart = (productId: number, variantId?: number) => {
    return cart.some(item => 
        item.id === productId && 
        (variantId ? item.variantId === variantId : true)
    );
  };
  
  const searchableItems = useMemo((): SearchResult[] => {
    if (isLoadingProducts) return [];
    
    return allProducts.flatMap(p => {
        if (p.has_variants && p.variants && p.variants.length > 0) {
            return p.variants.map(v => ({
                ...p,
                id: p.id,
                variantId: v.id,
                isVariant: true,
                name: `${p.name} (${v.name})`,
                variantName: v.name,
                price: v.price,
                sale_price: v.sale_price,
                code: v.code || 'N/A',
                stock: v.stock,
                image: v.images?.[0]?.src || p.image || '/placehold.webp',
                images: v.images,
            }));
        }
        return { ...p, isVariant: false };
    });
  }, [allProducts, isLoadingProducts]);

  const filterProducts = useCallback((term: string) => {
    if (term.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const lowercasedTerm = term.toLowerCase();

    const filtered = searchableItems.filter(item => {
        const nameMatch = item.name.toLowerCase().includes(lowercasedTerm);
        const codeMatch = item.code.toLowerCase().includes(lowercasedTerm);
        const tagMatch = item.tags?.some(tag => tag.name.toLowerCase().includes(lowercasedTerm));
        
        return nameMatch || codeMatch || tagMatch;
    });

    setResults(filtered);
    setIsSearching(false);
  }, [searchableItems]);

  useEffect(() => {
    if (isLoadingProducts) return;
    setIsSearching(true);
    const handler = setTimeout(() => {
        filterProducts(debouncedSearchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [debouncedSearchTerm, filterProducts, isLoadingProducts]);
  
  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Search" className="h-10 w-10 md:h-11 md:w-11">
            <Search className="h-5 w-5 md:h-6 md:w-6" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[2rem]">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="sr-only">Buscar Productos</DialogTitle>
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                    placeholder="¿Qué flores estás buscando?"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-14 md:h-16 text-lg border-none bg-muted/50 rounded-2xl focus-visible:ring-primary/20 transition-all shadow-inner"
                    autoFocus
                />
                {searchTerm && (
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setSearchTerm('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full hover:bg-background"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                )}
            </div>
          </DialogHeader>

          <div className="px-2 py-4 max-h-[70vh] overflow-y-auto">
            {isSearching || isLoadingProducts ? (
                 <div className="space-y-1 px-4">
                    <SearchResultItemSkeleton />
                    <SearchResultItemSkeleton />
                    <SearchResultItemSkeleton />
                 </div>
            ) : results.length > 0 ? (
              <div className="space-y-1">
                {results.map((item) => {
                  const inCart = isProductInCart(item.id, item.variantId);
                  
                  return (
                    <div
                      key={item.isVariant ? `${item.slug}-${item.variantId}` : item.slug}
                      className="flex items-center gap-4 p-3 rounded-2xl hover:bg-primary/5 transition-all group"
                    >
                      <Link href={`/products/${item.slug}`} onClick={() => setIsOpen(false)} className="shrink-0">
                        <div className="relative h-16 w-16 rounded-xl overflow-hidden shadow-sm">
                            <Image
                                src={item.image || '/placehold.webp'}
                                alt={item.name}
                                fill
                                className="object-cover"
                            />
                        </div>
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.slug}`} onClick={() => setIsOpen(false)}>
                          <p className="font-bold text-sm md:text-base truncate group-hover:text-primary transition-colors">{item.name}</p>
                          <div className='flex items-center gap-2 mt-0.5'>
                            <p className="text-xs font-mono text-muted-foreground uppercase">{item.code}</p>
                            <Badge variant="secondary" className="text-[9px] h-4 py-0 px-1 bg-muted uppercase tracking-tighter">{item.category.name}</Badge>
                          </div>
                        </Link>
                        <div className="mt-1 flex items-baseline gap-2">
                           <p className="font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.sale_price ?? item.price)}</p>
                           {item.sale_price && item.sale_price < item.price && (
                               <p className="text-xs text-muted-foreground line-through opacity-60">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price)}</p>
                           )}
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-full hover:bg-primary hover:text-white"
                        onClick={() => handleQuickView(item as any)}
                      >
                        <ArrowRight className="h-5 w-5" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            ) : (
              searchTerm.length >= 2 ? (
                <div className="text-center py-16 animate-fade-in">
                    <div className="inline-flex p-4 bg-muted rounded-full mb-4">
                        <Search className="h-8 w-8 text-muted-foreground/30" />
                    </div>
                    <p className="font-bold text-lg">No encontramos nada para "{searchTerm}"</p>
                    <p className="text-sm text-muted-foreground">Prueba con palabras más simples como "rosas" o "ramos".</p>
                </div>
              ) : (
                <div className="p-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Explora por categorías</h4>
                    <div className="grid grid-cols-2 gap-3">
                        <Button variant="outline" className="h-auto py-4 rounded-2xl flex flex-col gap-2" asChild onClick={() => setIsOpen(false)}>
                            <Link href="/categories/arreglos-florales">
                                <span className="text-2xl">🎁</span>
                                <span className="font-bold text-xs uppercase tracking-tighter">Arreglos</span>
                            </Link>
                        </Button>
                        <Button variant="outline" className="h-auto py-4 rounded-2xl flex flex-col gap-2" asChild onClick={() => setIsOpen(false)}>
                            <Link href="/categories/ramos-florales">
                                <span className="text-2xl">💐</span>
                                <span className="font-bold text-xs uppercase tracking-tighter">Ramos</span>
                            </Link>
                        </Button>
                    </div>
                </div>
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
      {selectedProduct && (
        <QuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            product={selectedProduct}
        />
      )}
    </>
  );
}
