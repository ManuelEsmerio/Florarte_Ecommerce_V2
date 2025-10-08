// src/components/checkout/StepPayment.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Lock, CreditCard, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface StepPaymentProps {
  isProcessing: boolean;
  isActive: boolean;
  disabled?: boolean;
}

export function StepPayment({ 
    isProcessing, 
    isActive, 
    disabled = false,
}: StepPaymentProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { formState: { isSubmitting } } = useFormContext<CheckoutFormValues>();
  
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
            
            <div className='p-6 border rounded-lg bg-muted/50'>
                <PaymentElement />
                <Button type="submit" className="w-full mt-6" size="lg" disabled={isProcessing || isSubmitting || !stripe || !elements}>
                    {isProcessing || isSubmitting ? "Procesando..." : `Pagar y confirmar`}
                </Button>
            </div>
        </CardContent>
      )}
    </Card>
  );
}
