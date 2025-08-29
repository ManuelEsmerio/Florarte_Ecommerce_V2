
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
import { Search, Loader2 } from 'lucide-react';
import { Product } from '@/lib/definitions';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from './ui/badge';
import { useDebounce } from '@/hooks/use-debounce';
import { useProductContext } from '@/context/ProductContext';
import { handleApiResponse } from '@/utils/handleApiResponse';

export function SearchDialog() {
  const { products: contextProducts, isLoading: isContextLoading, fetchAppData } = useProductContext();
  const [allProducts, setAllProducts] = useState<Product[]>(contextProducts);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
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
        <p className="text-primary font-bold group-hover:text-accent-foreground">
            Desde {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(minPrice)}
        </p>
      );
    }
    
    if (product.sale_price) {
      return (
        <>
          <p className="text-primary font-bold group-hover:text-accent-foreground">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.sale_price)}</p>
          <p className="text-sm text-muted-foreground line-through group-hover:text-accent-foreground/80">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.price)}</p>
        </>
      );
    }

    return (
      <p className="text-primary font-bold group-hover:text-accent-foreground">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.price)}</p>
    );
  };

  return (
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
            <div className="space-y-4">
              {results.map((product) => (
                <Link
                  key={product.slug}
                  href={`/products/${product.slug}`}
                  className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors group"
                  onClick={() => setIsOpen(false)}
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={64}
                    height={64}
                    className="rounded-md object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground font-mono group-hover:text-accent-foreground/80">{product.code}</p>
                    <div className="flex items-baseline gap-2">
                        {renderPrice(product)}
                    </div>
                  </div>
                  {product.tags?.[0]?.name && <Badge variant="secondary">{product.tags[0].name}</Badge>}
                </Link>
              ))}
            </div>
          ) : (
            !isSearching && searchTerm.length >= 2 && (
              <p className="text-center text-muted-foreground py-8">No se encontraron resultados para "{searchTerm}".</p>
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
