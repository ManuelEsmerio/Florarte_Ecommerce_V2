
// src/components/RecommendedProducts.tsx
'use client';

import { useEffect, useState } from 'react';
import ProductCarousel from './ProductCarousel';
import type { Product } from '@/lib/definitions';
import { handleApiResponse } from '@/utils/handleApiResponse';


export function RecommendedProducts() {
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const res = await fetch('/api/home');
        const data = await handleApiResponse(res);
        setRecommendedProducts(data.recommendedProducts || []);
      } catch (error) {
        console.error("Failed to fetch recommended products", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecommended();
  }, []);

  return (
    <ProductCarousel
      title="Recomendaciones para Ti"
      subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
      products={recommendedProducts}
      isLoading={isLoading}
    />
  );
}
