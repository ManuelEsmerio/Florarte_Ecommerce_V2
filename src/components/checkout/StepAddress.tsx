
// src/components/checkout/StepAddress.tsx
import { useState, useEffect, useCallback } from 'react';
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AddressModal } from '@/components/AddressModal';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { useAuth } from '@/context/AuthContext';
import { MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Address } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const GoogleMapEmbed = ({ address }: { address: Address }) => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return (
      <div className="aspect-video w-full bg-muted flex items-center justify-center text-center text-sm text-muted-foreground p-4">
        La clave de API de Google Maps no está configurada.
      </div>
    );
  }
  const fullAddress = `${address.streetName} ${address.streetNumber}, ${address.neighborhood}, ${address.city}, ${address.state}`;
  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(fullAddress)}`;

  return (
    <iframe
      width="100%"
      height="250"
      className="rounded-md border"
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
      src={embedUrl}
    ></iframe>
  );
};


interface StepAddressProps {
  onComplete: () => void;
  isCompleted: boolean;
  disabled: boolean;
}

export function StepAddress({ onComplete, isCompleted, disabled }: StepAddressProps) {
  const { control, watch, setValue, trigger } = useFormContext<CheckoutFormValues>();
  const { user, shippingZones, addAddress, updateAddress, deleteAddress, loading: authLoading } = useAuth();
  const { selectedCity, setShippingCost } = useCart();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const addressId = watch('addressId');
  const selectedAddress = user?.addresses?.find(a => a.id === addressId);

  useEffect(() => {
    if (selectedAddress && shippingZones.length > 0) {
        const zone = shippingZones.find(z => z.postalCode === selectedAddress.postalCode);
        if (zone) {
            setShippingCost(zone.shippingCost);
        } else {
            setShippingCost(null); // No hay cobertura
        }
    }
  }, [selectedAddress, shippingZones, setShippingCost]);

  const handleAddressSelect = useCallback((address: Address) => {
    setValue('addressId', address.id, { shouldValidate: true });
    setIsModalOpen(false);
  }, [setValue]);

  const handleSaveAddress = async (address: Address) => {
    setIsSaving(true);

    const zone = shippingZones.find(z => z.postalCode === address.postalCode);
    if (!zone) {
        toast({
            title: 'Sin cobertura',
            description: 'Lo sentimos, no tenemos cobertura de envío para este código postal.',
            variant: 'destructive',
        });
        setIsSaving(false);
        return false;
    }
    
    setShippingCost(zone.shippingCost);
    
    const action = address.id ? updateAddress : addAddress;
    if (action) {
        const result = await action(address);
        if(result.success && result.data?.addresses) {
            toast({ title: address.id ? "Dirección actualizada" : "Dirección guardada"});
            if (!address.id) {
                const newAddress = result.data.addresses.at(-1);
                if (newAddress) setValue('addressId', newAddress.id, {shouldValidate: true});
            }
            setIsModalOpen(false);
            setIsSaving(false);
            return true;
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive'});
            setIsSaving(false);
            return false;
        }
    }
    setIsSaving(false);
    return false;
  };
  
  const handleDeleteAddress = async (id: number) => {
    if (deleteAddress) await deleteAddress(id);
    if(addressId === id) setValue('addressId', 0, { shouldValidate: true });
  }

  const handleNext = async () => {
    const isValid = await trigger('addressId');
    if (isValid && selectedAddress) {
      onComplete();
    } else {
        toast({
            title: 'Dirección Requerida',
            description: 'Por favor, selecciona o agrega una dirección de envío para continuar.',
            variant: 'destructive',
        });
    }
  };

  const hasCoverage = selectedAddress && shippingCost !== null;

  return (
    <AccordionItem value="step-2" className="border-none">
      <Card>
        <AccordionTrigger disabled={disabled} className={cn("text-lg font-semibold p-6", isCompleted && "text-green-600")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg">2</div>
            Elige a quién enviarlo
          </div>
        </AccordionTrigger>
        <AccordionContent className="p-6 pt-0">
          <Card className="mt-2">
            <CardContent className="p-4 space-y-4">
              {authLoading ? (
                  <Skeleton className="h-24 w-full" />
              ) : selectedAddress ? (
                <>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-bold">{selectedAddress.alias} <span className="font-normal text-muted-foreground capitalize">({selectedAddress.addressType?.replace('-', ' ')})</span></p>
                      <p className="text-muted-foreground">Destinatario: {selectedAddress.recipientName}</p>
                      <p className="text-muted-foreground">{`${selectedAddress.streetName} ${selectedAddress.streetNumber}, ${selectedAddress.neighborhood}, ${selectedAddress.city}`}</p>
                    </div>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>Cambiar</Button>
                </div>
                {shippingCost !== null ? (
                    <Alert variant="default" className="border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/50 dark:text-green-300">
                        <CheckCircle className="h-4 w-4 !text-green-500" />
                        <AlertTitle>¡Con Cobertura!</AlertTitle>
                        <AlertDescription>
                            El costo de envío a esta dirección es de <span className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(shippingCost)}.</span>
                        </AlertDescription>
                    </Alert>
                ) : (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Sin Cobertura</AlertTitle>
                        <AlertDescription>
                            Lo sentimos, no tenemos cobertura de envío para el código postal {selectedAddress.postalCode}.
                        </AlertDescription>
                    </Alert>
                )}
                {hasCoverage && <GoogleMapEmbed address={selectedAddress} />}
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground mb-4">No has seleccionado una dirección de envío.</p>
                  <Button type="button" variant="secondary" onClick={() => setIsModalOpen(true)}>Seleccionar o Agregar Dirección</Button>
                </div>
              )}
            </CardContent>
          </Card>
           <div className="flex justify-end mt-6">
                <Button type="button" onClick={handleNext} disabled={!hasCoverage}>Siguiente</Button>
            </div>
        </AccordionContent>
      </Card>
      <AddressModal 
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        addresses={user?.addresses || []}
        onAddressSelect={handleAddressSelect}
        selectedAddressId={addressId}
        onSaveAddress={handleSaveAddress}
        onDeleteAddress={handleDeleteAddress}
        isSaving={isSaving}
      />
    </AccordionItem>
  );
}
