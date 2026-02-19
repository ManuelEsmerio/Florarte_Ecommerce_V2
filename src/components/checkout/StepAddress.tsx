// src/components/checkout/StepAddress.tsx
import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AddressModal } from '@/components/AddressModal';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { useAuth } from '@/context/AuthContext';
import { MapPin, AlertCircle, CheckCircle, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Address } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
  isActive: boolean;
  setActiveStep: (step: number) => void;
  setShippingCost: (cost: number | null) => void;
  disabled?: boolean;
}

export function StepAddress({ isActive, setActiveStep, setShippingCost, disabled = false }: StepAddressProps) {
  const { control, watch, setValue, trigger } = useFormContext<CheckoutFormValues>();
  const { user, shippingZones, addAddress, updateAddress, deleteAddress, loading: authLoading } = useAuth();
  const { selectedCity } = useCart();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const addressId = watch('addressId');
  const selectedAddress = user?.addresses?.find(a => a.id === addressId);
  const shippingCost = selectedAddress ? shippingZones.find(z => z.postalCode === selectedAddress.postalCode)?.shippingCost ?? null : null;
  const isCompleted = !!selectedAddress && shippingCost !== null;

  useEffect(() => {
    if (selectedAddress) {
      const zone = shippingZones.find(z => z.postalCode === selectedAddress.postalCode);
      setShippingCost(zone ? zone.shippingCost : null);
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
      toast({ title: 'Sin cobertura', description: 'Lo sentimos, no tenemos cobertura para este código postal.', variant: 'destructive' });
      setIsSaving(false);
      return false;
    }
    setShippingCost(zone.shippingCost);
    const action = address.id ? updateAddress : addAddress;
    if (action) {
      const result = await action(address);
      if (result.success && result.data?.addresses) {
        toast({ title: address.id ? "Dirección actualizada" : "Dirección guardada" });
        if (!address.id) {
          const newAddress = result.data.addresses.at(-1);
          if (newAddress) setValue('addressId', newAddress.id, { shouldValidate: true });
        }
        setIsModalOpen(false);
        setIsSaving(false);
        return true;
      } else {
        toast({ title: 'Error', description: result.message, variant: 'destructive' });
      }
    }
    setIsSaving(false);
    return false;
  };

  const handleDeleteAddress = async (id: number) => {
    if (deleteAddress) await deleteAddress(id);
    if (addressId === id) setValue('addressId', 0, { shouldValidate: true });
  }

  const handleNext = async () => {
    const isValid = await trigger('addressId');
    if (isValid && selectedAddress) {
      setActiveStep(3);
    } else {
      toast({ title: 'Dirección Requerida', description: 'Por favor, selecciona o agrega una dirección de envío.', variant: 'destructive' });
    }
  };

  return (
    <Card className={cn(disabled && "opacity-50 pointer-events-none")}>
      <CardHeader className={cn("flex-row justify-between items-center", !isActive && "cursor-pointer")} onClick={() => !isActive && isCompleted && setActiveStep(2)}>
        <div className="flex items-center gap-4">
          <div className={cn("w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg transition-colors", isCompleted && "bg-green-600")}>
            {isCompleted ? <CheckCircle className="w-5 h-5"/> : 2}
          </div>
          <h3 className="text-lg font-semibold">Elige a quién enviarlo</h3>
        </div>
        {!isActive && isCompleted && <Button type="button" variant="link" onClick={(e) => { e.stopPropagation(); setActiveStep(2); }}>Cambiar</Button>}
      </CardHeader>
      
      {isActive ? (
        <CardContent className="space-y-4">
          {authLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : selectedAddress ? (
            <>
              <div className="flex items-start justify-between gap-4 p-4 border rounded-lg">
                <div className="flex items-start gap-4">
                  <Home className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-bold">{selectedAddress.alias}</p>
                    <div className="text-muted-foreground mt-1 space-y-0.5">
                      <p>Destinatario: {selectedAddress.recipientName}</p>
                      <p>{`${selectedAddress.streetName} ${selectedAddress.streetNumber}, ${selectedAddress.neighborhood}, ${selectedAddress.city}`}</p>
                      <p>Tel: {selectedAddress.phone}</p>
                    </div>
                  </div>
                </div>
              </div>
              <Button type="button" variant="outline" className="w-full" onClick={() => setIsModalOpen(true)}>Seleccionar otra dirección</Button>
              {shippingCost === null ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Sin Cobertura</AlertTitle>
                  <AlertDescription>No tenemos cobertura de envío para el código postal {selectedAddress.postalCode}.</AlertDescription>
                </Alert>
              ) : (
                <GoogleMapEmbed address={selectedAddress} />
              )}
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground mb-4">No has seleccionado una dirección.</p>
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(true)}>Seleccionar o Agregar Dirección</Button>
            </div>
          )}
          <div className="flex justify-end mt-6">
            <Button type="button" onClick={handleNext} disabled={!selectedAddress || shippingCost === null}>Siguiente</Button>
          </div>
        </CardContent>
      ) : isCompleted ? (
        <CardContent>
           <div className="flex items-start justify-between gap-4">
             <div className="flex items-start gap-4">
                <Home className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-bold">{selectedAddress?.recipientName}</p>
                  <div className="text-muted-foreground mt-1 space-y-0.5">
                    <p>{`${selectedAddress?.streetName} ${selectedAddress?.streetNumber}, ${selectedAddress?.neighborhood}`}</p>
                    <p>{`${selectedAddress?.city}, ${selectedAddress?.state}, ${selectedAddress?.postalCode}`}</p>
                    <p>Tel: {selectedAddress?.phone}</p>
                  </div>
                </div>
            </div>
          </div>
        </CardContent>
      ) : null}
      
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
    </Card>
  );
}
