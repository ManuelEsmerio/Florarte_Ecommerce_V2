// src/components/QuickView.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, ProductVariant, ProductRow } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import DateTimePicker from './DateTimePicker';
import { Table, TableBody, TableCell, TableRow } from './ui/table';
import { Skeleton } from './ui/skeleton';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useCart } from '@/context/CartContext';
import { Flower2, Heart, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import ShippingPolicyDisplay from './ShippingPolicyDisplay';
import SubstitutionPolicyDisplay from './SubstitutionPolicyDisplay';
import { ComplementSlider } from './ComplementSlider';


interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: ProductRow;
}

const InfoCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 border border-border/50">
        <div className="flex-shrink-0 text-primary mt-1">{icon}</div>
        <div>
            <h4 className="font-semibold">{title}</h4>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    </div>
);

const QuickViewSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="w-full grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="hidden md:flex flex-col gap-2 col-span-1">
                <Skeleton className="w-full aspect-square rounded-md" />
                <Skeleton className="w-full aspect-square rounded-md" />
                <Skeleton className="w-full aspect-square rounded-md" />
            </div>
            <div className="col-span-1 md:col-span-4">
                <Skeleton className="w-full aspect-square rounded-lg" />
            </div>
            <div className="flex md:hidden gap-2 col-span-1">
                <Skeleton className="w-full aspect-square rounded-md" />
                <Skeleton className="w-full aspect-square rounded-md" />
                <Skeleton className="w-full aspect-square rounded-md" />
            </div>
        </div>
        <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-14 w-full" />
        </div>
    </div>
);

const SpecificationsTable = ({ specifications, className }: { specifications?: { key: string, value: string }[] | null, className?: string }) => {
    const groupedSpecs = useMemo(() => {
        if (!specifications || specifications.length === 0) return new Map<string, string[]>();
        
        return specifications.reduce((acc, spec) => {
            const values = acc.get(spec.key) || [];
            values.push(spec.value);
            acc.set(spec.key, values);
            return acc;
        }, new Map<string, string[]>());
    }, [specifications]);

    if (groupedSpecs.size === 0) return null;
    
    return (
        <div className="border rounded-lg overflow-hidden">
            <Table className={className}>
                <TableBody>
                    {Array.from(groupedSpecs.entries()).map(([key, values]) => (
                        <TableRow key={key}>
                            <TableCell className="font-medium">{key}</TableCell>
                            <TableCell>
                                {values.length > 1 ? (
                                    <ul className="list-disc pl-5">
                                        {values.map((val, index) => <li key={index}>{val}</li>)}
                                    </ul>
                                ) : (
                                    values[0]
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};

const QuickView = ({ isOpen, onOpenChange, product: initialProduct }: QuickViewProps) => {
    const [detailedProduct, setDetailedProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { cart } = useCart();

    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

    useEffect(() => {
        const fetchDetailedProduct = async () => {
            if (isOpen && initialProduct) {
                setIsLoading(true);
                setDetailedProduct(null);
                try {
                    const res = await fetch(`/api/products/${initialProduct.slug}`);
                    const data = await handleApiResponse(res);
                    const productData = data.product;
                    setDetailedProduct(productData);
                    
                    if (productData.has_variants && productData.variants && productData.variants.length > 0) {
                        const sortedVariants = [...productData.variants].sort((a: ProductVariant, b: ProductVariant) => a.price - b.price);
                        const defaultVariant = sortedVariants.find((v: ProductVariant) => v.stock > 0) || null;
                        setSelectedVariant(defaultVariant);
                    } else {
                        setSelectedVariant(null);
                    }
                } catch (error) {
                    console.error("Failed to fetch detailed product for QuickView", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        fetchDetailedProduct();
    }, [isOpen, initialProduct]);
    
    const displaySpecifications = selectedVariant?.specifications || detailedProduct?.specifications;

    const imagesToShow = useMemo(() => {
        if (!detailedProduct) return [];
        // Si hay una variante seleccionada y tiene imágenes, úsalas.
        if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) {
            return selectedVariant.images;
        }
        // Si no, usa las imágenes principales del producto.
        if (detailedProduct.images && detailedProduct.images.length > 0) {
            return detailedProduct.images;
        }
        // Fallback
        return [{ src: detailedProduct.image, alt: detailedProduct.name }];
    }, [detailedProduct, selectedVariant]);


    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 sm:p-0">
                 <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="sr-only">{initialProduct.name}</DialogTitle>
                </DialogHeader>
                <div className="flex-grow overflow-y-auto px-6 pb-6">
                    {isLoading ? (
                        <QuickViewSkeleton />
                    ) : !detailedProduct ? (
                         <div className="text-center py-10">No se pudo cargar la información del producto.</div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                           <ProductImageCarousel images={imagesToShow} />
                            <div className="space-y-6">
                                <DateTimePicker 
                                    product={detailedProduct}
                                    selectedVariant={selectedVariant}
                                    setSelectedVariant={setSelectedVariant}
                                    onProductAdded={() => onOpenChange(false)}
                                />
                            </div>
                             <div className="lg:col-span-2 pt-8 border-t">
                                <Tabs defaultValue="details" className="w-full">
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="details">Detalles</TabsTrigger>
                                        <TabsTrigger value="shipping">Políticas de Envío</TabsTrigger>
                                        <TabsTrigger value="substitution">Políticas de Sustitución</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="details" className="mt-6">
                                        <div className="space-y-8">
                                            <div>
                                                <h3 className="font-bold text-lg mb-2">Descripción</h3>
                                                <p className="text-base text-muted-foreground">{detailedProduct.description}</p>
                                            </div>
                                            {selectedVariant?.description && (
                                                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                                                    <h4 className="font-bold text-primary mb-1">Detalles de la opción: {selectedVariant.name}</h4>
                                                    <p className="text-sm text-primary/90">{selectedVariant.description}</p>
                                                    {selectedVariant.specifications && selectedVariant.specifications.length > 0 && (
                                                        <div className="mt-4">
                                                            <SpecificationsTable specifications={selectedVariant.specifications} className="bg-transparent" />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            {displaySpecifications && displaySpecifications.length > 0 && !selectedVariant?.description && (
                                                <div>
                                                    <h3 className="font-bold text-lg mb-2">Características</h3>
                                                    <SpecificationsTable specifications={displaySpecifications} />
                                                </div>
                                            )}
                                             {detailedProduct.care && (
                                                <div>
                                                    <h3 className="font-bold text-lg mb-2">Cuidados del Producto</h3>
                                                    <div className="flex items-start gap-3 text-muted-foreground p-4 bg-muted/50 rounded-lg">
                                                        <Flower2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                                                        <p>{detailedProduct.care}</p>
                                                    </div>
                                                </div>
                                             )}
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="shipping" className="mt-6">
                                        <ShippingPolicyDisplay />
                                    </TabsContent>
                                    <TabsContent value="substitution" className="mt-6">
                                        <SubstitutionPolicyDisplay />
                                    </TabsContent>
                                </Tabs>
                             </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};


export default QuickView;
