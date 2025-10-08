// src/components/checkout/StepPayment.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Lock, CreditCard, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '../ui/button';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';

interface StepPaymentProps {
  isProcessing: boolean;
  isActive: boolean;
  stripeClientSecret: string | null;
  paypalOrderId: string | null;
  orderId: number | null;
  onPaymentSuccess: (orderId: number) => void;
  disabled?: boolean;
}

export function StepPayment({ 
    isProcessing, 
    isActive, 
    stripeClientSecret,
    paypalOrderId,
    orderId,
    onPaymentSuccess,
    disabled = false,
}: StepPaymentProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { watch, setValue } = useFormContext<CheckoutFormValues>();

  const gateway = watch('gateway');
  
  const handleStripeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || !stripeClientSecret) return;

    setIsSubmitting(true);
    
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/orders`,
      },
    });

    if (error.type === "card_error" || error.type === "validation_error") {
      toast({ title: 'Error en el pago', description: error.message, variant: 'destructive'});
    } else {
      toast({ title: 'Error inesperado', description: 'Ocurrió un error al procesar tu pago.', variant: 'destructive'});
    }
    setIsSubmitting(false);
  };
  
  const handlePayPalApprove = useCallback(async (data: any, actions: any) => {
    if (!orderId) {
      toast({ title: 'Error', description: 'No se encontró ID de la orden para finalizar el pago.', variant: 'destructive' });
      return;
    }
    try {
        const capture = await actions.order.capture();
        // El webhook se encargará del resto, pero aquí podemos mostrar una confirmación inmediata.
        onPaymentSuccess(orderId);
    } catch (error: any) {
         toast({ title: 'Error en el pago de PayPal', description: 'No se pudo completar la transacción.', variant: 'destructive' });
    }
  }, [orderId, onPaymentSuccess, toast]);

  return (
    <Card className={cn(disabled && "opacity-50 pointer-events-none")}>
      <CardHeader className={cn("flex-row justify-between items-center")}>
        <div className="flex items-center gap-4">
          <div className={cn("w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg transition-colors", !isActive && "bg-muted text-muted-foreground")}>
             5
          </div>
          <h3 className={cn("text-lg font-semibold", !isActive && "text-muted-foreground")}>Completa el pago</h3>
        </div>
      </CardHeader>
      
      {isActive && (
        <CardContent className="space-y-6">
            <Tabs value={gateway} onValueChange={(val) => setValue('gateway', val)} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="stripe">
                        <CreditCard className="mr-2 h-4 w-4" /> Tarjeta
                    </TabsTrigger>
                    <TabsTrigger value="paypal">
                        <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="mr-2 h-4 w-4 fill-current"><title>PayPal</title><path d="M7.452 16.326c.21 1.252.815 2.193 1.94 2.193.998 0 1.63-.675 1.63-1.543 0-.94-.78-1.543-1.74-2.13l-.503-.31c-1.42-.88-2.31-1.92-2.31-3.434 0-2.02 1.62-3.46 3.99-3.46 2.05 0 3.32.98 3.82 2.69l-1.89.43c-.29-1.03-.83-1.5-1.9-1.5-1.05 0-1.5.6-1.5 1.35 0 .84.63 1.35 1.62 1.95l.48.3c1.56.96 2.43 2.04 2.43 3.51 0 2.22-1.68 3.66-4.23 3.66-2.52 0-4.23-1.38-4.68-3.33l1.92-.39zm12.324-6.324c-.33-2.19-2.37-3.6-4.71-3.6-2.88 0-4.59 1.95-4.59 4.68 0 2.94 2.04 4.47 4.95 4.47 1.95 0 3.15-.75 3.75-2.55l-1.92-.33c-.27.93-.84 1.35-1.83 1.35-1.41 0-2.1-.96-2.1-2.1 0-1.86 1.29-2.82 2.85-2.82 1.47 0 2.04.87 2.16 1.83l1.9-.3zm-2.48 2.37c-.03-.51-.27-.93-.81-.93-.72 0-1.23.6-1.23 1.56 0 .93.48 1.59 1.23 1.59.6 0 .84-.48.9-.99l-.09-.23zm-5.4-4.83h2.1l-1.26 7.62h-2.1z"/></svg>
                        PayPal
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="stripe">
                    <div className='p-6 border rounded-lg bg-muted/50'>
                        {isProcessing && <div className="text-center p-4 text-muted-foreground"><Loader2 className="inline-block mr-2 h-4 w-4 animate-spin" />Cargando formulario de pago...</div>}
                        {stripeClientSecret ? (
                            <form onSubmit={handleStripeSubmit}>
                                <PaymentElement />
                                <Button className="w-full mt-6" size="lg" disabled={isSubmitting || !stripe || !elements}>
                                    {isSubmitting ? "Procesando..." : `Pagar y confirmar`}
                                </Button>
                            </form>
                        ) : !isProcessing && <p className="text-center text-destructive">No se pudo iniciar el pago con Stripe.</p>}
                    </div>
                </TabsContent>
                <TabsContent value="paypal">
                    <div className='p-6 border rounded-lg bg-muted/50'>
                         {isProcessing && <div className="text-center p-4 text-muted-foreground"><Loader2 className="inline-block mr-2 h-4 w-4 animate-spin" />Cargando botones de PayPal...</div>}
                         {paypalOrderId ? (
                            <PayPalButtons
                                key={paypalOrderId}
                                createOrder={(data, actions) => {
                                    return Promise.resolve(paypalOrderId);
                                }}
                                onApprove={async (data, actions) => {
                                    await handlePayPalApprove(data, actions);
                                }}
                                style={{ layout: "vertical", label: "pay" }}
                                fundingSource={FUNDING.PAYPAL}
                            />
                         ) : !isProcessing && <p className="text-center text-destructive">No se pudo iniciar el pago con PayPal.</p>}
                    </div>
                </TabsContent>
            </Tabs>
        </CardContent>
      )}
    </Card>
  );
}
