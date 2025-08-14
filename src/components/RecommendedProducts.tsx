// src/components/RecommendedProducts.tsx
'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/lib/data/product-data';
import ProductCarousel from './ProductCarousel';
import { recommendedProducts as mockProducts } from '@/lib/data/product-data';

export function RecommendedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setProducts(mockProducts);
      setIsLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <ProductCarousel
      title="Recomendaciones para Ti"
      subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
      products={products}
      isLoading={isLoading}
    />
  );
}
