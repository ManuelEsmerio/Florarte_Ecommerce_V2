
'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/lib/product-data';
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
        // Fetch products from the "arreglos" category as recommended products
        const response = await fetch('/api/products?category=arreglos&limit=8');
        if (!response.ok) {
          throw new Error('No se pudieron cargar los productos recomendados.');
        }
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
          variant: 'destructive',
        });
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
