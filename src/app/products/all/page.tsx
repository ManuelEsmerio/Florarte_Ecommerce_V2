
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Product, ProductCategory } from '@/lib/product-data';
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
    let productsUrl = '/api/products';
    if (view === 'secondary') {
      productsUrl = '/api/products?is_secondary=true';
    }

    try {
       const [productsResponse, categoriesResponse] = await Promise.all([
        fetch(productsUrl),
        fetch('/api/categories')
      ]);

      if (!productsResponse.ok) throw new Error('No se pudieron obtener los productos.');
      if (!categoriesResponse.ok) throw new Error('No se pudieron obtener las categorías.');

      const productsData = await productsResponse.json();
      const categoriesData = await categoriesResponse.json();
      
      setProducts(productsData);
      setCategories(categoriesData);
      
    } catch (error) {
      toast({
        title: 'Error al cargar datos',
        description: 'No se pudieron cargar los productos o categorías. Intenta más tarde.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast, view]);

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
