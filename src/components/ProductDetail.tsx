
// src/components/ProductDetail.tsx
'use client';

import { useState } from "react";
import { Product, ProductVariant } from "@/lib/product-data";
import { Ruler, Package, Flower2, ArrowLeft } from 'lucide-react';
import ProductImageCarousel from "@/components/ProductImageCarousel";
import DateTimePicker from "./DateTimePicker";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import ShippingPolicyDisplay from "./ShippingPolicyDisplay";
import SubstitutionPolicyDisplay from "./SubstitutionPolicyDisplay";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";

interface ProductDetailProps {
    product: Product;
    complementProducts: Product[];
}

export function ProductDetail({ product, complementProducts }: ProductDetailProps) {
    const router = useRouter();
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(() => {
        if (!product.has_variants || !product.variants || product.variants.length === 0) {
            return null;
        }
        
        // Clonamos y ordenamos las variantes por precio para encontrar la más barata con stock.
        const sortedVariants = [...product.variants].sort((a, b) => a.price - b.price);
        
        // Encuentra la primera variante que tenga stock.
        return sortedVariants.find(v => v.stock > 0) || null;
    });


    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                <div className="w-full relative">
                     <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => router.back()}
                        className="absolute top-4 left-4 z-20 h-10 w-10 rounded-full bg-background/80 text-foreground backdrop-blur-sm"
                        aria-label="Volver atrás"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </Button>
                    <ProductImageCarousel images={product.images || [{ src: product.image, alt: product.name, hint: '' }]} />
                     {product.code && (
                        <p className="text-center text-sm text-muted-foreground mt-4 font-mono">
                            Código: {selectedVariant?.code || product.code}
                        </p>
                    )}
                </div>

                <div className="w-full">
                    <Badge variant="outline" className="mb-2 capitalize">{product.category.name}</Badge>
                    <DateTimePicker 
                        product={product} 
                        selectedVariant={selectedVariant}
                        setSelectedVariant={setSelectedVariant}
                        complementProducts={complementProducts}
                        onProductAdded={() => {}} 
                    />
                </div>
            </div>

            <div className="mt-16 pt-12 border-t">
                 <Tabs defaultValue="details" className="w-full max-w-4xl mx-auto">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="details">Detalles</TabsTrigger>
                        <TabsTrigger value="shipping">Envío</TabsTrigger>
                        <TabsTrigger value="substitutions">Sustitución</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details" className="mt-6">
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-bold text-lg mb-2">Descripción</h3>
                                <p className="text-base text-muted-foreground">{product.description}</p>
                            </div>
                            {selectedVariant?.description && (
                                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                                    <h4 className="font-bold text-primary mb-1">Detalles de la opción: {selectedVariant.name}</h4>
                                    <p className="text-sm text-primary/90">{selectedVariant.description}</p>
                                </div>
                            )}
                            <div>
                                    <h3 className="font-bold text-lg mb-2">Características</h3>
                                    <ul className="space-y-3 text-muted-foreground">
                                    {product.dimensions && <li className="flex items-center"><Ruler className="h-5 w-5 mr-3 text-primary" />{product.dimensions}</li>}
                                    {product.includes && <li className="flex items-center"><Package className="h-5 w-5 mr-3 text-primary" />Incluye: {product.includes}</li>}
                                    {product.care && <li className="flex items-center"><Flower2 className="h-5 w-5 mr-3 text-primary" />Cuidado: {product.care}</li>}
                                </ul>
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="shipping" className="mt-6">
                        <ShippingPolicyDisplay />
                    </TabsContent>
                    <TabsContent value="substitutions" className="mt-6">
                        <SubstitutionPolicyDisplay />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
