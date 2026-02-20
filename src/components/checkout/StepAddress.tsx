
// src/components/checkout/StepAddress.tsx
import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AddressModal } from '@/components/AddressModal';
import { useFormContext } from 'react-hook-form';
import { CheckoutFormValues } from '@/app/checkout/page';
import { useAuth } from '@/context/AuthContext';
import { MapPin, AlertCircle, CheckCircle, Home, ArrowRight, Map } from 'lucide-react';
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
      <div className="aspect-video w-full bg-muted/30 rounded-3xl flex items-center justify-center text-center text-xs font-bold uppercase tracking-widest text-muted-foreground/40 p-8 border border-dashed border-border/50">
        Vista de mapa disponible en producción
      </div>
    );
  }
  const fullAddress = `${address.streetName} ${address.streetNumber}, ${address.neighborhood}, ${address.city}, ${address.state}`;
  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(fullAddress)}`;

  return (
    <div className="rounded-[2rem] overflow-hidden border border-border/50 shadow-inner">
        <iframe
            width="100%"
            height="300"
            className="w-full"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={embedUrl}
        ></iframe>
    </div>
  );
};

interface StepAddressProps {
  isActive: boolean;
  setActiveStep: (step: number) => void;
  setShippingCost: (cost: number | null) => void;
  disabled?: boolean;
}

export function StepAddress({ isActive, setActiveStep, setShippingCost, disabled = false }: StepAddressProps) {
  const { watch, setValue, trigger } = useFormContext<CheckoutFormValues>();
  const { user, shippingZones, addAddress, updateAddress, deleteAddress, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const addressId = watch('addressId');
  const selectedAddress = user?.addresses?.find(a => a.id === addressId);
  const currentZone = selectedAddress ? shippingZones.find(z => z.postalCode === selectedAddress.postalCode) : null;
  const shippingCost = currentZone?.shippingCost ?? null;
  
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
    const action = address.id && address.id > 0 ? updateAddress : addAddress;
    if (action) {
      const result = await action(address);
      if (result.success && result.data?.addresses) {
        if (!address.id || address.id === 0) {
          const newAddress = result.data.addresses.at(-1);
          if (newAddress) setValue('addressId', newAddress.id, { shouldValidate: true });
        }
        setIsModalOpen(false);
        setIsSaving(false);
        return true;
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
    }
  };

  return (
    <Card className={cn(
        "rounded-[2rem] border-border/50 shadow-sm overflow-hidden transition-all duration-300", 
        disabled && "opacity-50 pointer-events-none",
        isActive ? "ring-2 ring-primary/20 shadow-xl" : ""
    )}>
      <CardHeader 
        className={cn("flex-row justify-between items-center p-6 md:p-8", !isActive && "cursor-pointer")} 
        onClick={() => !isActive && isCompleted && setActiveStep(2)}
      >
        <div className="flex items-center gap-4">
          <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center text-lg transition-all", 
              isCompleted ? "bg-green-500/10 text-green-600" : "bg-primary/10 text-primary",
              isActive && !isCompleted && "bg-primary text-white"
          )}>
            {isCompleted ? <CheckCircle className="w-6 h-6"/> : <MapPin className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-xl font-bold font-headline">Elige a quién enviarlo</h3>
            {!isActive && isCompleted && (
                <p className="text-sm font-medium text-muted-foreground mt-0.5 tracking-tight truncate max-w-[200px] md:max-w-md">
                    {selectedAddress?.alias}: {selectedAddress?.streetName} {selectedAddress?.streetNumber}
                </p>
            )}
          </div>
        </div>
        {!isActive && isCompleted && (
            <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-primary font-bold text-xs uppercase tracking-widest"
                onClick={(e) => { e.stopPropagation(); setActiveStep(2); }}
            >
                Cambiar
            </Button>
        )}
      </CardHeader>
      
      {isActive && (
        <CardContent className="p-6 md:p-8 pt-0 space-y-8 animate-in fade-in slide-in-from-top-2 duration-500">
          {authLoading ? (
            <Skeleton className="h-32 w-full rounded-3xl" />
          ) : selectedAddress ? (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 p-6 bg-muted/30 border border-border/50 rounded-[2rem] group transition-all hover:bg-muted/40">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center shadow-sm">
                    <Home className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-sm">
                    <p className="font-bold text-lg">{selectedAddress.alias}</p>
                    <div className="text-muted-foreground mt-2 space-y-1 font-medium leading-relaxed">
                      <p className="text-foreground">Recibe: <span className="font-bold">{selectedAddress.recipientName}</span></p>
                      <p>{`${selectedAddress.streetName} ${selectedAddress.streetNumber}, ${selectedAddress.neighborhood}`}</p>
                      <p>{`${selectedAddress.city}, CP ${selectedAddress.postalCode}`}</p>
                      <p>Tel: {selectedAddress.phone}</p>
                    </div>
                  </div>
                </div>
                <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full text-primary hover:bg-primary/10"
                    onClick={() => setIsModalOpen(true)}
                >
                    <ArrowRight className="w-5 h-5" />
                </Button>
              </div>

              {shippingCost === null ? (
                <Alert variant="destructive" className="rounded-2xl border-2 border-destructive/20 bg-destructive/5">
                  <AlertCircle className="h-5 w-5" />
                  <AlertTitle className="font-bold">Sin Cobertura de Envío</AlertTitle>
                  <AlertDescription className="text-xs font-medium mt-1">Lo sentimos, no tenemos servicio en el código postal {selectedAddress.postalCode}. Elige otra dirección.</AlertDescription>
                </Alert>
              ) : (
                <GoogleMapEmbed address={selectedAddress} />
              )}

              <Button 
                type="button" 
                variant="outline" 
                className="w-full h-12 rounded-xl border-dashed border-2 border-primary/30 text-primary font-bold text-xs uppercase tracking-widest hover:bg-primary/5 hover:border-primary transition-all" 
                onClick={() => setIsModalOpen(true)}
              >
                Usar otra dirección de mi lista
              </Button>
            </div>
          ) : (
            <div className="text-center py-10 px-6 border-2 border-dashed border-border/50 rounded-[2rem] bg-muted/10">
              <Map className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6">No has seleccionado una ubicación</p>
              <Button 
                type="button" 
                className="rounded-2xl h-14 px-8 font-bold text-base shadow-lg shadow-primary/20 bg-primary hover:bg-[#E6286B]" 
                onClick={() => setIsModalOpen(true)}
              >
                Seleccionar o Agregar Dirección
              </Button>
            </div>
          )}
          
          <div className="flex justify-end pt-2">
            <Button 
                type="button" 
                onClick={handleNext} 
                disabled={!selectedAddress || shippingCost === null}
                className="h-14 px-10 rounded-2xl font-bold next-step-btn shadow-lg shadow-primary/20 gap-2 transition-all active:scale-95 bg-primary hover:bg-[#E6286B]"
            >
                Continuar
                <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </CardContent>
      ) : isCompleted ? (
        <CardContent className="p-6 md:p-8 pt-0">
           <div className="flex items-start gap-4 p-5 bg-muted/20 rounded-2xl border border-border/50">
                <Home className="w-5 h-5 text-primary mt-1 shrink-0" />
                <div className="text-sm">
                  <p className="font-bold">{selectedAddress?.recipientName}</p>
                  <p className="text-muted-foreground font-medium text-xs mt-1">{`${selectedAddress?.streetName} ${selectedAddress?.streetNumber}, ${selectedAddress?.neighborhood}, ${selectedAddress?.city}`}</p>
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
