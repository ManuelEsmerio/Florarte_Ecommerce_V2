

"use client";

import { Suspense } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CategoryPageClient } from '@/app/categories/[slug]/category-page-client';
import { useSearchParams } from 'next/navigation';

function AllProductsContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view');
  
  return (
    <CategoryPageClient 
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
