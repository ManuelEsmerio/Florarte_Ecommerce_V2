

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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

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
  const [selectedCategories, setSelectedCategories] = useState<string[]>(pageType === 'category' && initialCategory ? [initialCategory.slug] : []);

  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  useEffect(() => {
    setProducts(initialProducts);
    setCategory(initialCategory);
    setCategories(initialCategories || []);
    if (pageType === 'category' && initialCategory) {
      setSelectedCategories([initialCategory.slug]);
    }
  }, [initialProducts, initialCategory, initialCategories, pageType]);
  
  const maxPrice = useMemo(() => {
    const allProducts = initialProducts || [];
    if (allProducts.length === 0) return 5000;
    return Math.ceil(Math.max(...allProducts.map(p => p.price || 0), 0) / 100) * 100;
  }, [initialProducts]);

  useEffect(() => {
    setPriceRange([maxPrice]);
  }, [maxPrice]);
  
  const handleCategoryChange = (slug: string, isParent: boolean) => {
    setSelectedCategories(prev => {
        let newSelection = [...prev];
        const isCurrentlySelected = newSelection.includes(slug);
        const parentCategory = categories.find(c => c.slug === slug && isParent);
        const subcategories = parentCategory ? categories.filter(c => c.parent_id === parentCategory.id) : [];

        if (isCurrentlySelected) {
            // Uncheck
            newSelection = newSelection.filter(s => s !== slug);
            if (isParent && parentCategory) {
                // Uncheck all children
                const childrenSlugs = subcategories.map(s => s.slug);
                newSelection = newSelection.filter(s => !childrenSlugs.includes(s));
            }
        } else {
            // Check
            newSelection.push(slug);
            if (isParent && parentCategory) {
                // Check all children
                const childrenSlugs = subcategories.map(s => s.slug);
                newSelection.push(...childrenSlugs);
            }
        }
        
        // Parent check/uncheck logic based on children
        categories.filter(c => !c.parent_id).forEach(parent => {
            const parentSubs = categories.filter(s => s.parent_id === parent.id);
            if (parentSubs.length > 0) {
                const allChildrenSelected = parentSubs.every(s => newSelection.includes(s.slug));
                if (allChildrenSelected && !newSelection.includes(parent.slug)) {
                    newSelection.push(parent.slug);
                } else if (!allChildrenSelected && newSelection.includes(parent.slug)) {
                     // This condition is tricky, only uncheck parent if it was UNCHECKED directly
                    // Or if all children are now unchecked
                    const anyChildSelected = parentSubs.some(s => newSelection.includes(s.slug));
                    if (!anyChildSelected) {
                       newSelection = newSelection.filter(s => s !== parent.slug);
                    }
                }
            }
        });
        
        return [...new Set(newSelection)]; // Ensure uniqueness
    });
  };


  const filteredProducts = useMemo(() => {
    return products.filter(product => {
        const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category.slug) || (product.category.parent_id && selectedCategories.includes(categories.find(c=>c.id === product.category.parent_id)?.slug || ''));
        const searchMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.code.toLowerCase().includes(searchTerm.toLowerCase());
        const priceMatch = (product.price || product.variants?.[0]?.price || 0) <= priceRange[0];
        
        return categoryMatch && searchMatch && priceMatch;
    });
  }, [products, selectedCategories, searchTerm, priceRange, categories]);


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

  const mainCategories = useMemo(() => categories.filter(c => c.is_primary && !c.parent_id && c.slug !== 'complementos'), [categories]);
  const getSubcategories = (parentId: number) => categories.filter(c => c.parent_id === parentId);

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
                       <Accordion type="multiple" className="w-full">
                         {mainCategories.map(cat => {
                           const subcategories = getSubcategories(cat.id);
                           const allChildrenSelected = subcategories.length > 0 && subcategories.every(s => selectedCategories.includes(s.slug));
                           const isParentSelected = selectedCategories.includes(cat.slug) || allChildrenSelected;

                           return (
                            <AccordionItem value={cat.slug} key={cat.id}>
                                <div className="flex items-center space-x-2 hover:bg-accent/50 rounded-md pr-2">
                                  <div className="flex items-center space-x-2 p-2 flex-1">
                                      <Checkbox
                                        id={cat.slug}
                                        checked={isParentSelected}
                                        onCheckedChange={() => handleCategoryChange(cat.slug, true)}
                                      />
                                      <Label htmlFor={cat.slug} className="font-normal cursor-pointer flex-1">{cat.name}</Label>
                                  </div>
                                  {subcategories.length > 0 && (
                                    <AccordionTrigger className="p-2 [&[data-state=open]>svg]:rotate-180" />
                                  )}
                                </div>
                               {subcategories.length > 0 && (
                                   <AccordionContent>
                                     <div className="pl-8 pt-2 space-y-2">
                                       {subcategories.map(sub => (
                                         <div key={sub.id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={sub.slug}
                                                checked={selectedCategories.includes(sub.slug)}
                                                onCheckedChange={() => handleCategoryChange(sub.slug, false)}
                                            />
                                            <Label htmlFor={sub.slug} className="font-normal">
                                                {sub.name}
                                            </Label>
                                          </div>
                                       ))}
                                     </div>
                                   </AccordionContent>
                               )}
                            </AccordionItem>
                           )
                         })}
                       </Accordion>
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

