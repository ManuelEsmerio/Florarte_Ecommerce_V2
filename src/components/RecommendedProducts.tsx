
// src/components/RecommendedProducts.tsx
'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/lib/definitions';
import ProductCarousel from './ProductCarousel';
import { useToast } from '@/hooks/use-toast';

export function RecommendedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/home');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setProducts(data.data.recommendedProducts || []);
      } catch (error) {
        toast({
            title: "Error al cargar productos",
            description: "No se pudieron cargar las recomendaciones. Intenta de nuevo más tarde.",
            variant: "destructive"
        })
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [toast]);

  return (
    <ProductCarousel
      title="Recomendaciones para Ti"
      subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
      products={products}
      isLoading={isLoading}
    />
  );
}
