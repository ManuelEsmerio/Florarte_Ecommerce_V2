// src/app/categories/[slug]/page.tsx
'use client'

import { Footer } from '@/components/Footer';
import Header from '@/components/Header';
import { notFound, usePathname } from 'next/navigation';
import type { Product, ProductCategory } from '@/lib/data/product-data';
import { allProducts } from '@/lib/data/product-data';
import { productCategories } from '@/lib/data/categories-data';
import { CategoryPageClient } from './category-page-client';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function CategoryPage() {
  const pathname = usePathname();
  const slug = pathname.split('/').pop();
  
  const [category, setCategory] = useState<ProductCategory | null | undefined>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    if (slug) {
        const foundCategory = productCategories.find(c => c.slug === slug);
        if (foundCategory) {
            setCategory(foundCategory);
            const categoryProducts = allProducts.filter(p => p.category.slug === slug && p.status === 'publicado');
            setProducts(categoryProducts);
        } else {
            setCategory(null);
        }
    }
    // Simulate loading delay
    setTimeout(() => setIsLoading(false), 300);
  }, [slug]);

  if (isLoading) {
    return (
        <>
            <Header />
            <main className="flex-grow">
                 <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
                    <Skeleton className="h-6 w-48 mb-8" />
                    <Skeleton className="h-10 w-3/4 mb-4" />
                    <Skeleton className="h-6 w-full mb-12" />
                    <CategoryPageClient initialProducts={[]} initialCategories={[]} isLoading={true} pageType="category" />
                </div>
            </main>
            <Footer />
        </>
    );
  }

  if (!category) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="flex-grow">
        <CategoryPageClient 
            initialCategory={category} 
            initialProducts={products}
            initialCategories={productCategories} 
            isLoading={false}
            pageType="category"
        />
      </main>
      <Footer />
    </>
  );
}
