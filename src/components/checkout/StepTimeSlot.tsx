// src/components/checkout/StepTimeSlot.tsx
import { useState } from 'react';
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { cn, formatTimeSlotForUI } from '@/lib/utils';
import { CalendarIcon, ClockIcon } from 'lucide-react';
import { DeliveryDateTimeModal } from './DeliveryDateTimeModal';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface StepTimeSlotProps {
  onComplete: () => void;
  isCompleted: boolean;
  disabled: boolean;
}

export function StepTimeSlot({ onComplete, isCompleted, disabled }: StepTimeSlotProps) {
  const { control, trigger, watch, setValue } = useFormContext<CheckoutFormValues>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const deliveryDate = watch('deliveryDate');
  const deliveryTimeSlot = watch('deliveryTimeSlot');

  const handleNext = async () => {
    const isValid = await trigger(['deliveryDate', 'deliveryTimeSlot']);
    if (isValid) {
      onComplete();
    }
  };

  const handleSaveFromModal = (date: Date, timeSlot: string) => {
    setValue('deliveryDate', format(date, 'yyyy-MM-dd'), { shouldValidate: true, shouldDirty: true });
    setValue('deliveryTimeSlot', timeSlot, { shouldValidate: true, shouldDirty: true });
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
    <AccordionItem value="step-3" className="border-none">
      <Card>
        <AccordionTrigger disabled={disabled} className={cn("text-lg font-semibold p-6", isCompleted && "text-green-600")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg">3</div>
            Escoge un horario
          </div>
        </AccordionTrigger>
        <AccordionContent className="p-6 pt-0">
          <div className="flex justify-between items-start">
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
              <Button type="button" variant="link" className="text-primary" onClick={() => setIsModalOpen(true)}>
                Cambiar
              </Button>
          </div>
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={handleNext}>Siguiente</Button>
          </div>
        </AccordionContent>
      </Card>
      <DeliveryDateTimeModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        currentDate={deliveryDate}
        currentTimeSlot={deliveryTimeSlot}
        onSave={handleSaveFromModal}
      />
    </AccordionItem>
  );
}
