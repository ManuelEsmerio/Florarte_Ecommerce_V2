
// src/app/checkout/page.tsx
'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { CreditCard, MapPin, Loader2, Gift, ShoppingCart, Lock, Phone, Calendar, User, MessageSquare } from 'lucide-react';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form } from '@/components/ui/form';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { Address } from '@/lib/definitions';
import Link from 'next/link';
import { StepPhone } from '@/components/checkout/StepPhone';
import { StepAddress } from '@/components/checkout/StepAddress';
import { StepTimeSlot } from '@/components/checkout/StepTimeSlot';
import { StepDedication } from '@/components/checkout/StepDedication';
import { StepPayment } from '@/components/checkout/StepPayment';
import { OrderSummary } from '@/components/checkout/OrderSummary';
import { handleApiResponse } from '@/utils/handleApiResponse';


const checkoutSchema = z.object({
  phone: z.string().min(10, 'El teléfono debe tener 10 dígitos.'),
  addressId: z.number().min(1, 'Debes seleccionar una dirección.'),
  deliveryDate: z.string().min(1, 'La fecha de entrega es requerida.'),
  deliveryTimeSlot: z.string().min(1, 'Debes seleccionar un horario.'),
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
  couponCode: z.string().optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const CheckoutPageContent = () => {
  const { cart, subtotal, cartItemCount, clearCart, appliedCoupon, applyCoupon, removeCoupon, getDiscountAmount, selectedCity } = useCart();
  const { user, loading: authLoading, apiFetch, fetchUserData, shippingZones } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      phone: user?.phone || '',
      addressId: user?.addresses?.[0]?.id || 0,
      deliveryDate: cart.length > 0 ? cart[0].deliveryDate : '',
      deliveryTimeSlot: '',
      dedication: '',
      isAnonymous: false,
      signature: '',
      couponCode: appliedCoupon?.code || '',
    },
    mode: 'onTouched'
  });

  const addressId = form.watch('addressId');
  const selectedAddress = user?.addresses?.find(a => a.id === addressId);
  const shippingCost = useMemo(() => {
    if (!selectedAddress) return null;
    return shippingZones.find(z => z.postalCode === selectedAddress.postalCode)?.shippingCost ?? null;
  }, [selectedAddress, shippingZones]);

  const setDefaultAddress = useCallback(() => {
    if(user?.addresses && user.addresses.length > 0) {
      if (selectedCity) {
        const addressInCity = user.addresses.find(a => a.postalCode === selectedCity.postalCode);
        if (addressInCity) {
            form.setValue('addressId', addressInCity.id);
            return;
        }
      }
      form.setValue('addressId', user.addresses[0].id);
    }
  }, [user?.addresses, form, selectedCity]);

  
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
      if (!user.addresses || user.addresses.length === 0) {
        fetchUserData(); // Refetch user data to ensure addresses are loaded
      }
      
      form.setValue('phone', user.phone || '');
      form.setValue('deliveryDate', cart.length > 0 ? cart[0].deliveryDate || '' : '');
      setDefaultAddress();
    }
  }, [user, authLoading, cartItemCount, router, isProcessing, cart, form, fetchUserData, setDefaultAddress]);

  const handleFinalSubmit = async (data: CheckoutFormValues) => {
    if(!form.formState.isValid) {
        toast({ title: 'Faltan datos', description: 'Por favor completa todos los pasos requeridos.', variant: 'destructive'});
        return;
    }
    
    setIsProcessing(true);
    
    try {
        const payload = {
            addressId: data.addressId,
            couponCode: appliedCoupon?.code || null,
            paymentMethod: 'card_simulation',
            deliveryDate: data.deliveryDate,
            deliveryTimeSlot: data.deliveryTimeSlot,
            dedication: data.dedication || '',
            isAnonymous: data.isAnonymous || false,
            signature: data.isAnonymous ? '' : (data.signature || user?.name || ''),
        };

        const res = await apiFetch('/api/checkout', {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        const result = await handleApiResponse(res);

        toast({
            title: "¡Pedido Realizado!",
            description: "Tu pedido ha sido procesado exitosamente. Gracias por tu compra.",
        });

        if (clearCart) clearCart();
        router.push(`/orders?orderId=${result.orderId}`);

    } catch (error: any) {
        toast({
            title: 'Error al procesar el pedido',
            description: error.message,
            variant: 'destructive',
        });
    } finally {
        setIsProcessing(false);
    }
  };
  
  if (authLoading || !user) {
    return (
        <div className="flex-grow flex items-center justify-center">
             <LoadingSpinner />
        </div>
    );
  }

  const steps = [
    { id: 1, component: StepPhone, props: { setActiveStep } },
    { id: 2, component: StepAddress, props: { setActiveStep, shippingCost } },
    { id: 3, component: StepTimeSlot, props: { setActiveStep } },
    { id: 4, component: StepDedication, props: { setActiveStep } },
    { id: 5, component: StepPayment, props: { isProcessing } },
  ];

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
            
            <h1 className="text-3xl font-bold font-headline mb-8">Proceso de compra</h1>
            
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(handleFinalSubmit)} className="grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-4">
                       {steps.map(({ id, component: Component, props }) => (
                            <Component key={id} isActive={activeStep === id} {...props} />
                        ))}
                    </div>
                    <div className="lg:col-span-1">
                        <OrderSummary shippingCost={shippingCost} />
                         <Button type="submit" size="lg" className="w-full text-lg mt-6" loading={isProcessing} disabled={isProcessing || activeStep !== 5}>
                            <Lock className="mr-2 h-4 w-4" /> Pagar y Confirmar Pedido
                        </Button>
                    </div>
                </form>
            </FormProvider>
      </div>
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
