

'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import type { Product, ProductCategory, Occasion, Tag, Order } from '@/lib/definitions';
import { useAuth } from './AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';

interface ProductContextType {
  products: Product[];
  categories: ProductCategory[];
  occasions: Occasion[];
  tags: Tag[];
  orders: Order[];
  isLoading: boolean;
  setTags: React.Dispatch<React.SetStateAction<Tag[]>>;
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
  const [isLoading, setIsLoading] = useState(true);
  const fetchInitiated = useRef(false);

  const fetchAppData = useCallback(async () => {
    const isAdminRoute = pathname.startsWith('/admin');
    if (!isAdminRoute) {
        setIsLoading(false);
        return;
    };

    setIsLoading(true);
    try {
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

    } catch (error: any) {
        toast({
            title: "Error al cargar datos",
            description: error.message || "No se pudieron obtener los datos para el panel.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }, [apiFetch, toast, pathname]);
  
  useEffect(() => {
    if (!fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchAppData();
    }
  }, [fetchAppData]);


  const value: ProductContextType = {
    products,
    categories,
    occasions,
    tags,
    orders,
    setTags,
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
