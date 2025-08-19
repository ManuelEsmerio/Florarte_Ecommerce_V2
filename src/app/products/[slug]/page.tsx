// src/app/products/[slug]/page.tsx
'use client';

import { notFound, usePathname } from 'next/navigation';
import { ProductDetail } from '@/components/ProductDetail';
import ProductCarousel from '@/components/ProductCarousel';
import RecentlyViewedProducts from '@/components/RecentlyViewedProducts';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Product, Occasion } from '@/lib/definitions';
import { useEffect, useState, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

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

interface ProductPageData {
  product: Product;
  recommendedProducts: Product[];
  complementProducts: Product[];
}

export default function ProductPage() {
  const pathname = usePathname();
  const slug = pathname.split('/').pop();
  const { toast } = useToast();
  
  const [data, setData] = useState<ProductPageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fetchInitiated = useRef(false);

  useEffect(() => {
    const fetchProductData = async () => {
      if (!slug) return;
      setIsLoading(true);
      try {
        const response = await fetch(`/api/products/${slug}`);
        if (!response.ok) {
          if (response.status === 404) {
            setData(null);
          } else {
            throw new Error('Failed to fetch product data');
          }
        } else {
          const result = await response.json();
          setData(result.data);
        }
      } catch (error) {
        toast({
          title: 'Error al cargar el producto',
          description: 'No se pudo obtener la información. Por favor, intenta de nuevo.',
          variant: 'destructive',
        });
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    // This block prevents re-fetching on component re-renders in development's Strict Mode.
    if (!fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchProductData();
    }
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

  if (!data || !data.product) {
    notFound();
  }

  const { product, recommendedProducts, complementProducts } = data;
  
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
        <ProductDetail 
          product={product}
          complementProducts={complementProducts}
        />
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
