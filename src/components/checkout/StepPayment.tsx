
// src/components/checkout/StepPayment.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Lock, CreditCard, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepPaymentProps {
  isProcessing: boolean;
  isActive: boolean;
}

export function StepPayment({ isProcessing, isActive }: StepPaymentProps) {
  const isCompleted = false; // Payment step is never "completed", it's the final action.

  return (
    <Card>
      <CardHeader className={cn("flex-row justify-between items-center")}>
        <div className="flex items-center gap-4">
          <div className={cn("w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg transition-colors", isCompleted && "bg-green-600", !isActive && "bg-muted text-muted-foreground")}>
             {isCompleted ? <CheckCircle className="w-5 h-5"/> : 5}
          </div>
          <h3 className={cn("text-lg font-semibold", !isActive && "text-muted-foreground")}>Completa el pago</h3>
        </div>
      </CardHeader>
      
      {isActive && (
        <CardContent className="space-y-6">
            <div className='p-8 border rounded-lg bg-muted/50 flex flex-col items-center text-center'>
              <CreditCard className='w-12 h-12 text-muted-foreground mb-4' />
              <h3 className='font-semibold'>Simulación de Pago</h3>
              <p className='text-sm text-muted-foreground'>Al hacer clic en el botón de abajo, se simulará una transacción exitosa y se confirmará tu pedido.</p>
            </div>
        </CardContent>
      )}
    </Card>
  );
}
