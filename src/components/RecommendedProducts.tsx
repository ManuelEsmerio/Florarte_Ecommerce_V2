
// src/components/RecommendedProducts.tsx
'use client';

import ProductCarousel from './ProductCarousel';
import { useProductContext } from '@/context/ProductContext';


export function RecommendedProducts() {
  const { recommendedProducts, isLoading } = useProductContext();

  return (
    <ProductCarousel
      title="Recomendaciones para Ti"
      subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
      products={recommendedProducts}
      isLoading={isLoading}
    />
  );
}
