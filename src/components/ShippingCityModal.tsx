
'use client';

import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { useToast } from '@/hooks/use-toast';
import type { ShippingZone } from '@/lib/definitions';

export interface SelectedCity {
    postalCode: string;
    locality: string;
    shippingCost: number;
}

interface ShippingCityModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    shippingZones: ShippingZone[];
    onConfirm: (city: SelectedCity) => void;
}

export function ShippingCityModal({
    isOpen,
    onOpenChange,
    shippingZones,
    onConfirm,
}: ShippingCityModalProps) {
    const { toast } = useToast();
    const [selectedLocality, setSelectedLocality] = useState<string>('');

    const localities = useMemo(() => {
        const uniqueLocalities = new Map<string, ShippingZone>();
        shippingZones.forEach(zone => {
            if (!uniqueLocalities.has(zone.locality)) {
                uniqueLocalities.set(zone.locality, zone);
            }
        });
        return Array.from(uniqueLocalities.values());
    }, [shippingZones]);

    const handleConfirm = () => {
        if (!selectedLocality) {
            toast({
                title: 'Selección requerida',
                description: 'Por favor, selecciona una ciudad de entrega.',
                variant: 'destructive',
            });
            return;
        }

        const selectedZone = localities.find(l => l.locality === selectedLocality);
        if (selectedZone) {
            onConfirm({
                locality: selectedZone.locality,
                postalCode: selectedZone.postalCode,
                shippingCost: selectedZone.shippingCost,
            });
        }
    };
    
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl text-center">
                        ¿A dónde quieres enviar?
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        Los regalos y las opciones de envío podrían variar según la ciudad de entrega.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div>
                        <Label htmlFor="state">Estado <span className="text-destructive">*</span></Label>
                        <Input id="state" value="Jalisco" disabled className="mt-1 bg-muted/50" />
                    </div>
                    <div>
                        <Label htmlFor="city">Ciudad <span className="text-destructive">*</span></Label>
                         <Select
                            value={selectedLocality}
                            onValueChange={setSelectedLocality}
                        >
                            <SelectTrigger className="w-full mt-1">
                                <SelectValue placeholder="Selecciona una ciudad" />
                            </SelectTrigger>
                            <SelectContent>
                                {localities.map(zone => (
                                    <SelectItem key={zone.postalCode} value={zone.locality}>
                                        {zone.locality}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleConfirm} className="w-full">
                        Confirmar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

