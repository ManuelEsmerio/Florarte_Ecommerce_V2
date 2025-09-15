// src/components/QuickView.tsx
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, ProductVariant } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import DateTimePicker from './DateTimePicker';
import { Table, TableBody, TableCell, TableRow } from './ui/table';
import { Skeleton } from './ui/skeleton';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useCart } from '@/context/CartContext';

interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: Product;
}

const QuickViewSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="w-full space-y-4">
             <Skeleton className="aspect-square w-full" />
        </div>
        <div className="w-full space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-14 w-full" />
        </div>
    </div>
)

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

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                 <DialogHeader>
                    <DialogTitle className="sr-only">{initialProduct.name}</DialogTitle>
                </DialogHeader>
                <div className="flex-grow overflow-y-auto pr-4 -mr-4">
                    {isLoading ? (
                        <QuickViewSkeleton />
                    ) : !detailedProduct ? (
                         <div className="text-center py-10">No se pudo cargar la información del producto.</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                            <div className="w-full">
                               <ProductImageCarousel images={detailedProduct.images || [{ src: detailedProduct.image, alt: detailedProduct.name, hint: '' }]} />
                            </div>

                            <div className="flex flex-col space-y-6">
                                <DateTimePicker 
                                    product={detailedProduct}
                                    selectedVariant={selectedVariant}
                                    setSelectedVariant={setSelectedVariant}
                                    onProductAdded={() => onOpenChange(false)}
                                />
                                {displaySpecifications && displaySpecifications.length > 0 && (
                                    <div className="pt-6 border-t">
                                        <h3 className="font-bold text-lg mb-2">Características</h3>
                                        <div className="border rounded-lg overflow-hidden">
                                        <Table>
                                            <TableBody>
                                                {displaySpecifications.map((spec, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell className="font-medium">{spec.key}</TableCell>
                                                        <TableCell>{spec.value}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};


export default QuickView;
