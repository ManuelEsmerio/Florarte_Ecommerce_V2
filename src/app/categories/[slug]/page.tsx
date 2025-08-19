
// src/app/categories/[slug]/page.tsx
'use client'

import { Footer } from '@/components/Footer';
import Header from '@/components/Header';
import { notFound, usePathname } from 'next/navigation';
import type { Product, ProductCategory } from '@/lib/definitions';
import { CategoryPageClient } from './category-page-client';
import { useEffect, useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function CategoryPage() {
  const pathname = usePathname();
  const slug = pathname.split('/').pop();
  
  const [category, setCategory] = useState<ProductCategory | null | undefined>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchCategoryData = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);

    try {
      const response = await fetch(`/api/products?category=${slug}`);
      if (!response.ok) {
        if(response.status === 404) {
          setCategory(null); // This will trigger the notFound() call later
        } else {
          throw new Error('Failed to fetch category data');
        }
      }
      const data = await response.json();
      
      const foundCategory = data.data.categories.find((c: ProductCategory) => c.slug === slug);
      
      setCategory(foundCategory || null);
      setProducts(data.data.products || []);
      setAllCategories(data.data.categories || []);

    } catch (error) {
      console.error(error);
      toast({
        title: "Error al cargar la categoría",
        description: "No se pudieron cargar los datos. Intenta de nuevo más tarde.",
        variant: "destructive"
      });
      setCategory(null); // Set to null to trigger notFound on error
    } finally {
      setIsLoading(false);
    }
  }, [slug, toast]);

  useEffect(() => {
    fetchCategoryData();
  }, [fetchCategoryData]);


  if (!isLoading && !category) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="flex-grow">
        <CategoryPageClient 
            initialCategory={category} 
            initialProducts={products}
            initialCategories={allCategories} 
            isLoading={isLoading}
            pageType="category"
        />
      </main>
      <Footer />
    </>
  );
}
