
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
import { CreditCard, MapPin, Loader2, AlertCircle, Check, Gift, ShoppingCart, Lock } from 'lucide-react';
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
import type { Address } from '@/lib/product-data';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { PayPalButtons, PayPalScriptProvider, BraintreePayPalButtons } from '@paypal/react-paypal-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const checkoutSchema = z.object({
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const steps = [
    { id: 1, name: 'Envío', icon: MapPin },
    { id: 2, name: 'Detalles', icon: Gift },
    { id: 3, name: 'Pago', icon: CreditCard },
];


const CheckoutForm = () => {
  const { cart, subtotal, getCartTotal, cartItemCount, clearCart, appliedCoupon, applyCoupon, removeCoupon, getDiscountAmount, verifyStock, removeFromCart } = useCart();
  const { user, loading: authLoading, apiFetch, addAddress, updateAddress, deleteAddress, shippingZones } = useAuth();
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
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'stripe' | 'paypal' | null>(null);


  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      isAnonymous: false,
      dedication: '',
      signature: '',
    },
  });

  const stripe = useStripe();
  const elements = useElements();

  const isAnonymous = form.watch('isAnonymous');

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

      verifyStock().then(unavailableItems => {
        if(unavailableItems.length > 0) {
            setOutOfStockItems(unavailableItems);
        }
      });
      setIsLoading(false);
    }
  }, [user, authLoading, cartItemCount, router, isProcessing, selectedAddress, verifyStock]);

  useEffect(() => {
    if (appliedCoupon && removeCoupon) {
      removeCoupon();
    }
  }, []);
  
  const handleAddressSelect = useCallback((address: Address) => {
    setSelectedAddress(address);
    setIsAddressModalOpen(false);
    calculateShipping(address.postalCode);
  }, [calculateShipping]);
  
  const discountAmount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);
  
  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeDiscount = Number(discountAmount) || 0;
    const safeShipping = Number(shippingCost) || 0;
  
    const finalTotal = safeSubtotal - safeDiscount + safeShipping;
    return finalTotal < 0 ? 0 : finalTotal;
  }, [subtotal, shippingCost, discountAmount]);
  
  
  const mainProduct = cart.find(item => item.category.slug !== 'complemento');

  const handleStripeSubmit = async (data: CheckoutFormValues) => {
    if (!stripe || !elements) {
      toast({ title: 'Error', description: 'El formulario de pago no está listo.', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/orders/success`,
        payment_method_data: {
          billing_details: {
            name: user?.name,
            email: user?.email,
          },
        },
      },
      redirect: 'if_required',
    });

    if (error) {
      toast({ title: 'Error en el Pago', description: error.message || "Ocurrió un error inesperado.", variant: 'destructive' });
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      toast({ title: '¡Pago Exitoso!', description: 'Gracias por tu compra. Te hemos enviado un correo de confirmación.' });
      if(clearCart) clearCart();
      router.push(`/orders?orderId=${paymentIntent.metadata.orderId}`);
    } else {
       setIsProcessing(false);
    }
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
  
  const createStripePaymentIntent = async () => {
    setIsProcessing(true);
    try {
        const orderPayload = {
            cartItems: cart.map(item => ({ id: item.id, quantity: item.quantity })),
            couponId: appliedCoupon?.id,
            shippingAddressId: selectedAddress?.id,
            shippingCost,
            deliveryDetails: {
                deliveryDate: mainProduct?.deliveryDate,
                deliveryTimeSlot: mainProduct?.deliveryTime,
                dedication: form.getValues('dedication'),
                isAnonymous: form.getValues('isAnonymous'),
                signature: form.getValues('signature'),
            }
        };
        const res = await apiFetch('/api/checkout/create-payment-intent', {
            method: 'POST',
            body: JSON.stringify(orderPayload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setClientSecret(data.clientSecret);
        setSelectedPaymentMethod('stripe');
    } catch (error) {
        toast({ title: 'Error al preparar el pago', description: error instanceof Error ? error.message : 'No se pudo iniciar el proceso de pago.', variant: 'destructive' });
    } finally {
        setIsProcessing(false);
    }
  };

  if (isLoading || authLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-grow bg-secondary py-8">
           <div className="container mx-auto px-4 md:px-6">
                <Breadcrumb className="mb-6">
                    <BreadcrumbList>
                        <BreadcrumbItem><Skeleton className="h-5 w-16" /></BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem><Skeleton className="h-5 w-16" /></BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem><Skeleton className="h-5 w-20" /></BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <h1 className="text-3xl font-bold font-headline mb-8"><Skeleton className="h-9 w-64" /></h1>
           </div>
        </main>
        <Footer />
      </div>
    );
  }
  
  if (cart.length === 0) {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-grow bg-secondary flex items-center">
                 <div className="container mx-auto px-4 md:px-6 text-center">
                    <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground/50" />
                    <h2 className="mt-6 text-2xl font-semibold">Tu carrito está vacío</h2>
                    <p className="mt-2 text-muted-foreground">No puedes finalizar una compra sin productos.</p>
                    <Button asChild className="mt-8"><Link href="/products/all">Ir a la tienda</Link></Button>
                </div>
            </main>
            <Footer />
        </div>
    )
  }

  return (
    <>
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
        <form onSubmit={form.handleSubmit(handleStripeSubmit)} className="grid lg:grid-cols-3 gap-8 items-start">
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
                    <CardDescription>Completa los datos de pago de forma segura.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col gap-4">
                        <Button
                            variant={selectedPaymentMethod === 'stripe' ? 'default' : 'outline'}
                            onClick={createStripePaymentIntent}
                            disabled={isProcessing}
                        >
                            Pagar con Tarjeta (Stripe)
                        </Button>
                         <Button
                            variant={selectedPaymentMethod === 'paypal' ? 'default' : 'outline'}
                            onClick={() => setSelectedPaymentMethod('paypal')}
                            disabled={isProcessing}
                        >
                            Pagar con PayPal
                        </Button>
                    </div>

                    {selectedPaymentMethod === 'stripe' && clientSecret && stripe && (
                        <div className="pt-4">
                            <PaymentElement />
                            <Button type="submit" size="lg" className="w-full text-lg mt-6" loading={isProcessing} disabled={isProcessing || !stripe || !elements}>
                                <Lock className="mr-2 h-4 w-4" /> Pagar y Confirmar Pedido
                            </Button>
                        </div>
                    )}
                    {selectedPaymentMethod === 'paypal' && (
                        <div className="pt-4">
                           {process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ? (
                             <PayPalButtons
                                style={{ layout: "vertical" }}
                                createOrder={async () => {
                                    const res = await apiFetch('/api/paypal/create-order', {
                                        method: 'POST',
                                        body: JSON.stringify({
                                            cartItems: cart.map(item => ({ id: item.id, quantity: item.quantity })),
                                            couponId: appliedCoupon?.id,
                                            shippingCost,
                                        }),
                                    });
                                    const order = await res.json();
                                    return order.id;
                                }}
                                onApprove={async (data) => {
                                    setIsProcessing(true);
                                    try {
                                        const res = await apiFetch('/api/paypal/capture-order', {
                                            method: 'POST',
                                            body: JSON.stringify({ 
                                                orderID: data.orderID,
                                                cartItems: cart.map(item => ({ id: item.id, quantity: item.quantity })),
                                                couponId: appliedCoupon?.id,
                                                shippingAddressId: selectedAddress?.id,
                                                deliveryDetails: {
                                                    deliveryDate: mainProduct?.deliveryDate,
                                                    deliveryTimeSlot: mainProduct?.deliveryTime,
                                                    dedication: form.getValues('dedication'),
                                                    isAnonymous: form.getValues('isAnonymous'),
                                                    signature: form.getValues('signature'),
                                                }
                                            }),
                                        });
                                        const orderDetails = await res.json();
                                        if (res.ok) {
                                            toast({ title: '¡Pago Exitoso!', description: 'Gracias por tu compra.'});
                                            if(clearCart) clearCart();
                                            router.push(`/orders?orderId=${orderDetails.order.id}`);
                                        } else {
                                            throw new Error(orderDetails.message || 'Error al capturar el pago.');
                                        }
                                    } catch (error) {
                                        toast({ title: 'Error en el Pago', description: error instanceof Error ? error.message : "Ocurrió un error inesperado.", variant: 'destructive'});
                                    } finally {
                                        setIsProcessing(false);
                                    }
                                }}
                                onError={(err) => {
                                    toast({ title: 'Error de PayPal', description: 'Ocurrió un error con el pago de PayPal.', variant: 'destructive'});
                                    console.error("PayPal Error:", err);
                                }}
                            />
                           ) : (
                               <Alert variant="destructive">
                                 <AlertCircle className="h-4 w-4" />
                                 <AlertTitle>Error de Configuración</AlertTitle>
                                 <AlertDescription>
                                   La clave de cliente de PayPal no está configurada. Por favor, contacta al administrador del sitio.
                                 </AlertDescription>
                               </Alert>
                           )}
                        </div>
                    )}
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
                  <h3 className="font-semibold text-md mb-2">Código de promoción</h3>
                  <div className="flex space-x-2">
                    <Input placeholder="Ingresa tu código" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} disabled={!!appliedCoupon || isApplyingCoupon} />
                    <Button type="button" variant="outline" onClick={handleApplyCoupon} loading={isApplyingCoupon} disabled={!!appliedCoupon}>Aplicar</Button>
                  </div>
                  {appliedCoupon && (<div className="mt-2"><Badge>{appliedCoupon.code}<Button type="button" variant="ghost" size="icon" className="h-4 w-4 ml-2" onClick={handleRemoveCoupon}><X className="h-3 w-3" /></Button></Badge><p className="text-sm text-green-600 mt-1">{appliedCoupon.description}</p></div>)}
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between"><span>Subtotal</span><span>{getCartTotal()}</span></div>
                  {appliedCoupon && (<div className="flex justify-between text-green-600"><span>{`Descuento (${appliedCoupon.discount_type === 'percentage' ? `${appliedCoupon.discount_value}%` : 'Fijo'})`}</span><span>-{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(discountAmount)}</span></div>)}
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
      <AddressModal isOpen={isAddressModalOpen} onOpenChange={setIsAddressModalOpen} onAddressSelect={handleAddressSelect} onSaveAddress={handleSaveAddress} onDeleteAddress={handleDeleteAddress} selectedAddressId={selectedAddress?.id} addresses={user?.addresses || []} isSaving={isAddressSaving} />
    </>
  );
};


export default function CheckoutPage() {
    const payPalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

    const initialOptions = payPalClientId ? {
        clientId: payPalClientId,
        currency: "MXN",
        intent: "capture",
    } : null;

    if (!initialOptions) {
        return (
            <div className="flex min-h-screen flex-col bg-background">
                <Header />
                <main className="flex-grow bg-secondary py-8">
                    <div className="container mx-auto px-4 md:px-6">
                        <Elements stripe={stripePromise}>
                            <CheckoutForm />
                        </Elements>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }
    
    return (
        <PayPalScriptProvider options={initialOptions}>
            <div className="flex min-h-screen flex-col bg-background">
                <Header />
                <main className="flex-grow bg-secondary py-8">
                    <div className="container mx-auto px-4 md:px-6">
                        <Elements stripe={stripePromise}>
                            <CheckoutForm />
                        </Elements>
                    </div>
                </main>
                <Footer />
            </div>
        </PayPalScriptProvider>
    );
}
