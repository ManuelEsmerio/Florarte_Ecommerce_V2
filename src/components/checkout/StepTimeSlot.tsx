// src/components/checkout/StepTimeSlot.tsx
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn } from '@/lib/utils';
import TimeSlotPicker from '@/components/TimeSlotPicker';

interface StepTimeSlotProps {
  onComplete: () => void;
  isCompleted: boolean;
  disabled: boolean;
}

export function StepTimeSlot({ onComplete, isCompleted, disabled }: StepTimeSlotProps) {
  const { control, trigger, watch } = useFormContext<CheckoutFormValues>();
  const deliveryDate = watch('deliveryDate');

  const handleNext = async () => {
    const isValid = await trigger('deliveryTimeSlot');
    if (isValid) {
      onComplete();
    }
  };
  
  return (
    <AccordionItem value="step-3" className="border-none">
      <Card>
        <AccordionTrigger disabled={disabled} className={cn("text-lg font-semibold p-6", isCompleted && "text-green-600")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg">3</div>
            Escoge un horario
          </div>
        </AccordionTrigger>
        <AccordionContent className="p-6 pt-0">
          <TimeSlotPicker
            control={control}
            name="deliveryTimeSlot"
            deliveryDate={deliveryDate}
          />
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={handleNext}>Siguiente</Button>
          </div>
        </AccordionContent>
      </Card>
    </AccordionItem>
  );
}
