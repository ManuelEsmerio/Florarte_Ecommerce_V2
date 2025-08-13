

import { Footer } from '@/components/Footer';
import Header from '@/components/Header';
import { notFound } from 'next/navigation';
import type { Product, ProductCategory } from '@/lib/product-data';
import { productService } from '@/lib/services/product.service';
import { categoryService } from '@/lib/services/category.service';
import { CategoryPageClient } from './category-page-client';
import { Metadata } from 'next';

export async function generateStaticParams() {
  const categories = await categoryService.getAll();
  return categories.map((category) => ({
    slug: category.slug,
  }));
}

async function getProductData(slug: string): Promise<{ category: ProductCategory | null; products: Product[]; allCategories: ProductCategory[] }> {
    const [category, products, allCategories] = await Promise.all([
      categoryService.getBySlug(slug),
      productService.getAllPublic({ category: slug }),
      categoryService.getAll()
    ]);

    if (!category) {
      return { category: null, products: [], allCategories: [] };
    }
    return { category, products, allCategories };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = await categoryService.getBySlug(params.slug);
  if (!category) {
    return {
      title: 'Categoría no encontrada',
    };
  }
  return {
    title: `${category.name} | Florería Florarte`,
    description: category.description,
  };
}

// This is now a Server Component to fetch initial data
export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const { category, products, allCategories } = await getProductData(slug);
  
  if (!category) {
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
            isLoading={false}
            pageType="category"
        />
      </main>
      <Footer />
    </>
  );
}
