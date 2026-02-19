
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
import { DeliveryDateModal } from './DeliveryDateModal';

export function ShippingDateSelector() {
    const { toast } = useToast();
    const router = useRouter();
    const { shippingZones, loading: authLoading } = useAuth();
    const { selectedCity, setSelectedCity, deliveryDate, setDeliveryDate } = useCart();
    
    const [city, setCity] = useState<string>('');
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    
    useEffect(() => {
        setCity(selectedCity?.locality || '');
    }, [selectedCity]);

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
        }
    }
    
    const handleDateSave = (selectedDate: Date) => {
        if(setDeliveryDate) {
            setDeliveryDate(format(selectedDate, 'yyyy-MM-dd'));
        }
    }

    const handleViewGifts = () => {
        if (!city || !deliveryDate) {
            toast({
                variant: 'info',
                title: '¡Un momento!',
                description: 'Por favor, elige una ciudad y fecha de envío para continuar.',
            });
            return;
        }
        router.push('/products/all');
    };

    const formattedDate = useMemo(() => {
        if (!deliveryDate || deliveryDate.includes('No especificada')) return 'Selecciona una fecha';
        try {
            const date = new Date(deliveryDate.replace(/-/g, '/'));
            return format(date, 'PPP', { locale: es });
        } catch (e) {
            return deliveryDate;
        }
    }, [deliveryDate]);
    
    return (
        <div className="container mx-auto px-4">
            <div className="bg-card p-4 rounded-lg shadow-lg -mt-20 relative z-20">
                <p className="font-semibold mb-3 text-card-foreground">¿A dónde quieres enviar?</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="space-y-1 md:col-span-1">
                        <Label className="text-xs font-medium text-muted-foreground">Estado <span className="text-destructive">*</span></Label>
                        <Input id="state" value="Jalisco" disabled className="text-foreground" />
                    </div>
                    <div className="space-y-1 md:col-span-1">
                        <Label className="text-xs font-medium text-muted-foreground">Ciudad <span className="text-destructive">*</span></Label>
                         <Select value={city} onValueChange={handleCityChange}>
                            <SelectTrigger className="w-full text-foreground">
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
                    <div className="space-y-1 md:col-span-1">
                        <Label className="text-xs font-medium text-muted-foreground">Fecha de envío</Label>
                        <Button
                            variant={'outline'}
                            className={cn(
                                'w-full justify-start text-left font-normal text-foreground',
                                (!deliveryDate || deliveryDate.includes('No especificada')) && 'text-muted-foreground'
                            )}
                            onClick={() => setIsCalendarModalOpen(true)}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            <span className="truncate">{formattedDate}</span>
                        </Button>
                    </div>
                    <Button onClick={handleViewGifts} className="w-full md:w-auto md:col-span-1">
                        Ver regalos
                    </Button>
                </div>
            </div>

            <DeliveryDateModal 
                isOpen={isCalendarModalOpen}
                onOpenChange={setIsCalendarModalOpen}
                currentDate={deliveryDate}
                onSave={handleDateSave}
            />
        </div>
    );
}
