
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from './ui/button';
import type { ProductCategory, Product } from '@/lib/product-data';
import { Gift, Heart, Loader2, Wind, CakeSlice } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Card, CardContent } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { cn } from '@/lib/utils';


interface ComplementCategoryModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  complementCategories: ProductCategory[];
  selectedComplements: Product[];
  onConfirm: (newSelection: Product[]) => void;
}

const categoryIcons: { [key: string]: React.ReactNode } = {
    'globos': <Wind className="h-6 w-6 text-primary" />,
    'peluches': <Heart className="h-6 w-6 text-primary" />,
    'chocolates': <Gift className="h-6 w-6 text-primary" />,
    'pastel': <CakeSlice className="h-6 w-6 text-primary" />,
};

export function ComplementCategoryModal({
  isOpen,
  onOpenChange,
  complementCategories,
  selectedComplements: initialSelectedComplements,
  onConfirm,
}: ComplementCategoryModalProps) {
  
  const { apiFetch } = useAuth();
  const { toast } = useToast();
  const [internalSelection, setInternalSelection] = useState<Product[]>(initialSelectedComplements);
  const [categoryProducts, setCategoryProducts] = useState<Record<string, Product[]>>({});
  const [loadingCategories, setLoadingCategories] = useState<Record<string, boolean>>({});
  
  useEffect(() => {
    if(isOpen) {
        setInternalSelection(initialSelectedComplements);
    }
  }, [isOpen, initialSelectedComplements]);

  const fetchCategoryComplements = useCallback(async (categorySlug: string) => {
    if (categoryProducts[categorySlug]) return; // Don't refetch
    
    setLoadingCategories(prev => ({ ...prev, [categorySlug]: true }));
    try {
        const res = await apiFetch(`/api/products?category=${categorySlug}&is_complement=true`);
        if (!res.ok) throw new Error('No se pudieron cargar los complementos de la categoría.');
        const data = await res.json();
        setCategoryProducts(prev => ({...prev, [categorySlug]: data}));
    } catch (error) {
        toast({ title: 'Error', description: 'No se pudieron cargar los complementos', variant: 'destructive'});
    } finally {
        setLoadingCategories(prev => ({ ...prev, [categorySlug]: false }));
    }
  }, [apiFetch, toast, categoryProducts]);
  
  const handleToggleComplement = (complement: Product) => {
    setInternalSelection(prev => {
        const isSelected = prev.find(c => c.id === complement.id);
        return isSelected ? prev.filter(c => c.id !== complement.id) : [...prev, complement];
    });
  }

  const handleConfirm = () => {
    onConfirm(internalSelection);
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
            "max-w-4xl flex flex-col h-auto max-h-[90vh]"
        )}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl text-center">
            Complementa tu Regalo
          </DialogTitle>
          <DialogDescription className="text-center">Elige los productos que deseas agregar a tu pedido.</DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
            <Accordion type="multiple" className="w-full">
                {complementCategories.map(category => (
                    <AccordionItem value={category.slug} key={category.slug} onClick={() => fetchCategoryComplements(category.slug)}>
                        <AccordionTrigger className="text-lg hover:no-underline">
                            <div className='flex items-center gap-4'>
                                {categoryIcons[category.slug] || <Gift className="h-6 w-6 text-primary" />}
                                <span>{category.name}</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                           {loadingCategories[category.slug] && <Loader2 className="mx-auto my-4 h-8 w-8 animate-spin text-primary" />}
                           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                             {categoryProducts[category.slug]?.map(complement => {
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
                                        <CardContent className="p-0 flex-grow">
                                            <Image
                                                src={complement.image || 'https://placehold.co/150x150.png'}
                                                alt={complement.name}
                                                width={150}
                                                height={150}
                                                className="w-full h-auto object-cover aspect-square"
                                            />
                                            <div className="p-2 text-center bg-background">
                                                <p className="text-sm truncate font-medium">{complement.name}</p>
                                                <p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p>
                                            </div>
                                            <div className="absolute top-2 right-2">
                                                <Checkbox
                                                    checked={isSelected}
                                                    className="h-6 w-6 border-2 bg-white pointer-events-none"
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                )
                             })}
                           </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleConfirm}>Confirmar Selección</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
