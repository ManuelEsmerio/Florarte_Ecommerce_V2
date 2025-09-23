
// src/components/ProductDetail.tsx
'use client';

import { useState, useMemo } from "react";
import type { Product, ProductVariant } from "@/lib/definitions";
import { Ruler, Package, Flower2, ArrowLeft, Star, Truck, RefreshCw, ShieldCheck, Heart } from 'lucide-react';
import ProductImageCarousel from "@/components/ProductImageCarousel";
import DateTimePicker from "./DateTimePicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableRow } from "./ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import ShippingPolicyDisplay from "./ShippingPolicyDisplay";
import SubstitutionPolicyDisplay from "./SubstitutionPolicyDisplay";

interface ProductDetailProps {
    product: Product;
    complementProducts: Product[];
}

const InfoCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <Card className="bg-muted/50 border-border/50">
        <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-4">
            <div className="flex-shrink-0 text-primary">{icon}</div>
            <div className="flex-1">
                <CardTitle className="text-base font-semibold">{title}</CardTitle>
            </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
             <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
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


export function ProductDetail({ product, complementProducts }: ProductDetailProps) {
    const router = useRouter();
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(() => {
        if (!product.has_variants || !product.variants || product.variants.length === 0) {
            return null;
        }
        
        const sortedVariants = [...product.variants].sort((a, b) => a.price - b.price);
        
        return sortedVariants.find(v => v.stock > 0) || null;
    });

    const displaySpecifications = selectedVariant?.specifications || product.specifications;

    const imagesToShow = useMemo(() => {
        // Si hay una variante seleccionada y tiene imágenes, usar esas
        if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) {
            return selectedVariant.images;
        }
        // Si no, usar las imágenes principales del producto
        return product.images || [{ src: product.image, alt: product.name }];
    }, [product, selectedVariant]);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
                <div className="w-full relative lg:col-span-2">
                     <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => router.back()}
                        className="absolute top-4 left-4 z-20 h-10 w-10 rounded-full bg-background/80 text-foreground backdrop-blur-sm lg:hidden"
                        aria-label="Volver atrás"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </Button>
                    <ProductImageCarousel images={imagesToShow} />
                </div>

                <div className="w-full">
                    <DateTimePicker 
                        product={product} 
                        selectedVariant={selectedVariant}
                        setSelectedVariant={setSelectedVariant}
                        onProductAdded={() => {}} 
                    />
                </div>
            </div>

            <div className="mt-16 pt-12 border-t max-w-4xl mx-auto">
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
                                <p className="text-base text-muted-foreground">{product.description}</p>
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
                             {product.care && (
                                <div>
                                    <h3 className="font-bold text-lg mb-2">Cuidados del Producto</h3>
                                    <div className="flex items-start gap-3 text-muted-foreground p-4 bg-muted/50 rounded-lg">
                                        <Flower2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                                        <p>{product.care}</p>
                                    </div>
                                </div>
                             )}
                             <div className="space-y-4">
                                <InfoCard 
                                    icon={<Heart className="w-5 h-5"/>} 
                                    title="Compromiso Florarte" 
                                    description="Diseñamos cada arreglo con flores frescas y materiales seleccionados para asegurar la máxima belleza."
                                />
                                <InfoCard 
                                    icon={<Truck className="w-5 h-5"/>} 
                                    title="Entrega Confiable" 
                                    description="Cuidamos que tus regalos lleguen puntuales y en perfectas condiciones a todo Tequila y la Región Valles."
                                />
                                <InfoCard 
                                    icon={<RefreshCw className="w-5 h-5"/>} 
                                    title="Sustitución Responsable" 
                                    description="Si alguna flor no está disponible, la reemplazaremos por una de igual o mayor valor, manteniendo la calidad y estética del arreglo."
                                />
                            </div>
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
    );
}
