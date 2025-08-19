

'use client';

import { useState, useMemo, useEffect } from 'react';
import { ProductCard } from '@/components/ProductCard';
import type { Product, ProductCategory } from '@/lib/definitions';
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
import { Search } from 'lucide-react';
import { useProductContext } from '@/context/ProductContext';


interface CategoryPageClientProps {
  categorySlug?: string | null;
  pageType: 'category' | 'all' | 'secondary';
}

export function CategoryPageClient({ 
    categorySlug,
    pageType 
}: CategoryPageClientProps) {
  
  const { products: allProducts, categories: allCategories, isLoading } = useProductContext();

  const [filteredClientProducts, setFilteredClientProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number]>([5000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { currentCategory, initialProducts, subcategories } = useMemo(() => {
    const currentCategory = categorySlug
      ? allCategories.find(c => c.slug === categorySlug)
      : null;
    
    const subcategories = currentCategory 
      ? allCategories.filter(c => c.parent_id === currentCategory.id)
      : [];
  
    let initialProducts: Product[] = [];
  
    if (pageType === "all") {
      initialProducts = allProducts;
    } 
    else if (pageType === "secondary") {
      const complementoCategory = allCategories.find(c => c.slug === "complemento");
      if (complementoCategory) {
        const categoryIdsToShow = [
          complementoCategory.id,
          ...allCategories.filter(c => c.parent_id === complementoCategory.id).map(c => c.id)
        ];
        initialProducts = allProducts.filter(p => categoryIdsToShow.includes(p.category.id));
      }
    } 
    else if (currentCategory) {
      const categoryIdsToShow = [
        currentCategory.id,
        ...allCategories.filter(c => c.parent_id === currentCategory.id).map(c => c.id),
      ];
      initialProducts = allProducts.filter(p =>
        categoryIdsToShow.includes(p.category.id)
      );
    }
  
    return { currentCategory, initialProducts, subcategories };
  }, [categorySlug, allProducts, allCategories, pageType]);
  
  const maxPrice = useMemo(() => {
    if (isLoading || allProducts.length === 0) return 5000;
    const allPrices = allProducts.flatMap(p => 
      p.has_variants && p.variants ? p.variants.map(v => v.price) : [p.price]
    );
    return Math.ceil(Math.max(...allPrices, 0) / 100) * 100;
  }, [allProducts, isLoading]);

  useEffect(() => {
    setPriceRange([maxPrice]);
    // Reset local filters when the main data changes
    if(pageType === 'all' || pageType === 'secondary') {
        setSelectedCategories([]);
    } else {
        setSelectedCategories(categorySlug ? [categorySlug, ...subcategories.map(s => s.slug)] : []);
    }
  }, [maxPrice, categorySlug, pageType, subcategories]);
  
  useEffect(() => {
    const expandedSelectedCategories = selectedCategories.flatMap(slug => {
      const category = allCategories.find(c => c.slug === slug);
      if (!category || category.parent_id) return [slug]; // Only expand parent categories
      const descendants = allCategories.filter(c => c.parent_id === category.id).map(c => c.slug);
      return [slug, ...descendants];
    });

    const categoriesToFilter = pageType !== 'all' && selectedCategories.length > 0
        ? selectedCategories.filter(slug => slug !== categorySlug)
        : expandedSelectedCategories;

    const filtered = initialProducts.filter(product => {
      const searchMatch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.code.toLowerCase().includes(searchTerm.toLowerCase());
  
      const productPrice =
        product.sale_price ??
        product.variants?.[0]?.sale_price ??
        product.variants?.[0]?.price ??
        product.price;
  
      const priceMatch = productPrice <= priceRange[0];
      
      const categoryMatch = categoriesToFilter.length === 0 || categoriesToFilter.includes(product.category.slug);

      return searchMatch && priceMatch && categoryMatch;
    });
  
    setFilteredClientProducts(filtered);
  }, [searchTerm, priceRange, selectedCategories, initialProducts, allCategories, pageType, categorySlug]);


  const handleCategoryChange = (slug: string) => {
    setSelectedCategories(prev => {
        let newSelection = [...prev];
        const isCurrentlySelected = newSelection.includes(slug);
        const categoryClicked = allCategories.find(c => c.slug === slug);
        const isParent = !categoryClicked?.parent_id;
        const childrenSlugs = isParent ? allCategories.filter(c => c.parent_id === categoryClicked?.id).map(s => s.slug) : [];

        if (isCurrentlySelected) {
            newSelection = newSelection.filter(s => s !== slug);
            if (isParent) newSelection = newSelection.filter(s => !childrenSlugs.includes(s));
            else {
                 const parent = allCategories.find(p => p.id === categoryClicked?.parent_id);
                 if (parent) newSelection = newSelection.filter(s => s !== parent.slug);
            }
        } else {
            newSelection.push(slug);
            if (isParent) newSelection.push(...childrenSlugs);
            else {
                 const parent = allCategories.find(p => p.id === categoryClicked?.parent_id);
                 if (parent) {
                    const siblings = allCategories.filter(s => s.parent_id === parent.id);
                    const allSiblingsSelected = siblings.every(s => newSelection.includes(s.slug));
                    if (allSiblingsSelected) newSelection.push(parent.slug);
                 }
            }
        }
        return [...new Set(newSelection)];
    });
  };
  
   const handleSubcategoryChange = (slug: string) => {
    setSelectedCategories(prev => {
      const baseCategories = [categorySlug, ...subcategories.map(s => s.slug)];
      
      const isSelected = prev.includes(slug);
      
      let newSelection;
      if (isSelected) {
        newSelection = prev.filter(s => s !== slug);
      } else {
        newSelection = [...prev, slug];
      }

      // If all subcategories are deselected, revert to showing all products of the parent.
      if (newSelection.filter(s => s !== categorySlug).length === 0) {
        return baseCategories;
      }
      
      return newSelection;
    });
  };

  const itemsWithAds = useMemo(() => {
    if (pageType !== 'all') return filteredClientProducts;
    const items: (Product | { isAd: true; adDetails: any })[] = [...filteredClientProducts];
    if (adData.length > 0) {
      if (items.length >= 3) items.splice(3, 0, { isAd: true, adDetails: adData.find(ad => ad.size === 'double') || adData[0] });
      if (items.length >= 9) items.splice(9, 0, { isAd: true, adDetails: adData.find(ad => ad.size === 'single') || adData[1] });
    }
    return items;
  }, [filteredClientProducts, pageType]);

  const handleQuickViewOpen = (product: Product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };
  
  const clearFilters = () => {
    setSearchTerm('');
    setPriceRange([maxPrice]);
    if(pageType === 'all' || pageType === 'secondary') setSelectedCategories([]);
    else setSelectedCategories(categorySlug ? [categorySlug, ...subcategories.map(s => s.slug)] : [])
  }

  const mainCategories = useMemo(() => allCategories.filter(c => !c.parent_id), [allCategories]);
  const getSubcategories = (parentId: number) => allCategories.filter(c => c.parent_id === parentId);

  const getTitle = () => {
    if (pageType === 'all') return 'Todos los Productos';
    if (pageType === 'secondary') return 'Complementos';
    return currentCategory?.name || 'Categoría';
  }
  
  const showAllFilters = pageType === 'all' || pageType === 'secondary';
  const showSubcategoryFilters = pageType === 'category' && subcategories.length > 0;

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
                    {isLoading ? <Skeleton className="h-5 w-32" /> : getTitle()}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          
          <h1 className="text-4xl font-bold tracking-tight font-headline mb-4 animate-fade-in-up">
            {isLoading ? <Skeleton className="h-10 w-3/4" /> : getTitle()}
          </h1>
          <div className="text-lg text-muted-foreground mb-12 max-w-2xl">
            {isLoading ? <Skeleton className="h-6 w-full" /> : (pageType === 'all' ? 'Explora nuestra colección completa de arreglos y regalos.' : currentCategory?.description)}
          </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <aside className="md:col-span-1 animate-fade-in-up">
              <Card>
                <CardHeader>
                  <CardTitle>Filtrar</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Buscar por nombre..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                  {showAllFilters && (
                    <div className="space-y-4">
                      <h3 className="font-semibold -mb-2">Categoría</h3>
                        <div className="space-y-2">
                           {mainCategories.map(cat => {
                                const subcategories = getSubcategories(cat.id);
                                const allChildrenSelected = subcategories.length > 0 && subcategories.every(s => selectedCategories.includes(s.slug));
                                const isParentSelected = selectedCategories.includes(cat.slug) || allChildrenSelected;
                                return (
                                    <div key={cat.id}>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id={cat.slug}
                                                checked={isParentSelected}
                                                onCheckedChange={() => handleCategoryChange(cat.slug)}
                                            />
                                            <Label htmlFor={cat.slug} className="font-semibold">{cat.name}</Label>
                                        </div>
                                        {subcategories.length > 0 && (
                                            <div className="pl-6 mt-2 space-y-2">
                                                {subcategories.map(sub => (
                                                    <div key={sub.id} className="flex items-center space-x-2">
                                                        <Checkbox
                                                            id={sub.slug}
                                                            checked={selectedCategories.includes(sub.slug)}
                                                            onCheckedChange={() => handleCategoryChange(sub.slug)}
                                                        />
                                                        <Label htmlFor={sub.slug} className="font-normal">{sub.name}</Label>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )
                           })}
                        </div>
                    </div>
                  )}
                  {showSubcategoryFilters && (
                      <div className="space-y-4">
                        <h3 className="font-semibold -mb-2">Filtrar por tipo</h3>
                        <div className="space-y-2">
                          {subcategories.map(sub => (
                            <div key={sub.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={sub.slug}
                                checked={selectedCategories.includes(sub.slug)}
                                onCheckedChange={() => handleSubcategoryChange(sub.slug)}
                              />
                              <Label htmlFor={sub.slug} className="font-normal">{sub.name}</Label>
                            </div>
                          ))}
                        </div>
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
                   <Button variant="outline" onClick={clearFilters} className="w-full">
                        Limpiar Filtros
                    </Button>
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

