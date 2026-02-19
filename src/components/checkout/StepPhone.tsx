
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
    <Card className={cn("rounded-[2rem] border-border/50 shadow-sm overflow-hidden", disabled && "opacity-50 pointer-events-none")}>
      <CardHeader className={cn("flex-row justify-between items-center p-6", !isActive && "cursor-pointer")} onClick={() => !isActive && setActiveStep(1)}>
        <div className="flex items-center gap-4">
          <div className={cn("w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-lg transition-all", isCompleted && "bg-green-500/10 text-green-600")}>
            {isCompleted ? <CheckCircle className="w-5 h-5"/> : <Phone className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-lg font-bold font-headline">Confirma tu teléfono</h3>
            {!isActive && isCompleted && <p className="text-xs text-muted-foreground mt-0.5">+52 {phone}</p>}
          </div>
        </div>
        {!isActive && isCompleted && <Button type="button" variant="ghost" size="sm" className="text-primary font-bold" onClick={(e) => { e.stopPropagation(); setActiveStep(1); }}>Editar</Button>}
      </CardHeader>
      
      {isActive && (
        <CardContent className="p-6 pt-0 space-y-6 animate-in fade-in slide-in-from-top-2">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Lo usaremos para comunicarnos contigo si hay algún inconveniente con el envío de tus flores.
          </p>
          <div className="flex gap-2">
            <div className="flex items-center justify-center bg-muted/50 rounded-2xl border border-border/50 px-4 font-bold text-sm">+52</div>
            <FormField
              control={control}
              name="phone"
              render={({ field }) => (
                <FormItem className="flex-1 space-y-0">
                  <FormControl>
                    <Input 
                        placeholder="33 1234 5678" 
                        {...field} 
                        className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium"
                    />
                  </FormControl>
                  <FormMessage className="mt-2 ml-1" />
                </FormItem>
              )}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="button" onClick={handleNext} className="h-12 px-8 rounded-xl font-bold next-step-btn shadow-lg shadow-primary/10">Continuar</Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
