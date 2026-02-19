
// src/app/products/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/ProductDetail';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { productService } from '@/services/productService';
import type { Product } from '@/lib/definitions';
import { Suspense } from 'react';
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

type ProductPageProps = {
  params: { slug: string };
};

async function getProductData(slug: string): Promise<{ product: Product, complementProducts: Product[] } | null> {
    try {
        const product = await productService.getCompleteProductDetailsBySlug(slug);
        if (!product) {
            return null;
        }

        const allComplementProducts = await productService.getComplementProducts();
        const complementProducts = allComplementProducts.slice(0, 6);

        return { product, complementProducts };

    } catch (error) {
        console.error(`Failed to fetch product data for slug ${slug}:`, error);
        return null;
    }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = params;
  const data = await getProductData(slug);

  if (!data || !data.product) {
    notFound();
  }

  const { product, complementProducts } = data;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <ProductDetail product={product} complementProducts={complementProducts} />
      </main>
      <Footer />
    </>
  );
}
