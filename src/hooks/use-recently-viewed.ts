
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Product } from '@/lib/product-data';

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
    try {
      const response = await fetch(`/api/products?slugs=${slugs.join(',')}`);
      if (!response.ok) {
        throw new Error('Failed to fetch recently viewed products');
      }
      const data = await response.json();
      // Re-order the fetched products to match the order in slugs
      const orderedData = slugs.map(slug => data.find((p: Product) => p.slug === slug)).filter(Boolean);
      setRecentlyViewedProducts(orderedData);
    } catch (error) {
      console.error(error);
      setRecentlyViewedProducts([]);
    } finally {
      setIsLoading(false);
    }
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
