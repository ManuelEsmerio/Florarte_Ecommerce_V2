// src/components/RecommendedProducts.tsx
'use client';

import ProductCarousel from './ProductCarousel';

export function RecommendedProducts() {
  return (
    <ProductCarousel
      title="Recomendaciones para Ti"
      subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
      context="home"
    />
  );
}
