
'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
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
import { Eye, EyeOff, UserCircle, KeyRound } from 'lucide-react';
import type { User } from '@/lib/definitions';
import { Stepper } from '@/components/ui/stepper';

const generatePassword = (length = 12) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let password = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        password += charset.charAt(Math.floor(Math.random() * n));
    }
    return password;
};

const customerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Debe ser un correo electrónico válido.'),
  phone: z.string()
    .optional()
    .or(z.literal(''))
    .refine(val => !val || /^\d{10}$/.test(val), {
        message: 'El teléfono debe ser un número de 10 dígitos.',
    }),
  role: z.enum(['customer', 'admin', 'delivery'], {
    required_error: 'Debes seleccionar un rol.',
  }),
  password: z.string().optional(),
  generatePassword: z.boolean().optional(),
});

interface CustomerFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (data: any, originalEmail?: string) => void;
  user: User | null;
  isSaving: boolean;
}

const StepperForm = ({ isEditing }: { isEditing: boolean }) => {
    const { control, watch, setValue } = useFormContext<z.infer<typeof customerSchema>>();
    const generatePasswordFlag = watch('generatePassword');
    const [showPassword, setShowPassword] = useState(false);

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

    return (
        <>
            <Stepper.Step index={0}>
                 <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto overflow-x-hidden px-2">
                    <FormField control={control} name="name" render={({ field }) => (<FormItem><FormLabel>Nombre Completo</FormLabel><FormControl><Input placeholder="Juan Pérez" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={control} name="email" render={({ field }) => (<FormItem><FormLabel>Correo Electrónico</FormLabel><FormControl><Input type="email" placeholder="cliente@ejemplo.com" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={control} name="phone" render={({ field }) => (<FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input type="tel" placeholder="3312345678" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    </div>
                </div>
            </Stepper.Step>
            <Stepper.Step index={1}>
                <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto overflow-x-hidden px-2">
                    <FormField control={control} name="password" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Contraseña</FormLabel>
                            <div className="relative">
                            <FormControl>
                                <Input type={showPassword || (generatePasswordFlag && !isEditing) ? 'text' : 'password'} {...field} readOnly={generatePasswordFlag && !isEditing} />
                            </FormControl>
                            <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary" onClick={() => setShowPassword(!showPassword)}><span className="sr-only">Toggle password visibility</span>{showPassword || (generatePasswordFlag && !isEditing) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
                            </div>
                            <FormMessage />
                             <p className="text-sm text-muted-foreground">{isEditing ? 'Déjalo en blanco si no quieres cambiarla.' : ''}</p>
                        </FormItem>
                    )} />
                    {!isEditing && (
                        <FormField control={control} name="generatePassword" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel className="font-normal !mt-0">Generar contraseña segura</FormLabel></FormItem>)} />
                    )}
                    <FormField control={control} name="role" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Rol</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona un rol" /></SelectTrigger></FormControl>
                            <SelectContent><SelectItem value="customer">Cliente</SelectItem><SelectItem value="admin">Administrador</SelectItem><SelectItem value="delivery">Repartidor</SelectItem></SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )} />
                </div>
            </Stepper.Step>
        </>
    );
};

export function CustomerForm({
  isOpen,
  onOpenChange,
  onSave,
  user,
  isSaving,
}: CustomerFormProps) {
  const isEditing = !!user;

  const form = useForm<z.infer<typeof customerSchema>>({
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

  const { reset, handleSubmit, trigger } = form;

  useEffect(() => {
    if (isOpen) {
        if (user) {
            reset({
              name: user.name,
              email: user.email,
              phone: user.phone || '',
              role: user.role,
              password: '',
              generatePassword: false,
            });
        } else {
            const newPassword = generatePassword();
            reset({ name: '', email: '', phone: '', role: 'customer', password: newPassword, generatePassword: true });
        }
    }
  }, [user, isOpen, reset]);

  const onSubmit = (data: z.infer<typeof customerSchema>) => {
    const finalData = { ...data };
    if (!isEditing && !data.password && !data.generatePassword) {
        form.setError('password', { type: 'custom', message: 'La contraseña es requerida o debe generarse una.' });
        return;
    }
    if (data.password && data.password.length > 0 && data.password.length < 6) {
        form.setError('password', { type: 'custom', message: 'La contraseña debe tener al menos 6 caracteres.' });
        return;
    }
    onSave(finalData, user?.email);
  };
  
  const steps = [
    { label: "Información", icon: <UserCircle /> },
    { label: "Acceso y Roles", icon: <KeyRound /> }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open && isSaving) return;
        onOpenChange(open);
    }}>
      <DialogContent className="sm:max-w-xl flex flex-col min-h-0 p-0" onInteractOutside={(e) => {
        if (isSaving) e.preventDefault();
      }}>
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="font-headline text-2xl">{isEditing ? 'Editar Usuario' : 'Crear Usuario'}</DialogTitle>
          <DialogDescription>{isEditing ? 'Modifica los detalles del usuario.' : 'Completa el formulario para crear un nuevo usuario.'}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Stepper initialStep={0} steps={steps}>
                {(stepperProps) => (
                    <div className="flex flex-col h-full">
                        <div className="p-6 pt-4 border-b flex-shrink-0">
                            <Stepper.Navigation />
                        </div>
                        <div className="flex-grow overflow-y-auto p-6 min-h-[300px]">
                            <StepperForm isEditing={isEditing} />
                        </div>
                        <DialogFooter className="p-6 border-t flex-shrink-0 flex-col-reverse sm:flex-row sm:justify-between w-full gap-2">
                            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving} className="w-full sm:w-auto">Cancelar</Button>
                            <div className='flex flex-col-reverse sm:flex-row gap-2 w-full sm:w-auto'>
                                {!stepperProps.isFirstStep && <Button type="button" variant="outline" onClick={stepperProps.prevStep} disabled={isSaving} className="w-full sm:w-auto">Atrás</Button>}
                                
                                <Button
                                    type="button"
                                    loading={isSaving && stepperProps.isLastStep}
                                    disabled={isSaving}
                                    onClick={async () => {
                                        let fieldsToValidate: (keyof z.infer<typeof customerSchema>)[];
                                        if (stepperProps.activeStep === 0) {
                                            fieldsToValidate = ["name", "email", "phone"];
                                        } else {
                                            fieldsToValidate = ["role", "password"];
                                        }
                                        const isValid = await trigger(fieldsToValidate);
                                        if (isValid) {
                                            if (stepperProps.isLastStep) {
                                                handleSubmit(onSubmit)();
                                            } else {
                                                stepperProps.nextStep();
                                            }
                                        }
                                    }}
                                    className="w-full sm:w-auto"
                                >
                                    {stepperProps.isLastStep ? (isSaving ? 'Guardando...' : 'Guardar') : 'Siguiente'}
                                </Button>
                            </div>
                        </DialogFooter>
                    </div>
                )}
                </Stepper>
            </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
