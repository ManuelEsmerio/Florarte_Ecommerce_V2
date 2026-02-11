// src/components/QuickView.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import type { Product, ProductVariant, ProductRow } from '@/lib/definitions';
import ProductImageCarousel from './ProductImageCarousel';
import { Table, TableBody, TableCell, TableRow } from './ui/table';
import { Skeleton } from './ui/skeleton';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useCart } from '@/context/CartContext';
import { Flower2, Heart, RefreshCw, ShieldCheck, Truck, X, Share2, CalendarIcon, Gift, PlusCircle, Check, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import ShippingPolicyDisplay from './ShippingPolicyDisplay';
import SubstitutionPolicyDisplay from './SubstitutionPolicyDisplay';
import { ComplementSlider } from './ComplementSlider';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { format, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Label } from './ui/label';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WhatsAppIcon } from './icons/whatsapp-icon';
import { FacebookIcon } from './icons/facebook-icon';
import { Link as LinkIcon } from 'lucide-react';

interface QuickViewProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: ProductRow;
}

const QuickViewSkeleton = () => (
    <div className="grid grid-cols-1 md:flex md:flex-row h-full">
        {/* Left Pane Skeleton */}
        <div className="w-full md:w-[45%] p-6 space-y-3">
            <Skeleton className="w-full aspect-square rounded-xl" />
            <div className="flex gap-2">
                <Skeleton className="w-16 h-16 rounded-lg" />
                <Skeleton className="w-16 h-16 rounded-lg" />
                <Skeleton className="w-16 h-16 rounded-lg" />
            </div>
            {/* Tabs Skeleton */}
            <div className="hidden md:block pt-8 border-t">
                 <div className="flex w-full h-10 bg-muted/50 rounded-md p-1">
                    <Skeleton className="w-1/3 h-full rounded-sm" />
                    <Skeleton className="w-1/3 h-full rounded-sm" />
                    <Skeleton className="w-1/3 h-full rounded-sm" />
                 </div>
                 <div className="mt-4 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                 </div>
            </div>
        </div>

        {/* Right Pane Skeleton */}
        <div className="w-full md:w-[55%] p-6 flex flex-col bg-muted/30">
            <div className="flex-grow space-y-4">
                {/* Header */}
                <div className="space-y-2">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/4" />
                </div>
                {/* Price */}
                <Skeleton className="h-10 w-1/2" />
                
                {/* Variants */}
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <div className="flex gap-2">
                        <Skeleton className="h-9 w-20" />
                        <Skeleton className="h-9 w-20" />
                    </div>
                 </div>

                 {/* Date */}
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                 </div>

                {/* Complements */}
                <div className="pt-2 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <div className="flex gap-2">
                        <Skeleton className="w-20 h-28" />
                        <Skeleton className="w-20 h-28" />
                        <Skeleton className="w-20 h-28" />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-4 border-t space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-4 w-1/2 mx-auto" />
            </div>
        </div>
    </div>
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
                            <TableCell className="font-medium text-xs">{key}</TableCell>
                            <TableCell className="text-xs">
                                {values.length > 1 ? (
                                    <ul className="list-disc pl-4">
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

const QuickView = ({ isOpen, onOpenChange, product: initialProduct }: QuickViewProps) => {
    const [detailedProduct, setDetailedProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();
    const router = useRouter();
    
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [date, setDate] = useState<Date | undefined>();
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    
    const { cart, addToCart, isAddingToCart, deliveryDate: globalDeliveryDate, setDeliveryDate } = useCart();
    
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
                    if (globalDeliveryDate && isValid(parseISO(globalDeliveryDate))) {
                        const parsedDate = parseISO(globalDeliveryDate);
                        setDate(parsedDate);
                    } else {
                        setDate(undefined);
                    }
                } catch (error) {
                    console.error("Failed to fetch detailed product for QuickView", error);
                    toast({ title: 'Error', description: 'No se pudo cargar el producto.', variant: 'destructive'});
                    onOpenChange(false);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        fetchDetailedProduct();
    }, [isOpen, initialProduct, toast, onOpenChange, globalDeliveryDate]);

    const productUrl = useMemo(() => {
        if (typeof window !== 'undefined' && detailedProduct) {
            return `${window.location.origin}/products/${detailedProduct.slug}`;
        }
        return '';
    }, [detailedProduct]);

    const shareText = useMemo(() => {
        if (detailedProduct) {
            return `¡Mira este increíble producto de Florarte: ${detailedProduct.name}!`;
        }
        return '¡Mira este increíble producto de Florarte!';
    }, [detailedProduct]);


    const handleShareWhatsApp = () => {
        if (!productUrl) return;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${productUrl}`)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    const handleShareFacebook = () => {
        if (!productUrl) return;
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`;
        window.open(facebookUrl, '_blank', 'noopener,noreferrer');
    };

    const handleCopyLink = () => {
        if (!productUrl) return;
        navigator.clipboard.writeText(productUrl).then(() => {
            toast({
                title: '¡Enlace copiado!',
                description: 'El enlace al producto ha sido copiado a tu portapapeles.',
                variant: 'success'
            });
        }).catch(err => {
            console.error('Failed to copy: ', err);
            toast({
                title: 'Error',
                description: 'No se pudo copiar el enlace.',
                variant: 'destructive'
            });
        });
    };
    
    const handleDateSelect = (selectedDate: Date | undefined) => {
        setDate(selectedDate);
        if(selectedDate && setDeliveryDate) {
            setDeliveryDate(format(selectedDate, 'yyyy-MM-dd'));
        }
        setIsCalendarOpen(false);
    };

    const handleAddToCart = async () => {
        if (!detailedProduct) return;
        
        if (!date) {
            toast({ title: '¡Un momento!', description: 'Por favor, selecciona una fecha de envío.', variant: 'info'});
            return;
        }
        if (detailedProduct.has_variants && !selectedVariant) {
            toast({ title: '¡Selecciona una opción!', description: 'Por favor, elige una de las variantes del producto.', variant: 'info'});
            return;
        }

        const productForCart = { ...detailedProduct, variants: selectedVariant ? [selectedVariant] : [] };

        await addToCart({
            product: productForCart,
            quantity: 1,
            deliveryDate: format(date, 'yyyy-MM-dd')
        });

        onOpenChange(false);
    };

    const imagesToShow = useMemo(() => {
        if (!detailedProduct) return [];
        if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) return selectedVariant.images;
        if (detailedProduct.images && detailedProduct.images.length > 0) return detailedProduct.images;
        return [{ src: detailedProduct.image, alt: detailedProduct.name, is_primary: true }];
    }, [detailedProduct, selectedVariant]);
    
    const displayPrice = useMemo(() => selectedVariant ? selectedVariant.price : detailedProduct?.price, [detailedProduct, selectedVariant]);
    const displaySalePrice = useMemo(() => selectedVariant ? selectedVariant.sale_price : detailedProduct?.sale_price, [detailedProduct, selectedVariant]);
    const priceToShow = displaySalePrice ?? displayPrice;

    const renderInfoTabs = () => (
        <div className="mt-4 border-t border-border pt-4">
            <Tabs defaultValue="description" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-transparent p-0 h-auto">
                    <TabsTrigger value="description" className="text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent rounded-none">Descripción</TabsTrigger>
                    <TabsTrigger value="shipping" className="text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent rounded-none">Envíos</TabsTrigger>
                    <TabsTrigger value="substitution" className="text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent rounded-none">Sustitución</TabsTrigger>
                </TabsList>
                <div className="pt-4 text-xs text-muted-foreground leading-relaxed">
                    <TabsContent value="description">
                        <p>{detailedProduct?.description}</p>
                        {selectedVariant?.specifications && <SpecificationsTable specifications={selectedVariant.specifications} />}
                    </TabsContent>
                    <TabsContent value="shipping"><ShippingPolicyDisplay /></TabsContent>
                    <TabsContent value="substitution"><SubstitutionPolicyDisplay /></TabsContent>
                </div>
            </Tabs>
        </div>
    );
    
     const renderInfoAccordion = () => (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="description">
            <AccordionTrigger>Descripción</AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                <p>{detailedProduct?.description}</p>
                {selectedVariant?.specifications && <SpecificationsTable specifications={selectedVariant.specifications} />}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="shipping">
            <AccordionTrigger>Políticas de Envío</AccordionTrigger>
            <AccordionContent><ShippingPolicyDisplay /></AccordionContent>
          </AccordionItem>
          <AccordionItem value="substitution">
            <AccordionTrigger>Políticas de Sustitución</AccordionTrigger>
            <AccordionContent><SubstitutionPolicyDisplay /></AccordionContent>
          </AccordionItem>
        </Accordion>
      );

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl w-full p-0 flex flex-col max-h-[90vh] rounded-2xl">
                <DialogClose className="absolute right-4 top-4 z-50 rounded-full p-1 bg-background/50 hover:bg-muted transition-colors opacity-70 ring-offset-background hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                    <X className="h-4 w-4" />
                    <span className="sr-only">Cerrar</span>
                </DialogClose>
                 <DialogHeader className="p-6 pb-0 sr-only">
                    <DialogTitle>{initialProduct.name}</DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto">
                     {isLoading || !detailedProduct ? (
                        <QuickViewSkeleton />
                     ) : (
                        <div className="flex flex-col md:flex-row h-full">
                            {/* Left Pane */}
                            <div className="w-full md:w-[45%] p-4 md:p-6 flex flex-col gap-3 md:border-r">
                                <ProductImageCarousel images={imagesToShow} />
                                <div className="hidden md:block">
                                    {renderInfoTabs()}
                                </div>
                            </div>

                            {/* Right Pane */}
                            <div className="w-full md:w-[55%] p-4 md:p-6 flex flex-col bg-muted/30">
                                <div className="flex-grow space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h1 className="text-2xl font-headline font-bold text-foreground leading-tight">{detailedProduct.name}</h1>
                                            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-wider">SKU: {selectedVariant?.code || detailedProduct.code}</p>
                                        </div>
                                         <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground flex-shrink-0">
                                                    <Share2 className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuLabel>Compartir</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={handleShareWhatsApp}>
                                                    <WhatsAppIcon className="mr-2 h-4 w-4" /> WhatsApp
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={handleShareFacebook}>
                                                    <FacebookIcon className="mr-2 h-4 w-4" /> Facebook
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={handleCopyLink}>
                                                    <LinkIcon className="mr-2 h-4 w-4" /> Copiar Enlace
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>

                                    <div className="flex items-baseline gap-3">
                                        <span className="text-3xl font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(priceToShow || 0)}</span>
                                        {displaySalePrice && <span className="text-lg text-muted-foreground line-through">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(displayPrice || 0)}</span>}
                                        <span className="text-xs font-medium text-primary/80">MXN</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {detailedProduct.has_variants && detailedProduct.variants && (
                                            <div>
                                                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Cantidad</h3>
                                                <div className="flex flex-wrap gap-1">
                                                    {detailedProduct.variants.map((variant) => (<Button key={variant.id} size="sm" variant={selectedVariant?.id === variant.id ? "default" : "outline"} onClick={() => setSelectedVariant(variant)} disabled={variant.stock <= 0}>{variant.name}</Button>))}
                                                </div>
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Fecha Envío</h3>
                                            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                                <PopoverTrigger asChild>
                                                    <Button variant={'outline'} className={cn('w-full justify-start text-left font-normal', !date && 'text-muted-foreground')}><CalendarIcon className="mr-2 h-4 w-4" />{date ? format(date, 'PPP', { locale: es }) : <span>Selecciona una fecha</span>}</Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0 z-[60]"><Calendar mode="single" selected={date} onSelect={handleDateSelect} disabled={{ before: new Date() }} initialFocus locale={es} /></PopoverContent>
                                            </Popover>
                                        </div>
                                    </div>
                                    
                                     <div className="pt-2">
                                        <ComplementSlider product={detailedProduct} />
                                     </div>
                                </div>
                                
                                <div className="pt-4 border-t border-border mt-4 space-y-3">
                                    <Button onClick={handleAddToCart} size="lg" className="w-full font-bold text-base" disabled={isAddingToCart}>
                                        {isAddingToCart ? <Loader2 className="animate-spin" /> : "Agregar al Carrito"}
                                    </Button>
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
                                        <Gift className="h-3 w-3" />
                                        <span>Incluye dedicatoria gratis</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="md:hidden p-6 bg-background border-t">
                                {renderInfoAccordion()}
                            </div>
                        </div>
                     )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default QuickView;

    