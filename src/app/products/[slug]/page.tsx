// src/app/products/[slug]/page.tsx
'use client'

import { notFound, usePathname } from 'next/navigation';
import { ProductDetail } from '@/components/ProductDetail';
import ProductCarousel from '@/components/ProductCarousel';
import RecentlyViewedProducts from '@/components/RecentlyViewedProducts';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { Product } from '@/lib/definitions';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const ProductPageSkeleton = () => (
  <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-2">
            <Skeleton className="w-full aspect-square" />
             <div className="flex gap-2 mt-4">
                <Skeleton className="w-20 h-20" />
                <Skeleton className="w-20 h-20" />
                <Skeleton className="w-20 h-20" />
            </div>
        </div>
        <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-12 w-full mt-6" />
        </div>
    </div>
  </div>
);

export default function ProductPage() {
  const pathname = usePathname();
  const slug = pathname.split('/').pop() || '';
  
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [complementProducts, setComplementProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchProductData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/products/${slug}`);
            const data = await handleApiResponse(res);
            setProduct(data.product);
            setRelatedProducts(data.relatedProducts || []);
            setComplementProducts(data.complementProducts || []);
        } catch (err: any) {
            setError(err.message || "No se pudo cargar el producto.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    fetchProductData();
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
    )
  }

  if (error || !product) {
    notFound();
  }

  return (
    <>
      <Header />
      <main>
        <ProductDetail product={product} complementProducts={complementProducts} />
        
        <ProductCarousel
          title="Productos Similares"
          subtitle={`Otros productos en la categoría ${product.category.name}`}
          products={relatedProducts}
        />
        
        <ProductCarousel
          title="Frecuentemente Comprados Juntos"
          subtitle="Completa tu regalo con estos detalles"
          products={complementProducts}
        />

        <RecentlyViewedProducts currentSlug={slug!} />
      </main>
      <Footer />
    </>
  );
}
