
'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff } from 'lucide-react';
import type { User } from '@/lib/definitions';

const generatePassword = (length = 12) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let password = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        password += charset.charAt(Math.floor(Math.random() * n));
    }
    return password;
};


interface CustomerFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (data: any, originalEmail?: string) => void;
  user: User | null;
  isSaving: boolean;
}

export function CustomerForm({
  isOpen,
  onOpenChange,
  onSave,
  user,
  isSaving,
}: CustomerFormProps) {
  const isEditing = !!user;
  const [showPassword, setShowPassword] = useState(false);
  
  const customerSchema = z.object({
    name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
    email: z.string().email('Debe ser un correo electrónico válido.'),
    phone: z.string().optional().or(z.literal('')).refine(val => !val || /^\d{10}$/.test(val), {
        message: 'El teléfono debe ser un número de 10 dígitos.',
    }),
    role: z.enum(['customer', 'admin', 'delivery'], {
      required_error: 'Debes seleccionar un rol.',
    }),
    password: z.string().optional(),
    generatePassword: z.boolean().optional(),
  }).superRefine((data, ctx) => {
    if (!isEditing && !data.password && !data.generatePassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'La contraseña es requerida o debe generarse una.',
            path: ['password'],
        });
    }
    if (data.password && data.password.length > 0 && data.password.length < 6) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'La contraseña debe tener al menos 6 caracteres.',
            path: ['password'],
        });
    }
  });
  
  type CustomerFormValues = z.infer<typeof customerSchema>;
  
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
        name: '',
        email: '',
        phone: '',
        role: 'customer',
        password: '',
        generatePassword: false,
    }
  });
  
  const { watch, setValue, reset } = form;
  const generatePasswordFlag = watch('generatePassword');

  useEffect(() => {
    if (isOpen) {
        if (user) { // Editing
            reset({
                name: user.name,
                email: user.email,
                phone: user.phone || '',
                role: user.role,
                password: '',
                generatePassword: false,
            });
        } else { // Creating
            const newPassword = generatePassword();
            reset({
                name: '',
                email: '',
                phone: '',
                role: 'customer',
                password: newPassword,
                generatePassword: true,
            });
        }
    }
  }, [user, isOpen, reset]);
  
  useEffect(() => {
    if (!isEditing) {
        if (generatePasswordFlag) {
            const newPassword = generatePassword();
            setValue('password', newPassword, { shouldValidate: true });
        } else {
            setValue('password', '', { shouldValidate: true });
        }
    }
  }, [generatePasswordFlag, setValue, isEditing]);

  const onSubmit = (data: CustomerFormValues) => {
    onSave(data, user?.email);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {isEditing ? 'Editar Usuario' : 'Crear Usuario'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modifica los detalles del usuario. Deja la contraseña en blanco para no cambiarla.'
              : 'Completa el formulario para crear un nuevo usuario.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto overflow-x-hidden px-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre Completo</FormLabel>
                  <FormControl>
                    <Input placeholder="Juan Pérez" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Correo Electrónico</FormLabel>
                        <FormControl>
                            <Input type="email" placeholder="cliente@ejemplo.com" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Teléfono</FormLabel>
                        <FormControl>
                            <Input type="tel" placeholder="3312345678" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
            </div>
            <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <div className="relative">
                      <FormControl>
                          <Input
                            type={showPassword || generatePasswordFlag ? 'text' : 'password'}
                            {...field}
                            readOnly={generatePasswordFlag && !isEditing}
                            disabled={generatePasswordFlag && !isEditing && isEditing}
                          />
                      </FormControl>
                      <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword || generatePasswordFlag ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                     <FormMessage />
                    <FormDescription>
                       {isEditing ? 'Déjalo en blanco si no quieres cambiarla.' : ''}
                    </FormDescription>
                  </FormItem>
                )}
            />
            {!isEditing && (
              <FormField
                  control={form.control}
                  name="generatePassword"
                  render={({ field }) => (
                      <FormItem className="flex items-center space-x-2">
                      <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal !mt-0">Generar contraseña segura</FormLabel>
                      </FormItem>
                  )}
              />
            )}
             <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Rol</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona un rol" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="customer">Cliente</SelectItem>
                            <SelectItem value="admin">Administrador</SelectItem>
                            <SelectItem value="delivery">Repartidor</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <DialogFooter className="pt-4 sticky bottom-0 bg-background/95 py-3 -mx-6 px-6">
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSaving}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" loading={isSaving}>Guardar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
