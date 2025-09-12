
// src/context/ProductContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import type { Product, ProductCategory, Occasion, Tag, Order, Testimonial } from '@/lib/definitions';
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
  const lastPathIsAdmin = useRef<boolean | null>(null);

  const apiFetch = async (url: string) => {
    // A simple wrapper for fetch that can be replaced with the one from AuthContext if needed
    return fetch(url);
  };
  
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
        const homeRes = await apiFetch('/api/home');
        const homeData = await handleApiResponse(homeRes);
        
        setRecommendedProducts(homeData.recommendedProducts || []);
        setCategories(homeData.categories || []);
        setOccasions(homeData.occasions || []);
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
  }, [toast, pathname]);
  
  useEffect(() => {
    const isAdminRoute = pathname.startsWith('/admin');
    if (!fetchInitiated.current || lastPathIsAdmin.current !== isAdminRoute) {
      fetchInitiated.current = true;
      lastPathIsAdmin.current = isAdminRoute;
      fetchAppData();
    }
  }, [pathname, fetchAppData]);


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
