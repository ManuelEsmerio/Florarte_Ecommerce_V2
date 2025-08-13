

'use client';

import { useState, useMemo, useEffect } from 'react';
import { ProductCard } from '@/components/ProductCard';
import type { Product, ProductCategory } from '@/lib/product-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { ProductCardSkeleton } from '@/components/ProductCardSkeleton';
import QuickView from '@/components/QuickView';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { AdCard } from '@/components/AdCard';
import { adData } from '@/lib/ad-data';

interface CategoryPageClientProps {
  initialCategory?: ProductCategory | null;
  initialProducts: Product[];
  initialCategories?: ProductCategory[];
  isLoading: boolean;
  pageType: 'category' | 'all' | 'secondary';
}

export function CategoryPageClient({ 
    initialCategory, 
    initialProducts, 
    initialCategories,
    isLoading,
    pageType 
}: CategoryPageClientProps) {
  
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState<ProductCategory | null | undefined>(initialCategory);
  const [categories, setCategories] = useState<ProductCategory[]>(initialCategories || []);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number]>([5000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  useEffect(() => {
    setProducts(initialProducts);
    setCategory(initialCategory);
    setCategories(initialCategories || []);
  }, [initialProducts, initialCategory, initialCategories]);
  
  const maxPrice = useMemo(() => {
    const allProducts = initialProducts || [];
    if (allProducts.length === 0) return 5000;
    return Math.ceil(Math.max(...allProducts.map(p => p.price), 0) / 100) * 100;
  }, [initialProducts]);

  useEffect(() => {
    setPriceRange([maxPrice]);
  }, [maxPrice]);
  
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
        const isCorrectPageType = pageType === 'category' || product.category.slug === category?.slug;
        const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category.slug);
        const searchMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.code.toLowerCase().includes(searchTerm.toLowerCase());
        const priceMatch = product.price <= priceRange[0];
        
        if (pageType === 'category') {
             return isCorrectPageType && searchMatch && priceMatch;
        }

        return categoryMatch && searchMatch && priceMatch;
    });
  }, [products, selectedCategories, searchTerm, priceRange, pageType, category?.slug]);


  const itemsWithAds = useMemo(() => {
    if (pageType !== 'all') {
      return filteredProducts;
    }
    const items: (Product | { isAd: true; adDetails: any })[] = [...filteredProducts];
    if (adData.length > 0) {
      if (items.length >= 3) {
        items.splice(3, 0, { isAd: true, adDetails: adData.find(ad => ad.size === 'double') || adData[0] });
      }
      if (items.length >= 9) {
        items.splice(9, 0, { isAd: true, adDetails: adData.find(ad => ad.size === 'single') || adData[1] });
      }
    }
    return items;
  }, [filteredProducts, pageType]);

  const handleQuickViewOpen = (product: Product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };
  
  const clearFilters = () => {
    setSearchTerm('');
    setPriceRange([maxPrice]);
    if(pageType === 'all' || pageType === 'secondary') {
      setSelectedCategories([]);
    }
  }

  const primaryCategories = useMemo(() => categories.filter(c => c.is_primary && c.slug !== 'complementos'), [categories]);
  const secondaryCategories = useMemo(() => categories.filter(c => !c.is_primary && c.slug !== 'complementos'), [categories]);
  
  const getTitle = () => {
    if (pageType === 'all') return 'Todos los Productos';
    if (pageType === 'secondary') return 'Complementos';
    return category?.name || 'Categoría';
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
           <Breadcrumb className="mb-8">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                    {getTitle()}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          
          <h1 className="text-4xl font-bold tracking-tight font-headline mb-4 animate-fade-in-up">
            {isLoading ? <Skeleton className="h-10 w-3/4" /> : getTitle()}
          </h1>
          <div className="text-lg text-muted-foreground mb-12 max-w-2xl">
            {isLoading ? <Skeleton className="h-6 w-full" /> : (pageType === 'all' ? 'Explora nuestra colección completa de arreglos y regalos.' : category?.description)}
          </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <aside className="md:col-span-1 animate-fade-in-up">
              <Card>
                <CardHeader>
                  <CardTitle>Filtrar</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <Input 
                            placeholder="Buscar por nombre o código..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                  {(pageType === 'all' || pageType === 'secondary') && (
                    <div className="space-y-4">
                      <h3 className="font-semibold -mb-2">Categoría</h3>
                        {pageType === 'all' && primaryCategories.length > 0 && (
                            <div className='space-y-2'>
                                <Label className="text-sm text-muted-foreground">Principales</Label>
                                {primaryCategories.map(cat => (
                                    <div key={cat.id} className="flex items-center space-x-2">
                                        <Checkbox
                                        id={cat.slug}
                                        checked={selectedCategories.includes(cat.slug)}
                                        onCheckedChange={() => handleCategoryChange(cat.slug)}
                                        />
                                        <Label htmlFor={cat.slug} className="font-normal">
                                        {cat.name}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        )}
                        {pageType === 'secondary' && secondaryCategories.length > 0 && (
                            <div className='space-y-2'>
                                 <Label className="text-sm text-muted-foreground">Secundarias</Label>
                                {secondaryCategories.map(cat => (
                                    <div key={cat.id} className="flex items-center space-x-2">
                                        <Checkbox
                                        id={cat.slug}
                                        checked={selectedCategories.includes(cat.slug)}
                                        onCheckedChange={() => handleCategoryChange(cat.slug)}
                                        />
                                        <Label htmlFor={cat.slug} className="font-normal">
                                        {cat.name}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold mb-4">Precio</h3>
                    <Slider
                        max={maxPrice}
                        step={50}
                        value={priceRange}
                        onValueChange={(value) => setPriceRange(value as [number])}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-2">
                        <span>$0</span>
                        <span>${priceRange[0]}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>
            <div className="md:col-span-3">
                 {isLoading ? (
                    <div className="product-grid">
                        {Array.from({ length: 9 }).map((_, index) => <ProductCardSkeleton key={index} />)}
                    </div>
                 ) : itemsWithAds.length > 0 ? (
                    <div className="product-grid">
                       {itemsWithAds.map((item, index) => 
                           'isAd' in item && item.isAd ? (
                            <AdCard key={`ad-${index}`} ad={item.adDetails} />
                           ) : 'slug' in item ? (
                            <ProductCard 
                              key={item.slug} 
                              product={item} 
                              index={index}
                              onQuickViewOpen={handleQuickViewOpen}
                            />
                           ) : null
                        )}
                    </div>
                 ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground animate-fade-in py-16">
                    <p className="text-lg">No se encontraron productos que coincidan con tu búsqueda.</p>
                    <p className="text-sm">Intenta ajustar los filtros o explorar la categoría completa.</p>
                     <Button variant="link" onClick={clearFilters} className="mt-4">Limpiar filtros</Button>
                  </div>
                )}
            </div>
        </div>
      </div>
      {selectedProduct && (
        <QuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            product={selectedProduct}
        />
      )}
    </>
  );
}
