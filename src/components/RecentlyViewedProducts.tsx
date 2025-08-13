

'use client';

import { useRecentlyViewed } from '@/hooks/use-recently-viewed';
import { Product } from '@/lib/product-data';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { ProductCardSkeleton } from './ProductCardSkeleton';

const RecentlyViewedProducts = ({ currentSlug }: { currentSlug: string }) => {
  const { recentlyViewedProducts, isLoading } = useRecentlyViewed(currentSlug);

  if (!isLoading && recentlyViewedProducts.length === 0) {
    return null;
  }

  return (
    <div className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <h2 className="text-3xl font-bold tracking-tight text-center font-headline">
          Visto Recientemente
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
           {isLoading ? (
             Array.from({ length: 4 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))
           ) : (
            recentlyViewedProducts.map((product) => product && (
              <Card
                key={product.slug}
                className="flex flex-col overflow-hidden rounded-lg shadow-lg transition-transform duration-300 hover:scale-105"
              >
                <div className="relative">
                  <Link href={`/products/${product.slug}`} className="block">
                    <CardHeader className="p-0">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={400}
                        height={400}
                        className="w-full h-auto object-cover aspect-square"
                      />
                    </CardHeader>
                  </Link>
                  {product.tags && product.tags.length > 0 && (
                    <Badge
                      variant={product.sale_price ? 'default' : 'destructive'}
                      className="absolute top-2 left-2"
                    >
                      {product.sale_price ? 'Oferta' : product.tags[0]}
                    </Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full text-rose-500 hover:text-rose-600"
                    aria-label="Add to wishlist"
                  >
                    <Heart className="w-6 h-6" />
                  </Button>
                </div>

                <div className="p-4 flex-grow flex flex-col">
                  <CardTitle className="text-lg font-medium flex-grow">
                    <Link href={`/products/${product.slug}`}>{product.name}</Link>
                  </CardTitle>
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex flex-col items-start">
                      {product.sale_price ? (
                        <>
                          <p className="text-xl font-bold text-primary">
                            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.sale_price)}
                          </p>
                          <p className="text-sm text-muted-foreground line-through">
                            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.price)}
                          </p>
                        </>
                      ) : (
                        <p className="text-xl font-bold text-primary">
                          {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.price)}
                        </p>
                      )}
                    </div>
                    <Button asChild>
                      <Link href={`/products/${product.slug}`}>Ver</Link>
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RecentlyViewedProducts;
