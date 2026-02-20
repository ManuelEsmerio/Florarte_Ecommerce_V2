
// src/components/checkout/StepPhone.tsx
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn } from '@/lib/utils';
import { CheckCircle, Phone, ArrowRight } from 'lucide-react';

interface StepPhoneProps {
  isActive: boolean;
  setActiveStep: (step: number) => void;
  disabled?: boolean;
}

export function StepPhone({ isActive, setActiveStep, disabled = false }: StepPhoneProps) {
  const { control, trigger, watch } = useFormContext<CheckoutFormValues>();
  const phone = watch('phone');
  const isCompleted = !!phone && phone.length >= 10;

  const handleNext = async () => {
    const isValid = await trigger('phone');
    if (isValid) {
      setActiveStep(2);
    }
  };

  return (
    <Card className={cn(
        "rounded-[2rem] border-border/50 shadow-sm overflow-hidden transition-all duration-300", 
        disabled && "opacity-50 pointer-events-none",
        isActive ? "ring-2 ring-primary/20 shadow-xl" : ""
    )}>
      <CardHeader 
        className={cn("flex-row justify-between items-center p-6 md:p-8", !isActive && "cursor-pointer")} 
        onClick={() => !isActive && setActiveStep(1)}
      >
        <div className="flex items-center gap-4">
          <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center text-lg transition-all", 
              isCompleted ? "bg-green-500/10 text-green-600" : "bg-primary/10 text-primary",
              isActive && !isCompleted && "bg-primary text-white"
          )}>
            {isCompleted ? <CheckCircle className="w-6 h-6"/> : <Phone className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-xl font-bold font-headline">Confirma tu teléfono</h3>
            {!isActive && isCompleted && (
                <p className="text-sm font-medium text-muted-foreground mt-0.5 tracking-tight">+52 {phone}</p>
            )}
          </div>
        </div>
        {!isActive && isCompleted && (
            <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-primary font-bold text-xs uppercase tracking-widest"
                onClick={(e) => { e.stopPropagation(); setActiveStep(1); }}
            >
                Cambiar
            </Button>
        )}
      </CardHeader>
      
      {isActive && (
        <CardContent className="p-6 md:p-8 pt-0 space-y-6 animate-in fade-in slide-in-from-top-2 duration-500">
          <p className="text-sm text-muted-foreground leading-relaxed font-medium">
            Lo usaremos para comunicarnos contigo de forma inmediata si hay algún detalle con la entrega de tus flores.
          </p>
          <div className="flex gap-3">
            <div className="flex items-center justify-center bg-muted/30 rounded-2xl border border-border/50 px-5 font-bold text-sm text-foreground">+52</div>
            <FormField
              control={control}
              name="phone"
              render={({ field }) => (
                <FormItem className="flex-1 space-y-0">
                  <FormControl>
                    <Input 
                        placeholder="33 1234 5678" 
                        {...field} 
                        className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-bold text-lg tracking-wider"
                    />
                  </FormControl>
                  <FormMessage className="mt-2 ml-1 text-xs font-bold uppercase tracking-tighter" />
                </FormItem>
              )}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button 
                type="button" 
                onClick={handleNext} 
                className="h-14 px-10 rounded-2xl font-bold next-step-btn shadow-lg shadow-primary/20 gap-2 transition-all active:scale-95 bg-primary hover:bg-[#E6286B]"
            >
                Continuar
                <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
