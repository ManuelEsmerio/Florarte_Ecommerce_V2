'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, ProductVariant, ProductRow } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import { Skeleton } from './ui/skeleton';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useCart } from '@/context/CartContext';
import { Flower2, CalendarIcon, Gift, Loader2, Heart, ShieldCheck, Truck, RefreshCw, Share2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from './ui/button';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Label } from './ui/label';
import { DeliveryDateModal } from './DeliveryDateModal';
import { ComplementSlider } from './ComplementSlider';
import { Separator } from './ui/separator';

interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: ProductRow;
}

const QuickViewSkeleton = () => (
    <div className="flex flex-col md:flex-row h-full">
        <div className="w-full md:w-[45%] p-6 space-y-3">
            <Skeleton className="w-full aspect-square rounded-2xl" />
            <div className="flex gap-2">
                <Skeleton className="w-16 h-16 rounded-lg" />
                <Skeleton className="w-16 h-16 rounded-lg" />
                <Skeleton className="w-16 h-16 rounded-lg" />
            </div>
        </div>
        <div className="w-full md:w-[55%] p-6 flex flex-col bg-muted/10">
            <div className="flex-grow space-y-6">
                <div className="space-y-2"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-4 w-1/4" /></div>
                <Skeleton className="h-12 w-1/2" />
                 <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-14 w-full rounded-xl" /><Skeleton className="h-14 w-full rounded-xl" />
                 </div>
            </div>
            <div className="mt-auto pt-6 border-t space-y-4">
                <Skeleton className="h-14 w-full rounded-2xl" />
            </div>
        </div>
    </div>
);

