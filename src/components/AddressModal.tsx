
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AddressForm } from './AddressForm';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { PlusCircle, Edit, Trash2, Search, ArrowLeft, Copy } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { cn } from '@/lib/utils';
import { Card } from './ui/card';
import { Input } from './ui/input';
import type { Address } from '@/lib/definitions';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface AddressModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onAddressSelect: (address: Address) => void;
    onSaveAddress: (address: Omit<Address, 'id'> | Address) => Promise<boolean>;
    onDeleteAddress: (addressId: number) => Promise<void>;
    selectedAddressId?: number;
    addresses: Address[];
    isSaving: boolean;
    addressToEdit?: Address | null;
}

export function AddressModal({
    isOpen,
    onOpenChange,
    onAddressSelect,
    onSaveAddress,
    onDeleteAddress,
    selectedAddressId,
    addresses,
    isSaving,
    addressToEdit: initialAddressToEdit,
}: AddressModalProps) {
    const [view, setView] = useState<'list' | 'form'>('list');
    const [addressToEdit, setAddressToEdit] = useState<Address | null>(initialAddressToEdit || null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAddresses = useMemo(() => {
        if (!searchTerm) return addresses;
        const lowercasedTerm = searchTerm.toLowerCase();
        return addresses.filter(addr => 
            addr.alias.toLowerCase().includes(lowercasedTerm) ||
            addr.recipientName.toLowerCase().includes(lowercasedTerm) ||
            addr.streetName.toLowerCase().includes(lowercasedTerm)
        );
    }, [addresses, searchTerm]);
    
    const handleDuplicateAndEdit = (address: Address) => {
        setAddressToEdit({
            ...address,
            id: 0, // Indicate it's a new address
            recipientName: '',
            phone: '',
            alias: `${address.alias} (Copia)`
        });
        setView('form');
    }

    const handleEdit = (address: Address) => {
        setAddressToEdit(address);
        setView('form');
    };
    
    const handleDelete = async (addressId: number) => {
        await onDeleteAddress(addressId);
    };

    const handleAddNew = () => {
        setAddressToEdit(null);
        setView('form');
    }
    
    const handleBackToList = () => {
        setView('list');
        setAddressToEdit(null);
    }
    
    const handleSave = async (address: Address) => {
      const success = await onSaveAddress(address);
      if (success && view === 'form') {
        setView('list');
      }
      return success;
    }

    useEffect(() => {
        if (isOpen) {
            if (initialAddressToEdit) {
                setAddressToEdit(initialAddressToEdit);
                setView('form');
            } else if (addresses.length === 0) {
                setView('form');
            } else {
                setView('list');
            }
            setSearchTerm('');
        }
    }, [isOpen, addresses.length, initialAddressToEdit]);


    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    {view === 'form' && addresses.length > 0 && (
                        <Button variant="ghost" size="sm" onClick={handleBackToList} className="absolute left-4 top-4 text-muted-foreground">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver
                        </Button>
                    )}
                    <DialogTitle className="text-center font-headline text-2xl">
                        {view === 'form' ? (addressToEdit ? 'Editar Dirección' : 'Nueva Dirección') : 'Seleccionar Dirección'}
                    </DialogTitle>
                     <DialogDescription className="text-center">
                        {view === 'form' ? 'Completa la información para guardar la dirección.' : 'Elige una dirección de envío o agrega una nueva.'}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 max-h-[70vh] overflow-y-auto px-1">
                    {view === 'form' ? (
                        <AddressForm 
                            addressToEdit={addressToEdit}
                            onSave={handleSave}
                            onCancel={handleBackToList}
                            isSaving={isSaving}
                        />
                    ) : (
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Buscar por alias, destinatario, calle..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <RadioGroup
                                value={selectedAddressId?.toString()}
                                onValueChange={(val) => {
                                    const selected = addresses.find(a => a.id === Number(val));
                                    if(selected) onAddressSelect(selected);
                                }}
                            >
                                {filteredAddresses?.map(address => (
                                     <Label htmlFor={`modal-addr-${address.id}`} key={address.id} className="block">
                                        <Card className={cn(
                                            "p-4 flex justify-between items-start gap-4 transition-all cursor-pointer",
                                            selectedAddressId === address.id && "border-primary ring-2 ring-primary"
                                        )}>
                                            <div className="flex items-start gap-4 flex-1">
                                                <RadioGroupItem value={String(address.id)} id={`modal-addr-${address.id}`} className="mt-1" />
                                                <div className="text-sm">
                                                    <p className="font-bold">{address.alias} <span className="font-normal text-muted-foreground capitalize">({address.addressType ? address.addressType.replace('-', ' ') : ''})</span></p>
                                                    <div className="text-muted-foreground mt-1 space-y-0.5">
                                                        <p>Destinatario: {address.recipientName}</p>
                                                        <p>{`${address.streetName} ${address.streetNumber}${address.interiorNumber ? `, int. ${address.interiorNumber}` : ''}`}</p>
                                                        <p>{`${address.neighborhood}, ${address.city}, ${address.state} ${address.postalCode}`}</p>
                                                        <p>Tel: {address.phone}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className='flex flex-col gap-1'>
                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.preventDefault(); handleEdit(address); }}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button type="button" variant="ghost" size="icon" className="text-destructive hover:bg-destructive hover:text-destructive-foreground h-8 w-8" onClick={(e) => e.stopPropagation()}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>¿Eliminar esta dirección?</AlertDialogTitle>
                                                            <AlertDialogDescription>Esta acción es permanente. La dirección "{address.alias}" será eliminada.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(address.id)} className="bg-destructive hover:bg-destructive/90">Eliminar</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                                <TooltipProvider>
                                                  <Tooltip>
                                                    <TooltipTrigger asChild>
                                                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.preventDefault(); handleDuplicateAndEdit(address); }}>
                                                          <Copy className="h-4 w-4" />
                                                      </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                      <p>Duplicar y editar como nueva</p>
                                                    </TooltipContent>
                                                  </Tooltip>
                                                </TooltipProvider>
                                            </div>
                                        </Card>
                                     </Label>
                                ))}
                            </RadioGroup>
                             <Button variant="outline" className="w-full" onClick={handleAddNew}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Agregar Nueva Dirección
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
