
'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import type { User, Address } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Gem, Mail, Phone, Calendar, Home } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CustomerDetailModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  user: User;
}

const DetailRow = ({ label, value, icon }: { label: string; value: React.ReactNode, icon: React.ReactNode }) => {
    if (!value) return null;
    return (
        <div className="flex items-start text-sm">
            <dt className="flex-shrink-0 text-muted-foreground w-8 mt-0.5">{icon}</dt>
            <dd className="text-foreground flex-1">
                <span className='font-semibold'>{label}:</span>{' '}
                {value}
            </dd>
        </div>
    )
};

export function CustomerDetailModal({
  isOpen,
  onOpenChange,
  user,
}: CustomerDetailModalProps) {
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Detalles del Cliente</DialogTitle>
          <DialogDescription>
            Información completa del usuario.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 border-b">
                <Avatar className="h-24 w-24">
                    <AvatarImage src={user.profilePic || undefined} alt={user.name} />
                    <AvatarFallback className="text-3xl">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left">
                    <h2 className="text-2xl font-bold">{user.name}</h2>
                    <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
                        <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                        <Badge variant={user.is_deleted ? 'destructive' : 'success'}>
                            {user.is_deleted ? 'Eliminado' : 'Activo'}
                        </Badge>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 p-4">
                <dl className="space-y-4">
                     <DetailRow label="Correo" icon={<Mail className="w-4 h-4" />} value={user.email} />
                     <DetailRow label="Teléfono" icon={<Phone className="w-4 h-4" />} value={user.phone || 'N/A'} />
                </dl>
                 <dl className="space-y-4">
                     <DetailRow label="Puntos de Lealtad" icon={<Gem className="w-4 h-4" />} value={<span className="font-bold text-blue-500">{user.loyalty_points || 0}</span>} />
                     {user.created_at && <DetailRow label="Miembro desde" icon={<Calendar className="w-4 h-4" />} value={format(new Date(user.created_at), 'dd MMM, yyyy', { locale: es })} />}
                </dl>
            </div>
            
            {user.addresses && user.addresses.length > 0 && (
                 <div className="p-4 pt-0">
                    <h3 className="font-bold text-lg mb-2">Direcciones Guardadas</h3>
                    <div className="space-y-4">
                        {user.addresses.map((address, index) => (
                            <div key={address.id} className="p-4 rounded-md border text-sm bg-muted/50">
                                <div className="flex justify-between items-center">
                                    <p className="font-bold flex items-center gap-2"><Home className="w-4 h-4" /> {address.alias}</p>
                                    <Badge variant="outline" className="capitalize">{address.addressType ? address.addressType.replace('-', ' ') : 'N/A'}</Badge>
                                </div>
                                <div className="text-muted-foreground mt-2 pl-6">
                                    <p><strong>Recibe:</strong> {address.recipientName} ({address.phone})</p>
                                    <p>{`${address.streetName} ${address.streetNumber}${address.interiorNumber ? `, int. ${address.interiorNumber}` : ''}`}</p>
                                    <p>{`${address.neighborhood}, ${address.city}, ${address.state} ${address.postalCode}`}</p>
                                    {address.reference_notes && <p className="text-xs italic mt-1">Ref: {address.reference_notes}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {(!user.addresses || user.addresses.length === 0) && (
                <div className="p-4 text-center text-muted-foreground">
                    <p>Este usuario no tiene direcciones guardadas.</p>
                </div>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
