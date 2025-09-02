// src/components/ShippingDateSelector.tsx
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SelectedCity } from './ShippingCityModal';


export function ShippingDateSelector() {
    const { toast } = useToast();
    const router = useRouter();
    const { shippingZones, loading: authLoading } = useAuth();
    const { selectedCity, setSelectedCity, deliveryDate, setDeliveryDate } = useCart();
    
    const [city, setCity] = useState<string>(selectedCity?.locality || '');
    const [date, setDate] = useState<Date | undefined>(deliveryDate ? new Date(deliveryDate) : undefined);
    
    useEffect(() => {
        setCity(selectedCity?.locality || '');
        // Adding a day to the date from localStorage to fix a timezone issue
        setDate(deliveryDate ? new Date(new Date(deliveryDate).valueOf() + 1000 * 3600 * 24) : undefined);
    }, [selectedCity, deliveryDate]);

    const localities = useMemo(() => {
        const uniqueLocalities = new Map<string, { postalCode: string; locality: string; shippingCost: number }>();
        shippingZones.forEach(zone => {
            if (!uniqueLocalities.has(zone.locality)) {
                uniqueLocalities.set(zone.locality, {
                    postalCode: zone.postalCode,
                    locality: zone.locality,
                    shippingCost: zone.shippingCost,
                });
            }
        });
        return Array.from(uniqueLocalities.values());
    }, [shippingZones]);

    const handleCityChange = (locality: string) => {
        const selected = localities.find(l => l.locality === locality);
        if (selected && setSelectedCity) {
            setSelectedCity(selected);
            setCity(locality);
        }
    }
    
    const handleDateChange = (selectedDate: Date | undefined) => {
        if(selectedDate && setDeliveryDate) {
            setDeliveryDate(format(selectedDate, 'yyyy-MM-dd'));
            setDate(selectedDate);
        }
    }

    const handleViewGifts = () => {
        if (!city || !date) {
            toast({
                title: 'Información requerida',
                description: 'Por favor, selecciona una ciudad y una fecha para continuar.',
                variant: 'destructive',
            });
            return;
        }
        router.push('/products/all');
    };
    
    return (
        <div className="container mx-auto px-4">
            <div className="bg-card p-4 rounded-lg shadow-lg">
                <p className="font-semibold mb-3 text-card-foreground">¿A dónde quieres enviar?</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="space-y-1">
                        <Label htmlFor="state" className="text-xs font-medium text-muted-foreground">Estado <span className="text-destructive">*</span></Label>
                        <Input id="state" value="Jalisco" disabled />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="city-select" className="text-xs font-medium text-muted-foreground">Ciudad <span className="text-destructive">*</span></Label>
                         <Select value={city} onValueChange={handleCityChange} name="city-select">
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecciona una ciudad" />
                            </SelectTrigger>
                            <SelectContent>
                                {authLoading ? (
                                    <SelectItem value="loading" disabled>Cargando...</SelectItem>
                                ) : (
                                    localities.map(zone => (
                                        <SelectItem key={zone.postalCode} value={zone.locality}>
                                            {zone.locality}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="date-select" className="text-xs font-medium text-muted-foreground">Fecha de envío</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                id="date-select"
                                variant={'outline'}
                                className={cn(
                                'w-full justify-start text-left font-normal',
                                !date && 'text-muted-foreground'
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, 'PPP', { locale: es }) : <span>Selecciona una fecha</span>}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 z-50">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={handleDateChange}
                                disabled={{ before: new Date() }}
                                initialFocus
                                locale={es}
                            />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <Button onClick={handleViewGifts} disabled={!city || !date}>
                        Ver regalos
                    </Button>
                </div>
            </div>
        </div>
    );
}
