// src/app/checkout/page.tsx
'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { CreditCard, MapPin, Loader2, AlertCircle, Check, Gift, ShoppingCart, Lock, Gem, Sparkles, Edit, X } from 'lucide-react';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import CheckoutItem from '@/components/CheckoutItem';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { AddressModal } from '@/components/AddressModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { Address } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { allProducts } from '@/lib/data/product-data';
import { Switch } from '@/components/ui/switch';

const checkoutSchema = z.object({
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
  useLoyaltyPoints: z.boolean().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const steps = [
    { id: 1, name: 'Envío', icon: MapPin },
    { id: 2, name: 'Detalles', icon: Gift },
    { id: 3, name: 'Pago', icon: CreditCard },
];


const CheckoutPageContent = () => {
  const { cart, subtotal, getCartTotal, cartItemCount, clearCart, appliedCoupon, applyCoupon, removeCoupon, getDiscountAmount, removeFromCart } = useCart();
  const { user, loading: authLoading, addAddress, updateAddress, deleteAddress, shippingZones } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [isAddressSaving, setIsAddressSaving] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [outOfStockItems, setOutOfStockItems] = useState<number[]>([]);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      isAnonymous: false,
      dedication: '',
      signature: '',
      useLoyaltyPoints: false,
    },
  });

  const isAnonymous = form.watch('isAnonymous');
  const useLoyaltyPoints = form.watch('useLoyaltyPoints');

  const cleanNumber = (val: number | string | null | undefined): number => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const cleaned = val.replace(/[$,]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const calculateShipping = useCallback((postalCode: string | undefined) => {
    setShippingError(null);
    setShippingCost(null);
  
    if (!postalCode) return;
  
    const zone = shippingZones.find(z => z.postal_code === postalCode);
  
    if (zone) {
      const cost = cleanNumber(zone.shipping_cost);
      setShippingCost(cost);
    } else {
      const errorMsg = 'Por el momento no contamos con envíos a esa zona.';
      setShippingError(errorMsg);
      toast({
        title: 'Zona no disponible',
        description: errorMsg,
        variant: 'destructive',
      });
    }
  }, [shippingZones, toast]);  
  
  const verifyStock = useCallback(() => {
    const unavailableItems: number[] = [];
    cart.forEach(cartItem => {
        const dbProduct = allProducts.find(p => p.id === cartItem.id);
        if (!dbProduct || dbProduct.stock < cartItem.quantity) {
            unavailableItems.push(cartItem.id);
        }
    });
    setOutOfStockItems(unavailableItems);
  }, [cart]);
  
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login?redirect=/checkout');
        return;
      }
      if (cartItemCount === 0 && !isProcessing) {
        router.push('/');
        return;
      }
      
      const addresses = user.addresses || [];
      if (addresses.length > 0 && !selectedAddress) {
        // You could pre-select the first address if you want
        // setSelectedAddress(addresses[0]);
      }

      verifyStock();
      setIsLoading(false);
    }
  }, [user, authLoading, cartItemCount, router, isProcessing, selectedAddress, verifyStock]);

  useEffect(() => {
    if (appliedCoupon && removeCoupon) {
      removeCoupon();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const handleAddressSelect = useCallback((address: Address) => {
    setSelectedAddress(address);
    setIsAddressModalOpen(false);
    calculateShipping(address.postalCode);
  }, [calculateShipping]);
  
  const couponDiscountAmount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);
  
  const loyaltyPointsDiscount = useMemo(() => {
    if (!useLoyaltyPoints || !user?.loyalty_points) return 0;
    // 1 punto = $1 MXN, pero no puede exceder el subtotal del carrito.
    return Math.min(user.loyalty_points, subtotal);
  }, [useLoyaltyPoints, user?.loyalty_points, subtotal]);

  const totalDiscount = couponDiscountAmount + loyaltyPointsDiscount;
  
  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeTotalDiscount = Number(totalDiscount) || 0;
    const safeShipping = Number(shippingCost) || 0;
  
    const finalTotal = safeSubtotal - safeTotalDiscount + safeShipping;
    return finalTotal < 0 ? 0 : finalTotal;
  }, [subtotal, shippingCost, totalDiscount]);
  
  const handleSubmit = async (data: CheckoutFormValues) => {
    setIsProcessing(true);
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsProcessing(false);

    toast({
        title: "¡Pedido Realizado! (Simulación)",
        description: "Tu pedido ha sido procesado exitosamente. Gracias por tu compra.",
    });

    if(clearCart) clearCart();
    router.push(`/orders?orderId=${Math.floor(Math.random() * 10000)}`);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
        toast({ title: 'Ingresa un código de cupón.', variant: 'destructive' });
        return;
    }
    if (applyCoupon) {
        setIsApplyingCoupon(true);
        await applyCoupon(couponCode);
        setCouponCode('');
        setIsApplyingCoupon(false);
    }
  }
  
  const handleSaveAddress = async (address: Address) => {
    setIsAddressSaving(true);
    const isEditing = !!address.id;
    const action = isEditing ? updateAddress : addAddress;
    
    if (action) {
        const result = await action(address);
        if (result.success && result.data?.addresses) {
            toast({ title: isEditing ? 'Dirección actualizada' : 'Dirección guardada' });
            
            const newAddressList = result.data.addresses;
            
            if (!isEditing) {
                const newAddress = newAddressList.find((a: Address) => 
                    a.name === address.name && a.recipientName === address.recipientName && a.streetName === address.streetName
                );
                if(newAddress) handleAddressSelect(newAddress);
            } else {
                const updatedAddress = newAddressList.find((a: Address) => a.id === address.id);
                if (updatedAddress) handleAddressSelect(updatedAddress);
            }
            setIsAddressSaving(false);
            return true;
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive' });
            setIsAddressSaving(false);
            return false;
        }
    }
    setIsAddressSaving(false);
    return false;
  };

  const handleDeleteAddress = async (id: number) => {
    if (deleteAddress) {
      const result = await deleteAddress(id);
      if (result.success) {
        toast({ title: 'Dirección eliminada' });
        if (selectedAddress?.id === id) {
          setSelectedAddress(null);
          setShippingCost(null);
          setShippingError(null);
        }
      } else {
        toast({ title: 'Error', description: result.message, variant: 'destructive' });
      }
    }
  };

  const handleRemoveCoupon = () => {
    if (removeCoupon) {
      removeCoupon();
    }
  }

  const handleRemoveOutOfStock = (cartItemId: string, productId: number) => {
    removeFromCart(cartItemId);
    setOutOfStockItems(prev => prev.filter(id => id !== productId));
  }

  const mapSrc = useMemo(() => {
    if (!selectedAddress) return '';
    const addressString = `${selectedAddress.streetName} ${selectedAddress.streetNumber}, ${selectedAddress.neighborhood}, ${selectedAddress.city}, ${selectedAddress.state}`;
    return `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(addressString)}`;
  }, [selectedAddress]);
  
  const goToNextStep = async () => {
    if (currentStep === 1) {
        if (!selectedAddress || shippingCost === null) {
            toast({ title: 'Dirección de envío requerida', description: 'Por favor, selecciona o agrega una dirección de envío válida.', variant: 'destructive' });
            return;
        }
        setCurrentStep(2);
    } else if (currentStep === 2) {
        setCurrentStep(3);
    }
  };

  const prevStep = () => setCurrentStep(prev => (prev > 1 ? prev - 1 : prev));
  
  if (isLoading || authLoading || !user) {
    return (
        <div className="flex-grow flex items-center justify-center">
             <LoadingSpinner />
        </div>
    );
  }
  
  if (cart.length === 0) {
    return (
        <div className="flex-grow flex items-center">
             <div className="container mx-auto px-4 md:px-6 text-center">
                <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground/50" />
                <h2 className="mt-6 text-2xl font-semibold">Tu carrito está vacío</h2>
                <p className="mt-2 text-muted-foreground">No puedes finalizar una compra sin productos.</p>
                <Button asChild className="mt-8"><Link href="/products/all">Ir a la tienda</Link></Button>
            </div>
        </div>
    )
  }

  return (
    <main className="flex-grow bg-secondary py-8">
        <div className="container mx-auto px-4 md:px-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem><BreadcrumbLink href="/">Inicio</BreadcrumbLink></BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem><BreadcrumbLink href="/cart">Carrito</BreadcrumbLink></BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem><BreadcrumbPage>Finalizar Compra</BreadcrumbPage></BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <h1 className="text-3xl font-bold font-headline mb-2">Finalizar Compra</h1>
            <p className="text-muted-foreground mb-8">Sigue los pasos para completar tu pedido.</p>
            
            <div className="w-full max-w-md mx-auto mb-12">
                <div className="flex items-center justify-between">
                {steps.map((step, index) => (
                    <React.Fragment key={step.id}>
                    <div className="flex flex-col items-center text-center">
                        <div className={cn("h-10 w-10 rounded-full flex items-center justify-center border-2 transition-colors", currentStep > step.id ? "bg-primary border-primary text-primary-foreground" : currentStep === step.id ? "bg-primary/10 border-primary text-primary" : "bg-muted/50 border-border text-muted-foreground")}>
                        {currentStep > step.id ? <Check className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
                        </div>
                        <p className={cn("mt-2 text-sm font-medium", currentStep >= step.id ? "text-primary" : "text-muted-foreground")}>{step.name}</p>
                    </div>
                    {index < steps.length - 1 && (<div className={cn("flex-1 h-1 mx-2 transition-colors", currentStep > index + 1 ? "bg-primary" : "bg-muted")} />)}
                    </React.Fragment>
                ))}
                </div>
            </div>
      
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                        <Card className={cn(currentStep !== 1 && "hidden")}>
                        <CardHeader><CardTitle>1. Detalles de Envío</CardTitle><CardDescription>Confirma los artículos y la dirección de entrega.</CardDescription></CardHeader>
                        <CardContent className="space-y-6">
                            {cart.map((item) => <CheckoutItem item={item} key={item.cartItemId} isOutOfStock={outOfStockItems.includes(item.id)} onRemove={() => handleRemoveOutOfStock(item.cartItemId, item.id)} />)}
                            <Separator />
                            <div>
                            <Label>Dirección de envío</Label>
                            <Card className="mt-2"><CardContent className="p-4">{selectedAddress ? (<div className="flex items-start justify-between gap-4"><div className="flex items-start gap-4"><MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" /><div className="text-sm"><p className="font-bold">{selectedAddress.name} <span className="font-normal text-muted-foreground capitalize">({selectedAddress.addressType ? selectedAddress.addressType.replace('-', ' ') : ''})</span></p><p className="text-muted-foreground">Destinatario: {selectedAddress.recipientName}</p><p className="text-muted-foreground">{`${selectedAddress.streetName} ${selectedAddress.streetNumber}${selectedAddress.interiorNumber ? `, int. ${selectedAddress.interiorNumber}` : ''}`}</p><p className="text-muted-foreground">{`${selectedAddress.neighborhood}, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.postalCode}`}</p></div></div><Button type="button" variant="outline" size="sm" onClick={() => setIsAddressModalOpen(true)}>Cambiar</Button></div>) : (<div className="flex flex-col items-center justify-center text-center py-4"><p className="text-muted-foreground mb-4">No has seleccionado una dirección de envío.</p><Button type="button" variant="secondary" onClick={() => setIsAddressModalOpen(true)}>Seleccionar o Agregar Dirección</Button></div>)}</CardContent></Card>
                            {selectedAddress && (<p className="text-xs text-destructive mt-2 text-center font-semibold">IMPORTANTE: Si la información es incorrecta, no podemos garantizar la entrega.</p>)}
                            </div>
                            <div className="mt-2 h-64 md:h-96 rounded-lg bg-muted flex items-center justify-center text-muted-foreground overflow-hidden">
                            {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && selectedAddress ? (<iframe width="100%" height="100%" style={{ border: 0 }} src={mapSrc} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Mapa de envío"></iframe>) : (<p className="text-center p-4">{process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? 'Selecciona una dirección para ver el mapa.' : 'La API de Google Maps no está configurada.'}</p>)}
                            </div>
                        </CardContent>
                        </Card>

                        <Card className={cn(currentStep !== 2 && "hidden")}>
                        <CardHeader><CardTitle>2. Detalles del Regalo</CardTitle><CardDescription>Personaliza tu envío con una dedicatoria.</CardDescription></CardHeader>
                        <CardContent className="space-y-6">
                            <FormField control={form.control} name="dedication" render={({ field }) => (<FormItem><FormLabel>Dedicatoria</FormLabel><FormControl><Textarea {...field} placeholder="Escribe un mensaje para la tarjeta..." /></FormControl><FormMessage /></FormItem>)} />
                            <div className="space-y-4">
                            <FormField control={form.control} name="isAnonymous" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel className='font-normal'>Quiero que mi envío sea anónimo</FormLabel></FormItem>)} />
                            <FormField control={form.control} name="signature" render={({ field }) => (<FormItem><FormLabel>Firma</FormLabel><FormControl><Input {...field} placeholder="¿Quién envía estas flores?" disabled={isAnonymous} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                        </CardContent>
                        </Card>

                        <Card className={cn(currentStep !== 3 && "hidden")}>
                            <CardHeader>
                                <CardTitle>3. Método de pago</CardTitle>
                                <CardDescription>Este es un demo. Haz clic en pagar para simular la compra.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className='p-8 border rounded-lg bg-muted/50 flex flex-col items-center text-center'>
                                    <CreditCard className='w-12 h-12 text-muted-foreground mb-4'/>
                                    <h3 className='font-semibold'>Simulación de Pago</h3>
                                    <p className='text-sm text-muted-foreground'>Al hacer clic en el botón de abajo, se simulará una transacción exitosa.</p>
                                </div>
                                <Button type="submit" size="lg" className="w-full text-lg" loading={isProcessing} disabled={isProcessing}>
                                    <Lock className="mr-2 h-4 w-4" /> Pagar y Confirmar Pedido
                                </Button>
                            </CardContent>
                        </Card>

                        <div className="flex justify-between mt-8">
                        {currentStep > 1 ? (<Button type="button" variant="outline" onClick={prevStep}>Anterior</Button>) : <div />}
                        {currentStep < 3 ? (<Button type="button" onClick={goToNextStep} disabled={isProcessing}>{isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Siguiente</Button>) : null}
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <Card className="sticky top-24">
                        <CardHeader><CardTitle>Resumen del Pedido</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-md mb-2 flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" />Descuentos</h3>
                                <div className="p-4 rounded-lg bg-muted/50 space-y-4">
                                    {user.loyalty_points && user.loyalty_points > 0 ? (
                                        <FormField
                                            control={form.control}
                                            name="useLoyaltyPoints"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
                                                <div className="space-y-0.5">
                                                    <FormLabel className="flex items-center gap-2"><Gem className="w-4 h-4 text-blue-500" /> Usar mis puntos</FormLabel>
                                                    <FormDescription>{user.loyalty_points} puntos disponibles</FormDescription>
                                                </div>
                                                <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} disabled={!!appliedCoupon} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                    ) : null}
                                    <div>
                                        <Label htmlFor="coupon-input">Código de promoción</Label>
                                        <div className="flex space-x-2 mt-1">
                                            <Input id="coupon-input" placeholder="Ingresa tu código" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} disabled={!!appliedCoupon || isApplyingCoupon || useLoyaltyPoints} />
                                            <Button type="button" variant="outline" onClick={handleApplyCoupon} loading={isApplyingCoupon} disabled={!!appliedCoupon || useLoyaltyPoints}>Aplicar</Button>
                                        </div>
                                         {appliedCoupon && (<div className="mt-2"><Badge>{appliedCoupon.code}<Button type="button" variant="ghost" size="icon" className="h-4 w-4 ml-2" onClick={handleRemoveCoupon}><X className="h-3 w-3" /></Button></Badge><p className="text-sm text-green-600 mt-1">{appliedCoupon.description}</p></div>)}
                                    </div>
                                </div>
                            </div>
                            <Separator />
                            <div className="space-y-2">
                                <div className="flex justify-between"><span>Subtotal</span><span>{getCartTotal()}</span></div>
                                {couponDiscountAmount > 0 && (<div className="flex justify-between text-green-600"><span>{`Descuento Cupón`}</span><span>-{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(couponDiscountAmount)}</span></div>)}
                                {loyaltyPointsDiscount > 0 && (<div className="flex justify-between text-green-600"><span>{`Descuento Lealtad`}</span><span>-{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(loyaltyPointsDiscount)}</span></div>)}
                                <div className="flex justify-between"><span>Envío</span><span>{shippingCost !== null ? (new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(shippingCost)) : ("...")}</span></div>
                            </div>
                            {shippingError && (<div className="text-sm text-destructive flex items-center gap-2"><AlertCircle className="h-4 w-4" /><span>{shippingError}</span></div>)}
                            <Separator />
                            <div className="flex justify-between font-bold text-xl"><span>Total</span><span>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(total)}</span></div>
                            <p className="text-xs text-muted-foreground text-center">IVA incluido.</p>
                            {outOfStockItems.length > 0 && (<Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertTitle>¡Atención!</AlertTitle><AlertDescription>Algunos productos en tu carrito ya no tienen existencias. Por favor, elimínalos para continuar.</AlertDescription></Alert>)}
                        </CardContent>
                        </Card>
                    </div>
                </form>
            </Form>
      </div>
      <AddressModal isOpen={isAddressModalOpen} onOpenChange={setIsAddressModalOpen} onAddressSelect={handleAddressSelect} onSaveAddress={handleSaveAddress} onDeleteAddress={handleDeleteAddress} selectedAddressId={selectedAddress?.id} addresses={user?.addresses || []} isSaving={isAddressSaving} />
    </main>
  );
};


export default function CheckoutPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <CheckoutPageContent />
            <Footer />
        </div>
    )
}
