// src/components/checkout/StepPayment.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Lock, CreditCard, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '../ui/button';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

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
      redirect: 'if_required', // Evita la redirección automática
    });

    if (error) {
      if (error.type === "card_error" || error.type === "validation_error") {
        toast({ title: 'Error en el pago', description: error.message, variant: 'destructive'});
      } else {
        toast({ title: 'Error inesperado', description: 'Ocurrió un error al procesar tu pago. Intenta de nuevo.', variant: 'destructive'});
      }
      setIsSubmitting(false);
    } else {
      // El webhook de `payment_intent.succeeded` se encargará de la lógica de negocio.
      // Aquí solo mostramos el éxito y limpiamos.
      if (orderId) {
        onPaymentSuccess(orderId);
      }
    }
  };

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
            <Alert>
                <Lock className="h-4 w-4" />
                <AlertTitle>¡Estás en un entorno seguro!</AlertTitle>
                <AlertDescription>
                    Toda tu información de pago es procesada de forma segura por Stripe. Nosotros nunca vemos los datos de tu tarjeta.
                </AlertDescription>
            </Alert>
            <Tabs value={gateway} onValueChange={(val) => setValue('gateway', val)} className="w-full">
                <TabsList className="grid w-full grid-cols-1">
                    <TabsTrigger value="stripe">
                        <CreditCard className="mr-2 h-4 w-4" /> Tarjeta de Crédito/Débito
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
            </Tabs>
        </CardContent>
      )}
    </Card>
  );
}
