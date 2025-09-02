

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
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SortOption = 'recommended' | 'price-asc' | 'price-desc';


interface CategoryPageClientProps {
  categorySlug?: string | null;
  pageType: 'category' | 'all' | 'secondary';
}

export function CategoryPageClient({ 
    categorySlug,
    pageType 
}: CategoryPageClientProps) {
  
  const searchParams = useSearchParams();
  const occasionSlug = searchParams.get('occasion');

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [filteredClientProducts, setFilteredClientProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number]>([5000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>('recommended');
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  useEffect(() => {
    const fetchPageData = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/products');
            const data = await handleApiResponse(res);
            setAllProducts(data.products || []);
            setAllCategories(data.categories || []);
        } catch (error) {
            console.error("Failed to fetch page data", error);
        } finally {
            setIsLoading(false);
        }
    };
    fetchPageData();
  }, []);

  const { currentCategory, initialProducts, subcategories } = useMemo(() => {
    let currentCategory: ProductCategory | null = null;
    if (pageType === 'secondary') {
      currentCategory = allCategories.find(c => c.slug === 'complemento') || null;
    } else if (categorySlug) {
      currentCategory = allCategories.find(c => c.slug === categorySlug) || null;
    }
  
    const subcategories = currentCategory
      ? allCategories.filter(c => c.parent_id === currentCategory!.id)
      : [];
  
    let initialProducts: Product[] = [];
    if (pageType === "all") {
      initialProducts = allProducts;
    } else if (currentCategory) {
      const categoryIdsToShow = [
        currentCategory.id,
        ...subcategories.map(c => c.id),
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
    setSelectedCategories([]); // Reset subcategory selections on page change
  }, [maxPrice, currentCategory, subcategories, pageType]);
  
  useEffect(() => {
    const filterAndSortProducts = () => {
        let categoriesToFilter: string[] = [];

        // Determine which categories to use for filtering based on the page type and selections
        if (pageType === 'all') {
            categoriesToFilter = selectedCategories.flatMap(slug => {
                const category = allCategories.find(c => c.slug === slug);
                if (!category || category.parent_id) return [slug];
                const descendants = allCategories.filter(c => c.parent_id === category.id).map(c => c.slug);
                return [slug, ...descendants];
            });
        } else {
            categoriesToFilter = selectedCategories;
        }
        
        const isFilteringSubcategories = pageType !== 'all' && categoriesToFilter.length > 0 && categoriesToFilter.length < subcategories.length;

        let filtered = initialProducts.filter(product => {
            const searchMatch =
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.code.toLowerCase().includes(searchTerm.toLowerCase());
            
            const productPrice =
                product.sale_price ??
                product.variants?.[0]?.sale_price ??
                product.variants?.[0]?.price ??
                product.price;
            
            const priceMatch = productPrice <= priceRange[0];

            let categoryMatch = true;
            if (pageType === 'all') {
                categoryMatch = categoriesToFilter.length === 0 || categoriesToFilter.includes(product.category.slug);
            } else if (isFilteringSubcategories) {
                categoryMatch = categoriesToFilter.includes(product.category.slug);
            }
            
            const occasionMatch = occasionSlug ? product.occasions?.some(o => o.slug === occasionSlug) : true;


            return searchMatch && priceMatch && categoryMatch && occasionMatch;
        });

        // Sorting logic
        const sorted = [...filtered].sort((a, b) => {
            const priceA = a.sale_price ?? (a.variants?.[0]?.sale_price ?? a.variants?.[0]?.price ?? a.price);
            const priceB = b.sale_price ?? (b.variants?.[0]?.sale_price ?? b.variants?.[0]?.price ?? b.price);

            switch (sortOption) {
                case 'price-asc':
                    return priceA - priceB;
                case 'price-desc':
                    return priceB - priceA;
                case 'recommended':
                default:
                    const isARecommended = a.tags?.some(t => t.name === 'más vendido');
                    const isBRecommended = b.tags?.some(t => t.name === 'más vendido');
                    if (isARecommended && !isBRecommended) return -1;
                    if (!isARecommended && isBRecommended) return 1;
                    return 0; // O mantener un orden secundario, como por defecto
            }
        });

        setFilteredClientProducts(sorted);
    };

    filterAndSortProducts();
  }, [searchTerm, priceRange, selectedCategories, sortOption, initialProducts, allCategories, pageType, subcategories.length, occasionSlug]);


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
                 if (parent) {
                    const allSiblingsSelected = allCategories
                        .filter(s => s.parent_id === parent.id)
                        .every(s => newSelection.includes(s.slug));
                    if (!allSiblingsSelected) {
                        newSelection = newSelection.filter(s => s !== parent.slug);
                    }
                 }
            }
        } else {
            newSelection.push(slug);
            if (isParent) {
                newSelection.push(...childrenSlugs);
            } else {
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
    setSelectedCategories([]);
  }

  const mainCategories = useMemo(() => allCategories.filter(c => !c.parent_id), [allCategories]);
  const getSubcategories = (parentId: number) => allCategories.filter(c => c.parent_id === parentId);

  const getTitle = () => {
    if (occasionSlug) return allProducts.find(p => p.occasions?.some(o => o.slug === occasionSlug))?.occasions?.find(o => o.slug === occasionSlug)?.name || 'Ocasión';
    if (pageType === 'all') return 'Todos los Productos';
    if (pageType === 'secondary') return 'Complementos';
    return currentCategory?.name || 'Categoría';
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
                    {isLoading ? <Skeleton className="h-5 w-32" /> : getTitle()}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          
          <div className="text-center md:text-left mb-8">
            <h1 className="text-3xl font-bold tracking-tight font-headline mb-2 animate-fade-in-up">
                Envía Arreglos Florales para Ocasiones Especiales con Florería Florarte
            </h1>
            <p className="text-muted-foreground text-sm max-w-3xl mx-auto md:mx-0">
                Cada momento merece ser recordado con flores. Celebra la vida, el amor y la amistad con un detalle único.
                Desde cumpleaños hasta aniversarios, deja que las flores hablen por ti y hagan inolvidable cada ocasión.
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
              <div className="flex items-center gap-4">
                  <Select value={sortOption} onValueChange={(value) => setSortOption(value as SortOption)}>
                      <SelectTrigger className="w-[280px]">
                          <SelectValue placeholder="Ordenar por..." />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="recommended">Productos recomendados</SelectItem>
                          <SelectItem value="price-asc">Precio: Menor a mayor</SelectItem>
                          <SelectItem value="price-desc">Precio: Mayor a menor</SelectItem>
                      </SelectContent>
                  </Select>
              </div>
              <div className="text-sm font-medium text-muted-foreground">
                {isLoading ? <Skeleton className="h-5 w-24" /> : `${filteredClientProducts.length} productos`}
              </div>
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
                  
                   {pageType === 'all' && !occasionSlug ? (
                     <div className="space-y-4">
                        <h3 className="font-semibold -mb-2">Categoría</h3>
                        <div className="space-y-2">
                           {mainCategories.map(cat => {
                               const subCats = getSubcategories(cat.id);
                               const allChildrenSelected = subCats.length > 0 && subCats.every(s => selectedCategories.includes(s.slug));
                               const isParentSelected = selectedCategories.includes(cat.slug) || allChildrenSelected;
                                return (
                                    <div key={cat.id}>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox id={cat.slug} checked={isParentSelected} onCheckedChange={() => handleCategoryChange(cat.slug)} />
                                            <Label htmlFor={cat.slug} className="font-semibold">{cat.name}</Label>
                                        </div>
                                         {subCats.length > 0 && (
                                            <div className="pl-6 mt-2 space-y-2">
                                                {subCats.map(sub => (
                                                    <div key={sub.id} className="flex items-center space-x-2">
                                                        <Checkbox id={sub.slug} checked={selectedCategories.includes(sub.slug)} onCheckedChange={() => handleCategoryChange(sub.slug)} />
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
                   ) : subcategories.length > 0 && (
                      <div className="space-y-4">
                          <h3 className="font-semibold">{currentCategory?.name}</h3>
                           <div className="space-y-2">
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
