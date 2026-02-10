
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
import { Search, Loader2, PlusCircle, Eye, ShoppingBag, CircleMinus } from 'lucide-react';
import { Product, ProductVariant } from '@/lib/definitions';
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

// Creamos un tipo para los resultados de búsqueda que pueden ser productos o variantes
type SearchResult = Product & {
  isVariant?: boolean;
  variantName?: string;
  variantId?: number;
};

const SearchResultItemSkeleton = () => (
    <div className="flex items-center gap-4 p-2">
      <Skeleton className="h-16 w-16 rounded-md flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="flex items-center gap-1">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </div>
  );

export function SearchDialog() {
  const { cart, addToCart, removeFromCartByProductId, isAddingToCart } = useCart();
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [processingProductId, setProcessingProductId] = useState<string | null>(null);
  
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Carga los productos solo cuando el diálogo se abre por primera vez.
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
          toast({ title: "Error", description: "No se pudieron cargar los productos para la búsqueda.", variant: "destructive" });
        } finally {
          setIsLoadingProducts(false);
        }
      }
    };
    fetchProducts();
  }, [isOpen, allProducts.length, isLoadingProducts, apiFetch, toast]);


  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setResults([]);
    }
  }, [isOpen]);

  const handleQuickView = (product: Product) => {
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
            handleQuickView(productInContext);
        } else if (removeFromCartByProductId) {
            await removeFromCartByProductId(item.id);
            toast({ title: 'Producto eliminado', description: `${item.name} ha sido eliminado de tu carrito.`});
        }
    } else {
        if (item.has_variants) {
          handleQuickView(productInContext);
        } else if (addToCart) {
           await addToCart({ product: item, quantity: 1 });
        }
    }
    setProcessingProductId(null);
  };

  const isProductInCart = (productId: number, variantId?: number) => {
    return cart.some(item => 
        item.id === productId && 
        (variantId ? item.variants?.some(v => v.id === variantId) : true)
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
  
  const renderPrice = (item: SearchResult) => {
    const priceToShow = item.sale_price ?? item.price;
    const originalPrice = item.price;

    if (item.sale_price && item.sale_price < item.price) {
      return (
        <div className='flex items-baseline gap-2'>
          <p className="font-bold text-base text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow)}</p>
          <p className="text-sm text-muted-foreground line-through">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(originalPrice)}</p>
        </div>
      );
    }

    return (
      <p className="font-bold text-base text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow)}</p>
    );
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Search">
            <Search className="h-5 w-5" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Buscar Productos</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <Input
              placeholder="Busca por nombre, código, ocasiones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
              disabled={isLoadingProducts}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {isSearching || isLoadingProducts ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : <Search className="h-5 w-5 text-muted-foreground" />}
            </div>
          </div>
          <div className="mt-4 max-h-[60vh] overflow-y-auto">
            {isSearching || isLoadingProducts ? (
                 <div className="space-y-2">
                    <SearchResultItemSkeleton />
                    <SearchResultItemSkeleton />
                    <SearchResultItemSkeleton />
                 </div>
            ) : results.length > 0 ? (
              <div className="space-y-2">
                <TooltipProvider>
                {results.map((item) => {
                  const fullProduct = allProducts.find(p => p.id === item.id);
                  if (!fullProduct) return null;

                  const inCart = isProductInCart(item.id, item.variantId);
                  const processingId = item.isVariant ? `${item.id}-${item.variantId}` : `${item.id}`;
                  const isProcessing = processingProductId === processingId;
                  
                  return (
                    <div
                      key={item.isVariant ? `${item.slug}-${item.variantId}` : item.slug}
                      className="flex items-center gap-4 p-2 rounded-lg hover:bg-secondary transition-colors group"
                    >
                      <Link href={`/products/${item.slug}`} onClick={() => setIsOpen(false)} className="flex-shrink-0">
                        <Image
                          src={item.image || '/placehold.webp'}
                          alt={item.name}
                          width={64}
                          height={64}
                          className="rounded-md object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.slug}`} onClick={() => setIsOpen(false)}>
                          <p className="font-semibold truncate">{item.name}</p>
                          <p className="text-xs text-muted-foreground font-mono group-hover:text-secondary-foreground/80">{item.code}</p>
                        </Link>
                        <div className="group-hover:text-primary transition-colors">
                           {renderPrice(item)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuickView(fullProduct)}>
                                      <Eye className="h-4 w-4" />
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>Vista Rápida</p></TooltipContent>
                          </Tooltip>
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCartAction(item)} disabled={isProcessing}>
                                      {isProcessing ? <Loader2 className="h-4 w-4 animate-spin"/> : (inCart ? <CircleMinus className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />)}
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>{inCart ? 'Quitar del carrito' : 'Agregar al carrito'}</p></TooltipContent>
                          </Tooltip>
                      </div>
                    </div>
                  )
                })}
                </TooltipProvider>
              </div>
            ) : (
              !isSearching && searchTerm.length >= 2 && (
                <p className="text-center text-muted-foreground py-8">No se encontraron resultados para "{searchTerm}".</p>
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
