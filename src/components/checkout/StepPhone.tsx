// src/components/checkout/StepPhone.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn } from '@/lib/utils';
import { CheckCircle, Phone } from 'lucide-react';

interface StepPhoneProps {
  isActive: boolean;
  setActiveStep: (step: number) => void;
  disabled?: boolean;
}

export function StepPhone({ isActive, setActiveStep, disabled = false }: StepPhoneProps) {
  const { control, trigger, getValues } = useFormContext<CheckoutFormValues>();
  const phone = getValues('phone');
  const isCompleted = !!phone && phone.length >= 10;

  const handleNext = async () => {
    const isValid = await trigger('phone');
    if (isValid) {
      setActiveStep(2);
    }
  };

  return (
    <Card className={cn(disabled && "opacity-50 pointer-events-none")}>
      <CardHeader className={cn("flex-row justify-between items-center", !isActive && "cursor-pointer")} onClick={() => !isActive && setActiveStep(1)}>
        <div className="flex items-center gap-4">
          <div className={cn("w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg transition-colors", isCompleted && "bg-green-600")}>
            {isCompleted ? <CheckCircle className="w-5 h-5"/> : 1}
          </div>
          <h3 className="text-lg font-semibold">Confirma tu teléfono</h3>
        </div>
        {!isActive && isCompleted && <Button type="button" variant="link" onClick={(e) => { e.stopPropagation(); setActiveStep(1); }}>Editar</Button>}
      </CardHeader>
      
      {isActive ? (
        <CardContent>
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
        </CardContent>
      ) : isCompleted ? (
        <CardContent>
           <div className="flex items-center gap-4 text-sm">
                <Phone className="w-5 h-5 text-primary" />
                <p>+52 {phone}</p>
            </div>
        </CardContent>
      ) : null}
    </Card>
  );
}
