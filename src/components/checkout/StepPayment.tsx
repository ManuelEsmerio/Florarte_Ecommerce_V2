// src/components/checkout/StepPayment.tsx
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepPaymentProps {
  onComplete: () => void;
  isProcessing: boolean;
  disabled: boolean;
}

export function StepPayment({ onComplete, isProcessing, disabled }: StepPaymentProps) {
  return (
    <AccordionItem value="step-5" className="border-none">
      <Card>
        <AccordionTrigger disabled={disabled} className="text-lg font-semibold p-6">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg">5</div>
            Completa el pago
          </div>
        </AccordionTrigger>
        <AccordionContent className="p-6 pt-0">
          <div className="space-y-6">
            <div className='p-8 border rounded-lg bg-muted/50 flex flex-col items-center text-center'>
              <CreditCard className='w-12 h-12 text-muted-foreground mb-4' />
              <h3 className='font-semibold'>Simulación de Pago</h3>
              <p className='text-sm text-muted-foreground'>Al hacer clic en el botón de abajo, se simulará una transacción exitosa y se confirmará tu pedido.</p>
            </div>
            <Button type="submit" size="lg" className="w-full text-lg" loading={isProcessing} disabled={isProcessing}>
              <Lock className="mr-2 h-4 w-4" /> Pagar y Confirmar Pedido
            </Button>
          </div>
        </AccordionContent>
      </Card>
    </AccordionItem>
  );
}
