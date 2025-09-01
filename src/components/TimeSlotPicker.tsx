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
  deliveryDate: string;
}

const timeSlots = [
  { value: "9-13", label: formatTimeSlotForUI("9-13") },
  { value: "13-18", label: formatTimeSlotForUI("13-18") },
  { value: "18-20", label: formatTimeSlotForUI("18-20") },
];

function TimeSlotPicker({ control, name, deliveryDate }: TimeSlotPickerProps) {
  const isDeliveryToday = useMemo(() => {
    if (!deliveryDate) return false;
    const date = new Date(deliveryDate.replace(/-/g, '/'));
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
  
  const { fieldState } = useFormContext().getFieldState(name, useFormContext().formState);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className="space-y-4">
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
