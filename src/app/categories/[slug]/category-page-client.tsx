// src/app/categories/[slug]/category-page-client.tsx
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { ProductCard } from '@/components/ProductCard';
import type { Product, ProductCategory, Occasion, Announcement, Tag } from '@/lib/definitions';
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
import { Search, Loader2, Filter, SlidersHorizontal, X } from 'lucide-react';
import { handleApiResponse } from '@/utils/handleApiResponse';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useSearchParams } from 'next/navigation';


type SortOption = 'recommended' | 'price-asc' | 'price-desc';
const PRODUCT_LIMIT = 999; // Set a high limit to fetch all products for client-side filtering

interface CategoryPageClientProps {
  categorySlug?: string | null;
  pageType: 'category' | 'all' | 'occasion';
  occasionSlug?: string | null;
}

export function CategoryPageClient({ 
    categorySlug,
    pageType,
    occasionSlug
}: CategoryPageClientProps) {
  
  const { apiFetch } = useAuth();
  const searchParams = useSearchParams();
  const initialOccasionSlug = searchParams.get('occasion');


  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<ProductCategory[]>([]);
  const [allOccasions, setAllOccasions] = useState<Occasion[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
        let productsUrl = `/api/products?limit=${PRODUCT_LIMIT}`;
        if (pageType === 'category' && categorySlug) {
            productsUrl += `&category=${categorySlug}`;
        }
        
        const productsPromise = apiFetch(productsUrl);
        const homeDataPromise = apiFetch('/api/home');

        const [productsRes, homeDataRes] = await Promise.all([productsPromise, homeDataPromise]);
        
        const productsData = await handleApiResponse(productsRes);
        const homeData = await handleApiResponse(homeDataRes);
        
        setAllProducts(productsData.products || []);
        setAllCategories(homeData.categories || []);
        setAllOccasions(homeData.occasions || []);
        setAllTags(homeData.tags || []);
        setAnnouncements(homeData.announcements || []);

    } catch (error) {
        console.error("Failed to fetch initial page data:", error);
    } finally {
        setIsLoading(false);
    }
  }, [pageType, categorySlug, apiFetch]);
  
  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);


  const [filteredClientProducts, setFilteredClientProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number]>([5000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(initialOccasionSlug ? [initialOccasionSlug] : []);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>('recommended');
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { currentCategory, subcategories } = useMemo(() => {
    let currentCategory: ProductCategory | null = null;
    if (pageType === 'category' && categorySlug) {
      currentCategory = allCategories.find(c => c.slug === categorySlug) || null;
    }
  
    const subcategories = currentCategory
      ? allCategories.filter(c => c.parent_id === currentCategory!.id)
      : [];
  
    return { currentCategory, subcategories };
  }, [pageType, categorySlug, allCategories]);

  const currentOccasion = useMemo(() => {
    if (pageType === 'occasion' && (occasionSlug || initialOccasionSlug)) {
        return allOccasions.find(o => o.slug === (occasionSlug || initialOccasionSlug)) || null;
    }
    return null;
  }, [pageType, occasionSlug, initialOccasionSlug, allOccasions]);
  
  const maxPrice = useMemo(() => {
    if (allProducts.length === 0) return 5000;
    const allPrices = allProducts.flatMap(p => 
      p.has_variants && p.variants ? p.variants.map(v => v.price) : [p.price]
    );
    return Math.ceil(Math.max(...allPrices, 0) / 100) * 100;
  }, [allProducts]);

  useEffect(() => {
    setPriceRange([maxPrice]);
    setSelectedCategories([]);
    setSelectedOccasions(initialOccasionSlug ? [initialOccasionSlug] : []);
    setSelectedTags([]);
  }, [maxPrice, currentCategory, subcategories, pageType, currentOccasion, initialOccasionSlug]);
  
  useEffect(() => {
    const filterAndSortProducts = () => {
        let categoriesToFilter: string[] = [];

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
        
        const isFilteringSubcategories = pageType === 'category' && categoriesToFilter.length > 0;

        let filtered = allProducts.filter(product => {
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
            
            const occasionMatch = selectedOccasions.length === 0 || product.occasions?.some(occ => selectedOccasions.includes(occ.slug));
            const tagMatch = selectedTags.length === 0 || product.tags?.some(tag => selectedTags.includes(tag.name));

            let initialOccasionMatch = true;
            if(pageType === 'occasion' && currentOccasion) {
                initialOccasionMatch = product.occasions?.some(o => o.id === currentOccasion.id) || false;
            }

            return searchMatch && priceMatch && categoryMatch && occasionMatch && tagMatch && initialOccasionMatch;
        });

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
                    return 0; 
            }
        });

        setFilteredClientProducts(sorted);
    };

    filterAndSortProducts();
  }, [searchTerm, priceRange, selectedCategories, selectedOccasions, selectedTags, sortOption, allProducts, allCategories, pageType, currentOccasion]);


  const handleCategoryChange = (slug: string) => {
    setSelectedCategories(prev => {
        let newSelection = [...prev];
        const isCurrentlySelected = newSelection.includes(slug);
        const categoryClicked = allCategories.find(c => c.slug === slug);
        const isParent = !categoryClicked?.parent_id;
        const childrenSlugs = isParent ? allCategories.filter(c => c.parent_id === categoryClicked?.id).map(s => s.slug) : [];

        if (isCurrentlySelected) {
            // Deselect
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
            // Select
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

  const handleOccasionChange = (slug: string) => {
    setSelectedOccasions(prev => {
        const newSelection = prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug];
        return newSelection;
    });
  };

  const handleTagChange = (name: string) => {
      setSelectedTags(prev => {
        const newSelection = prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name];
        return newSelection;
      });
  };

  const itemsWithAds = useMemo(() => {
    if (pageType !== 'all' || announcements.length === 0) {
      return filteredClientProducts;
    }
  
    const shuffledAds = [...announcements].sort(() => 0.5 - Math.random());
    const items: (Product | { isAd: true; adDetails: any })[] = [];
    let adIndex = 0;
    
    for (let i = 0; i < filteredClientProducts.length; i++) {
      items.push(filteredClientProducts[i]);
      
      if ((i + 1) % 6 === 0 && adIndex < shuffledAds.length) {
        const ad = shuffledAds[adIndex];
        items.push({ 
          isAd: true, 
          adDetails: {
            ...ad,
            size: adIndex === 0 ? 'double' : 'single' 
          } 
        });
        adIndex++;
      }
    }
    
    return items;
  }, [filteredClientProducts, pageType, announcements]);


  const handleQuickViewOpen = (product: Product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  const mainCategories = useMemo(() => {
    return allCategories.filter(c => !c.parent_id);
  }, [allCategories]);

  const getSubcategories = (parentId: number) => allCategories.filter(c => c.parent_id === parentId);

  const { pageTitle, pageDescription } = useMemo(() => {
    if (pageType === 'category' && currentCategory) {
      return {
        pageTitle: currentCategory.name,
        pageDescription: currentCategory.description
      }
    }
    if (pageType === 'occasion' && currentOccasion) {
      return {
        pageTitle: `Ocasión: ${currentOccasion.name}`,
        pageDescription: currentOccasion.description
      }
    }
    // Default for /products/all
    return {
      pageTitle: 'Todos los Productos',
      pageDescription: 'Descubre toda la magia floral en un solo lugar. Explora nuestra colección completa de flores, arreglos y detalles que transforman cada momento en especial.'
    }
  }, [pageType, currentCategory, currentOccasion]);

  return (
    <>
      <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
           <Breadcrumb className="mb-8">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    {isLoading ? (
                        <BreadcrumbItem>
                            <Skeleton className="h-5 w-32" />
                        </BreadcrumbItem>
                    ) : pageType === 'category' && currentCategory ? (
                        <>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/products/all">Productos</BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>{currentCategory.name}</BreadcrumbPage>
                            </BreadcrumbItem>
                        </>
                    ) : pageType === 'occasion' && currentOccasion ? (
                        <>
                            <BreadcrumbItem>
                                <BreadcrumbPage>Ocasiones</BreadcrumbPage>
                            </BreadcrumbItem>
                             <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>{currentOccasion.name}</BreadcrumbPage>
                            </BreadcrumbItem>
                        </>
                    ) : (
                        <BreadcrumbItem>
                            <BreadcrumbPage>Todos los Productos</BreadcrumbPage>
                        </BreadcrumbItem>
                    )}
                </BreadcrumbList>
            </Breadcrumb>
          
          <div className="text-center md:text-left mb-8">
            <h1 className="text-3xl font-bold tracking-tight font-headline mb-2 animate-fade-in-up">
                {isLoading ? <Skeleton className="h-9 w-3/4" /> : pageTitle}
            </h1>
            <div className="text-muted-foreground text-sm max-w-3xl mx-auto md:mx-0">
                 {isLoading ? <div className="space-y-1"><Skeleton className="h-4 w-full mt-2" /><Skeleton className="h-4 w-2/3 mt-1" /></div> : <p>{pageDescription}</p>}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                  <Select value={sortOption} onValueChange={(value) => setSortOption(value as SortOption)}>
                      <SelectTrigger className="w-full md:w-[280px]">
                          <SelectValue placeholder="Ordenar por..." />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="recommended">Productos recomendados</SelectItem>
                          <SelectItem value="price-asc">Precio: Menor a mayor</SelectItem>
                          <SelectItem value="price-desc">Precio: Mayor a menor</SelectItem>
                      </SelectContent>
                  </Select>
                   <Button variant="outline" className="h-9" onClick={() => setShowFilters(!showFilters)}>
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filtros
                  </Button>
              </div>
              <div className="flex items-center gap-2 flex-wrap justify-end w-full md:w-auto">
                <div className="text-sm font-medium text-muted-foreground w-full md:w-auto text-right">
                  {isLoading ? <div><Skeleton className="h-5 w-24" /></div> : `${filteredClientProducts.length} productos`}
                </div>
              </div>
          </div>

        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {showFilters && (
              <aside className="md:col-span-1 animate-fade-in-up">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Filter className="w-5 h-5 text-primary"/>Filtrar</CardTitle>
                  </CardHeader>
                  {isLoading ? (
                      <CardContent className="space-y-6">
                          <Skeleton className="h-10 w-full" />
                          <div className="space-y-4">
                              <Skeleton className="h-5 w-1/3" />
                              <div className="space-y-3 pl-2">
                                  <Skeleton className="h-5 w-full" />
                                  <Skeleton className="h-5 w-full" />
                                  <Skeleton className="h-5 w-full" />
                              </div>
                          </div>
                          <div className="space-y-4">
                              <Skeleton className="h-5 w-1/3" />
                              <Skeleton className="h-5 w-full" />
                          </div>
                      </CardContent>
                  ) : (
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
                    
                     {pageType === 'all' && (
                       <div className="space-y-4">
                          <h3 className="font-semibold uppercase text-muted-foreground text-sm tracking-wider">Categoría</h3>
                          <div className="space-y-2">
                             {mainCategories.map(cat => {
                                 const subCats = getSubcategories(cat.id);
                                 const isParentSelected = selectedCategories.includes(cat.slug);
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
                                                          <Label htmlFor={sub.slug} className="font-normal text-sm">{sub.name}</Label>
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

                    <div>
                      <h3 className="font-semibold uppercase text-muted-foreground text-sm tracking-wider mb-4">Precio</h3>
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

                    <div className="space-y-3">
                        <h3 className="font-semibold uppercase text-muted-foreground text-sm tracking-wider">Ocasión</h3>
                        <div className="flex flex-wrap gap-2">
                            {allOccasions.map(occ => (
                                <Button key={occ.id} variant={selectedOccasions.includes(occ.slug) ? 'default' : 'outline'} size="sm" onClick={() => handleOccasionChange(occ.slug)}>
                                    {occ.name}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="font-semibold uppercase text-muted-foreground text-sm tracking-wider">Etiquetas</h3>
                        <div className="space-y-2">
                            {allTags.map(tag => (
                                <div key={tag.id} className="flex items-center space-x-2">
                                    <Checkbox id={`tag-${tag.id}`} checked={selectedTags.includes(tag.name)} onCheckedChange={() => handleTagChange(tag.name)} />
                                    <Label htmlFor={`tag-${tag.id}`} className="font-normal">{tag.name}</Label>
                                </div>
                            ))}
                        </div>
                    </div>
                  </CardContent>
                  )}
                </Card>
              </aside>
            )}
            <div className={cn("transition-all duration-300", showFilters ? "md:col-span-3" : "md:col-span-4")}>
                 {isLoading ? (
                    <div className={cn("product-grid", !showFilters && 'product-grid-4-cols')}>
                        {Array.from({ length: 9 }).map((_, index) => <ProductCardSkeleton key={index} />)}
                    </div>
                 ) : itemsWithAds.length > 0 ? (
                    <div className={cn("product-grid", !showFilters && 'product-grid-4-cols')}>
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
