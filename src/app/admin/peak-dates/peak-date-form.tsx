
'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { PeakDate } from '@/lib/definitions';
import { DateRange } from 'react-day-picker';
import { Label } from '@/components/ui/label';

const peakDateSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  date_range: z.object({
    from: z.date({ required_error: 'La fecha de inicio es requerida.' }),
    to: z.date({ required_error: 'La fecha de fin es requerida.' }),
  }),
  price_multiplier: z.coerce.number().min(1, 'El multiplicador debe ser al menos 1.').max(5, 'El multiplicador no puede ser mayor a 5.'),
});

type PeakDateFormValues = z.infer<typeof peakDateSchema>;

interface PeakDateFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (data: PeakDateFormValues, id?: number) => void;
  peakDate: PeakDate | null;
  isSaving: boolean;
}

export function PeakDateForm({ isOpen, onOpenChange, onSave, peakDate, isSaving }: PeakDateFormProps) {
  const form = useForm<PeakDateFormValues>({
    resolver: zodResolver(peakDateSchema),
    defaultValues: { price_multiplier: 1.25 },
  });
  
  const { setValue } = form;

  useEffect(() => {
    if (isOpen) {
        if (peakDate) {
            form.reset({
                name: peakDate.name,
                date_range: {
                    from: new Date(peakDate.start_date),
                    to: new Date(peakDate.end_date),
                },
                price_multiplier: peakDate.price_multiplier,
            });
        } else {
            form.reset({ name: '', date_range: undefined, price_multiplier: 1.25 });
        }
    }
  }, [peakDate, isOpen, form]);

  const onSubmit = (data: PeakDateFormValues) => {
    onSave(data, peakDate?.id);
  };
  
  const handleDateSelect = (range: DateRange | undefined) => {
    if (range?.from && range.to) {
        setValue('date_range', { from: range.from, to: range.to }, { shouldValidate: true });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{peakDate ? 'Editar Fecha Pico' : 'Crear Fecha Pico'}</DialogTitle>
          <DialogDescription>{peakDate ? 'Modifica los detalles del periodo.' : 'Completa el formulario para definir un nuevo periodo de alta demanda.'}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Evento</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: San Valentín" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="date_range"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Rango de Fechas</FormLabel>
                   <Popover>
                      <PopoverTrigger asChild>
                        <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value?.from && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value?.from ? (
                            field.value.to ? (
                                <>
                                {format(field.value.from, "LLL dd, y", { locale: es })} -{" "}
                                {format(field.value.to, "LLL dd, y", { locale: es })}
                                </>
                            ) : (
                                format(field.value.from, "LLL dd, y", { locale: es })
                            )
                            ) : (
                            <span>Selecciona un rango de fechas</span>
                            )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 z-50" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={field.value?.from}
                          selected={field.value}
                          onSelect={handleDateSelect}
                          numberOfMonths={2}
                          locale={es}
                        />
                      </PopoverContent>
                    </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="price_multiplier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Multiplicador de Precio</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.05" min="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter className="pt-4 sticky bottom-0 bg-background py-3 -mx-2 px-2">
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSaving}>Cancelar</Button>
              </DialogClose>
              <Button type="submit" loading={isSaving}>Guardar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
