
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Product, ProductCategory } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { CategoryPageClient } from '@/app/categories/[slug]/category-page-client';
import { useSearchParams } from 'next/navigation';

function AllProductsContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const view = searchParams.get('view');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const fetchProductsAndCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Failed to fetch product data');
      const data = await response.json();
      
      let filteredProducts = data.data.products || [];
      // This client-side filtering can be moved to the backend if performance becomes an issue
      if (view === 'secondary') {
        const secondaryCategorySlugs = data.data.categories
          .filter((c: ProductCategory) => c.slug === 'complemento' || c.parent_id === data.data.categories.find((pc: ProductCategory) => pc.slug === 'paquetes')?.id)
          .map((c: ProductCategory) => c.slug);
        
        filteredProducts = filteredProducts.filter((p: Product) => secondaryCategorySlugs.includes(p.category.slug));
      }

      setProducts(filteredProducts);
      setCategories(data.data.categories || []);

    } catch (error) {
       toast({
        title: "Error al cargar productos",
        description: "No se pudieron cargar los productos. Intenta de nuevo más tarde.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [view, toast]);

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
