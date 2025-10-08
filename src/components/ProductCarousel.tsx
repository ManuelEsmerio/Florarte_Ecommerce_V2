// src/components/ProductCarousel.tsx
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import type { Product, ProductRow } from '@/lib/definitions';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

// Dynamically import QuickView to avoid including it in the main bundle,
// as it's only loaded when a user interacts with a product.
const QuickView = dynamic(() => import('@/components/QuickView'));

interface ProductCarouselProps {
    title: string;
    subtitle: string;
    products: ProductRow[];
    isLoading?: boolean;
    cardVariant?: 'default' | 'compact';
}

const ProductCarousel = ({ 
    title, 
    subtitle, 
    products,
    isLoading = false,
    cardVariant = 'default' 
}: ProductCarouselProps) => {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null);

  const handleQuickViewOpen = (product: ProductRow) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };
  
  if (!isLoading && (!products || products.length === 0)) {
    return null; // Don't render the section if there are no products
  }

  return (
    <>
    <div className="py-16 sm:py-24 bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight font-headline animate-fade-in-up">
              {title}
            </h2>
             <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-in-up" style={{animationDelay: '150ms'}}>
              {subtitle}
            </p>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))
          ) : (
            products.map((product, index) => (
              <ProductCard
                key={product.variantId ? `v-${product.id}-${product.variantId}` : `p-${product.id}`}
                product={product}
                index={index}
                onQuickViewOpen={handleQuickViewOpen}
                variant={cardVariant}
              />
            ))
          )}
        </div>
      </div>
    </div>
     {selectedProduct && (
        <QuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            product={selectedProduct}
        />
      )}
    </>
  );
};

export default ProductCarousel;
