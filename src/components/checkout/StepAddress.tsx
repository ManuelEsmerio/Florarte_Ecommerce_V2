
// src/components/checkout/StepAddress.tsx
import { useState, useEffect } from 'react';
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AddressModal } from '@/components/AddressModal';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { useAuth } from '@/context/AuthContext';
import { MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Address } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

interface StepAddressProps {
  onComplete: () => void;
  isCompleted: boolean;
  disabled: boolean;
}

export function StepAddress({ onComplete, isCompleted, disabled }: StepAddressProps) {
  const { control, watch, setValue, trigger } = useFormContext<CheckoutFormValues>();
  const { user, addAddress, updateAddress, deleteAddress } = useAuth();
  const { selectedCity, setShippingCost } = useCart();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const addressId = watch('addressId');
  const selectedAddress = user?.addresses?.find(a => a.id === addressId);

  useEffect(() => {
    if (selectedCity && setShippingCost) {
        setShippingCost(selectedCity.shippingCost);
    }
  }, [selectedCity, setShippingCost]);

  const handleAddressSelect = (address: Address) => {
    setValue('addressId', address.id, { shouldValidate: true });
    setIsModalOpen(false);
  };

  const handleSaveAddress = async (address: Address) => {
    setIsSaving(true);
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
    if (isValid) {
      onComplete();
    } else {
        toast({
            title: 'Dirección Requerida',
            description: 'Por favor, selecciona o agrega una dirección de envío para continuar.',
            variant: 'destructive',
        });
    }
  };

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
            <CardContent className="p-4">
              {selectedAddress ? (
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-bold">{selectedAddress.alias} <span className="font-normal text-muted-foreground capitalize">({selectedAddress.addressType?.replace('-', ' ')})</span></p>
                      <p className="text-muted-foreground">Destinatario: {selectedAddress.recipientName}</p>
                      <p className="text-muted-foreground">{`${selectedAddress.streetName} ${selectedAddress.streetNumber}, ${selectedAddress.neighborhood}, ${selectedCity?.locality || selectedAddress.city}`}</p>
                    </div>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>Cambiar</Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground mb-4">No has seleccionado una dirección de envío.</p>
                  <Button type="button" variant="secondary" onClick={() => setIsModalOpen(true)}>Seleccionar o Agregar Dirección</Button>
                </div>
              )}
            </CardContent>
          </Card>
           <div className="flex justify-end mt-6">
                <Button type="button" onClick={handleNext}>Siguiente</Button>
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
