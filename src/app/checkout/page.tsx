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
import { Lock, Loader2, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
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
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements } from '@stripe/react-stripe-js';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import CheckoutItem from '@/components/CheckoutItem';
import { Skeleton } from '@/components/ui/skeleton';

const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

let stripePromise: Promise<Stripe | null> | null = null;
if (STRIPE_PUBLISHABLE_KEY) {
  stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
}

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
  const { cart, subtotal, isLoading: isCartLoading, cartItemCount, clearCart, appliedCoupon, deliveryDate, removeFromCart, getDiscountAmount } = useCart();
  const { user, loading: authLoading, apiFetch } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);

  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = useState(true);

  const stripe = useStripe();
  const elements = useElements();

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

  const totalDiscount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);
  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeTotalDiscount = Number(totalDiscount) || 0;
    const safeShipping = Number(shippingCost) || 0;
    const finalTotal = safeSubtotal - safeTotalDiscount + safeShipping;
    return finalTotal < 0 ? 0 : finalTotal;
  }, [subtotal, shippingCost, totalDiscount]);

  const validateCart = useCallback(async () => {
    if (isCartLoading) return;
    setIsValidating(true);
    try {
        const response = await apiFetch('/api/cart/validate', { method: 'POST' });
        const issues = await handleApiResponse(response, []);
        setValidationIssues(issues);
    } catch (error: any) {
        // Validation error handled
    } finally {
        setIsValidating(false);
    }
  }, [apiFetch, isCartLoading]);

  useEffect(() => {
    validateCart();
  }, [cart, validateCart]);

  const handleRemoveAndRevalidate = async (cartItemId: string) => {
    setIsValidating(true); 
    await removeFromCart(cartItemId);
    await validateCart();
  };

  const hasValidationIssues = validationIssues.length > 0;

  useEffect(() => {
    if (authLoading) return;

    if (!isCartLoading && cartItemCount === 0 && !isProcessing) {
      router.push('/');
      return;
    }

    if (user) { 
        form.setValue('phone', user.phone || '');
    }
    form.setValue('deliveryDate', deliveryDate || '');

  }, [user, authLoading, isCartLoading, cartItemCount, router, isProcessing, deliveryDate, form]);
  
   const initializePayment = useCallback(async (): Promise<{success: boolean, clientSecret?: string, orderId?: number}> => {
    if (hasValidationIssues) return { success: false };

    setIsProcessing(true);
    setStripeClientSecret(null);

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
        }),
      });

      const { orderId, clientSecret } = await handleApiResponse(response);
      
      setLastOrderId(orderId);
      setStripeClientSecret(clientSecret);
      return { success: true, clientSecret, orderId };

    } catch (error: any) {
      toast({
        title: 'Error al iniciar el pago',
        description: error.message,
        variant: 'destructive',
      });
      setActiveStep(4);
      return { success: false };
    } finally {
      setIsProcessing(false);
    }
  }, [form, apiFetch, toast, hasValidationIssues]);
  
  const handleStripeSubmit = async () => {
    if (!stripe || !elements || hasValidationIssues) return;

    if (!user) {
      toast({
        title: "Un paso más para finalizar",
        description: "Por favor, inicia sesión o crea una cuenta para completar tu compra.",
        variant: 'info'
      });
      router.push(`/login?redirect=/checkout`);
      return;
    }

    setIsProcessing(true);
    
    const { success, clientSecret, orderId: finalOrderId } = await initializePayment();

    if (!success || !clientSecret || !finalOrderId) {
        toast({ title: 'Error', description: 'No se pudo inicializar la transacción. Por favor, intenta de nuevo.', variant: 'destructive'});
        setIsProcessing(false);
        return;
    }
    
    const { error } = await stripe.confirmPayment({
      elements,
      clientSecret,
      redirect: 'if_required',
    });

    if (error) {
      if (error.type === "card_error" || error.type === "validation_error") {
        toast({ title: 'Error en el pago', description: error.message, variant: 'destructive'});
      } else {
        toast({ title: 'Error inesperado', description: 'Ocurrió un error al procesar tu pago. Intenta de nuevo.', variant: 'destructive'});
      }
      setIsProcessing(false);
    } else {
      onPaymentSuccess(finalOrderId);
    }
  };

  const handleFormSubmit = async () => {
      if (activeStep === 5) {
          await handleStripeSubmit();
      }
  };


  const onPaymentSuccess = (orderId: number) => {
    setLastOrderId(orderId);
    setIsSuccessModalOpen(true);
    if(clearCart) clearCart();
  }

  if (authLoading) {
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
    { id: 5, component: StepPayment, props: { isProcessing, stripeClientSecret, initializePayment, paypalOrderId: null, onPaymentSuccess, orderId: lastOrderId, disabled: hasValidationIssues, isActive: activeStep === 5 } },
  ];

  return (
    <>
    <main className="flex-grow bg-secondary/30 py-8 pb-40">
        <div className="container mx-auto px-4 md:px-6">
            <Breadcrumb className="mb-6 hidden md:flex">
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
                <form id="checkout-form" onSubmit={form.handleSubmit(handleFormSubmit)} className="grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-4">
                        {isValidating && validationIssues.length === 0 ? (
                            <Skeleton className="h-24 w-full rounded-[2rem]" />
                        ) : hasValidationIssues && (
                            <Alert variant="destructive" className="rounded-[2rem]">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Problemas con tu pedido</AlertTitle>
                                <AlertDescription className="space-y-2 mt-2">
                                    <p>Algunos productos en tu carrito no están disponibles. Por favor, elimínalos para continuar.</p>
                                    <ul className="list-disc pl-5">
                                        {validationIssues.map(issue => (
                                            <li key={issue.cartItemId} className="flex items-center justify-between gap-2 py-1">
                                                <span className="text-sm">{issue.name} - <strong>{issue.message}</strong></span>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-destructive text-destructive hover:bg-destructive/10 h-auto p-1.5 rounded-xl"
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
                        <OrderSummary shippingCost={shippingCost} validationIssues={validationIssues} isValidating={isValidating} />
                    </div>
                </form>
            </FormProvider>
      </div>
    </main>

    {/* Floating Footer for Mobile (Total + Action) */}
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
        <div className="max-w-[480px] mx-auto p-5 bg-background/95 dark:bg-zinc-950/95 backdrop-blur-xl border-t border-border/50 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total</span>
                    <span className="text-xl font-bold text-foreground">
                        {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(total)}
                    </span>
                </div>
                <Button 
                    className="flex-1 h-14 text-lg font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                    onClick={() => {
                        if (activeStep < 5) {
                            const nextBtn = document.querySelector('button[type="button"].next-step-btn') as HTMLButtonElement;
                            if (nextBtn) nextBtn.click();
                        } else {
                            form.handleSubmit(handleFormSubmit)();
                        }
                    }}
                    disabled={hasValidationIssues || isProcessing}
                    loading={isProcessing}
                >
                    {activeStep < 5 ? (
                        <>Continuar <ArrowRight className="w-5 h-5" /></>
                    ) : (
                        "Pagar ahora"
                    )}
                </Button>
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-[9px] font-bold tracking-widest text-muted-foreground/60 uppercase">
                <Lock className="w-3 h-3 font-bold" />
                PAGO SEGURO CON STRIPE
            </div>
        </div>
    </div>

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
  const [stripePromiseState, setStripePromiseState] = useState<Promise<Stripe | null> | null>(null);
  
  useEffect(() => {
    if (STRIPE_PUBLISHABLE_KEY) {
      setStripePromiseState(loadStripe(STRIPE_PUBLISHABLE_KEY));
    }
  }, []);

  if (!STRIPE_PUBLISHABLE_KEY) {
    return (
       <div className="flex min-h-screen flex-col bg-background">
          <Header />
            <main className="flex-grow flex items-center justify-center text-center">
              <Alert variant="destructive" className="max-w-md rounded-[2.5rem]">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error de Configuración</AlertTitle>
                <AlertDescription>
                  La pasarela de pago no está configurada. Por favor, contacta al administrador del sitio.
                </AlertDescription>
              </Alert>
            </main>
          <Footer />
      </div>
    )
  }

  return (
    <Elements stripe={stripePromiseState}>
      <div className="flex min-h-screen flex-col bg-background">
          <Header />
          <CheckoutPageContent />
          <Footer />
      </div>
    </Elements>
  );
}