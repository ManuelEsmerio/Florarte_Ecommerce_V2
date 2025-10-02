// src/context/ProductContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import type { Product, ProductCategory, Occasion, Tag, Order, Testimonial } from '@/lib/definitions';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';

// Este contexto ahora se usa principalmente para el panel de administración,
// para compartir datos entre sus páginas sin recargas constantes.

interface ProductContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>; // Add this
  categories: ProductCategory[];
  occasions: Occasion[];
  tags: Tag[];
  orders: Order[];
  testimonials: Testimonial[];
  isLoading: boolean;
  fetchAppData: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const pathname = usePathname();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const fetchInitiated = useRef(false);

  const fetchAppData = useCallback(async () => {
    // Solo se ejecuta si estamos en una ruta de admin
    if (!pathname.startsWith('/admin')) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
        const [productsRes, ordersRes] = await Promise.all([
            apiFetch('/api/admin/products'),
            // Ajusta esta llamada para paginación si es necesario, o déjala para obtener todos los pedidos
            apiFetch('/api/admin/orders?page=1&limit=9999'),
        ]);
        
        const productsData = await handleApiResponse(productsRes);
        const ordersData = await handleApiResponse(ordersRes);

        setProducts(productsData.products || []);
        setCategories(productsData.categories || []);
        setOccasions(productsData.occasions || []);
        setTags(productsData.tags || []);
        setOrders(ordersData.orders || []);
        // Testimonials ya no se carga aquí, cada componente lo hace por su cuenta.

    } catch (error: any) {
      toast({
        title: "Error al cargar datos del panel",
        description: error.message || "No se pudieron obtener los datos necesarios.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast, pathname, apiFetch]);
  
  useEffect(() => {
    if (pathname.startsWith('/admin') && !fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchAppData();
    }
    if (!pathname.startsWith('/admin')) {
        fetchInitiated.current = false;
    }
  }, [pathname, fetchAppData]);


  const value: ProductContextType = {
    products,
    setProducts,
    categories,
    occasions,
    tags,
    orders,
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
    throw new Error('useProductContext must be used within a ProductProvider, which is intended for Admin routes.');
  }
  return context;
};
