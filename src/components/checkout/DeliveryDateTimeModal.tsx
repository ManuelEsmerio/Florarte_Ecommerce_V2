'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import TimeSlotPicker from '@/components/TimeSlotPicker';
import { format, parseISO, isValid, addDays, startOfToday, getDay, isToday, getHours } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form } from '../ui/form';
import { es } from 'date-fns/locale';
import { CheckCircle } from 'lucide-react';

const modalSchema = z.object({
  deliveryDate: z.date({ required_error: 'La fecha es requerida.' }),
  deliveryTimeSlot: z.string().min(1, 'El horario es requerido.'),
});

type ModalFormValues = z.infer<typeof modalSchema>;

interface DeliveryDateTimeModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  currentDate?: string;
  currentTimeSlot?: string;
  onSave: (date: Date, timeSlot: string) => void;
}

export function DeliveryDateTimeModal({
  isOpen,
  onOpenChange,
  currentDate,
  currentTimeSlot,
  onSave,
}: DeliveryDateTimeModalProps) {
  const { toast } = useToast();
  
  const form = useForm<ModalFormValues>({
    resolver: zodResolver(modalSchema),
    defaultValues: {
      deliveryDate: undefined,
      deliveryTimeSlot: '',
    },
  });

  const { handleSubmit, control, watch, setValue } = form;
  const watchedDate = watch('deliveryDate');
  const watchedTimeSlot = watch('deliveryTimeSlot');

  const today = useMemo(() => startOfToday(), []);
  const maxDate = useMemo(() => addDays(today, 14), [today]);

  useEffect(() => {
    if (isOpen) {
        const initialDate = currentDate ? parseISO(currentDate) : undefined;
        if (initialDate && isValid(initialDate)) {
            setValue('deliveryDate', initialDate);
        } else {
            setValue('deliveryDate', undefined as any);
        }
        setValue('deliveryTimeSlot', currentTimeSlot || '');
    }
  }, [isOpen, currentDate, currentTimeSlot, setValue]);

  // Limpiar horario si deja de ser válido por cambio de fecha (ej. cambio a Domingo)
  useEffect(() => {
    if (watchedDate && watchedTimeSlot) {
      const isSunday = getDay(watchedDate) === 0;
      if (isSunday && watchedTimeSlot !== "9-13") {
        setValue('deliveryTimeSlot', '');
      }
      
      if (isToday(watchedDate)) {
        const currentHour = getHours(new Date());
        const startHour = parseInt(watchedTimeSlot.split('-')[0], 10);
        if (currentHour >= startHour) {
          setValue('deliveryTimeSlot', '');
        }
      }
    }
  }, [watchedDate, watchedTimeSlot, setValue]);

  const handleSave = (data: ModalFormValues) => {
    onSave(data.deliveryDate, data.deliveryTimeSlot);
  };

  const formattedSelectedDate = useMemo(() => {
    if (!watchedDate) return 'No seleccionada';
    return format(watchedDate, "EEEE, d 'de' MMMM", { locale: es });
  }, [watchedDate]);
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
        <div className="px-6 pt-8 pb-4 text-center">
          <DialogTitle className="font-headline text-3xl font-bold tracking-tight">Seleccionar Fecha de Entrega</DialogTitle>
          <DialogDescription className="text-muted-foreground text-base mt-1">
            ¿Cuándo quieres que lleguen tus flores?
          </DialogDescription>
        </div>

        <FormProvider {...form}>
          <Form {...form}>
            <form onSubmit={handleSubmit(handleSave)}>
              <div className="px-4 pb-8">
                <div className="bg-muted/50 dark:bg-neutral-900/50 rounded-2xl p-6">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="flex justify-center flex-1">
                        <Controller
                            control={control}
                            name="deliveryDate"
                            render={({ field }) => (
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={[
                                      { before: today },
                                      { after: maxDate }
                                    ]}
                                    initialFocus
                                    className="p-0 border-none bg-transparent"
                                    locale={es}
                                />
                            )}
                        />
                    </div>
                    <div className="flex-1 space-y-4">
                      <h3 className="font-semibold text-center text-sm uppercase tracking-wider text-muted-foreground">Horario de entrega</h3>
                       <Controller
                          name="deliveryTimeSlot"
                          control={control}
                          render={({ field }) => (
                             <TimeSlotPicker
                               control={control}
                               name="deliveryTimeSlot"
                               deliveryDate={watchedDate}
                             />
                          )}
                        />
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-4 px-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Entrega seleccionada:</span>
                    <span className="font-bold text-primary capitalize">{formattedSelectedDate}</span>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
                    disabled={!watchedDate || !watchedTimeSlot}
                  >
                    Confirmar Fecha
                    <CheckCircle className="h-5 w-5" />
                  </Button>
                  
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full text-muted-foreground font-medium py-2 hover:bg-transparent hover:text-foreground"
                    onClick={() => onOpenChange(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
