
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import type { Address } from '@/lib/definitions';

const addressFormSchema = z.object({
  id: z.number().optional(),
  alias: z.string().min(3, 'El alias de la dirección es requerido.'),
  recipientName: z.string().min(3, 'El nombre del destinatario es requerido.'),
  recipient_phone: z.string().min(10, 'El teléfono debe tener al menos 10 dígitos.').max(10, 'El teléfono debe tener 10 dígitos.'),
  streetName: z.string().min(3, 'El nombre de la calle es requerido.'),
  streetNumber: z.string().min(1, 'El número exterior es requerido.'),
  interiorNumber: z.string().optional(),
  neighborhood: z.string().min(3, 'La colonia es requerida.'),
  city: z.string().min(3, 'La ciudad es requerida.'),
  state: z.string().min(3, 'El estado es requerido.'),
  postalCode: z.string().min(5, 'El código postal es requerido.'),
  addressType: z.enum([
      'casa', 'hotel', 'restaurante', 'oficina', 'hospital', 'capilla-funeral', 'escuela-universidad', 'banco', 'departamento', 'otro'
    ], { required_error: 'Debes seleccionar un tipo de domicilio.' }),
  reference_notes: z.string().optional(),
});

type AddressFormValues = z.infer<typeof addressFormSchema>;

interface AddressFormProps {
  addressToEdit?: Address | null;
  onSave: (address: Address) => Promise<boolean>;
  onCancel: () => void;
  isSaving: boolean;
}

export function AddressForm({ addressToEdit, onSave, onCancel, isSaving }: AddressFormProps) {
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
        alias: '',
        recipientName: '',
        recipient_phone: '',
        streetName: '',
        streetNumber: '',
        interiorNumber: '',
        neighborhood: '',
        city: 'Tequila',
        state: 'Jalisco',
        postalCode: '',
        addressType: 'casa',
        reference_notes: '',
    }
  });

  useEffect(() => {
    if (addressToEdit) {
      form.reset({
        ...addressToEdit,
        recipient_phone: addressToEdit.phone, // Map phone to recipient_phone
        interiorNumber: addressToEdit.interiorNumber || '',
        reference_notes: addressToEdit.reference_notes || '',
      });
    } else {
      form.reset({
        id: undefined,
        alias: '',
        recipientName: '',
        recipient_phone: '',
        streetName: '',
        streetNumber: '',
        interiorNumber: '',
        neighborhood: '',
        city: 'Tequila',
        state: 'Jalisco',
        postalCode: '',
        addressType: 'casa',
        reference_notes: '',
      });
    }
  }, [addressToEdit, form]);

  const onSubmit = async (data: AddressFormValues) => {
    const finalData = { ...data, id: addressToEdit?.id ?? 0, phone: data.recipient_phone };
    await onSave(finalData as Address);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="alias"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Identificador de la dirección <span className="text-destructive">*</span></FormLabel>
              <FormControl>
                <Input placeholder="Ej: Casa, Oficina de Mamá" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="recipientName"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nombre del destinatario <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                    <Input placeholder="Nombre y Apellido" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="recipient_phone"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Teléfono del destinatario <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                    <Input placeholder="Número a 10 dígitos" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <FormField
                control={form.control}
                name="streetName"
                render={({ field }) => (
                    <FormItem className="md:col-span-2">
                    <FormLabel>Calle <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="streetNumber"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Número Ext. <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <FormField
                control={form.control}
                name="interiorNumber"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Número Int. (Opcional)</FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="neighborhood"
                render={({ field }) => (
                    <FormItem className="md:col-span-2">
                    <FormLabel>Colonia <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Ciudad <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Estado <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Código Postal <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                        <Input {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="addressType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Tipo de domicilio <span className="text-destructive">*</span></FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona una opción" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="casa">Casa</SelectItem>
                            <SelectItem value="hotel">Hotel</SelectItem>
                            <SelectItem value="restaurante">Restaurante</SelectItem>
                            <SelectItem value="oficina">Oficina</SelectItem>
                            <SelectItem value="hospital">Hospital</SelectItem>
                            <SelectItem value="capilla-funeral">Capilla Funeral</SelectItem>
                            <SelectItem value="escuela-universidad">Escuela o Universidad</SelectItem>
                            <SelectItem value="banco">Banco</SelectItem>
                            <SelectItem value="departamento">Departamento</SelectItem>
                            <SelectItem value="otro">Otro</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
          control={form.control}
          name="reference_notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Referencias del domicilio</FormLabel>
              <FormControl>
                <Textarea placeholder="Ej: Casa color azul con portón negro, entre calle X y calle Y." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <p className="text-sm text-destructive">Si la información es incorrecta, no podemos garantizar la entrega.</p>
       
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isSaving}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSaving}>Guardar Dirección</Button>
        </div>
      </form>
    </Form>
  );
}
