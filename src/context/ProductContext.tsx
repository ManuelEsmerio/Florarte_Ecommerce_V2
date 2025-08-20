// src/context/ProductContext.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import type { Product, ProductCategory, Testimonial } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';

interface ProductContextType {
  products: Product[];
  categories: ProductCategory[];
  recommendedProducts: Product[];
  testimonials: Testimonial[];
  isLoading: boolean;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const fetchInitiated = useRef(false);

  const fetchAppData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch all initial data in one go
      const [productsRes, homeRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/home')
      ]);
      
      if (!productsRes.ok || !homeRes.ok) throw new Error('Failed to fetch initial app data');

      const productsData = await productsRes.json();
      const homeData = await homeRes.json();
      
      setProducts(productsData.data.products || []);
      setCategories(homeData.data.categories || []);
      setRecommendedProducts(homeData.data.recommendedProducts || []);
      setTestimonials(homeData.data.testimonials || []);

    } catch (error) {
      toast({
        title: "Error al cargar datos de la tienda",
        description: "No se pudieron obtener los datos iniciales. Por favor, recarga la página.",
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
        fetchAppData();
    }
  }, [fetchAppData]);

  return (
    <ProductContext.Provider value={{ products, categories, recommendedProducts, testimonials, isLoading }}>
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
