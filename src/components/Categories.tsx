
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { useProductContext } from '@/context/ProductContext';

interface CategoriesProps {
  title?: string;
  subtitle?: string;
}

export function Categories({ 
  title = "Explora Nuestras Colecciones",
  subtitle = "Encuentra el detalle perfecto para cada momento especial.",
}: CategoriesProps) {
  const { categories, isLoading } = useProductContext();

  const mainCategories = categories.filter(c => !c.parent_id);

  const categoriesToShow = mainCategories.filter(c => ['arreglos', 'plantas'].includes(c.slug));
  const paquetesCategory = mainCategories.find(c => c.slug === 'paquetes');
  const postresCategory = { id: 99, name: 'Postres y más', slug: '#', image_url: 'https://placehold.co/381x381.png', description: 'Postres', prefix: 'POST' };
  
  if (paquetesCategory) {
    categoriesToShow.push(paquetesCategory);
  }
  categoriesToShow.push(postresCategory);

  return (
    <section className="py-16 bg-secondary">
      <div className="container mx-auto px-4 text-center">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="overflow-hidden aspect-[4/5] rounded-xl">
                  <Skeleton className="h-full w-full" />
                </Card>
              ))
            ) : (
              categoriesToShow.map((category, index) => (
                <Link href={`/categories/${category.slug === '#' ? 'all' : category.slug}`} passHref key={category.id} className="group relative">
                  <Card className="overflow-hidden text-center h-full aspect-[4/5] rounded-xl transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl">
                      <Image
                        src={category.image_url || 'https://placehold.co/381x381.png'}
                        alt={`Colección de ${category.name}`}
                        fill
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                        data-ai-hint={category.name.toLowerCase()}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent p-4 flex items-end justify-center">
                         <h3 className="text-xl font-bold text-white text-center">{category.name}</h3>
                      </div>
                  </Card>
                </Link>
              ))
            )}
        </div>
      </div>
    </section>
  );
}
