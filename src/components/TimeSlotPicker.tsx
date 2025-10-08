// src/components/TimeSlotPicker.tsx
'use client';

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { isToday, getHours } from "date-fns";
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Controller, Control, useFormContext } from 'react-hook-form';
import type { CheckoutFormValues } from "@/app/checkout/page";
import { formatTimeSlotForUI } from "@/lib/utils";

interface TimeSlotPickerProps {
  control: Control<any>; // Allow any form values
  name: any;
  deliveryDate?: Date;
}

const timeSlots = [
  { value: "9-13", label: formatTimeSlotForUI("9-13") },
  { value: "13-18", label: formatTimeSlotForUI("13-18") },
  { value: "18-20", label: formatTimeSlotForUI("18-20") },
];

function TimeSlotPicker({ control, name, deliveryDate }: TimeSlotPickerProps) {
  const isDeliveryToday = useMemo(() => {
    return deliveryDate ? isToday(deliveryDate) : false;
  }, [deliveryDate]);

  const currentHour = useMemo(() => getHours(new Date()), []);
  
  const availableSlots = useMemo(() => {
    if (!deliveryDate) return []; // No slots if no date is selected
    if (!isDeliveryToday) return timeSlots;
    return timeSlots.filter(slot => {
      const startHour = parseInt(slot.value.split('-')[0], 10);
      return currentHour < startHour;
    });
  }, [isDeliveryToday, currentHour, deliveryDate]);
  
  const { formState: { errors } } = useFormContext();
  const error = errors[name];

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className="space-y-4">
          {!deliveryDate ? (
            <div className="text-center text-muted-foreground p-4 border rounded-md">
              <p>Selecciona una fecha para ver los horarios disponibles.</p>
            </div>
          ) : (
            <RadioGroup
              onValueChange={field.onChange}
              value={field.value}
              className="grid grid-cols-1 gap-3"
            >
              {availableSlots.map(slot => (
                <Label
                  key={slot.value}
                  htmlFor={`slot-${slot.value}`}
                  className={cn(
                    "flex items-center justify-center rounded-full border-2 p-3 text-sm font-medium transition-colors cursor-pointer",
                    field.value === slot.value 
                      ? "border-primary bg-primary/10 text-primary" 
                      : "border-border text-muted-foreground hover:border-primary/50"
                  )}
                >
                  <RadioGroupItem value={slot.value} id={`slot-${slot.value}`} className="sr-only" />
                  {slot.label}
                </Label>
              ))}
            </RadioGroup>
          )}

          {deliveryDate && availableSlots.length === 0 && isDeliveryToday && (
            <p className="text-center text-destructive text-sm">
              Ya no hay horarios de entrega disponibles para hoy. Por favor, selecciona otro día.
            </p>
          )}
           {error && <p className="text-sm font-medium text-destructive">{String(error.message)}</p>}
        </div>
      )}
    />
  );
}

export default TimeSlotPicker;
