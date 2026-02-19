// src/app/cart/page.tsx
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
import { CreditCard, MapPin, Loader2, AlertCircle, Check, Gift, ShoppingCart, Lock, Gem, Sparkles, Edit, ShieldCheck, ShoppingBag, Trash2, CalendarIcon, ClockIcon, TicketIcon, X, Truck, ChevronRightIcon, CheckCircle } from 'lucide-react';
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


const ShippingDetailsModal = ({
  isOpen,
  onOpenChange,
  currentDate,
  onSave,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  currentDate?: string;
  onSave: (date: Date) => void;
}) => {
  const [date, setDate] = useState<Date | undefined>();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      if (currentDate && !currentDate.includes('No especificada')) {
        try {
            const dateParts = currentDate.split('-').map(Number);
            const safeDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
             if (!isNaN(safeDate.getTime())) {
                setDate(safeDate);
            }
        } catch (e) {
            console.error("Error parsing date in modal:", e);
            setDate(undefined);
        }
      } else {
        setDate(undefined);
      }
    }
  }, [isOpen, currentDate]);

  const handleSave = () => {
    if (!date) {
      toast({
        title: 'Fecha requerida',
        description: 'Por favor, selecciona una fecha de entrega.',
        variant: 'info',
      });
      return;
    }
    onSave(date);
    onOpenChange(false);
  };

  const formattedSelectedDate = useMemo(() => {
    if (!date) return 'No seleccionada';
    return format(date, "EEEE, d 'de' MMMM", { locale: es });
  }, [date]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
        <div className="px-6 pt-8 pb-4 text-center">
          <DialogTitle className="font-headline text-3xl font-bold tracking-tight">Seleccionar Fecha de Entrega</DialogTitle>
          <DialogDescription className="text-muted-foreground text-base mt-1">
            ¿Cuándo quieres que lleguen tus flores?
          </DialogDescription>
        </div>
        <div className="px-4 pb-8">
          <div className="bg-muted/50 dark:bg-neutral-900/50 rounded-2xl p-6 flex justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              disabled={{ before: new Date() }}
              initialFocus
              locale={es}
              className="p-0 border-none bg-transparent"
            />
          </div>
          
          <div className="mt-8 space-y-4 px-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Entrega seleccionada:</span>
              <span className="font-bold text-primary capitalize">{formattedSelectedDate}</span>
            </div>
            
            <Button 
              onClick={handleSave} 
              className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
              disabled={!date}
            >
              Confirmar Fecha
              <CheckCircle className="ml-2 h-5 w-5" />
            </Button>
            
            <Button 
              variant="ghost" 
              className="w-full text-muted-foreground font-medium py-2 hover:bg-transparent hover:text-foreground"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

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

  const firstItem = cart?.length > 0 ? cart[0] : null;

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

  const formatDate = (dateString?: string | null): string => {
    if (!dateString || dateString.includes('No especificada')) return 'Selecciona una fecha';
    try {
      // Reemplazar guiones con diagonales para una correcta interpretación como fecha local
      const safeDate = new Date(dateString.replace(/-/g, '/'));
      // Añadir una comprobación para que la fecha sea válida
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
        <div key={item.cartItemId} className="flex items-start p-4 space-x-4 border-b last:border-b-0">
            <Image src={item.image} alt={item.name} width={80} height={80} className="rounded-md object-cover" />
            <div className="flex-1">
                <p className="font-semibold">{item.name}</p>
                 <div className="text-sm text-muted-foreground mt-1 space-y-1">
                    <p>Cantidad: {item.quantity}</p>
                    <p className="font-mono">SKU: {item.code}</p>
                    {item.isComplement && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Complemento</Badge>
                    )}
                </div>
                <div className="flex items-center space-x-2 mt-2">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} disabled={!!updatingItemId}>-</Button>
                    <Input readOnly value={item.quantity} className="w-12 h-8 text-center" />
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} disabled={!!updatingItemId}>+</Button>
                </div>
            </div>
            <div className="text-right">
                <p className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price * item.quantity)}</p>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => removeFromCart(item.cartItemId)} disabled={!!updatingItemId}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-8">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="/">Inicio</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Carrito</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-3xl font-bold font-headline mb-8">Carrito de Compras</h1>
          {!isClient || (isLoading && !cart?.length) ? (
            <CartPageSkeleton />
          ) : cart?.length > 0 ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-background rounded-lg shadow-sm">{cart.map(item => renderCartItem(item))}</div>
                  
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                      <AccordionTrigger className="text-base font-semibold"><div className='flex items-center gap-3'><ShieldCheck className="w-6 h-6 text-primary" /><h3>Garantía Florarte</h3></div></AccordionTrigger>
                      <AccordionContent className="pt-4 text-muted-foreground text-sm space-y-3"><p>Nos comprometemos a realizar tu envío en la fecha y horario seleccionados. Si no se encuentra el destinatario, buscaremos la mejor solución. Todas las actualizaciones serán notificadas a tu correo. Gracias por confiar en Florarte. 💐</p></AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                      <AccordionTrigger className="text-base font-semibold"><div className='flex items-center gap-3'><Gem className="w-6 h-6 text-blue-500" /><h3>Puntos Florarte</h3></div></AccordionTrigger>
                      <AccordionContent className="pt-4 text-muted-foreground text-sm space-y-3">
                          <p>¡Tus compras te recompensan! Por cada peso que gastas, ganas un punto. Acumula 3,000 puntos y obtén un cupón de $200 MXN de descuento para tu siguiente compra. ¡Así de fácil es consentirte con Florarte!</p>
                          <Button variant="link" asChild className="p-0 h-auto"><Link href="/coupons">Ver mis recompensas</Link></Button>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
                <div className="lg:col-span-1">
                  <div className="bg-background rounded-lg shadow-sm p-6 space-y-4 sticky top-24">
                    <h3 className="font-semibold text-lg">Enviar a:</h3>
                    <div className="space-y-3">
                      <button className="flex items-center w-full text-left p-3 rounded-md border" onClick={() => setIsShippingCityModalOpen(true)}>
                        <Truck className="w-5 h-5 mr-3 text-muted-foreground" />
                        <span className="flex-1">{selectedCity?.locality || '¿A dónde quieres enviar?'}</span>
                      </button>
                       <button className="flex items-center w-full text-left p-3 rounded-md border" onClick={() => setIsShippingDateModalOpen(true)}>
                        <CalendarIcon className="w-5 h-5 mr-3 text-muted-foreground" />
                        <span className="flex-1">{formatDate(deliveryDate)}</span>
                        <Edit className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>

                    <div className="p-3 rounded-md bg-muted/50 text-muted-foreground text-sm flex items-center justify-center gap-2">
                      <ClockIcon className="w-5 h-5" />
                      <span>Podrás elegir el <strong>horario de entrega</strong> al pagar.</span>
                    </div>

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 rounded-md border border-green-200 bg-green-50 text-green-800">
                        <div className="flex items-center gap-2">
                          <TicketIcon className="w-5 h-5" />
                          <span className="font-semibold">Cupón aplicado:</span>
                          <Badge variant="secondary" className="bg-green-200 text-green-900">{appliedCoupon.code}</Badge>
                        </div>
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-green-800" onClick={handleRemoveCoupon}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="w-full">
                                <button 
                                    className={cn(
                                        "flex items-center justify-between w-full text-left p-3 rounded-md border transition-colors",
                                        !isShippingInfoComplete && "cursor-not-allowed opacity-50 bg-muted"
                                    )}
                                    onClick={() => isShippingInfoComplete && setIsCouponModalOpen(true)}
                                    disabled={!isShippingInfoComplete}
                                >
                                    <span className="flex items-center gap-3"><TicketIcon className="w-5 h-5 text-muted-foreground" />Cupón de descuento</span>
                                    <span className="text-sm font-semibold text-primary flex items-center">Aplicar <ChevronRightIcon className="w-4 h-4" /></span>
                                </button>
                            </div>
                          </TooltipTrigger>
                          {!isShippingInfoComplete && (
                            <TooltipContent>
                              <p>Para agregar un cupón, debes seleccionar una fecha de envío.</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    )}

                    <Separator />

                    <h3 className="font-semibold text-lg">Resumen del pedido</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span>Subtotal:</span><span>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(subtotal)}</span></div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Descuento ({appliedCoupon?.code}):</span>
                          <span>-{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between"><span>Envío:</span><span>{shippingCost !== null ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(shippingCost) : "Al ingresar la dirección"}</span></div>
                      <div className="flex justify-between font-bold text-base"><span>Total</span><span>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(total)}</span></div>
                    </div>

                    <div className="text-center p-3 rounded-md bg-muted/50 text-muted-foreground text-sm flex items-center gap-3 justify-center">
                      <Gift className="w-5 h-5" /> Añade tu dedicatoria en el siguiente paso.
                    </div>
                    
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="w-full">
                            <Button 
                              size="lg" 
                              className="w-full text-lg" 
                              disabled={!canProceed || isNavigating} 
                              onClick={handleCheckoutClick}
                              loading={isNavigating}
                            >
                               Continuar con la compra
                            </Button>
                          </div>
                        </TooltipTrigger>
                        {!canProceed && (
                           <TooltipContent>
                            <p>Por favor, selecciona una ciudad y fecha de envío.</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>

                  </div>
                </div>
              </div>

              <div className="mt-12 pt-12 border-t">
                <FrequentlyBoughtTogether />
              </div>
            </>
          ) : (
            <div className="text-center py-20 bg-background rounded-lg shadow-sm">
              <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/50" />
              <h2 className="mt-6 text-2xl font-semibold">Tu carrito está vacío</h2>
              <p className="mt-2 text-muted-foreground">¡Añade flores y regalos para alegrar el día de alguien!</p>
              <Button asChild className="mt-8"><Link href="/products/all">Ir a la tienda</Link></Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <ShippingDetailsModal isOpen={isShippingDateModalOpen} onOpenChange={setIsShippingDateModalOpen} currentDate={firstItem?.deliveryDate} onSave={handleSaveShippingDate} />
       <ShippingCityModal
        isOpen={isShippingCityModalOpen}
        onOpenChange={setIsShippingCityModalOpen}
        shippingZones={shippingZones}
        onConfirm={handleConfirmCity}
      />
      <Dialog open={isCouponModalOpen} onOpenChange={setIsCouponModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Cupón de descuento</DialogTitle>
            <DialogDescription>
              Recuerda que solo puedes usar un cupón por pedido.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <Label htmlFor="coupon-modal-input" className="sr-only">Ingresa un código</Label>
            <Input
              id="coupon-modal-input"
              placeholder="Ingresa un código"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={isApplyingCoupon}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              className="w-full"
              onClick={handleApplyCoupon}
              loading={isApplyingCoupon}
            >
              Aplicar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
