
// src/components/QuickView.tsx
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, ProductVariant } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import DateTimePicker from './DateTimePicker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Ruler, Package, Flower2, Loader2 } from 'lucide-react';
import ShippingPolicyDisplay from './ShippingPolicyDisplay';
import SubstitutionPolicyDisplay from './SubstitutionPolicyDisplay';
import { Skeleton } from './ui/skeleton';

interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: Product; // We still receive the basic product to get the slug
}

const QuickViewSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="w-full space-y-4">
             <Skeleton className="aspect-square w-full" />
             <Skeleton className="h-6 w-1/4" />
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
    const [complementProducts, setComplementProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

    useEffect(() => {
        const fetchDetailedProduct = async () => {
            if (isOpen && initialProduct) {
                setIsLoading(true);
                setDetailedProduct(null); // Clear previous data
                try {
                    const res = await fetch(`/api/products/${initialProduct.slug}`);
                    if (res.ok) {
                        const data = await res.json();
                        const productData = data.data.product;
                        setDetailedProduct(productData);
                        setComplementProducts(data.data.complementProducts || []);
                        
                        // Initialize selected variant
                        if (productData.has_variants && productData.variants && productData.variants.length > 0) {
                            const sortedVariants = [...productData.variants].sort((a: ProductVariant, b: ProductVariant) => a.price - b.price);
                            const defaultVariant = sortedVariants.find((v: ProductVariant) => v.stock > 0) || null;
                            setSelectedVariant(defaultVariant);
                        } else {
                            setSelectedVariant(null);
                        }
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
                               {detailedProduct.code && (
                                    <p className="text-center text-sm text-muted-foreground mt-4 font-mono">
                                        Código: {selectedVariant?.code || detailedProduct.code}
                                    </p>
                                )}
                                <div className="mt-8 md:hidden">
                                    <InfoTabs product={detailedProduct}/>
                                </div>
                            </div>

                            <div className="flex flex-col space-y-6">
                                <DateTimePicker 
                                    product={detailedProduct}
                                    selectedVariant={selectedVariant}
                                    setSelectedVariant={setSelectedVariant}
                                    complementProducts={complementProducts}
                                    onProductAdded={() => onOpenChange(false)}
                                />
                                 <div className="hidden md:block">
                                    <InfoTabs product={detailedProduct}/>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

const InfoTabs = ({ product }: { product: Product }) => (
    <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Detalles</TabsTrigger>
            <TabsTrigger value="shipping">Envío</TabsTrigger>
            <TabsTrigger value="substitutions">Sustitución</TabsTrigger>
        </TabsList>
        <TabsContent value="details" className="mt-4">
            <div className="space-y-4 text-sm text-muted-foreground">
                <p>{product.description}</p>
                <ul className="space-y-2">
                    {product.dimensions && <li className="flex items-center"><Ruler className="h-4 w-4 mr-2 text-primary" />{product.dimensions}</li>}
                    {product.includes && <li className="flex items-center"><Package className="h-4 w-4 mr-2 text-primary" />Incluye: {product.includes}</li>}
                    {product.care && <li className="flex items-center"><Flower2 className="h-4 w-4 mr-2 text-primary" />Cuidado: {product.care}</li>}
                </ul>
            </div>
        </TabsContent>
        <TabsContent value="shipping" className="mt-4">
            <ShippingPolicyDisplay />
        </TabsContent>
        <TabsContent value="substitutions" className="mt-4">
            <SubstitutionPolicyDisplay />
        </TabsContent>
    </Tabs>
);


export default QuickView;
