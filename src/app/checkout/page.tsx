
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
import { Lock, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { StepPhone } from '@/components/checkout/StepPhone';
import { StepAddress } from '@/components/checkout/StepAddress';
import { StepTimeSlot } from '@/components/checkout/StepTimeSlot';
import { StepDedication } from '@/components/checkout/StepDedication';
import { StepPayment } from '@/components/checkout/StepPayment';
import { OrderSummary } from '@/components/checkout/OrderSummary';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { OrderSuccessModal } from '@/components/checkout/OrderSuccessModal';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

const checkoutSchema = z.object({
  phone: z.string().min(10, 'El teléfono debe tener 10 dígitos.'),
  addressId: z.number().min(1, 'Debes seleccionar una dirección.'),
  deliveryDate: z.string().min(1, 'La fecha de entrega es requerida.'),
  deliveryTimeSlot: z.string().min(1, 'Debes seleccionar un horario.'),
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
  couponCode: z.string().optional(),
  gateway: z.string().min(1, 'Debes seleccionar un método de pago.').default('mock'),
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
  const { cart, subtotal, isLoading: isCartLoading, cartItemCount, clearCart, appliedCoupon, deliveryDate, removeFromCart, getDiscountAmount, shippingCost: ctxShippingCost } = useCart();
  const { user, loading: authLoading, apiFetch } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = useState(true);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      phone: user?.phone || '',
      addressId: user?.addresses?.find(a => a.isDefault)?.id || user?.addresses?.[0]?.id || 0,
      deliveryDate: deliveryDate || '',
      deliveryTimeSlot: '',
      dedication: '',
      isAnonymous: false,
      signature: '',
      couponCode: appliedCoupon?.code || '',
      gateway: 'mock',
    },
    mode: 'onChange'
  });

  const { watch, handleSubmit, trigger, getValues } = form;
  const watchedValues = watch(); 

  const totalDiscount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);
  
  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeTotalDiscount = Number(totalDiscount) || 0;
    const currentShipping = shippingCost ?? ctxShippingCost;
    const safeShipping = (currentShipping !== null && !isNaN(Number(currentShipping))) ? Number(currentShipping) : 0;
    return Math.max(0, safeSubtotal - safeTotalDiscount + safeShipping);
  }, [subtotal, shippingCost, ctxShippingCost, totalDiscount]);

  const validateCart = useCallback(async () => {
    if (isCartLoading) return;
    setIsValidating(true);
    try {
        const response = await apiFetch('/api/cart/validate', { method: 'POST' });
        const issues = await handleApiResponse(response, []);
        setValidationIssues(issues);
    } catch (error: any) {
        console.error("Cart validation failed");
    } finally {
        setIsValidating(false);
    }
  }, [apiFetch, isCartLoading]);

  useEffect(() => {
    validateCart();
  }, [cart, validateCart]);

  const hasValidationIssues = useMemo(() => validationIssues.length > 0, [validationIssues]);

  // LÓGICA DE VALIDACIÓN ESTRICTA PARA EL BOTÓN MÓVIL
  const isCurrentStepValid = useMemo(() => {
    if (isValidating || hasValidationIssues || isProcessing) return false;
    
    const { phone, addressId, deliveryDate, deliveryTimeSlot } = watchedValues;

    switch (activeStep) {
      case 1:
        return !!phone && phone.length >= 10;
      case 2:
        // Dirección seleccionada + Costo de envío confirmado (cobertura)
        return !!addressId && addressId > 0 && (shippingCost !== null || ctxShippingCost !== null);
      case 3:
        // Fecha seleccionada + Horario seleccionado
        return !!deliveryDate && !!deliveryTimeSlot;
      case 4:
        // Dedicatoria es opcional, pero validamos que los pasos previos sigan siendo válidos
        return !!phone && phone.length >= 10 && !!addressId && !!deliveryDate && !!deliveryTimeSlot;
      case 5:
        // Todo el formulario debe estar completo
        return !!phone && phone.length >= 10 && 
               !!addressId && addressId > 0 && 
               !!deliveryDate && !!deliveryTimeSlot &&
               (shippingCost !== null || ctxShippingCost !== null);
      default:
        return false;
    }
  }, [activeStep, watchedValues, isValidating, hasValidationIssues, isProcessing, shippingCost, ctxShippingCost]);

  const handleRemoveAndRevalidate = async (cartItemId: string) => {
    setIsValidating(true); 
    await removeFromCart(cartItemId);
    await validateCart();
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isCartLoading && cartItemCount === 0 && !isProcessing && !isSuccessModalOpen) {
      router.push('/');
      return;
    }
    if (user) { 
        if (!getValues('phone')) {
            form.setValue('phone', user.phone || '', { shouldValidate: true });
        }
    }
    if (!getValues('deliveryDate')) {
        form.setValue('deliveryDate', deliveryDate || '', { shouldValidate: true });
    }
  }, [user, authLoading, isCartLoading, cartItemCount, router, isProcessing, deliveryDate, form, isSuccessModalOpen, getValues]);
  
  const handleFinalizeOrder = async () => {
    if (hasValidationIssues || !isCurrentStepValid) {
        toast({ title: 'Información incompleta', description: 'Por favor, completa todos los pasos obligatorios antes de pagar.', variant: 'warning' });
        return;
    }
    setIsProcessing(true);
    try {
      const data = getValues();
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
          shippingCost: shippingCost || ctxShippingCost || 0,
        }),
      });
      const result = await handleApiResponse(response);
      setLastOrderId(result.orderId);
      setIsSuccessModalOpen(true);
      if(clearCart) clearCart();
      toast({
        title: '¡Pedido Confirmado!',
        description: `Tu pedido ORD${String(result.orderId).padStart(4, '0')} ha sido recibido.`,
        variant: 'success'
      });
    } catch (error: any) {
      toast({
        title: 'Error al procesar pedido',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFormSubmit = async () => {
      if (activeStep === 5) {
          await handleFinalizeOrder();
      }
  };

  if (authLoading) {
    return (
        <div className="flex-grow flex items-center justify-center min-h-screen bg-background">
             <LoadingSpinner />
        </div>
    );
  }

  const steps = [
    { id: 1, component: StepPhone, props: { setActiveStep, disabled: hasValidationIssues } },
    { id: 2, component: StepAddress, props: { setActiveStep, setShippingCost, disabled: hasValidationIssues } },
    { id: 3, component: StepTimeSlot, props: { setActiveStep, disabled: hasValidationIssues } },
    { id: 4, component: StepDedication, props: { setActiveStep, disabled: hasValidationIssues } },
    { id: 5, component: StepPayment, props: { isProcessing, disabled: hasValidationIssues, isActive: activeStep === 5 } },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Header />
      <main className="flex-grow bg-secondary/30">
          <div className="container mx-auto px-4 md:px-6 py-10 pb-32 max-w-7xl">
              <Breadcrumb className="mb-10 hidden md:flex">
                  <BreadcrumbList className="text-[10px] uppercase tracking-[0.2em] font-bold">
                      <BreadcrumbItem><BreadcrumbLink href="/">Inicio</BreadcrumbLink></BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem><BreadcrumbLink href="/cart">Carrito</BreadcrumbLink></BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem><BreadcrumbPage className="text-foreground">Finalizar Compra</BreadcrumbPage></BreadcrumbItem>
                  </BreadcrumbList>
              </Breadcrumb>
              
              <h1 className="text-4xl md:text-6xl font-bold font-headline mb-12 text-slate-900 dark:text-white leading-tight">Proceso de compra</h1>
              
              <FormProvider {...form}>
                  <form id="checkout-form" onSubmit={handleSubmit(handleFormSubmit)} className="grid lg:grid-cols-12 gap-8 items-start">
                      <div className="lg:col-span-8 space-y-8">
                          {isValidating && validationIssues.length === 0 ? (
                              <Skeleton className="h-24 w-full rounded-[2.5rem]" />
                          ) : hasValidationIssues && (
                              <Alert variant="destructive" className="rounded-[2.5rem] p-8 border-2 border-destructive/20 bg-destructive/5">
                                  <AlertCircle className="h-6 w-6" />
                                  <AlertTitle className="font-bold text-xl mb-2">Problemas con tu pedido</AlertTitle>
                                  <AlertDescription className="space-y-4 mt-4">
                                      <p className="text-sm font-medium">Algunos productos en tu carrito no están disponibles. Por favor, elimínalos para continuar.</p>
                                      <div className="space-y-3">
                                          {validationIssues.map(issue => (
                                              <div key={issue.cartItemId} className="flex items-center justify-between gap-4 p-5 bg-background dark:bg-zinc-900 rounded-2xl border border-destructive/10">
                                                  <span className="text-sm font-bold leading-tight">{issue.name} - <span className="text-destructive uppercase tracking-tighter">{issue.message}</span></span>
                                                  <Button
                                                      size="sm"
                                                      variant="ghost"
                                                      className="text-destructive hover:bg-destructive/10 h-10 px-4 rounded-xl font-bold text-xs uppercase tracking-widest"
                                                      onClick={() => handleRemoveAndRevalidate(issue.cartItemId)}
                                                  >
                                                     <Trash2 className="w-4 h-4 mr-2"/> Eliminar
                                                  </Button>
                                              </div>
                                          ))}
                                      </div>
                                  </AlertDescription>
                              </Alert>
                          )}
                         {steps.map(({ id, component: Component, props }) => (
                              <Component key={id} isActive={activeStep === id} {...props} />
                          ))}
                      </div>
                      <div className="lg:col-span-4 lg:sticky lg:top-24">
                          <OrderSummary shippingCost={shippingCost ?? ctxShippingCost} validationIssues={validationIssues} isValidating={isValidating} />
                      </div>
                  </form>
              </FormProvider>
        </div>
      </main>

      {/* FIXED MOBILE FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
          <div className="max-w-[480px] mx-auto p-5 bg-background/95 dark:bg-zinc-950/95 backdrop-blur-xl border-t border-border/50 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
              <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total</span>
                      <span className="text-2xl font-bold text-foreground font-sans">
                          {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(total)}
                      </span>
                  </div>
                  <Button 
                      className="flex-1 h-16 text-lg font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 border-none bg-primary hover:bg-[#E6286B]"
                      onClick={() => {
                          if (activeStep === 5) {
                              handleSubmit(handleFormSubmit)();
                          } else {
                              const stepBtn = document.querySelector('.next-step-btn') as HTMLButtonElement;
                              if (stepBtn) {
                                  stepBtn.click();
                              } else {
                                  // Fallback manual de navegación si el botón del componente no se encuentra
                                  setActiveStep(activeStep + 1);
                              }
                          }
                      }}
                      disabled={isProcessing || !isCurrentStepValid}
                      loading={isProcessing}
                  >
                      {activeStep < 5 ? (
                          <>Continuar <ArrowRight className="w-5 h-5" /></>
                      ) : (
                          "Pagar Ahora"
                      )}
                  </Button>
              </div>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[9px] font-bold tracking-[0.2em] text-muted-foreground/40 uppercase">
                  <Lock className="w-3 h-3" />
                  Pago Seguro con Stripe
              </div>
          </div>
      </div>

      <Footer />

      {lastOrderId && (
          <OrderSuccessModal 
              isOpen={isSuccessModalOpen}
              orderId={lastOrderId}
          />
      )}
    </div>
  );
};

export default function CheckoutPage() {
  return (
    <CheckoutPageContent />
  );
}
