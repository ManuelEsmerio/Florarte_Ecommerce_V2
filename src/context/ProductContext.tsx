
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import type { Product, ProductCategory, Occasion, Tag } from '@/lib/definitions';
import { useAuth } from './AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';

interface ProductContextType {
  products: Product[];
  categories: ProductCategory[];
  occasions: Occasion[];
  tags: Tag[];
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
  const [isLoading, setIsLoading] = useState(true);
  const fetchInitiated = useRef(false);

  const fetchAppData = useCallback(async () => {
    setIsLoading(true);
    try {
        const isAdminRoute = pathname.startsWith('/admin');
        const url = isAdminRoute ? '/api/admin/products' : '/api/products';
        
        const response = await apiFetch(url);
        const data = await handleApiResponse(response);

        if (isAdminRoute) {
            setProducts(data.products || []);
            setCategories(data.categories || []);
            setOccasions(data.occasions || []);
            setTags(data.tags || []);
        } else {
             setProducts(data.products || []);
             setCategories(data.categories || []);
        }
    } catch (error: any) {
        toast({
            title: "Error al cargar datos",
            description: error.message || "No se pudieron obtener los datos para el panel de productos.",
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
