// src/components/QuickView.tsx
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, ProductVariant } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import DateTimePicker from './DateTimePicker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Ruler, Package, Flower2 } from 'lucide-react';
import ShippingPolicyDisplay from './ShippingPolicyDisplay';
import SubstitutionPolicyDisplay from './SubstitutionPolicyDisplay';

interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: Product;
}

/**
 * A modal component to display a "quick view" of a product, allowing users
 * to see details and add to cart without navigating to the product page.
 */
const QuickView = ({ isOpen, onOpenChange, product }: QuickViewProps) => {
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(() => {
        if (!product.has_variants || !product.variants || product.variants.length === 0) {
            return null;
        }
        return product.variants.find(v => v.stock > 0) || product.variants[0];
    });

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                 <DialogHeader>
                    {/* This title is for screen readers. The visual title is the h1 in DateTimePicker. */}
                    <DialogTitle className="sr-only">{product.name}</DialogTitle>
                </DialogHeader>
                <div className="flex-grow overflow-y-auto pr-4 -mr-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                        {/* Left Column: Image & Details */}
                        <div className="w-full">
                           <ProductImageCarousel images={product.images || [{ src: product.image, alt: product.name, hint: '' }]} />
                           {product.code && (
                                <p className="text-center text-sm text-muted-foreground mt-4 font-mono">
                                    Código: {selectedVariant?.code || product.code}
                                </p>
                            )}
                            <div className="mt-8 md:hidden">
                                <InfoTabs product={product}/>
                            </div>
                        </div>

                        {/* Right Column: Purchase Options */}
                        <div className="flex flex-col space-y-6">
                            <DateTimePicker 
                                product={product}
                                selectedVariant={selectedVariant}
                                setSelectedVariant={setSelectedVariant}
                                onProductAdded={() => onOpenChange(false)}
                            />
                             <div className="hidden md:block">
                                <InfoTabs product={product}/>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

// Internal component to render the info tabs, preventing re-renders.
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
