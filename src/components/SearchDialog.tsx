
'use client';

import { useState, useEffect, useCallback } from 'react';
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
import { Product } from '@/lib/definitions';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from './ui/badge';
import { useDebounce } from '@/hooks/use-debounce';
import { useProductContext } from '@/context/ProductContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import QuickView from './QuickView';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from './ui/tooltip';

export function SearchDialog() {
  const { products: contextProducts, isLoading: isContextLoading, fetchAppData } = useProductContext();
  const { cart, addToCart, removeFromCartByProductId, isAddingToCart } = useCart();
  const { toast } = useToast();
  const [allProducts, setAllProducts] = useState<Product[]>(contextProducts);
  const [isOpen, setIsOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [processingProductId, setProcessingProductId] = useState<number | null>(null);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    if (isOpen && !isContextLoading && contextProducts.length === 0) {
      fetchAppData();
    }
    setAllProducts(contextProducts);
  }, [isOpen, contextProducts, isContextLoading, fetchAppData]);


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
  
  const handleCartAction = async (product: Product) => {
    setProcessingProductId(product.id);
    if (isProductInCart(product.id)) {
        if (removeFromCartByProductId) {
            await removeFromCartByProductId(product.id);
            toast({ title: 'Producto eliminado', description: `${product.name} ha sido eliminado de tu carrito.`});
        }
    } else {
        if (product.has_variants) {
          handleQuickView(product);
        } else if (addToCart) {
           await addToCart({ product, quantity: 1 });
        }
    }
    setProcessingProductId(null);
  };

  const isProductInCart = (productId: number) => {
    return cart.some(item => item.id === productId);
  };

  const filterProducts = useCallback((term: string) => {
    if (term.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const lowercasedTerm = term.toLowerCase();

    const filtered = allProducts.filter(p => {
        const nameMatch = p.name.toLowerCase().includes(lowercasedTerm);
        const codeMatch = p.code.toLowerCase().includes(lowercasedTerm);
        const tagMatch = p.tags?.some(tag => tag.name.toLowerCase().includes(lowercasedTerm));
        const variantMatch = p.variants?.some(v => v.name.toLowerCase().includes(lowercasedTerm) || v.code?.toLowerCase().includes(lowercasedTerm));
        
        return nameMatch || codeMatch || tagMatch || variantMatch;
    });

    setResults(filtered);
    setIsSearching(false);
  }, [allProducts]);

  useEffect(() => {
    filterProducts(debouncedSearchTerm);
  }, [debouncedSearchTerm, filterProducts]);
  
  const renderPrice = (product: Product) => {
    if (product.has_variants && product.variants && product.variants.length > 0) {
      const prices = product.variants.map(v => v.sale_price ?? v.price);
      const minPrice = Math.min(...prices);
      return (
        <p className="font-bold text-base text-primary">
            Desde {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(minPrice)}
        </p>
      );
    }
    
    if (product.sale_price) {
      return (
        <div className='flex items-baseline gap-2'>
          <p className="font-bold text-base text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.sale_price)}</p>
          <p className="text-sm text-muted-foreground line-through">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.price)}</p>
        </div>
      );
    }

    return (
      <p className="font-bold text-base text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.price)}</p>
    );
  };

  const getProductImage = (product: Product): string => {
    if (product.image && product.image !== '/placehold.webp') {
      return product.image;
    }
    if (product.images && product.images.length > 0) {
      return product.images[0].src;
    }
    if (product.variants && product.variants.length > 0 && product.variants[0].images && product.variants[0].images.length > 0) {
      return product.variants[0].images[0].src;
    }
    return '/placehold.webp'; // Fallback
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
              disabled={isContextLoading}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {isSearching || isContextLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : <Search className="h-5 w-5 text-muted-foreground" />}
            </div>
          </div>
          <div className="mt-4 max-h-[60vh] overflow-y-auto">
            {results.length > 0 ? (
              <div className="space-y-2">
                <TooltipProvider>
                {results.map((product) => {
                  const inCart = isProductInCart(product.id);
                  const isProcessing = processingProductId === product.id;
                  const imageUrl = getProductImage(product);
                  return (
                    <div
                      key={product.slug}
                      className="flex items-center gap-4 p-2 rounded-lg hover:bg-secondary transition-colors group"
                    >
                      <Link href={`/products/${product.slug}`} onClick={() => setIsOpen(false)} className="flex-shrink-0">
                        <Image
                          src={imageUrl}
                          alt={product.name}
                          width={64}
                          height={64}
                          className="rounded-md object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${product.slug}`} onClick={() => setIsOpen(false)}>
                          <p className="font-semibold truncate">{product.name}</p>
                          <p className="text-xs text-muted-foreground font-mono group-hover:text-secondary-foreground/80">{product.code}</p>
                        </Link>
                        <div className="group-hover:text-primary transition-colors">
                           {renderPrice(product)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuickView(product)}>
                                      <Eye className="h-4 w-4" />
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>Vista Rápida</p></TooltipContent>
                          </Tooltip>
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCartAction(product)} disabled={isProcessing}>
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
