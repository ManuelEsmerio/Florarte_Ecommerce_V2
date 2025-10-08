// src/components/checkout/StepTimeSlot.tsx
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn, formatTimeSlotForUI } from '@/lib/utils';
import { CalendarIcon, ClockIcon, CheckCircle } from 'lucide-react';
import { DeliveryDateTimeModal } from './DeliveryDateTimeModal';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useCart } from '@/context/CartContext';

interface StepTimeSlotProps {
  isActive: boolean;
  setActiveStep: (step: number) => void;
  disabled?: boolean;
}

export function StepTimeSlot({ isActive, setActiveStep, disabled = false }: StepTimeSlotProps) {
  const { control, trigger, watch, setValue, formState } = useFormContext<CheckoutFormValues>();
  const { setDeliveryDate: setGlobalDeliveryDate } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const deliveryDate = watch('deliveryDate');
  const deliveryTimeSlot = watch('deliveryTimeSlot');

  const isCompleted = !!deliveryDate && !!deliveryTimeSlot;

  const handleNext = async () => {
    const isValid = await trigger(['deliveryDate', 'deliveryTimeSlot']);
    if (isValid) {
      setActiveStep(4);
    }
  };

  const handleSaveFromModal = (date: Date, timeSlot: string) => {
    const formattedDate = format(date, 'yyyy-MM-dd');
    setValue('deliveryDate', formattedDate, { shouldValidate: true, shouldDirty: true });
    setValue('deliveryTimeSlot', timeSlot, { shouldValidate: true, shouldDirty: true });
    if(setGlobalDeliveryDate) setGlobalDeliveryDate(formattedDate);
    setIsModalOpen(false);
  };
  
  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'No especificada';
    try {
      const date = parseISO(dateString);
      if (isNaN(date.getTime())) return dateString;
      return format(date, "EEEE d 'de' MMMM", { locale: es });
    } catch (error) {
      return dateString;
    }
  };

  return (
    <Card className={cn(disabled && "opacity-50 pointer-events-none")}>
      <CardHeader className={cn("flex-row justify-between items-center", !isActive && "cursor-pointer")} onClick={() => !isActive && isCompleted && setActiveStep(3)}>
        <div className="flex items-center gap-4">
           <div className={cn("w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg transition-colors", isCompleted && "bg-green-600")}>
            {isCompleted ? <CheckCircle className="w-5 h-5"/> : 3}
          </div>
          <h3 className="text-lg font-semibold">Escoge un horario</h3>
        </div>
        {!isActive && isCompleted && <Button type="button" variant="link" onClick={(e) => { e.stopPropagation(); setActiveStep(3); }}>Cambiar</Button>}
      </CardHeader>
      
      {isActive ? (
        <CardContent>
          <div className="flex justify-between items-start p-4 border rounded-lg">
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                     <CalendarIcon className="w-5 h-5 text-muted-foreground"/>
                     <div>
                         <p className="font-semibold">Fecha</p>
                         <p className="text-muted-foreground">{deliveryDate ? formatDate(deliveryDate) : 'No seleccionada'}</p>
                     </div>
                 </div>
                 <div className="flex items-center gap-3">
                     <ClockIcon className="w-5 h-5 text-muted-foreground"/>
                     <div>
                         <p className="font-semibold">Horario</p>
                         <p className="text-muted-foreground">{deliveryTimeSlot ? formatTimeSlotForUI(deliveryTimeSlot) : 'No seleccionado'}</p>
                     </div>
                 </div>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>
                Cambiar
              </Button>
          </div>
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={handleNext} disabled={!isCompleted}>Siguiente</Button>
          </div>
        </CardContent>
      ) : isCompleted ? (
         <CardContent>
            <div className="space-y-4">
                 <div className="flex items-center gap-3 text-sm">
                     <CalendarIcon className="w-5 h-5 text-primary"/>
                     <div>
                         <p className="font-semibold">Fecha</p>
                         <p className="text-muted-foreground">{formatDate(deliveryDate)}</p>
                     </div>
                 </div>
                 <div className="flex items-center gap-3 text-sm">
                     <ClockIcon className="w-5 h-5 text-primary"/>
                     <div>
                         <p className="font-semibold">Horario</p>
                         <p className="text-muted-foreground">{formatTimeSlotForUI(deliveryTimeSlot)}</p>
                     </div>
                 </div>
              </div>
        </CardContent>
      ) : null}

      <DeliveryDateTimeModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        currentDate={deliveryDate}
        currentTimeSlot={deliveryTimeSlot}
        onSave={handleSaveFromModal}
      />
    </Card>
  );
}