export default function QuickView({ isOpen, onOpenChange, product: initialProduct }: QuickViewProps) {
    const [detailedProduct, setDetailedProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const { addToCart, isAddingToCart, deliveryDate: globalDateString, setDeliveryDate: setGlobalDateString } = useCart();
    
    useEffect(() => {
        const fetchDetailedProduct = async () => {
            if (isOpen && initialProduct) {
                setIsLoading(true);
                try {
                    const res = await fetch(`/api/products/${initialProduct.slug}`);
                    const data = await handleApiResponse(res);
                    const productData = data.product;
                    setDetailedProduct(productData);
                    
                    if (productData.has_variants && productData.variants?.length > 0) {
                        const sortedVariants = [...productData.variants].sort((a, b) => a.price - b.price);
                        setSelectedVariant(sortedVariants.find(v => v.stock > 0) || null);
                    }
                } catch (error) {
                    toast.error('Error al cargar el producto');
                    onOpenChange(false);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        fetchDetailedProduct();
    }, [isOpen, initialProduct, onOpenChange]);

    const handleDateSave = (selectedDate: Date) => {
        if(setGlobalDateString) {
            setGlobalDateString(format(selectedDate, 'yyyy-MM-dd'));
        }
    };

    const handleShare = async () => {
        const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/products/${initialProduct.slug}` : '';
        const shareData = {
            title: detailedProduct?.name || initialProduct.name,
            text: `Mira este hermoso arreglo en Florarte: ${detailedProduct?.name || initialProduct.name}`,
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
                    toast.success("¡Enlace copiado al portapapeles!");
                } catch (clipError) {
                    console.error("Error copying to clipboard:", clipError);
                }
            }
        }
    };

    const handleAddToCart = async () => {
        if (!detailedProduct) return;
        if (!globalDateString || globalDateString.includes('No especificada')) {
            toast.info('Por favor, selecciona una fecha de envío.');
            setIsCalendarModalOpen(true);
            return;
        }
        const productForCart = { ...detailedProduct, variants: selectedVariant ? [selectedVariant] : [] };
        await addToCart({ product: productForCart, quantity: 1, deliveryDate: globalDateString });
        onOpenChange(false);
    };

    const imagesToShow = useMemo(() => {
        if (!detailedProduct) return [];
        if (selectedVariant?.images?.length) return selectedVariant.images;
        if (detailedProduct.images?.length) return detailedProduct.images;
        return [{ id: 0, src: detailedProduct.image, alt: detailedProduct.name, is_primary: true }];
    }, [detailedProduct, selectedVariant]);
    
    const displayPrice = selectedVariant ? selectedVariant.price : detailedProduct?.price;
    const displaySalePrice = selectedVariant ? selectedVariant.sale_price : detailedProduct?.sale_price;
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
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl w-[95vw] p-0 flex flex-col max-h-[90vh] rounded-[2.5rem] overflow-hidden border-none shadow-2xl">
                 <DialogHeader className="sr-only">
                    <DialogTitle>{detailedProduct?.name || 'Vista Rápida'}</DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto flex-1 pb-24 md:pb-0">
                     {isLoading || !detailedProduct ? (
                        <QuickViewSkeleton />
                     ) : (
                        <div className="flex flex-col md:flex-row h-full animate-fade-in">
                            {/* Left Pane - Image */}
                            <div className="w-full md:w-[45%] p-6 md:p-10 flex flex-col gap-4 md:border-r border-border/50 bg-background">
                                <ProductImageCarousel images={imagesToShow as any} />
                            </div>

                            {/* Right Pane - Details */}
                            <div className="w-full md:w-[55%] p-6 md:p-10 flex flex-col bg-muted/10">
                                <div className="flex-grow space-y-8">
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-1">
                                                <h1 className="text-2xl lg:text-3xl font-headline font-bold text-foreground leading-tight">{detailedProduct.name}</h1>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">SKU: {selectedVariant?.code || detailedProduct.code}</p>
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
                                            <span className="text-3xl font-bold text-primary">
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
                                        {detailedProduct.has_variants && detailedProduct.variants && (
                                            <div className="space-y-3">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Opciones</Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {detailedProduct.variants.map((variant) => (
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
                                                    'w-full h-11 justify-start text-left font-normal rounded-xl transition-all duration-300 bg-background',
                                                    (!globalDateString || globalDateString.includes('No especificada')) && 'text-muted-foreground'
                                                )}
                                                onClick={() => setIsCalendarModalOpen(true)}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                                                <span className="truncate text-sm">{formattedDate}</span>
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
                                                        <p className="text-xs text-muted-foreground leading-relaxed">{detailedProduct.description}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-4">
                                                    <div className="p-2.5 bg-primary/10 rounded-full shrink-0 flex items-center justify-center"><Gift className="w-5 h-5 text-primary"/></div>
                                                    <div className="space-y-1">
                                                        <h4 className="font-bold text-sm text-foreground">Garantía</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed">Selección fresca diaria para máxima duración.</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-4">
                                                    <div className="p-2.5 bg-primary/10 rounded-full shrink-0 flex items-center justify-center"><Heart className="w-5 h-5 text-primary"/></div>
                                                    <div className="space-y-1">
                                                        <h4 className="font-bold text-sm text-foreground">Cuidados</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed">{detailedProduct.care || 'Cambiar agua limpia cada dos días.'}</p>
                                                    </div>
                                                </div>
                                            </TabsContent>
                                            <TabsContent value="shipping" className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                                <div className="flex items-center gap-3 text-sm font-medium"><ShieldCheck className="w-5 h-5 text-primary" /><span>Entrega puntual garantizada</span></div>
                                                <div className="flex items-center gap-3 text-sm font-medium"><Truck className="w-5 h-5 text-primary" /><span>Envíos locales en Tequila y Región Valles</span></div>
                                            </TabsContent>
                                            <TabsContent value="substitution" className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                                <p className="text-xs text-muted-foreground leading-relaxed font-medium">Sustituciones de igual o mayor valor si no hay disponibilidad de flores específicas.</p>
                                            </TabsContent>
                                        </Tabs>
                                    </div>

                                    <Separator className="opacity-50" />

                                    <div className="pt-2">
                                        <ComplementSlider product={detailedProduct} />
                                    </div>
                                </div>
                                
                                <div className="hidden md:block pt-8 mt-8 border-t border-border/50">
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
                     )}
                </div>

                {detailedProduct && !isLoading && (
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
                )}
            </DialogContent>

            <DeliveryDateModal 
                isOpen={isCalendarModalOpen}
                onOpenChange={setIsCalendarModalOpen}
                currentDate={globalDateString}
                onSave={handleDateSave}
            />
        </Dialog>
    );
}
