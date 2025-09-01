// src/components/checkout/StepDedication.tsx
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';

interface StepDedicationProps {
  onComplete: () => void;
  isCompleted: boolean;
  disabled: boolean;
}

export function StepDedication({ onComplete, isCompleted, disabled }: StepDedicationProps) {
  const { control, watch, setValue } = useFormContext<CheckoutFormValues>();
  const { user } = useAuth();
  const isAnonymous = watch('isAnonymous');

  useEffect(() => {
    if (!isAnonymous && user?.name) {
      setValue('signature', user.name);
    } else {
      setValue('signature', '');
    }
  }, [isAnonymous, user, setValue]);

  return (
    <AccordionItem value="step-4" className="border-none">
      <Card>
        <AccordionTrigger disabled={disabled} className={cn("text-lg font-semibold p-6", isCompleted && "text-green-600")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg">4</div>
            Agrega una dedicatoria
          </div>
        </AccordionTrigger>
        <AccordionContent className="p-6 pt-0">
          <div className="space-y-6">
            <FormField control={control} name="dedication" render={({ field }) => (<FormItem><FormLabel>Dedicatoria</FormLabel><FormControl><Textarea {...field} placeholder="Escribe un mensaje para la tarjeta..." /></FormControl><FormMessage /></FormItem>)} />
            <div className="space-y-4">
              <FormField control={control} name="isAnonymous" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel className='font-normal'>Quiero que mi envío sea anónimo</FormLabel></FormItem>)} />
              <FormField control={control} name="signature" render={({ field }) => (<FormItem><FormLabel>Firma</FormLabel><FormControl><Input {...field} placeholder="¿Quién envía estas flores?" disabled={isAnonymous} /></FormControl><FormMessage /></FormItem>)} />
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={onComplete}>Siguiente</Button>
          </div>
        </AccordionContent>
      </Card>
    </AccordionItem>
  );
}
