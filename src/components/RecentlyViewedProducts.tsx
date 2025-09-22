

'use client';

import { useRecentlyViewed } from '@/hooks/use-recently-viewed';
import { Product } from '@/lib/definitions';
import { ProductCardSkeleton } from './ProductCardSkeleton';
import { ProductCard } from '@/components/ProductCard';
import QuickView from '@/components/QuickView';
import { useState } from 'react';

const RecentlyViewedProducts = ({ currentSlug }: { currentSlug: string }) => {
  const { recentlyViewedProducts, isLoading } = useRecentlyViewed(currentSlug);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleQuickViewOpen = (product: Product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  if (!isLoading && recentlyViewedProducts.length === 0) {
    return null;
  }

  return (
    <>
      <div className="py-16 sm:py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-center font-headline">
            Visto Recientemente
          </h2>
          <div className="mt-12 product-grid">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))
            ) : (
              recentlyViewedProducts.map((product, index) => product && (
                <ProductCard
                  key={product.slug}
                  product={product}
                  index={index}
                  onQuickViewOpen={handleQuickViewOpen}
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

export default RecentlyViewedProducts;
