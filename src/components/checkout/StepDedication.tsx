// src/components/checkout/StepDedication.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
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
import { MessageSquare, CheckCircle } from 'lucide-react';

interface StepDedicationProps {
  isActive: boolean;
  setActiveStep: (step: number) => void;
  disabled?: boolean;
}

export function StepDedication({ isActive, setActiveStep, disabled = false }: StepDedicationProps) {
  const { control, watch, setValue, formState } = useFormContext<CheckoutFormValues>();
  const { user } = useAuth();
  const isAnonymous = watch('isAnonymous');
  const dedication = watch('dedication');
  const signature = watch('signature');

  const isCompleted = !!(dedication || isAnonymous || signature);

  useEffect(() => {
    if (isAnonymous) {
      setValue('signature', '');
    }
  }, [isAnonymous, setValue]);

  return (
    <Card className={cn(disabled && "opacity-50 pointer-events-none")}>
       <CardHeader className={cn("flex-row justify-between items-center", !isActive && "cursor-pointer")} onClick={() => !isActive && isCompleted && setActiveStep(4)}>
        <div className="flex items-center gap-4">
          <div className={cn("w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg transition-colors", isCompleted && "bg-green-600")}>
            {isCompleted ? <CheckCircle className="w-5 h-5"/> : 4}
          </div>
          <h3 className="text-lg font-semibold">Agrega una dedicatoria</h3>
        </div>
        {!isActive && isCompleted && <Button type="button" variant="link" onClick={(e) => { e.stopPropagation(); setActiveStep(4); }}>Editar</Button>}
      </CardHeader>
      
      {isActive ? (
        <CardContent className="space-y-6">
          <FormField control={control} name="dedication" render={({ field }) => (<FormItem><FormLabel>Dedicatoria</FormLabel><FormControl><Textarea {...field} placeholder="Escribe un mensaje para la tarjeta..." /></FormControl><FormMessage /></FormItem>)} />
          <div className="space-y-4">
            <FormField control={control} name="isAnonymous" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel className='font-normal !mt-0'>Quiero que mi envío sea anónimo</FormLabel></FormItem>)} />
            <FormField control={control} name="signature" render={({ field }) => (<FormItem><FormLabel>Firma</FormLabel><FormControl><Input {...field} placeholder="¿Quién envía estas flores?" disabled={isAnonymous} /></FormControl><FormMessage /></FormItem>)} />
          </div>
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={() => setActiveStep(5)}>Siguiente</Button>
          </div>
        </CardContent>
      ) : isCompleted ? (
        <CardContent>
           <div className="flex items-start gap-4 text-sm">
                <MessageSquare className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  {dedication ? (
                    <p className="italic text-muted-foreground">"{dedication}"</p>
                  ) : (
                    <p className="italic text-muted-foreground">Sin dedicatoria.</p>
                  )}
                  <p className="font-semibold mt-2">Firma: {isAnonymous ? 'Anónimo' : (signature || 'Sin firma')}</p>
                </div>
            </div>
        </CardContent>
      ) : null}
    </Card>
  );
}
