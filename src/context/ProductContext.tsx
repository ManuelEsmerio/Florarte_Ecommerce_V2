// src/context/ProductContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import type { Product, ProductCategory, Occasion, Tag, Order, Testimonial } from '@/lib/definitions';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';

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
  const { apiFetch, loading: authLoading } = useAuth();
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
        // Public data fetching
        const [homeRes, productsRes] = await Promise.all([
          apiFetch('/api/home'),
          apiFetch('/api/products')
        ]);
        
        const homeData = await handleApiResponse(homeRes);
        const productsData = await handleApiResponse(productsRes);
        
        setProducts(productsData.products || []);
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
  }, [toast, pathname, apiFetch]);
  
  useEffect(() => {
    const isAdminRoute = pathname.startsWith('/admin');
    
    // We wait for auth to be resolved before fetching data.
    if (!authLoading && (!fetchInitiated.current || lastPathIsAdmin.current !== isAdminRoute)) {
        // For admin routes, fetch data on every navigation that crosses the admin boundary
        if(isAdminRoute) {
            fetchInitiated.current = true;
            lastPathIsAdmin.current = isAdminRoute;
            fetchAppData();
        } else {
            // For public routes, we only fetch once per session
             if(!fetchInitiated.current) {
                fetchInitiated.current = true;
                lastPathIsAdmin.current = isAdminRoute;
                fetchAppData();
             }
        }
    }
  }, [pathname, fetchAppData, authLoading]);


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
