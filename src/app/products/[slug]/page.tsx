// src/app/products/[slug]/page.tsx
'use client';

import { notFound, usePathname } from 'next/navigation';
import { Metadata } from 'next';
import { ProductDetail } from '@/components/ProductDetail';
import ProductCarousel from '@/components/ProductCarousel';
import RecentlyViewedProducts from '@/components/RecentlyViewedProducts';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Product } from '@/lib/data/product-data';
import { allProducts, recommendedProducts as allRecommended } from '@/lib/data/product-data';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const ProductPageSkeleton = () => (
    <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            <Skeleton className="w-full aspect-square rounded-lg" />
            <div className="w-full space-y-6">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-14 w-full" />
            </div>
        </div>
    </div>
);

export default function ProductPage() {
  const pathname = usePathname();
  const slug = pathname.split('/').pop();
  const [product, setProduct] = useState<Product | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    if (slug) {
        const foundProduct = allProducts.find(p => p.slug === slug);
        if (foundProduct) {
            setProduct(foundProduct);
            const recommended = allRecommended.filter(p => p.slug !== slug && p.category.slug === foundProduct.category.slug).slice(0, 4);
            setRecommendedProducts(recommended);
        } else {
            setProduct(null); // Will trigger notFound()
        }
    }
    // Simulate loading
    setTimeout(() => setIsLoading(false), 200);
  }, [slug]);

  if (isLoading) {
    return (
        <>
            <Header />
            <main>
                <ProductPageSkeleton />
            </main>
            <Footer />
        </>
    );
  }

  if (!product) {
    notFound();
  }
  
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image,
    description: product.description,
    sku: product.code,
    offers: {
      '@type': 'Offer',
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/products/${product.slug}`,
      priceCurrency: 'MXN',
      price: product.sale_price || product.price,
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        <ProductDetail product={product} />
        <ProductCarousel
          title="También te podría interesar"
          subtitle={`Otros productos en la categoría ${product.category.name}`}
          products={recommendedProducts}
        />
        <RecentlyViewedProducts currentSlug={slug!} />
      </main>
      <Footer />
    </>
  );
}
