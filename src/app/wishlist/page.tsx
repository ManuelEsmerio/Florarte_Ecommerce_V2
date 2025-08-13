
'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/product-data';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag } from 'lucide-react';
import { ProductCardSkeleton } from '@/components/ProductCardSkeleton';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import QuickView from '@/components/QuickView';

export default function WishlistPage() {
  const { user, wishlist, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/wishlist');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    // We determine loading state based on the auth context loading state
    setIsLoading(authLoading);
  }, [authLoading]);

  const handleQuickViewOpen = (product: Product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <h1 className="text-3xl font-bold font-headline mb-8">Mi Lista de Deseos</h1>
          
          <Card className="p-6">
             {isLoading ? (
               <div className="product-grid">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <ProductCardSkeleton key={index} />
                  ))}
              </div>
            ) : wishlist.length > 0 ? (
              <div className="product-grid">
                 {wishlist.map((product, index) => (
                   <ProductCard 
                        product={product} 
                        index={index} 
                        key={product.id}
                        onQuickViewOpen={handleQuickViewOpen}
                    />
                 ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Heart className="mx-auto h-16 w-16 text-muted-foreground/50" />
                <h2 className="mt-6 text-2xl font-semibold">Tu lista de deseos está vacía</h2>
                <p className="mt-2 text-muted-foreground">
                  Haz clic en el corazón de los productos que te gusten para guardarlos aquí.
                </p>
                <Button asChild className="mt-6">
                  <Link href="/products/all">
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      Ir a la tienda
                  </Link>
                </Button>
              </div>
            )}
          </Card>
        </div>
      </main>
      <Footer />
       {selectedProduct && (
        <QuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            product={selectedProduct}
        />
      )}
    </div>
  );
}
