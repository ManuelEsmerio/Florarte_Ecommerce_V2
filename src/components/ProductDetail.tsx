// src/components/ProductDetail.tsx
'use client';

import { useState } from "react";
import { Product, ProductVariant } from "@/lib/definitions";
import { Ruler, Package, Flower2, ArrowLeft, Star, Truck, RefreshCw, ShieldCheck, Heart } from 'lucide-react';
import ProductImageCarousel from "@/components/ProductImageCarousel";
import DateTimePicker from "./DateTimePicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableRow } from "./ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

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

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                <div className="w-full relative">
                     <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => router.back()}
                        className="absolute top-4 left-4 z-20 h-10 w-10 rounded-full bg-background/80 text-foreground backdrop-blur-sm lg:hidden"
                        aria-label="Volver atrás"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </Button>
                    <ProductImageCarousel images={product.images || [{ src: product.image, alt: product.name, hint: '' }]} />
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

            <div className="mt-16 pt-12 border-t">
                 <Tabs defaultValue="details" className="w-full max-w-4xl mx-auto">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="details">Detalles</TabsTrigger>
                        <TabsTrigger value="shipping">Envío</TabsTrigger>
                        <TabsTrigger value="substitutions">Sustitución</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details" className="mt-6 space-y-8">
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
                        {displaySpecifications && displaySpecifications.length > 0 && (
                            <div>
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
                         {product.care && (
                            <div>
                                <h3 className="font-bold text-lg mb-2">Cuidados del Producto</h3>
                                <div className="flex items-start gap-3 text-muted-foreground p-4 bg-muted/50 rounded-lg">
                                    <Flower2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                                    <p>{product.care}</p>
                                </div>
                            </div>
                         )}
                    </TabsContent>
                    <TabsContent value="shipping" className="mt-6">
                         <div className="grid md:grid-cols-2 gap-4">
                            <InfoCard 
                                icon={<Truck className="w-8 h-8"/>} 
                                title="Entrega Confiable"
                                description="En Florarte cuidamos que tus regalos lleguen puntuales y en perfectas condiciones a Tequila y toda la Región Valles."
                            />
                             <InfoCard 
                                icon={<ShieldCheck className="w-8 h-8"/>} 
                                title="Garantía de Satisfacción"
                                description="Si no se encuentra el destinatario, nos comunicaremos para encontrar la mejor solución y asegurar que tu detalle sea entregado."
                            />
                        </div>
                    </TabsContent>
                    <TabsContent value="substitutions" className="mt-6">
                        <div className="grid md:grid-cols-2 gap-4">
                            <InfoCard 
                                icon={<Heart className="w-8 h-8"/>} 
                                title="Compromiso Florarte"
                                description="Diseñamos cada arreglo con flores frescas para asegurar la máxima belleza, respetando siempre el diseño original."
                            />
                             <InfoCard 
                                icon={<RefreshCw className="w-8 h-8"/>} 
                                title="Sustitución Responsable"
                                description="Si alguna flor no está disponible, la reemplazaremos por una de igual o mayor valor, manteniendo la calidad y estética del arreglo."
                            />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
