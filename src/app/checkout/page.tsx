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
import { Lock, Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { useEffect, useState, useCallback, useMemo } from 'react';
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
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import CheckoutItem from '@/components/CheckoutItem';
import { Skeleton } from '@/components/ui/skeleton';


const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');
const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || 'sb';


const checkoutSchema = z.object({
  phone: z.string().min(10, 'El teléfono debe tener 10 dígitos.'),
  addressId: z.number().min(1, 'Debes seleccionar una dirección.'),
  deliveryDate: z.string().min(1, 'La fecha de entrega es requerida.'),
  deliveryTimeSlot: z.string().min(1, 'Debes seleccionar un horario.'),
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
  couponCode: z.string().optional(),
  gateway: z.string().min(1, 'Debes seleccionar un método de pago.').default('stripe'),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface ValidationIssue {
    cartItemId: string;
    productId: number;
    name: string;
    reason: 'out_of_stock' | 'not_published' | 'not_found';
    message: string;
}

const CheckoutPageContent = () => {
  const { cart, isLoading: isCartLoading, cartItemCount, clearCart, appliedCoupon, deliveryDate, removeFromCart } = useCart();
  const { user, loading: authLoading, apiFetch } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [paypalOrderId, setPaypalOrderId] = useState<string | null>(null);

  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = useState(true);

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
  
  const gateway = form.watch('gateway');

  // --- Validación de Existencias ---
  const validateCart = useCallback(async () => {
    if (cart.length === 0) {
        setValidationIssues([]);
        setIsValidating(false);
        return;
    }
    setIsValidating(true);
    try {
        const response = await apiFetch('/api/cart/validate', { method: 'POST' });
        const issues = await handleApiResponse(response, []);
        setValidationIssues(issues);
        if (issues.length > 0) {
            // Toast removido, la notificación ahora es visual con el Alert
        }
    } catch (error: any) {
        toast({
            title: 'Error de validación',
            description: 'No se pudo verificar la disponibilidad de los productos.',
            variant: 'destructive',
        });
    } finally {
        setIsValidating(false);
    }
  }, [apiFetch, cart.length]);

  useEffect(() => {
    // Solo validar si el carrito no está cargando
    if (!isCartLoading) {
      validateCart();
    }
  }, [isCartLoading, cart, validateCart]);

  const handleRemoveAndRevalidate = async (cartItemId: string) => {
    setIsValidating(true); // Inicia el estado de carga
    await removeFromCart(cartItemId);
    // `validateCart` se disparará automáticamente por el `useEffect` que observa `cart`,
    // pero lo llamamos explícitamente para asegurar la re-validación inmediata.
    await validateCart();
  };


  const hasValidationIssues = validationIssues.length > 0;

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login?redirect=/checkout');
        return;
      }
      // Solo redirige si el carrito ha cargado y está realmente vacío.
      if (!isCartLoading && cartItemCount === 0 && !isProcessing) {
        router.push('/');
        return;
      }
      
      form.setValue('phone', user.phone || '');
      form.setValue('deliveryDate', deliveryDate || '');
    }
  }, [user, authLoading, isCartLoading, cartItemCount, router, isProcessing, deliveryDate, form]);
  
   const initializePayment = useCallback(async () => {
    if (activeStep !== 5 || !form.formState.isValid || hasValidationIssues) return;

    // Reset previous payment intents
    setStripeClientSecret(null);
    setPaypalOrderId(null);
    setIsProcessing(true);

    try {
      const data = form.getValues();
      const response = await apiFetch('/api/checkout/init', {
        method: 'POST',
        body: JSON.stringify({
          addressId: data.addressId,
          couponCode: data.couponCode,
          deliveryDate: data.deliveryDate,
          deliveryTimeSlot: data.deliveryTimeSlot,
          dedication: data.dedication,
          isAnonymous: data.isAnonymous,
          signature: data.signature,
          gateway,
        }),
      });

      const { orderId, total, stripeClientSecret: sSecret, payPalOrderId: pId } = await handleApiResponse(response);
      
      setLastOrderId(orderId);
      
      if (gateway === 'stripe' && sSecret) {
        setStripeClientSecret(sSecret);
      } else if (gateway === 'paypal' && pId) {
        setPaypalOrderId(pId);
      }

    } catch (error: any) {
      toast({
        title: 'Error al iniciar el pago',
        description: error.message,
        variant: 'destructive',
      });
      setActiveStep(4); // Regresar a un paso anterior
    } finally {
      setIsProcessing(false);
    }
  }, [activeStep, form, apiFetch, gateway, toast, hasValidationIssues]);
  
  // Efecto para iniciar el pago cuando se llega al paso 5
  useEffect(() => {
    if (activeStep === 5) {
      initializePayment();
    }
  }, [activeStep, initializePayment]);
  
  const onPaymentSuccess = (orderId: number) => {
    setLastOrderId(orderId);
    setIsSuccessModalOpen(true);
    if(clearCart) clearCart();
  }


  if (authLoading || !user) {
    return (
        <div className="flex-grow flex items-center justify-center">
             <LoadingSpinner />
        </div>
    );
  }

  const steps = [
    { id: 1, component: StepPhone, props: { setActiveStep, disabled: hasValidationIssues } },
    { id: 2, component: StepAddress, props: { setActiveStep, setShippingCost, disabled: hasValidationIssues } },
    { id: 3, component: StepTimeSlot, props: { setActiveStep, disabled: hasValidationIssues } },
    { id: 4, component: StepDedication, props: { setActiveStep, disabled: hasValidationIssues } },
    { id: 5, component: StepPayment, props: { isProcessing, stripeClientSecret, paypalOrderId, onPaymentSuccess, orderId: lastOrderId, disabled: hasValidationIssues } },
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
                <form className="grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-4">
                        {isValidating ? (
                            <Skeleton className="h-24 w-full" />
                        ) : hasValidationIssues && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Problemas con tu pedido</AlertTitle>
                                <AlertDescription className="space-y-2 mt-2">
                                    <p>Algunos productos en tu carrito no están disponibles. Por favor, elimínalos para continuar.</p>
                                    <ul className="list-disc pl-5">
                                        {validationIssues.map(issue => (
                                            <li key={issue.cartItemId} className="flex items-center justify-between gap-2">
                                                <span>{issue.name} - <strong>{issue.message}</strong></span>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-destructive text-destructive hover:bg-destructive/10 h-auto p-1.5"
                                                    onClick={() => handleRemoveAndRevalidate(issue.cartItemId)}
                                                >
                                                   <Trash2 className="w-4 h-4 mr-1"/> Eliminar
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                </AlertDescription>
                            </Alert>
                        )}
                       {steps.map(({ id, component: Component, props }) => (
                            <Component key={id} isActive={activeStep === id} {...props} />
                        ))}
                    </div>
                    <div className="lg:col-span-1 space-y-6">
                        <OrderSummary shippingCost={shippingCost} validationIssues={validationIssues} />
                         {activeStep === 5 && isProcessing && (
                            <div className="flex items-center justify-center text-muted-foreground">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Preparando pasarela de pago...
                            </div>
                        )}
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
        <Elements stripe={stripePromise}>
            <PayPalScriptProvider options={{ "client-id": PAYPAL_CLIENT_ID, currency: "MXN", intent: "capture" }}>
                <div className="flex min-h-screen flex-col bg-background">
                    <Header />
                    <CheckoutPageContent />
                    <Footer />
                </div>
            </PayPalScriptProvider>
        </Elements>
    )
}
