
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import type { Product, ProductCategory, Occasion, Tag } from '@/lib/definitions';
import { useAuth } from './AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useToast } from '@/hooks/use-toast';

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
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAppData = useCallback(async () => {
    setIsLoading(true);
    try {
        const response = await apiFetch('/api/admin/products');
        const data = await handleApiResponse(response);
        setProducts(data.products);
        setCategories(data.categories);
        setOccasions(data.occasions);
        setTags(data.tags);
    } catch (error: any) {
        toast({
            title: "Error al cargar datos",
            description: error.message || "No se pudieron obtener los datos para el panel de productos.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }, [apiFetch, toast]);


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
