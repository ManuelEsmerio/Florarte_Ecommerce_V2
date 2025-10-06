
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
import { Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form } from '@/components/ui/form';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { StepPhone } from '@/components/checkout/StepPhone';
import { StepAddress } from '@/components/checkout/StepAddress';
import { StepTimeSlot } from '@/components/checkout/StepTimeSlot';
import { StepDedication } from '@/components/checkout/StepDedication';
import { StepPayment } from '@/components/checkout/StepPayment';
import { OrderSummary } from '@/components/checkout/OrderSummary';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { OrderSuccessModal } from '@/components/checkout/OrderSuccessModal';


const checkoutSchema = z.object({
  phone: z.string().min(10, 'El teléfono debe tener 10 dígitos.'),
  addressId: z.number().min(1, 'Debes seleccionar una dirección.'),
  deliveryDate: z.string().min(1, 'La fecha de entrega es requerida.'),
  deliveryTimeSlot: z.string().min(1, 'Debes seleccionar un horario.'),
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
  couponCode: z.string().optional(),
  gateway: z.string().min(1, 'Debes seleccionar un método de pago.'),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const CheckoutPageContent = () => {
  const { cart, subtotal, cartItemCount, clearCart, appliedCoupon, deliveryDate } = useCart();
  const { user, loading: authLoading, apiFetch } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      phone: user?.phone || '',
      addressId: user?.addresses?.[0]?.id || 0,
      deliveryDate: deliveryDate || '',
      deliveryTimeSlot: '',
      dedication: '',
      isAnonymous: false,
      signature: '',
      couponCode: appliedCoupon?.code || '',
      gateway: 'stripe',
    },
    mode: 'onBlur'
  });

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
      
      form.setValue('phone', user.phone || '');
      form.setValue('deliveryDate', deliveryDate || '');
    }
  }, [user, authLoading, cartItemCount, router, isProcessing, deliveryDate, form]);

  const handleFinalSubmit = async (data: CheckoutFormValues) => {
    setIsProcessing(true);
    try {
      // Fase 1: Iniciar el checkout para crear la orden y obtener el total
      const initResponse = await apiFetch('/api/checkout/init', {
        method: 'POST',
        body: JSON.stringify({
          addressId: data.addressId,
          couponCode: data.couponCode,
          deliveryDate: data.deliveryDate,
          deliveryTimeSlot: data.deliveryTimeSlot,
          dedication: data.dedication,
          isAnonymous: data.isAnonymous,
          signature: data.signature,
          gateway: data.gateway,
        }),
      });
      
      const { orderId, total, clientSecret, paymentIntentId } = await handleApiResponse(initResponse);
      setLastOrderId(orderId);
      
      // Aquí se integraría la lógica para confirmar el pago con Stripe/PayPal
      // Por ahora, simulamos una finalización exitosa.
      console.log(`Iniciando pago para la orden ${orderId} por un total de ${total}`);
      console.log(`Client Secret (Stripe): ${clientSecret}`);

      // Simulación de espera de pago...
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIsSuccessModalOpen(true);
      if (clearCart) clearCart();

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
    { id: 2, component: StepAddress, props: { setActiveStep, setShippingCost } },
    { id: 3, component: StepTimeSlot, props: { setActiveStep } },
    { id: 4, component: StepDedication, props: { setActiveStep } },
    { id: 5, component: StepPayment, props: { isProcessing } },
  ];

  return (
    <>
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
                    <div className="lg:col-span-1 space-y-6">
                        <OrderSummary shippingCost={shippingCost} />
                         <Button type="submit" size="lg" className="w-full text-lg" loading={isProcessing} disabled={isProcessing || activeStep !== 5 || !form.formState.isValid}>
                            <Lock className="mr-2 h-4 w-4" /> Pagar y Confirmar Pedido
                        </Button>
                    </div>
                </form>
            </FormProvider>
      </div>
    </main>
    {lastOrderId && (
        <OrderSuccessModal 
            isOpen={isSuccessModalOpen}
            orderId={lastOrderId}
        />
    )}
    </>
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
