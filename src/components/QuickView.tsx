'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, ProductVariant, ProductRow } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import { Skeleton } from './ui/skeleton';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useCart } from '@/context/CartContext';
import { Flower2, CalendarIcon, Gift, Loader2, Heart, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from './ui/button';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Label } from './ui/label';
import { DeliveryDateModal } from './DeliveryDateModal';
import { ComplementSlider } from './ComplementSlider';

interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: ProductRow;
}

const QuickViewSkeleton = () => (
    <div className="flex flex-col md:flex-row h-full">
        <div className="w-full md:w-[45%] p-6 space-y-3">
            <Skeleton className="w-full aspect-square rounded-xl" />
            <div className="flex gap-2">
                <Skeleton className="w-16 h-16 rounded-lg" />
                <Skeleton className="w-16 h-16 rounded-lg" />
                <Skeleton className="w-16 h-16 rounded-lg" />
            </div>
        </div>
        <div className="w-full md:w-[55%] p-6 flex flex-col bg-muted/30">
            <div className="flex-grow space-y-4">
                <div className="space-y-2"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-4 w-1/4" /></div>
                <Skeleton className="h-10 w-1/2" />
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" /><div className="flex gap-2"><Skeleton className="h-9 w-20" /><Skeleton className="h-9 w-20" /></div>
                 </div>
                 <div className="space-y-2"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-10 w-full" /></div>
            </div>
            <div className="mt-auto pt-4 border-t space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-4 w-1/2 mx-auto" />
            </div>
        </div>
    </div>
);

