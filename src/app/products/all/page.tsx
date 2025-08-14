
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Product, ProductCategory } from '@/lib/data/product-data';
import { useToast } from '@/hooks/use-toast';
import { CategoryPageClient } from '@/app/categories/[slug]/category-page-client';
import { useSearchParams } from 'next/navigation';
import { allProducts, allComplementCategories } from '@/lib/data/product-data';
import { productCategories } from '@/lib/data/categories-data';


function AllProductsContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const view = searchParams.get('view');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const fetchProductsAndCategories = useCallback(async () => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    let filteredProducts = allProducts;
    if (view === 'secondary') {
        const secondarySlugs = allComplementCategories.map(c => c.slug);
        filteredProducts = allProducts.filter(p => secondarySlugs.includes(p.category.slug));
    }

    setProducts(filteredProducts);
    setCategories(productCategories);
    
    setIsLoading(false);
  }, [view]);

  useEffect(() => {
    fetchProductsAndCategories();
  }, [fetchProductsAndCategories]);

  return (
    <CategoryPageClient 
      initialProducts={products}
      initialCategories={categories}
      isLoading={isLoading}
      pageType={view === 'secondary' ? 'secondary' : 'all'}
    />
  );
}

export default function AllProductsPage() {
  return (
    <>
      <Header />
      <main className="flex-grow">
        <Suspense fallback={<div>Cargando...</div>}>
            <AllProductsContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
