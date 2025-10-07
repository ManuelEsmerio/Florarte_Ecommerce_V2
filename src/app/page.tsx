// src/app/page.tsx
'use client';

import Header from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Categories } from '@/components/Categories';
import { RecommendedProducts } from '@/components/RecommendedProducts';
import { Footer } from '@/components/Footer';
import { Commitments } from '@/components/Commitments';
import { Occasions } from '@/components/Occasions';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { handleApiResponse } from '@/utils/handleApiResponse';
import type { ProductCategory, Occasion, Testimonial, Product } from '@/lib/definitions';

// Lazy load components that are not immediately visible on screen to improve initial page load performance.
const Testimonials = dynamic(() => import('@/components/Testimonials').then(mod => mod.Testimonials));
const ProductCarousel = dynamic(() => import('@/components/ProductCarousel'));

interface HomePageData {
    categories: ProductCategory[];
    occasions: Occasion[];
    testimonials: Testimonial[];
    recommendedProducts: Product[];
}

export default function HomePage() {
  const [homePageData, setHomePageData] = useState<Partial<HomePageData>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHomePageData = async () => {
      setIsLoading(true);
      try {
        const [homeRes, recommendedRes] = await Promise.all([
          fetch('/api/home'),
          fetch('/api/home/recommended')
        ]);
        
        const homeData = await handleApiResponse(homeRes, {});
        const recommendedData = await handleApiResponse(recommendedRes, []);

        setHomePageData({
          categories: homeData.categories || [],
          occasions: homeData.occasions || [],
          testimonials: homeData.testimonials || [],
          recommendedProducts: recommendedData || [],
        });
      } catch (error) {
        console.error("Failed to load home page data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHomePageData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <Hero />
        <Categories categories={homePageData.categories || []} isLoading={isLoading} />
        <Commitments />
        <Occasions occasions={homePageData.occasions || []} isLoading={isLoading} />
        <ProductCarousel 
            title="Recomendaciones para Ti"
            subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
            products={homePageData.recommendedProducts || []} 
            isLoading={isLoading}
        />
        <Testimonials testimonials={homePageData.testimonials || []} isLoading={isLoading} />
      </main>
      <Footer />
    </div>
  );
}
