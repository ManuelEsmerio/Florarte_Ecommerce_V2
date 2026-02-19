'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { CreditCard, MapPin, Loader2, AlertCircle, Check, Gift, ShoppingCart, Lock, Gem, Sparkles, Edit, ShieldCheck, ShoppingBag, Trash2, CalendarIcon, ClockIcon, TicketIcon, X, Truck, ChevronRightIcon, CheckCircle, ArrowLeft } from 'lucide-react';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { Address } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import FrequentlyBoughtTogether from '@/components/SuggestedComplements';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { ShippingCityModal, type SelectedCity } from '@/components/ShippingCityModal';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import { DeliveryDateModal } from '@/components/DeliveryDateModal';


const CartItemSkeleton = () => (
    <div className="flex p-4 space-x-4 border-b last:border-b-0 animate-pulse">
        <Skeleton className="w-20 h-20 rounded-md flex-shrink-0" />
        <div className="flex-1 space-y-2">
            <Skeleton className="h-5 rounded w-3/4" />
            <Skeleton className="h-4 rounded w-1/2" />
            <div className="flex items-center space-x-2 mt-2">
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-8 w-12 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
            </div>
        </div>
        <div className="text-right flex flex-col items-end gap-2">
             <Skeleton className="h-6 w-20 rounded" />
             <Skeleton className="h-8 w-8 rounded-full" />
        </div>
    </div>
);

