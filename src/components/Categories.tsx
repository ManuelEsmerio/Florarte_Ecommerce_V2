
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

  const categoriesToShow = mainCategories.filter(c => ['arreglos', 'paquetes', 'globos', 'plantas'].includes(c.slug));
  const postresCategory = { id: 99, name: 'Postres', slug: '#', image_url: 'https://placehold.co/400x300.png', description: 'Postres', prefix: 'POST' };
  
  // Custom order
  const displayOrder = ['arreglos', 'paquetes', 'globos', 'postres', 'plantas'];

  const sortedCategories = [...categoriesToShow, postresCategory]
    .sort((a, b) => {
        const slugA = a.slug === '#' ? 'postres' : a.slug;
        const slugB = b.slug === '#' ? 'postres' : b.slug;
        return displayOrder.indexOf(slugA) - displayOrder.indexOf(slugB);
    });

  return (
    <section className="py-16 bg-secondary">
      <div className="container mx-auto px-4 text-center">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <Card key={index} className="overflow-hidden aspect-[4/5]">
                  <Skeleton className="h-full w-full" />
                </Card>
              ))
            ) : (
              sortedCategories.map((category, index) => (
                <Link href={`/categories/${category.slug}`} passHref key={category.id} className="group relative">
                  <Card className="overflow-hidden text-center transition-transform duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl h-full aspect-[4/5]">
                      <Image
                        src={category.image_url || 'https://placehold.co/400x500.png'}
                        alt={`Colección de ${category.name}`}
                        fill
                        className="object-cover transition-filter duration-300 group-hover:brightness-90"
                        data-ai-hint={category.name.toLowerCase()}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent p-4 flex items-start">
                         <h3 className="text-xl font-bold text-white group-hover:text-primary-foreground">{category.name}</h3>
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
