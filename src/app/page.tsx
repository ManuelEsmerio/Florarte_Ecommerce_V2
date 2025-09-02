// src/app/page.tsx
import Header from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Categories } from '@/components/Categories';
import { RecommendedProducts } from '@/components/RecommendedProducts';
import { Footer } from '@/components/Footer';
import { Commitments } from '@/components/Commitments';
import { Occasions } from '@/components/Occasions';
import dynamic from 'next/dynamic';

// Lazy load components that are not immediately visible on screen to improve initial page load performance.
const Testimonials = dynamic(() => import('@/components/Testimonials').then(mod => mod.Testimonials));
const ContactSection = dynamic(() => import('@/components/ContactSection'));

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <Hero />
        <Categories />
        <Commitments />
        <Occasions />
        <RecommendedProducts />
        <Testimonials />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
