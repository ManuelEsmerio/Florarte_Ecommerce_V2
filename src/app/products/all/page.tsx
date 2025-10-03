
"use client";

import { Suspense } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CategoryPageClient } from '@/app/categories/[slug]/category-page-client';

function AllProductsContent() {
  // El parámetro `view` ya no es necesario, esta página siempre mostrará "todos los productos".
  return (
    <CategoryPageClient 
      pageType="all"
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
