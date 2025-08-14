// src/hooks/use-recently-viewed.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Product } from '@/lib/data/product-data';
import { allProducts } from '@/lib/data/product-data';

const MAX_RECENTLY_VIEWED = 5; // Total items to store (current + 4 previous)
const LOCAL_STORAGE_KEY = 'recentlyViewed';

export const useRecentlyViewed = (currentSlug: string) => {
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchViewedProducts = useCallback(async (slugs: string[]) => {
    if (slugs.length === 0) {
      setRecentlyViewedProducts([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const foundProducts = slugs
        .map(slug => allProducts.find(p => p.slug === slug))
        .filter((p): p is Product => !!p);
        
    setRecentlyViewedProducts(foundProducts);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const storedSlugsRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      let storedSlugs: string[] = storedSlugsRaw ? JSON.parse(storedSlugsRaw) : [];

      const newSlugs = [currentSlug, ...storedSlugs.filter(s => s !== currentSlug)];
      const trimmedSlugs = newSlugs.slice(0, MAX_RECENTLY_VIEWED);
      
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmedSlugs));
      
      const slugsToFetch = trimmedSlugs.filter(slug => slug !== currentSlug);
      fetchViewedProducts(slugsToFetch);

    } catch (error) {
      console.error('Failed to manage recently viewed products:', error);
      setIsLoading(false);
    }
  }, [currentSlug, fetchViewedProducts]);

  return { recentlyViewedProducts, isLoading };
};
