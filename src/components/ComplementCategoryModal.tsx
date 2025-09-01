
// src/components/ComplementCategoryModal.tsx

'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from './ui/button';
import type { ProductCategory, Product } from '@/lib/definitions';
import { Gift, Heart, Loader2, Wind, CakeSlice, ArrowLeft, Check } from 'lucide-react';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Card, CardContent } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { cn } from '@/lib/utils';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { ComplementQuickView } from './ComplementQuickView';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useProductContext } from '@/context/ProductContext';


interface ComplementCategoryModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  complementCategories: ProductCategory[];
  selectedComplements: Product[];
  onConfirm: (newSelection: Product[]) => void;
  startView?: 'recommended' | 'all';
}

const categoryIcons: { [key: string]: React.ReactNode } = {
    'globos': <Wind className="h-6 w-6 text-primary" />,
    'peluches': <Heart className="h-6 w-6 text-primary" />,
    'chocolates': <Gift className="h-6 w-6 text-primary" />,
    'pastel': <CakeSlice className="h-6 w-6 text-primary" />,
};

const AllCategoriesView = ({ 
    onBack, 
    view,
    complementCategories, 
    internalSelection, 
    handleToggleComplement 
}: { 
    onBack: () => void, 
    view: 'recommended' | 'all',
    complementCategories: ProductCategory[], 
    internalSelection: Product[], 
    handleToggleComplement: (complement: Product) => void 
}) => {
    const { isLoading: isContextLoading } = useProductContext();
    const [productsByCategory, setProductsByCategory] = useState<Record<string, Product[]>>({});
    const [loadingCategories, setLoadingCategories] = useState<Set<number>>(new Set());
    const { toast } = useToast();

    const fetchProductsForCategory = useCallback(async (categoryId: number) => {
        setLoadingCategories(prev => new Set(prev).add(categoryId));
        try {
            const category = complementCategories.find(c => c.id === categoryId);
            if (!category) return;
            const response = await fetch(`/api/products?category=${category.slug}`);
            const data = await handleApiResponse(response);
            setProductsByCategory(prev => ({
                ...prev,
                [categoryId]: data.products || []
            }));
        } catch (error) {
            toast({ title: 'Error', description: `No se pudieron cargar los productos de esta categoría.`, variant: 'destructive'});
        } finally {
            setLoadingCategories(prev => {
                const newSet = new Set(prev);
                newSet.delete(categoryId);
                return newSet;
            });
        }
    }, [complementCategories, toast]);
    
    if (isContextLoading) {
        return (
            <div className="flex justify-center items-center h-full p-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full overflow-hidden">
             {view === 'recommended' && (
                <div className="p-6 pt-0 flex-shrink-0">
                    <Button variant="ghost" onClick={onBack} className="-ml-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Recomendados
                    </Button>
                </div>
            )}
            <div className="flex-grow overflow-y-auto px-6">
                 {complementCategories.length === 0 ? (
                     <div className="text-center p-10 text-muted-foreground">No hay categorías de complementos disponibles.</div>
                 ) : (
                    <Accordion 
                        type="multiple" 
                        className="w-full"
                        onValueChange={(values) => {
                            values.forEach(slug => {
                                const category = complementCategories.find(c => c.slug === slug);
                                if (category && !productsByCategory[category.id] && !loadingCategories.has(category.id)) {
                                    fetchProductsForCategory(category.id);
                                }
                            })
                        }}
                    >
                        {complementCategories.map(category => (
                            <AccordionItem value={category.slug} key={category.slug}>
                                <AccordionTrigger className="text-lg hover:no-underline">
                                    <div className='flex items-center gap-4'>
                                        {categoryIcons[category.slug] || <Gift className="h-6 w-6 text-primary" />}
                                        <span>{category.name}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                {loadingCategories.has(category.id) ? (
                                    <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                                ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {(productsByCategory[category.id] || []).map(complement => {
                                        const isSelected = !!internalSelection.find(c => c.id === complement.id);
                                        return (
                                            <Card 
                                                key={complement.id}
                                                className={cn(
                                                    "relative group overflow-hidden cursor-pointer transition-all",
                                                    isSelected && "ring-2 ring-primary"
                                                )}
                                                onClick={() => handleToggleComplement(complement)}
                                            >
                                                <CardContent className="p-0 flex-grow flex flex-col">
                                                    <Image
                                                        src={complement.image || 'https://placehold.co/150x150.png'}
                                                        alt={complement.name}
                                                        width={150}
                                                        height={150}
                                                        className="w-full h-auto object-cover aspect-square"
                                                    />
                                                    <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
                                                        <p className="text-sm truncate font-medium">{complement.name}</p>
                                                        <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                                                    </div>
                                                    <div className="absolute top-2 right-2 bg-white rounded-sm">
                                                        <Checkbox
                                                            checked={isSelected}
                                                            className="h-6 w-6 border-2 pointer-events-none"
                                                        />
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                                )}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                )}
            </div>
        </div>
    )
}

export function ComplementCategoryModal({
  isOpen,
  onOpenChange,
  complementCategories,
  selectedComplements: initialSelectedComplements,
  onConfirm,
  startView = 'recommended',
}: ComplementCategoryModalProps) {
  
  const [internalSelection, setInternalSelection] = useState<Product[]>(initialSelectedComplements);
  const [view, setView] = useState<'recommended' | 'all'>(startView);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [activeComplement, setActiveComplement] = useState<Product | null>(null);
  const [recommendedComplements, setRecommendedComplements] = useState<Product[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if(isOpen) {
        setInternalSelection(initialSelectedComplements);
        setView(startView);
    }
  }, [isOpen, initialSelectedComplements, startView]);
  
  useEffect(() => {
    const fetchRecommended = async () => {
        try {
            const res = await fetch('/api/products?category=complemento');
            if(!res.ok) return;
            const data = await res.json();
            setRecommendedComplements(data.data.products || []);
        } catch (error) {
            //
        }
    }
    if (isOpen && view === 'recommended' && recommendedComplements.length === 0) {
        fetchRecommended();
    }
  }, [isOpen, view, recommendedComplements.length]);

  const handleToggleComplement = (complement: Product) => {
    setInternalSelection(prev => {
        const isSelected = prev.find(c => c.id === complement.id);
        if(isSelected) {
            return prev.filter(c => c.id !== complement.id);
        } else {
            return [...prev, complement];
        }
    });
  }

  const handleOpenQuickView = (complement: Product) => {
    setActiveComplement(complement);
    setIsQuickViewOpen(true);
  }

  const handleConfirm = () => {
    const initialIds = new Set(initialSelectedComplements.map(c => c.id));
    const currentIds = new Set(internalSelection.map(c => c.id));
    
    const hasChanged = initialIds.size !== currentIds.size || [...initialIds].some(id => !currentIds.has(id));

    if (!hasChanged) {
        toast({
            title: 'No hay cambios',
            description: 'No has seleccionado ningún complemento nuevo.',
        });
        return;
    }

    onConfirm(internalSelection);
    onOpenChange(false);
  }

  return (
    <>
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
            "max-w-4xl flex flex-col h-auto max-h-[90vh] p-0"
        )}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-headline text-2xl text-center">
            {view === 'recommended' ? 'Complementar pedido (opcional)' : 'Todos los Complementos'}
          </DialogTitle>
        </DialogHeader>
        
        {view === 'recommended' ? (
             <div className="px-6 flex-grow flex flex-col min-h-0">
                <Carousel
                    opts={{ align: "start", loop: false }}
                    className="w-full -mx-4"
                >
                    <CarouselContent className="px-4">
                        {recommendedComplements.slice(0, 7).map(complement => (
                             <CarouselItem key={complement.id} className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                                 <Card 
                                    className="relative group overflow-hidden cursor-pointer transition-all h-full flex flex-col"
                                    onClick={() => handleOpenQuickView(complement)}
                                 >
                                    <CardContent className="p-0 flex-grow flex flex-col">
                                        <Image
                                            src={complement.image || 'https://placehold.co/150x150.png'}
                                            alt={complement.name}
                                            width={150}
                                            height={150}
                                            className="w-full h-auto object-cover aspect-square"
                                        />
                                        <div className="p-2 text-center bg-background flex-grow flex flex-col justify-center">
                                            <p className="text-sm truncate font-medium">{complement.name}</p>
                                            <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                                        </div>
                                         <div className="absolute top-2 right-2 bg-white rounded-sm" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleToggleComplement(complement); }}>
                                            <Checkbox
                                                checked={!!internalSelection.find(c => c.id === complement.id)}
                                                className="h-6 w-6 border-2 pointer-events-none"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </CarouselItem>
                        ))}
                        <CarouselItem className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                             <Card
                                className="h-full flex flex-col items-center justify-center bg-muted/50 hover:bg-muted cursor-pointer text-center"
                                onClick={() => setView('all')}
                                >
                                <CardContent className="p-4 flex flex-col items-center justify-center">
                                    <Gift className="mx-auto h-8 w-8 text-primary" />
                                    <p className="mt-2 text-sm font-semibold">Ver globos y más</p>
                                </CardContent>
                            </Card>
                        </CarouselItem>
                    </CarouselContent>
                    <CarouselPrevious className="absolute -left-3 top-1/2 -translate-y-1/2"/>
                    <CarouselNext className="absolute -right-3 top-1/2 -translate-y-1/2"/>
                </Carousel>
            </div>
        ) : (
            <AllCategoriesView view={view} onBack={() => setView('recommended')} complementCategories={complementCategories} internalSelection={internalSelection} handleToggleComplement={handleToggleComplement} />
        )}
       
        <DialogFooter className="p-6 border-t mt-auto">
          <Button onClick={handleConfirm} className="w-full sm:w-auto" size="lg">Agregar al carrito</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
     {activeComplement && (
        <ComplementQuickView
            isOpen={isQuickViewOpen}
            onOpenChange={setIsQuickViewOpen}
            complement={activeComplement}
            isSelected={!!internalSelection.find(c => c.id === activeComplement.id)}
            onToggleComplement={() => handleToggleComplement(activeComplement)}
        />
     )}
    </>
  );
}
