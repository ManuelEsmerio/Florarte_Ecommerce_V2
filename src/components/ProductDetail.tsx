'use client';

import { useState, useMemo, useEffect } from "react";
import type { Product, ProductVariant } from "@/lib/definitions";
import { Flower2, CalendarIcon, Gift, Loader2, Heart, ShieldCheck, Truck, RefreshCw, Share2 } from 'lucide-react';
import ProductImageCarousel from "@/components/ProductImageCarousel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Label } from "./ui/label";
import { DeliveryDateModal } from "./DeliveryDateModal";
import { ComplementSlider } from "./ComplementSlider";
import { Separator } from "./ui/separator";

interface ProductDetailProps {
    product: Product;
    complementProducts: Product[];
}

export function ProductDetail({ product }: ProductDetailProps) {
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    
    const { addToCart, isAddingToCart, deliveryDate: globalDateString, setDeliveryDate: setGlobalDateString } = useCart();

    useEffect(() => {
        const defaultVariant = (product.has_variants && product.variants?.length) 
            ? [...product.variants].sort((a,b) => a.price - b.price).find(v => v.stock > 0) || null 
            : null;
        setSelectedVariant(defaultVariant);
    }, [product]);

    const handleDateSave = (selectedDate: Date) => {
        if(setGlobalDateString) {
            setGlobalDateString(format(selectedDate, 'yyyy-MM-dd'));
        }
    };

    const handleShare = async () => {
        const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/products/${product.slug}` : '';
        const shareData = {
            title: product.name,
            text: `Mira este hermoso arreglo en Florarte: ${product.name}`,
            url: shareUrl,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                throw new Error('Share not supported');
            }
        } catch (error: any) {
            if (error.name !== 'AbortError') {
                try {
                    await navigator.clipboard.writeText(shareUrl);
                    toast.success("¡Enlace copiado!", {
                        description: "Se ha copiado el enlace al portapapeles."
                    });
                } catch (clipError) {
                    console.error("Error copying to clipboard:", clipError);
                }
            }
        }
    };

    const handleAddToCart = async () => {
        if (!globalDateString || globalDateString.includes('No especificada')) {
            toast.info('¡Un momento!', {
                description: 'Por favor, selecciona una fecha de envío.'
            });
            setIsCalendarModalOpen(true);
            return;
        }
        if (product.has_variants && !selectedVariant) {
            toast.info('¡Selecciona una opción!', {
                description: 'Por favor, elige una de las variantes del producto.'
            });
            return;
        }
        await addToCart({ 
            product: { ...product, variants: selectedVariant ? [selectedVariant] : [] }, 
            quantity: 1, 
            deliveryDate: globalDateString 
        });
    };

    const imagesToShow = useMemo(() => {
        if (selectedVariant?.images?.length) return selectedVariant.images;
        return product.images || [{ src: product.image, alt: product.name, is_primary: true }];
    }, [product, selectedVariant]);
    
    const displayPrice = selectedVariant ? selectedVariant.price : product.price;
    const displaySalePrice = selectedVariant ? selectedVariant.sale_price : product.sale_price;
    const priceToShow = displaySalePrice ?? displayPrice;

    const formattedDate = useMemo(() => {
        if (!globalDateString || globalDateString.includes('No especificada')) return 'Selecciona una fecha';
        try {
            const dateString = globalDateString.includes('T') ? globalDateString : `${globalDateString}T12:00:00`;
            const date = new Date(dateString);
            return format(date, 'PPP', { locale: es });
        } catch (e) {
            return globalDateString;
        }
    }, [globalDateString]);

    return (
        <div className="container mx-auto px-4 py-6 md:py-12 pb-32 md:pb-12 animate-fade-in">
            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
                {/* Left Pane - Image */}
                <div className="w-full md:w-[45%] lg:w-[55%] space-y-6">
                    <ProductImageCarousel images={imagesToShow as any} />
                </div>

                {/* Right Pane - Details & Actions */}
                <div className="w-full md:w-[55%] lg:w-[45%] space-y-8 md:sticky md:top-24 self-start">
                    <div className="space-y-6">
                        <div className="flex justify-between items-start">
                            <div className="space-y-1">
                                <h1 className="text-3xl lg:text-4xl font-headline font-bold text-foreground leading-tight">{product.name}</h1>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">SKU: {selectedVariant?.code || product.code}</p>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-10 w-10 text-muted-foreground shrink-0 hover:bg-primary/10 hover:text-primary transition-colors duration-300"
                                onClick={handleShare}
                            >
                                <Share2 className="h-5 w-5"/>
                            </Button>
                        </div>
                        
                        <div className="flex items-baseline gap-3">
                            <span className="text-4xl font-bold text-primary">
                                {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)} 
                            </span>
                            {displaySalePrice && (
                                <span className="text-lg text-muted-foreground line-through opacity-70">
                                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(displayPrice || 0)}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {product.has_variants && product.variants && (
                            <div className="space-y-3">
                                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Opciones</Label>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((variant) => (
                                        <Button 
                                            key={variant.id} 
                                            size="sm" 
                                            variant={selectedVariant?.id === variant.id ? "default" : "outline"} 
                                            onClick={() => setSelectedVariant(variant)} 
                                            disabled={variant.stock <= 0}
                                            className={cn(
                                                "h-11 px-4 text-sm font-medium rounded-xl transition-all duration-300",
                                                selectedVariant?.id === variant.id && "shadow-lg shadow-primary/20 scale-105"
                                            )}
                                        >
                                            {variant.name}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="space-y-3">
                            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Fecha de Envío</Label>
                            <Button
                                variant={'outline'}
                                className={cn(
                                    'w-full h-11 justify-start text-left font-normal rounded-xl transition-all duration-300',
                                    (!globalDateString || globalDateString.includes('No especificada')) && 'text-muted-foreground'
                                )}
                                onClick={() => setIsCalendarModalOpen(true)}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                                <span className="truncate">{formattedDate}</span>
                            </Button>
                        </div>
                    </div>

                    <div className="pt-4">
                        <Tabs defaultValue="details" className="w-full">
                            <TabsList className="flex w-full bg-muted/50 p-1 rounded-full h-12">
                                <TabsTrigger value="details" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all duration-500 text-xs font-bold">Detalles</TabsTrigger>
                                <TabsTrigger value="shipping" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all duration-500 text-xs font-bold">Envíos</TabsTrigger>
                                <TabsTrigger value="substitution" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all duration-500 text-xs font-bold">Sustitución</TabsTrigger>
                            </TabsList>
                            <TabsContent value="details" className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 bg-primary/10 rounded-full shrink-0 flex items-center justify-center"><Flower2 className="w-5 h-5 text-primary"/></div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-foreground">Flores</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{product.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 bg-primary/10 rounded-full shrink-0 flex items-center justify-center"><Gift className="w-5 h-5 text-primary"/></div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-foreground">Garantía</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed">Flores frescas seleccionadas el mismo día de la entrega.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 bg-primary/10 rounded-full shrink-0 flex items-center justify-center"><Heart className="w-5 h-5 text-primary"/></div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-foreground">Cuidados</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{product.care || 'Mantener en lugar fresco y añadir agua limpia cada dos días.'}</p>
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="shipping" className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <div className="flex items-center gap-3 text-sm font-medium"><ShieldCheck className="w-5 h-5 text-primary" /><span>Garantía de entrega puntual</span></div>
                                <div className="flex items-center gap-3 text-sm font-medium"><Truck className="w-5 h-5 text-primary" /><span>Envíos locales en Tequila y Región Valles</span></div>
                                <div className="flex items-center gap-3 text-sm font-medium"><RefreshCw className="w-5 h-5 text-primary" /><span>Reprogramación disponible</span></div>
                            </TabsContent>
                            <TabsContent value="substitution" className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <p className="text-xs text-muted-foreground leading-relaxed font-medium">En caso de falta de stock de alguna flor específica, se sustituirá por una de igual o mayor valor conservando siempre la armonía del arreglo.</p>
                            </TabsContent>
                        </Tabs>
                    </div>

                    <Separator className="opacity-50" />
                    
                    <div className="pt-2">
                        <ComplementSlider product={product} />
                    </div>
                    
                    <div className="hidden md:block pt-6">
                        <Button 
                            onClick={handleAddToCart} 
                            size="lg" 
                            className="w-full h-14 font-bold text-lg rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] hover:-translate-y-1" 
                            disabled={isAddingToCart}
                        >
                            {isAddingToCart ? <Loader2 className="animate-spin h-6 w-6" /> : "Agregar al Carrito"}
                        </Button>
                    </div>
                </div>
            </div>

            <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border/50 p-4 px-6 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.15)]">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total pedido</span>
                    <span className="text-xl font-bold text-foreground">
                        {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)}
                    </span>
                </div>
                <Button 
                    onClick={handleAddToCart} 
                    className="h-12 px-10 font-bold rounded-2xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white transition-all active:scale-95"
                    disabled={isAddingToCart}
                >
                    {isAddingToCart ? <Loader2 className="animate-spin h-5 w-5" /> : "Comprar ahora"}
                </Button>
            </div>

            <DeliveryDateModal 
                isOpen={isCalendarModalOpen}
                onOpenChange={setIsCalendarModalOpen}
                currentDate={globalDateString}
                onSave={handleDateSave}
            />
        </div>
    );
}
