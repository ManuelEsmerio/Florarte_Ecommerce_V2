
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
import { Gift, Heart, Loader2, Wind, CakeSlice, ArrowLeft, Check, PlusCircle, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Card, CardContent } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { cn } from '@/lib/utils';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useProductContext } from '@/context/ProductContext';
import { useCart } from '@/context/CartContext';


interface ComplementCategoryModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  parentCartItemId: string;
}

const categoryIcons: { [key: string]: React.ReactNode } = {
    'globos': <Wind className="h-6 w-6 text-primary" />,
    'peluches': <Heart className="h-6 w-6 text-primary" />,
    'chocolates-y-dulces': <Gift className="h-6 w-6 text-primary" />,
    'pasteles': <CakeSlice className="h-6 w-6 text-primary" />,
};

const AllCategoriesView = ({ 
    complementCategories,
    parentCartItemId,
}: { 
    complementCategories: ProductCategory[],
    parentCartItemId: string,
}) => {
    const { cart, toggleComplement, isTogglingComplement } = useCart();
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
    
    const isSelected = (complementId: number) => {
        return cart.some(item => 
            item.id === complementId && 
            item.isComplement && 
            item.parentCartItemId?.toString() === parentCartItemId
        );
    }
    
    if (isContextLoading && complementCategories.length === 0) {
        return (
            <div className="flex justify-center items-center h-full p-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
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
                                    const selected = isSelected(complement.id);
                                    return (
                                        <Card 
                                            key={complement.id}
                                            className="relative group overflow-hidden transition-all"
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
                                                <Button 
                                                    size="sm"
                                                    variant={selected ? 'destructive' : 'default'}
                                                    className="w-full rounded-none rounded-b-lg"
                                                    onClick={() => toggleComplement(complement, parentCartItemId)}
                                                    disabled={isTogglingComplement}
                                                >
                                                    {isTogglingComplement ? (
                                                        <Loader2 className="h-4 w-4 animate-spin"/>
                                                    ) : selected ? (
                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                    ) : (
                                                        <PlusCircle className="h-4 w-4 mr-2" />
                                                    )}
                                                    {selected ? 'Quitar' : 'Agregar'}
                                                </Button>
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
    )
}

export function ComplementCategoryModal({
  isOpen,
  onOpenChange,
  parentCartItemId,
}: ComplementCategoryModalProps) {
  
  const { categories, isLoading } = useProductContext();

  const complementCategories = useMemo(() => {
    if (isLoading || categories.length === 0) return [];
    
    const parentCategory = categories.find(c => c.slug === 'complemento' || c.name.toLowerCase() === 'complementos');
    if (!parentCategory) return [];
    
    return categories.filter(c => c.parent_id === parentCategory.id);
  }, [categories, isLoading]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
            "max-w-4xl flex flex-col h-auto max-h-[90vh] p-0"
        )}
      >
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-headline text-2xl text-center">
            Complementa tu Regalo
          </DialogTitle>
        </DialogHeader>
        
        <AllCategoriesView 
            complementCategories={complementCategories}
            parentCartItemId={parentCartItemId}
        />
       
        <DialogFooter className="p-6 border-t mt-auto">
          <Button onClick={() => onOpenChange(false)} className="w-full sm:w-auto" size="lg">Listo</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
