// src/app/page.tsx
import Header from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Categories } from '@/components/Categories';
import { RecommendedProducts } from '@/components/RecommendedProducts';
import { Footer } from '@/components/Footer';
import { Commitments } from '@/components/Commitments';
import { Occasions } from '@/components/Occasions';
import dynamic from 'next/dynamic';
import { handleApiResponse } from '@/utils/handleApiResponse';
import type { ProductCategory, Occasion, Testimonial, Product } from '@/lib/definitions';
import { categoryService } from '@/services/categoryService';
import { testimonialService } from '@/services/testimonialService';
import { occasionService } from '@/services/occasionService';
import { productService } from '@/services/productService';

// Lazy load components that are not immediately visible on screen to improve initial page load performance.
const Testimonials = dynamic(() => import('@/components/Testimonials').then(mod => mod.Testimonials));
const ProductCarousel = dynamic(() => import('@/components/ProductCarousel'));

async function getHomePageData() {
    try {
        const [categories, testimonials, occasions, recommendedProducts] = await Promise.all([
            categoryService.getHomePageCategories(),
            testimonialService.getApprovedTestimonials(),
            occasionService.getAllOccasions(),
            productService.getRecommendedProducts(8)
        ]);
        
        return {
            categories: categories || [],
            occasions: occasions || [],
            testimonials: testimonials || [],
            recommendedProducts: recommendedProducts || [],
        };
    } catch (error) {
        console.error("Failed to load home page data on server:", error);
        return {
            categories: [],
            occasions: [],
            testimonials: [],
            recommendedProducts: [],
        };
    }
}

export default async function HomePage() {
  const homePageData = await getHomePageData();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <Hero />
        <Categories categories={homePageData.categories || []} />
        <Commitments />
        <Occasions occasions={homePageData.occasions || []} />
        <ProductCarousel 
            title="Recomendaciones para Ti"
            subtitle="Descubre los arreglos y ramos más populares entre nuestros clientes."
            products={homePageData.recommendedProducts || []} 
        />
        <Testimonials testimonials={homePageData.testimonials || []} />
      </main>
      <Footer />
    </div>
  );
}
