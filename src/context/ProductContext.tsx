// src/context/ProductContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import type { Product, ProductCategory, Occasion, Tag, Order, Testimonial } from '@/lib/definitions';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';

interface ProductContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: ProductCategory[];
  setCategories: React.Dispatch<React.SetStateAction<ProductCategory[]>>;
  occasions: Occasion[];
  setOccasions: React.Dispatch<React.SetStateAction<Occasion[]>>;
  tags: Tag[];
  setTags: React.Dispatch<React.SetStateAction<Tag[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  recommendedProducts: Product[];
  testimonials: Testimonial[];
  isLoading: boolean;
  fetchAppData: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const { apiFetch } = useAuth();
  const { toast } = useToast();
  const pathname = usePathname();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fetchInitiated = useRef(false);

  const fetchAppData = useCallback(async () => {
    setIsLoading(true);
    const isAdminRoute = pathname.startsWith('/admin');

    try {
      if (isAdminRoute) {
        // Admin-specific data fetching
        const [productsRes, ordersRes] = await Promise.all([
            apiFetch('/api/admin/products'),
            apiFetch('/api/admin/orders?search=&status='),
        ]);
        
        const productsData = await handleApiResponse(productsRes);
        const ordersData = await handleApiResponse(ordersRes);

        setProducts(productsData.products || []);
        setCategories(productsData.categories || []);
        setOccasions(productsData.occasions || []);
        setTags(productsData.tags || []);
        setOrders(ordersData || []);

      } else {
        // Public data fetching from a single, comprehensive endpoint
        const homeRes = await fetch('/api/home');
        const homeData = await handleApiResponse(homeRes);
        
        setProducts(homeData.recommendedProducts || []); // Initially, only recommended are needed. Others load on demand.
        setCategories(homeData.categories || []);
        setOccasions(homeData.occasions || []);
        setRecommendedProducts(homeData.recommendedProducts || []);
        setTestimonials(homeData.testimonials || []);
      }
    } catch (error: any) {
      toast({
        title: "Error al cargar datos",
        description: error.message || "No se pudieron obtener los datos necesarios.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast, pathname]);
  
  useEffect(() => {
    // Si no ha iniciado, o si la ruta cambió a/desde admin, recarga datos.
    if (!fetchInitiated.current || (fetchInitiated.current && pathname.startsWith('/admin') !== (window as any).__isAdminRoute)) {
        fetchInitiated.current = true;
        (window as any).__isAdminRoute = pathname.startsWith('/admin');
        fetchAppData();
    }
  }, [fetchAppData, pathname]);


  const value: ProductContextType = {
    products,
    setProducts,
    categories,
    setCategories,
    occasions,
    setOccasions,
    tags,
    setTags,
    orders,
    setOrders,
    recommendedProducts,
    testimonials,
    isLoading,
    fetchAppData
  };

  return (
    <ProductContext.Provider value={value}>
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