const CartPageSkeleton = () => (
    <>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
            <div className="bg-background rounded-lg shadow-sm">
                <CartItemSkeleton />
                <CartItemSkeleton />
            </div>
            <Skeleton className="h-48 bg-muted rounded-lg" />
            </div>
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-background rounded-lg shadow-sm p-6 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <div className="space-y-3">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Separator />
                    <Skeleton className="h-6 w-1/2" />
                    <div className="space-y-2">
                        <div className="flex justify-between"><Skeleton className="h-5 w-20" /><Skeleton className="h-5 w-24" /></div>
                        <div className="flex justify-between"><Skeleton className="h-5 w-20" /><Skeleton className="h-5 w-24" /></div>
                    </div>
                    <Separator />
                    <div className="flex justify-between"><Skeleton className="h-6 w-24" /><Skeleton className="h-6 w-28" /></div>
                    <Skeleton className="h-12 w-full" />
                </div>
            </div>
        </div>
        <div className="mt-12 pt-12 border-t">
            <div className="text-center mb-12">
                <Skeleton className="h-8 w-1/3 mx-auto" />
                <Skeleton className="h-5 w-1/2 mx-auto mt-4" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="flex flex-col gap-2">
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                </div>
                 <div className="flex flex-col gap-2">
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                </div>
                 <div className="flex flex-col gap-2">
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                </div>
                 <div className="flex flex-col gap-2">
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                </div>
            </div>
        </div>
    </>
);

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, getCartTotal, deliveryDate, setDeliveryDate, appliedCoupon, applyCoupon, removeCoupon, getDiscountAmount, selectedCity, setSelectedCity, shippingCost, setShippingCost, updatingItemId, isLoading, subtotal } = useCart();
  const { shippingZones } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const [isShippingDateModalOpen, setIsShippingDateModalOpen] = useState(false);
  const [isShippingCityModalOpen, setIsShippingCityModalOpen] = useState(false);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const { toast } = useToast();
  const router = useRouter();


  useEffect(() => {
    setIsClient(true);
    if (removeCoupon && appliedCoupon) {
      removeCoupon();
    }
  }, []);

  const isShippingInfoComplete = useMemo(() => {
    return deliveryDate && !deliveryDate.includes('No especificada');
  }, [deliveryDate]);

  const canProceed = useMemo(() => {
    return isShippingInfoComplete && selectedCity !== null;
  }, [isShippingInfoComplete, selectedCity]);

  const handleSaveShippingDate = (date: Date) => {
    if (setDeliveryDate) {
      setDeliveryDate(format(date, 'yyyy-MM-dd'));
    }
  };
  
  const handleConfirmCity = (city: SelectedCity) => {
    if (setSelectedCity) setSelectedCity(city);
    if (setShippingCost) setShippingCost(city.shippingCost);
    setIsShippingCityModalOpen(false);
  }

  const formatDateLabel = (dateString?: string | null): string => {
    if (!dateString || dateString.includes('No especificada')) return 'Selecciona una fecha';
    try {
      const safeDate = new Date(dateString.replace(/-/g, '/'));
      if (isNaN(safeDate.getTime())) return dateString;
      return format(safeDate, "EEEE d 'de' MMMM", { locale: es });
    } catch (error) {
      return dateString;
    }
  };

  const handleApplyCoupon = async () => {
    if (!isShippingInfoComplete) {
        toast({
            title: 'Fecha requerida',
            description: 'Para agregar un cupón, debes de seleccionar una fecha de envío.',
            variant: 'info'
        });
        return;
    }
    if (!couponCode.trim()) {
      toast({ title: 'Ingresa un código de cupón.', variant: 'info' });
      return;
    }
    if (applyCoupon) {
      setIsApplyingCoupon(true);
      const success = await applyCoupon(couponCode);
      if (success) {
        setIsCouponModalOpen(false);
        setCouponCode('');
      }
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    if (removeCoupon) {
      removeCoupon();
    }
  };

  const handleCheckoutClick = () => {
    if (!canProceed) return;
    setIsNavigating(true);
    router.push('/checkout');
  };
  
  const discountAmount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);

  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeTotalDiscount = Number(discountAmount) || 0;
    const safeShipping = Number(shippingCost) || 0;
    const finalTotal = safeSubtotal - safeTotalDiscount + safeShipping;
    return finalTotal < 0 ? 0 : finalTotal;
  }, [subtotal, shippingCost, discountAmount]);


  const renderCartItem = (item: any) => {
    if (updatingItemId === item.cartItemId) {
        return <CartItemSkeleton key={item.cartItemId} />;
    }

    return (
        <div key={item.cartItemId} className="flex items-start p-3 sm:p-4 space-x-3 sm:space-x-4 border-b last:border-b-0">
            <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-border/50">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1 min-w-0 py-1">
                <p className="font-bold text-sm sm:text-base text-foreground leading-tight truncate">{item.name}</p>
                 <div className="text-[10px] sm:text-xs text-muted-foreground mt-1.5 space-y-1">
                    <p className="font-medium">Cantidad: {item.quantity}</p>
                    <p className="font-mono uppercase opacity-70">SKU: {item.code}</p>
                    {item.isComplement && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[9px] h-5">Complemento</Badge>
                    )}
                </div>
                <div className="flex items-center space-x-3 mt-3">
                    <div className="flex items-center bg-muted/50 rounded-lg p-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 rounded-md hover:bg-background" 
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} 
                            disabled={!!updatingItemId}
                        >
                            -
                        </Button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 rounded-md hover:bg-background" 
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} 
                            disabled={!!updatingItemId}
                        >
                            +
                        </Button>
                    </div>
                </div>
            </div>
            <div className="text-right flex flex-col justify-between h-20 sm:h-24 py-1">
                <p className="font-bold text-sm sm:text-lg text-primary">
                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price * item.quantity)}
                </p>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors self-end" 
                    onClick={() => removeFromCart(item.cartItemId)} 
                    disabled={!!updatingItemId}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary/30 py-6 md:py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumb className="mb-6 hidden md:flex">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="/">Inicio</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Carrito</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-primary/10 rounded-2xl">
                <ShoppingCart className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl md:text-4xl font-bold font-headline">Carrito de Compras</h1>
          </div>

          {!isClient || (isLoading && !cart?.length) ? (
            <CartPageSkeleton />
          ) : cart?.length > 0 ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-background rounded-3xl shadow-sm border border-border/50 overflow-hidden">
                    {cart.map(item => renderCartItem(item))}
                  </div>
                  
                  <Accordion type="single" collapsible className="w-full space-y-4">
                    <AccordionItem value="item-1" className="border rounded-2xl bg-background px-4 md:px-6">
                      <AccordionTrigger className="text-sm md:text-base font-bold hover:no-underline">
                        <div className='flex items-center gap-3'>
                            <ShieldCheck className="w-5 h-5 text-primary" />
                            <h3>Garantía Florarte</h3>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 text-muted-foreground text-xs md:text-sm leading-relaxed">
                        Nos comprometemos a realizar tu envío en la fecha y horario seleccionados con flores de la más alta calidad. Si tienes algún inconveniente, nuestro equipo de soporte estará listo para ayudarte.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2" className="border rounded-2xl bg-background px-4 md:px-6">
                      <AccordionTrigger className="text-sm md:text-base font-bold hover:no-underline">
                        <div className='flex items-center gap-3'>
                            <Gem className="w-5 h-5 text-blue-500" />
                            <h3>Puntos de Lealtad</h3>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 text-muted-foreground text-xs md:text-sm leading-relaxed space-y-3">
                          <p>¡Tus compras te recompensan! Gana 1 punto por cada peso gastado. Acumula 3,000 puntos y obtén un cupón de $200 MXN para tu próxima sorpresa.</p>
                          <Button variant="link" asChild className="p-0 h-auto text-primary font-bold text-xs"><Link href="/coupons">Ver mis recompensas <ChevronRightIcon className="w-3 h-3 ml-1"/></Link></Button>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-background rounded-3xl shadow-xl border border-border/50 p-6 md:p-8 space-y-6 md:sticky md:top-24">
                    <div className="space-y-4">
                        <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Configuración de Envío</h3>
                        <div className="space-y-3">
                            <button 
                                className="flex items-center w-full text-left p-4 rounded-2xl border bg-muted/30 hover:bg-muted/50 transition-colors group" 
                                onClick={() => setIsShippingCityModalOpen(true)}
                            >
                                <Truck className="w-5 h-5 mr-3 text-primary" />
                                <span className={cn("flex-1 text-sm font-medium", !selectedCity && "text-muted-foreground")}>
                                    {selectedCity?.locality || '¿A dónde quieres enviar?'}
                                </span>
                                <Edit className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                            <button 
                                className="flex items-center w-full text-left p-4 rounded-2xl border bg-muted/30 hover:bg-muted/50 transition-colors group" 
                                onClick={() => setIsShippingDateModalOpen(true)}
                            >
                                <CalendarIcon className="w-5 h-5 mr-3 text-primary" />
                                <span className={cn("flex-1 text-sm font-medium", !deliveryDate && "text-muted-foreground")}>
                                    {formatDateLabel(deliveryDate)}
                                </span>
                                <Edit className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-primary/5 text-primary text-xs flex items-center gap-3 border border-primary/10">
                      <ClockIcon className="w-5 h-5 shrink-0" />
                      <p className="leading-snug">Podrás elegir el <strong>horario de entrega</strong> exacto en el siguiente paso.</p>
                    </div>

                    <Separator />

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-4 rounded-2xl border border-green-200 bg-green-50 text-green-800">
                        <div className="flex items-center gap-3">
                          <TicketIcon className="w-5 h-5 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase font-bold tracking-widest opacity-70">Cupón aplicado</p>
                            <p className="font-bold text-sm truncate">{appliedCoupon.code}</p>
                          </div>
                        </div>
                         <Button variant="ghost" size="icon" className="h-8 w-8 text-green-800 hover:bg-green-100 rounded-full" onClick={handleRemoveCoupon}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button 
                                className={cn(
                                    "flex items-center justify-between w-full text-left p-4 rounded-2xl border transition-all duration-300",
                                    !isShippingInfoComplete ? "cursor-not-allowed opacity-50 bg-muted" : "bg-background hover:border-primary/50 shadow-sm"
                                )}
                                onClick={() => isShippingInfoComplete && setIsCouponModalOpen(true)}
                                disabled={!isShippingInfoComplete}
                            >
                                <span className="flex items-center gap-3 font-medium text-sm">
                                    <TicketIcon className="w-5 h-5 text-primary" />
                                    Tengo un cupón
                                </span>
                                <ChevronRightIcon className="w-4 h-4 text-primary" />
                            </button>
                          </TooltipTrigger>
                          {!isShippingInfoComplete && (
                            <TooltipContent side="bottom" className="max-w-[200px] text-center">
                              <p>Primero selecciona la ciudad y fecha de envío para validar tu cupón.</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    )}

                    <div className="space-y-4">
                        <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Resumen</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Subtotal</span>
                                <span className="font-medium text-foreground">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(subtotal)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex justify-between items-center text-green-600">
                                    <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> Descuento</span>
                                    <span className="font-bold">-{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(discountAmount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Envío</span>
                                <span className="font-medium text-foreground">
                                    {shippingCost !== null ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(shippingCost) : "Pendiente"}
                                </span>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between items-center">
                                <span className="text-base font-bold">Total</span>
                                <span className="text-2xl font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(total)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 pt-2">
                        <Button 
                            size="lg" 
                            className="w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98]" 
                            disabled={!canProceed || isNavigating} 
                            onClick={handleCheckoutClick}
                            loading={isNavigating}
                        >
                            Ir a Pagar <ArrowLeft className="w-5 h-5 ml-2 rotate-180" />
                        </Button>
                        <div className="flex items-center justify-center gap-2 text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest">
                            <Lock className="w-3 h-3" />
                            <span>Pago 100% Seguro con Stripe</span>
                        </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-16 pt-12 border-t border-border/50">
                <FrequentlyBoughtTogether />
              </div>
            </>
          ) : (
            <div className="text-center py-24 bg-background rounded-3xl shadow-xl border border-border/50 max-w-2xl mx-auto animate-fade-in-up">
              <div className="inline-flex p-6 bg-secondary/50 rounded-full mb-6">
                <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
              </div>
              <h2 className="text-3xl font-bold font-headline mb-3">Tu carrito está esperando</h2>
              <p className="text-muted-foreground max-w-sm mx-auto mb-10 leading-relaxed">
                Parece que aún no has elegido flores para hoy. Explora nuestra colección y encuentra el detalle perfecto.
              </p>
              <Button asChild size="lg" className="h-14 px-10 rounded-2xl font-bold text-lg">
                <Link href="/products/all">Ver todos los productos</Link>
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
      
      <DeliveryDateModal 
        isOpen={isShippingDateModalOpen}
        onOpenChange={setIsShippingDateModalOpen}
        currentDate={deliveryDate}
        onSave={handleSaveShippingDate}
      />

       <ShippingCityModal
        isOpen={isShippingCityModalOpen}
        onOpenChange={setIsShippingCityModalOpen}
        shippingZones={shippingZones}
        onConfirm={handleConfirmCity}
      />
      <Dialog open={isCouponModalOpen} onOpenChange={setIsCouponModalOpen}>
        <DialogContent className="sm:max-w-md p-8 rounded-3xl border-none shadow-2xl">
          <DialogHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <TicketIcon className="w-6 h-6 text-primary" />
            </div>
            <DialogTitle className="font-headline text-3xl font-bold">Cupón de descuento</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">
              Ingresa tu código promocional para aplicarlo a tu compra.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4">
            <div className="space-y-2">
                <Label htmlFor="coupon-modal-input" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Código Promocional</Label>
                <Input
                    id="coupon-modal-input"
                    placeholder="Ej: FLORARTE2024"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    disabled={isApplyingCoupon}
                    className="h-14 rounded-2xl text-center font-bold tracking-widest text-lg bg-muted/30 border-2 focus:border-primary/50 transition-all uppercase"
                />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-col gap-2">
            <Button
              type="button"
              className="w-full h-14 rounded-2xl font-bold text-lg"
              onClick={handleApplyCoupon}
              loading={isApplyingCoupon}
            >
              Aplicar Descuento
            </Button>
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => setIsCouponModalOpen(false)}>Cancelar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
