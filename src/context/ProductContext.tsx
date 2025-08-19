
'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import type { Product, ProductCategory } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';

interface ProductContextType {
  products: Product[];
  categories: ProductCategory[];
  isLoading: boolean;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const fetchInitiated = useRef(false);

  const fetchProductsAndCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Failed to fetch initial product data');
      const data = await response.json();
      setProducts(data.data.products || []);
      setCategories(data.data.categories || []);
    } catch (error) {
      toast({
        title: "Error al cargar datos de la tienda",
        description: "No se pudieron obtener los productos y categorías. Por favor, recarga la página.",
        variant: "destructive",
        duration: Infinity
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchProductsAndCategories();
    }
  }, [fetchProductsAndCategories]);

  return (
    <ProductContext.Provider value={{ products, categories, isLoading }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProductContext = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProductContext must be used within a ProductProvider');
  }
  return context;
};
