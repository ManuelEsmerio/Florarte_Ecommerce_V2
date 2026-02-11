// src/components/ProductDetail.tsx
'use client';

import { useState, useMemo, useEffect } from "react";
import type { Product, ProductVariant } from "@/lib/definitions";
import { Ruler, Package, Flower2, ArrowLeft, Star, Truck, RefreshCw, ShieldCheck, Heart, Share2, CalendarIcon, Gift, PlusCircle, Check, Loader2 } from 'lucide-react';
import ProductImageCarousel from "@/components/ProductImageCarousel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableRow } from "./ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import ShippingPolicyDisplay from "./ShippingPolicyDisplay";
import SubstitutionPolicyDisplay from "./SubstitutionPolicyDisplay";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { format, parseISO, isValid } from "date-fns";
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { ComplementSlider } from './ComplementSlider';

interface ProductDetailProps {
    product: Product;
    complementProducts: Product[];
}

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
    const { toast } = useToast();
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    
    const { addToCart, isAddingToCart, deliveryDate: globalDateString, setDeliveryDate: setGlobalDateString } = useCart();

    useEffect(() => {
        const defaultVariant = (product.has_variants && product.variants?.length) 
            ? [...product.variants].sort((a,b) => a.price - b.price).find(v => v.stock > 0) || null 
            : null;
        setSelectedVariant(defaultVariant);
    }, [product]);

    const date = useMemo(() => {
        if (globalDateString && isValid(parseISO(globalDateString))) {
            return parseISO(globalDateString);
        }
        return undefined;
    }, [globalDateString]);

    const handleDateSelect = (selectedDate: Date | undefined) => {
        if(selectedDate && setGlobalDateString) {
            setGlobalDateString(format(selectedDate, 'yyyy-MM-dd'));
        }
        setIsCalendarOpen(false);
    };

    const handleAddToCart = async () => {
        if (!date) {
            toast({ title: '¡Un momento!', description: 'Por favor, selecciona una fecha de envío.', variant: 'destructive'});
            return;
        }
        if (product.has_variants && !selectedVariant) {
            toast({ title: '¡Selecciona una opción!', description: 'Por favor, elige una de las variantes del producto.', variant: 'destructive'});
            return;
        }
        await addToCart({ product: { ...product, variants: selectedVariant ? [selectedVariant] : [] }, quantity: 1, deliveryDate: format(date, 'yyyy-MM-dd') });
    };

    const displaySpecifications = selectedVariant?.specifications || product.specifications;

    const imagesToShow = useMemo(() => {
        if (selectedVariant?.images?.length) return selectedVariant.images;
        return product.images || [{ src: product.image, alt: product.name }];
    }, [product, selectedVariant]);
    
    const displayPrice = selectedVariant ? selectedVariant.price : product.price;
    const displaySalePrice = selectedVariant ? selectedVariant.sale_price : product.sale_price;
    const priceToShow = displaySalePrice ?? displayPrice;

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
                {/* Left Pane - Image & Tabs */}
                <div className="w-full md:w-[45%] lg:w-[55%] space-y-8">
                    <ProductImageCarousel images={imagesToShow} />
                    <div className="pt-8 border-t">
                        <Tabs defaultValue="details" className="w-full">
                            <TabsList className="grid w-full grid-cols-3 bg-muted">
                                <TabsTrigger value="details">Detalles</TabsTrigger>
                                <TabsTrigger value="shipping">Envíos</TabsTrigger>
                                <TabsTrigger value="substitution">Sustitución</TabsTrigger>
                            </TabsList>
                            <TabsContent value="details" className="mt-6 text-muted-foreground"><p>{product.description}</p></TabsContent>
                            <TabsContent value="shipping" className="mt-6"><ShippingPolicyDisplay /></TabsContent>
                            <TabsContent value="substitution" className="mt-6"><SubstitutionPolicyDisplay /></TabsContent>
                        </Tabs>
                    </div>
                </div>

                {/* Right Pane - Details & Actions */}
                <div className="w-full md:w-[55%] lg:w-[45%] space-y-6 sticky top-24 self-start">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-headline font-bold text-foreground leading-tight">{product.name}</h1>
                            <p className="text-xs text-muted-foreground mt-1 font-mono uppercase tracking-wider">SKU: {selectedVariant?.code || product.code}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><Share2 className="h-4 w-4"/></Button>
                    </div>
                    
                    <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)} <span className="text-xs font-medium text-primary/80">MXN</span></span>
                        {displaySalePrice && <span className="text-lg text-muted-foreground line-through">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(displayPrice || 0)}</span>}
                    </div>

                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {product.has_variants && product.variants && (
                            <div>
                                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Cantidad</Label>
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {product.variants.map((variant) => (<Button key={variant.id} size="sm" variant={selectedVariant?.id === variant.id ? "default" : "outline"} onClick={() => setSelectedVariant(variant)} disabled={variant.stock <= 0}>{variant.name}</Button>))}
                                </div>
                            </div>
                        )}
                        <div>
                            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Fecha Envío</Label>
                             <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant={'outline'} className={cn('w-full justify-start text-left font-normal mt-2', !date && 'text-muted-foreground')}><CalendarIcon className="mr-2 h-4 w-4" />{date ? format(date, 'PPP', { locale: es }) : <span>Selecciona una fecha</span>}</Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 z-50"><Calendar mode="single" selected={date} onSelect={handleDateSelect} disabled={{ before: new Date() }} initialFocus locale={es} /></PopoverContent>
                            </Popover>
                        </div>
                    </div>
                    
                    <div className="pt-2">
                        <ComplementSlider product={product} />
                    </div>
                    
                    <div className="pt-4 border-t mt-auto space-y-3">
                        <Button onClick={handleAddToCart} size="lg" className="w-full font-bold text-base" disabled={isAddingToCart}>
                            {isAddingToCart ? <Loader2 className="animate-spin" /> : "Agregar al Carrito"}
                        </Button>
                        <div className="flex items-center justify-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
                            <Gift className="h-3 w-3" />
                            <span>Incluye dedicatoria gratis</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
