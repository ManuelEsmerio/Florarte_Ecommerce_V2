// src/components/checkout/StepPhone.tsx
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn } from '@/lib/utils';

interface StepPhoneProps {
  onComplete: () => void;
  isCompleted: boolean;
}

export function StepPhone({ onComplete, isCompleted }: StepPhoneProps) {
  const { control, trigger } = useFormContext<CheckoutFormValues>();

  const handleNext = async () => {
    const isValid = await trigger('phone');
    if (isValid) {
      onComplete();
    }
  };

  return (
    <AccordionItem value="step-1" className="border-none">
      <Card>
        <AccordionTrigger className={cn("text-lg font-semibold p-6", isCompleted && "text-green-600")}>
            <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg">1</div>
                Confirma tu teléfono
            </div>
        </AccordionTrigger>
        <AccordionContent className="p-6 pt-0">
          <p className="text-muted-foreground mb-4">
            Este es el teléfono que aparece en tu perfil. Lo usaremos para comunicarnos contigo si hay algún inconveniente con el pedido.
          </p>
          <div className="flex gap-2">
            <Input value="+52" disabled className="w-16" />
            <FormField
              control={control}
              name="phone"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input placeholder="33 1234 5678" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={handleNext}>Siguiente</Button>
          </div>
        </AccordionContent>
      </Card>
    </AccordionItem>
  );
}