const QuickView = ({ isOpen, onOpenChange, product: initialProduct }: QuickViewProps) => {
    const [detailedProduct, setDetailedProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    const { toast } = useToast();
    
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const { addToCart, isAddingToCart, deliveryDate: globalDateString, setDeliveryDate: setGlobalDateString } = useCart();
    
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
                        setSelectedVariant(sortedVariants.find((v: ProductVariant) => v.stock > 0) || null);
                    }
                } catch (error) {
                    toast({ title: 'Error', description: 'No se pudo cargar el producto.', variant: 'destructive'});
                    onOpenChange(false);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        fetchDetailedProduct();
    }, [isOpen, initialProduct, toast, onOpenChange]);

    const handleDateSave = (selectedDate: Date) => {
        if(setGlobalDateString) {
            setGlobalDateString(format(selectedDate, 'yyyy-MM-dd'));
        }
    }

    const handleAddToCart = async () => {
        if (!detailedProduct) return;
        if (!globalDateString || globalDateString.includes('No especificada')) {
            toast({ title: '¡Un momento!', description: 'Por favor, selecciona una fecha de envío.', variant: 'info'});
            setIsCalendarModalOpen(true);
            return;
        }
        const productForCart = { ...detailedProduct, variants: selectedVariant ? [selectedVariant] : [] };
        await addToCart({ product: productForCart, quantity: 1, deliveryDate: globalDateString });
        onOpenChange(false);
    };

    const imagesToShow = useMemo(() => {
        if (!detailedProduct) return [];
        if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) return selectedVariant.images;
        if (detailedProduct.images && detailedProduct.images.length > 0) return detailedProduct.images;
        return [{ src: detailedProduct.image, alt: detailedProduct.name, is_primary: true }];
    }, [detailedProduct, selectedVariant]);
    
    const displayPrice = selectedVariant ? selectedVariant.price : detailedProduct?.price;
    const displaySalePrice = selectedVariant ? selectedVariant.sale_price : detailedProduct?.sale_price;
    const priceToShow = displaySalePrice ?? displayPrice;

    const formattedDate = useMemo(() => {
        if (!globalDateString || globalDateString.includes('No especificada')) return 'Selecciona una fecha';
        try {
            const date = new Date(globalDateString.replace(/-/g, '/'));
            return format(date, 'PPP', { locale: es });
        } catch (e) {
            return globalDateString;
        }
    }, [globalDateString]);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl w-[95vw] md:w-full p-0 flex flex-col max-h-[90vh] rounded-[2.5rem] overflow-hidden border-none shadow-2xl">
                 <DialogHeader className="sr-only">
                    <DialogTitle>{initialProduct.name}</DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto custom-scrollbar pb-32 md:pb-0">
                     {isLoading || !detailedProduct ? (
                        <QuickViewSkeleton />
                     ) : (
                        <div className="flex flex-col md:flex-row h-full">
                            <div className="w-full md:w-[45%] p-4 md:p-8 flex flex-col gap-4 md:border-r border-border/50">
                                <ProductImageCarousel images={imagesToShow as any} />
                                
                                {/* Mobile Header Info */}
                                <div className="md:hidden space-y-2 mt-4 px-2">
                                    <h1 className="text-2xl font-headline font-bold text-foreground leading-tight">{detailedProduct.name}</h1>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">SKU: {selectedVariant?.code || detailedProduct.code}</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-2xl font-bold text-primary">
                                            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)}
                                        </span>
                                        {displaySalePrice && (
                                            <span className="text-sm text-muted-foreground line-through">
                                                {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(displayPrice || 0)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="w-full md:w-[55%] p-6 md:p-8 flex flex-col bg-muted/20">
                                <div className="flex-grow space-y-6">
                                    {/* Desktop Header Info */}
                                    <div className="hidden md:block space-y-1">
                                        <h1 className="text-2xl md:text-3xl font-headline font-bold text-foreground leading-tight">{detailedProduct.name}</h1>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">SKU: {selectedVariant?.code || detailedProduct.code}</p>
                                        <div className="flex items-baseline gap-3 pt-2">
                                            <span className="text-3xl font-bold text-primary">
                                                {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)}
                                            </span>
                                            {displaySalePrice && (
                                                <span className="text-lg text-muted-foreground line-through">
                                                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(displayPrice || 0)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        {detailedProduct.has_variants && detailedProduct.variants && (
                                            <div className="space-y-2">
                                                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Opciones</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {detailedProduct.variants.map((variant) => (
                                                        <Button 
                                                            key={variant.id} 
                                                            size="sm" 
                                                            variant={selectedVariant?.id === variant.id ? "default" : "outline"} 
                                                            onClick={() => setSelectedVariant(variant)} 
                                                            disabled={variant.stock <= 0}
                                                            className="h-10 rounded-xl px-4 text-xs font-medium transition-all"
                                                        >
                                                            {variant.name}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        <div className="space-y-2">
                                            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Fecha de Envío</h3>
                                            <Button
                                                variant={'outline'}
                                                className={cn(
                                                    'w-full h-10 justify-start text-left font-normal rounded-xl transition-all',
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
                                            <TabsList className="flex w-full bg-muted p-1 rounded-full h-12">
                                                <TabsTrigger value="details" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all text-xs font-bold">Detalles</TabsTrigger>
                                                <TabsTrigger value="shipping" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all text-xs font-bold">Envíos</TabsTrigger>
                                                <TabsTrigger value="substitution" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all text-xs font-bold">Sustitución</TabsTrigger>
                                            </TabsList>
                                            <TabsContent value="details" className="mt-6 space-y-6">
                                                <div className="flex items-start gap-4">
                                                    <div className="p-2 bg-primary/10 rounded-lg shrink-0"><Flower2 className="w-5 h-5 text-primary"/></div>
                                                    <div>
                                                        <h4 className="font-bold text-sm text-foreground">Flores</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed mt-1">{detailedProduct.description}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-4">
                                                    <div className="p-2 bg-primary/10 rounded-lg shrink-0"><Gift className="w-5 h-5 text-primary"/></div>
                                                    <div>
                                                        <h4 className="font-bold text-sm text-foreground">Globos y Peluches</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed mt-1">Su duración y modelo pueden variar según el clima, manejo y existencia. Se sustituirán por uno de valor equivalente si es necesario.</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-4">
                                                    <div className="p-2 bg-primary/10 rounded-lg shrink-0"><Heart className="w-5 h-5 text-primary"/></div>
                                                    <div>
                                                        <h4 className="font-bold text-sm text-foreground">Productos Dañados</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed mt-1">Podrán ser reembolsados si se presenta evidencia fotográfica dentro de las primeras 24 horas después de la entrega.</p>
                                                    </div>
                                                </div>
                                            </TabsContent>
                                            <TabsContent value="shipping" className="mt-6">
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-3 text-sm"><ShieldCheck className="w-5 h-5 text-primary" /><span>Garantía de entrega puntual</span></div>
                                                    <div className="flex items-center gap-3 text-sm"><Truck className="w-5 h-5 text-primary" /><span>Envíos locales en Tequila y Región Valles</span></div>
                                                    <div className="flex items-center gap-3 text-sm"><RefreshCw className="w-5 h-5 text-primary" /><span>Reprogramación disponible</span></div>
                                                </div>
                                            </TabsContent>
                                            <TabsContent value="substitution" className="mt-6">
                                                <p className="text-xs text-muted-foreground leading-relaxed">En caso de falta de stock de alguna flor específica, se sustituirá por una de igual o mayor valor conservando la estética del arreglo.</p>
                                            </TabsContent>
                                        </Tabs>
                                    </div>
                                </div>
                                
                                {/* Desktop Footer */}
                                <div className="hidden md:block pt-6 border-t border-border/50 mt-8 space-y-4">
                                    <Button 
                                        onClick={handleAddToCart} 
                                        size="lg" 
                                        className="w-full h-14 font-bold text-lg rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98]" 
                                        disabled={isAddingToCart}
                                    >
                                        {isAddingToCart ? <Loader2 className="animate-spin h-6 w-6" /> : "Agregar al Carrito"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                     )}
                </div>
            </div>

            {/* Fixed Mobile Footer */}
            {detailedProduct && !isLoading && (
                <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border/50 p-4 px-6 flex items-center justify-between shadow-[0_-10px_20px_rgba(0,0,0,0.05)] animate-in slide-in-from-bottom duration-500">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total</span>
                        <span className="text-xl font-bold text-foreground">
                            {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)}
                        </span>
                    </div>
                    <Button 
                        onClick={handleAddToCart} 
                        className="h-12 px-8 font-bold rounded-2xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white"
                        disabled={isAddingToCart}
                    >
                        {isAddingToCart ? <Loader2 className="animate-spin h-5 w-5" /> : "Comprar ahora"}
                    </Button>
                </div>
            )}

            <DeliveryDateModal 
                isOpen={isCalendarModalOpen}
                onOpenChange={setIsCalendarModalOpen}
                currentDate={globalDateString}
                onSave={handleDateSave}
            />
        </Dialog>
    );
};

export default QuickView;
