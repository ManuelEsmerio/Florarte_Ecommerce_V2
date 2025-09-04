// src/hooks/use-recently-viewed.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Product } from '@/lib/definitions';
import { useProductContext } from '@/context/ProductContext';

const MAX_RECENTLY_VIEWED = 5; // Total items to store (current + 4 previous)
const LOCAL_STORAGE_KEY = 'recentlyViewed';

export const useRecentlyViewed = (currentSlug: string) => {
  const { products: allProducts, isLoading: isContextLoading } = useProductContext();
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isContextLoading) return;
    
    setIsLoading(true);
    if (typeof window !== 'undefined') {
      try {
        const storedSlugsRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        let storedSlugs: string[] = storedSlugsRaw ? JSON.parse(storedSlugsRaw) : [];

        // Add current slug and remove duplicates
        const newSlugs = [currentSlug, ...storedSlugs.filter(s => s !== currentSlug)];
        const trimmedSlugs = newSlugs.slice(0, MAX_RECENTLY_VIEWED);
        
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmedSlugs));
        
        // Filter products from context instead of fetching
        const slugsToFetch = trimmedSlugs.filter(slug => slug !== currentSlug);
        const foundProducts = slugsToFetch
            .map(slug => allProducts.find(p => p.slug === slug))
            .filter((p): p is Product => !!p);
            
        setRecentlyViewedProducts(foundProducts);
      } catch (error) {
        console.error('Failed to manage recently viewed products:', error);
      } finally {
        setIsLoading(false);
      }
    } else {
        setIsLoading(false);
    }
  }, [currentSlug, allProducts, isContextLoading]);

  return { recentlyViewedProducts, isLoading };
};
