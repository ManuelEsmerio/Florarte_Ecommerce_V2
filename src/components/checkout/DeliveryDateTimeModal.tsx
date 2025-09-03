
// src/components/checkout/DeliveryDateTimeModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import TimeSlotPicker from '@/components/TimeSlotPicker';
import { format, parseISO, isValid } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form } from '../ui/form';
import { es } from 'date-fns/locale';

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
      deliveryDate: currentDate ? parseISO(currentDate) : new Date(),
      deliveryTimeSlot: currentTimeSlot || '',
    },
  });

  const { handleSubmit, control, watch, setValue, formState: { errors } } = form;
  const watchedDate = watch('deliveryDate');

  useEffect(() => {
    if (isOpen) {
      const initialDate = currentDate ? parseISO(currentDate) : new Date();
      setValue('deliveryDate', isValid(initialDate) ? initialDate : new Date());
      setValue('deliveryTimeSlot', currentTimeSlot || '');
    }
  }, [isOpen, currentDate, currentTimeSlot, setValue]);

  const handleSave = (data: ModalFormValues) => {
    onSave(data.deliveryDate, data.deliveryTimeSlot);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Editar Fecha y Hora de Entrega</DialogTitle>
          <DialogDescription>
            Selecciona una nueva fecha y un horario disponible para tu envío.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <Form {...form}>
            <form onSubmit={handleSubmit(handleSave)} className="space-y-6 py-4">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex justify-center">
                    <Controller
                        control={control}
                        name="deliveryDate"
                        render={({ field }) => (
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={{ before: new Date() }}
                                initialFocus
                                className="p-0"
                                locale={es}
                            />
                        )}
                    />
                </div>
                <div className="flex-1 space-y-4">
                  <h3 className="font-semibold text-center">Selecciona un horario</h3>
                   <Controller
                      name="deliveryTimeSlot"
                      control={control}
                      render={({ field }) => (
                         <TimeSlotPicker
                           control={control}
                           name="deliveryTimeSlot"
                           deliveryDate={watchedDate && isValid(watchedDate) ? format(watchedDate, 'yyyy-MM-dd') : ''}
                         />
                      )}
                    />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                <Button type="submit">Guardar Cambios</Button>
              </DialogFooter>
            </form>
          </Form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
