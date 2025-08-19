

// src/app/categories/[slug]/page.tsx
'use client'

import { Footer } from '@/components/Footer';
import Header from '@/components/Header';
import { usePathname } from 'next/navigation';
import { CategoryPageClient } from './category-page-client';

export default function CategoryPage() {
  const pathname = usePathname();
  const slug = pathname.split('/').pop();
  
  return (
    <>
      <Header />
      <main className="flex-grow">
        <CategoryPageClient 
            categorySlug={slug}
            pageType="category"
        />
      </main>
      <Footer />
    </>
  );
}
