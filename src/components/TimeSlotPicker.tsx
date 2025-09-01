// src/components/TimeSlotPicker.tsx
'use client';

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { isToday, getHours } from "date-fns";
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Controller, Control } from 'react-hook-form';
import type { CheckoutFormValues } from "@/app/checkout/page";

interface TimeSlotPickerProps {
  control: Control<CheckoutFormValues>;
  name: "deliveryTimeSlot";
  deliveryDate: string;
}

const timeSlots = [
  { value: "9-13", label: "Mañana (9am - 1pm)" },
  { value: "13-18", label: "Tarde (1pm - 6pm)" },
  { value: "18-20", label: "Noche (6pm - 8pm)" },
];

function TimeSlotPicker({ control, name, deliveryDate }: TimeSlotPickerProps) {
  const isDeliveryToday = useMemo(() => {
    if (!deliveryDate) return false;
    const date = new Date(deliveryDate.replace(/-/g, '/')); // Fix for timezone issues
    return isToday(date);
  }, [deliveryDate]);

  const currentHour = useMemo(() => getHours(new Date()), []);
  
  const availableSlots = useMemo(() => {
    if (!isDeliveryToday) return timeSlots;
    return timeSlots.filter(slot => {
      const startHour = parseInt(slot.value.split('-')[0], 10);
      return currentHour < startHour;
    });
  }, [isDeliveryToday, currentHour]);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div className="space-y-4">
          <RadioGroup
            onValueChange={field.onChange}
            value={field.value}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {availableSlots.map(slot => (
              <Label
                key={slot.value}
                htmlFor={slot.value}
                className={cn(
                  "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer",
                  field.value === slot.value && "border-primary"
                )}
              >
                <RadioGroupItem value={slot.value} id={slot.value} className="sr-only" />
                <span className="font-semibold">{slot.label.split(' ')[0]}</span>
                <span className="text-sm text-muted-foreground">{slot.label.split(' ')[1]}</span>
              </Label>
            ))}
          </RadioGroup>
          {availableSlots.length === 0 && isDeliveryToday && (
            <p className="text-center text-destructive text-sm">
              Ya no hay horarios de entrega disponibles para hoy. Por favor, selecciona otro día.
            </p>
          )}
           {fieldState.error && <p className="text-sm font-medium text-destructive">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}

export default TimeSlotPicker;
