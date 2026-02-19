// src/components/checkout/StepPayment.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Lock, CreditCard, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
  const { formState: { isSubmitting } } = useFormContext<CheckoutFormValues>();
  
  return (
    <Card className={cn("rounded-[2rem] border-border/50 shadow-sm overflow-hidden", disabled && "opacity-50 pointer-events-none")}>
      <CardHeader className={cn("flex-row justify-between items-center p-6")}>
        <div className="flex items-center gap-4">
          <div className={cn("w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-lg transition-colors", !isActive && "bg-muted text-muted-foreground")}>
             5
          </div>
          <h3 className={cn("text-lg font-bold font-headline", !isActive && "text-muted-foreground")}>Finalizar pedido</h3>
        </div>
      </CardHeader>
      
      {isActive && (
        <CardContent className="p-6 pt-0 space-y-6 animate-in fade-in slide-in-from-top-2">
            <Alert className="rounded-2xl bg-primary/5 border-primary/10">
                <Sparkles className="h-4 w-4 text-primary" />
                <AlertTitle className="font-bold">¡Casi listo!</AlertTitle>
                <AlertDescription className="text-xs text-muted-foreground">
                    Estás en un entorno de demostración. Al hacer clic en el botón inferior, tu pedido será procesado y guardado en tu historial.
                </AlertDescription>
            </Alert>
            
            <div className='p-8 border border-border/50 rounded-[2rem] bg-muted/20 flex flex-col items-center text-center space-y-4'>
                <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center shadow-inner">
                    <CreditCard className="w-8 h-8 text-primary/40" />
                </div>
                <div className="space-y-1">
                    <p className="font-bold">Confirmación de Pedido</p>
                    <p className="text-sm text-muted-foreground">No se realizará ningún cargo real a tu tarjeta en esta versión de prueba.</p>
                </div>
                <Button 
                    type="submit" 
                    className="w-full h-14 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20 transition-all active:scale-[0.98]" 
                    disabled={isProcessing || isSubmitting}
                    loading={isProcessing || isSubmitting}
                >
                    Confirmar Compra
                </Button>
            </div>

            <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">
                <Lock className="w-3 h-3" />
                Transacción Mock Protegida
            </div>
        </CardContent>
      )}
    </Card>
  );
}
