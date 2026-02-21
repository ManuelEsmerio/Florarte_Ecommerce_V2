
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
import { Eye, EyeOff, UserCircle, KeyRound, Dices, ArrowRight, X } from 'lucide-react';
import type { User } from '@/lib/definitions';
import { Stepper } from '@/components/ui/stepper';
import { cn } from '@/lib/utils';

const generatePassword = (length = 12) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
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
  onSave: (data: any) => void;
  user: User | null;
  isSaving: boolean;
}

const StepperForm = ({ isEditing }: { isEditing: boolean }) => {
    const { control, watch, setValue } = useFormContext<z.infer<typeof customerSchema>>();
    const [showPassword, setShowPassword] = useState(false);

    const handleGenerate = () => {
        const newPassword = generatePassword();
        setValue('password', newPassword, { shouldValidate: true });
    };

    return (
        <>
            <Stepper.Step index={0}>
                 <div className="space-y-5 py-2 animate-in fade-in slide-in-from-right-4 duration-300">
                    <FormField control={control} name="name" render={({ field }) => (
                        <FormItem className="space-y-1.5">
                            <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Nombre Completo</FormLabel>
                            <FormControl><Input placeholder="Juan Pérez" {...field} className="h-12 md:h-14 rounded-xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <FormField control={control} name="email" render={({ field }) => (
                            <FormItem className="space-y-1.5">
                                <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Correo Electrónico</FormLabel>
                                <FormControl><Input type="email" placeholder="cliente@ejemplo.com" {...field} className="h-12 md:h-14 rounded-xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={control} name="phone" render={({ field }) => (
                            <FormItem className="space-y-1.5">
                                <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Teléfono (Opcional)</FormLabel>
                                <FormControl><Input type="tel" placeholder="3312345678" {...field} className="h-12 md:h-14 rounded-xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </div>
            </Stepper.Step>
            <Stepper.Step index={1}>
                <div className="space-y-5 py-2 animate-in fade-in slide-in-from-right-4 duration-300">
                    <FormField control={control} name="password" render={({ field }) => (
                        <FormItem className="space-y-1.5">
                            <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Contraseña</FormLabel>
                            <div className="relative group">
                                <FormControl>
                                    <Input 
                                        type={showPassword ? 'text' : 'password'} 
                                        {...field} 
                                        className="h-12 md:h-14 rounded-xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium pr-24" 
                                    />
                                </FormControl>
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    <Button 
                                        type="button" 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-9 w-9 text-muted-foreground hover:text-primary rounded-lg"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                    <Button 
                                        type="button" 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-9 w-9 text-muted-foreground hover:text-primary rounded-lg"
                                        onClick={handleGenerate}
                                        title="Generar contraseña"
                                    >
                                        <Dices className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <FormMessage />
                            {isEditing && <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1.5 ml-1">Déjalo en blanco para mantener la actual</p>}
                        </FormItem>
                    )} />
                    
                    <FormField control={control} name="role" render={({ field }) => (
                        <FormItem className="space-y-1.5">
                            <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Rol de Usuario</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger className="h-12 md:h-14 rounded-xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium">
                                        <SelectValue placeholder="Selecciona un rol" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent className="rounded-2xl border-none shadow-2xl">
                                    <SelectItem value="customer" className="rounded-xl my-1 font-medium">Cliente</SelectItem>
                                    <SelectItem value="admin" className="rounded-xl my-1 font-medium">Administrador</SelectItem>
                                    <SelectItem value="delivery" className="rounded-xl my-1 font-medium">Repartidor</SelectItem>
                                </SelectContent>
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
        generatePassword: true,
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
            reset({ 
                name: '', 
                email: '', 
                phone: '', 
                role: 'customer', 
                password: generatePassword(), 
                generatePassword: true 
            });
        }
    }
  }, [user, isOpen, reset]);

  const onSubmit = (data: z.infer<typeof customerSchema>) => {
    onSave(data);
  };
  
  const steps = [
    { label: "Información", icon: <UserCircle className="w-5 h-5"/> },
    { label: "Acceso", icon: <KeyRound className="w-5 h-5"/> }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open && isSaving) return;
        onOpenChange(open);
    }}>
      <DialogContent className="w-[95vw] sm:max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[2rem] md:rounded-[2.5rem] bg-background flex flex-col max-h-[90vh]">
        <DialogHeader className="p-6 md:p-8 shrink-0 relative border-b border-border/50">
          <DialogTitle className="font-headline text-2xl md:text-4xl font-bold">
            {isEditing ? 'Editar Perfil' : 'Nuevo Usuario'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground font-medium text-xs md:text-sm">
            {isEditing ? `Modifica los datos de ${user?.name}` : 'Completa los pasos para integrar un nuevo miembro.'}
          </DialogDescription>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 rounded-full h-10 w-10 text-muted-foreground hover:text-primary transition-all"
          >
            <X className="h-5 w-5" />
          </Button>
        </DialogHeader>

        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
                <Stepper initialStep={0} steps={steps}>
                {(stepperProps) => (
                    <div className="flex flex-col h-full overflow-hidden">
                        <div className="px-4 md:px-10 pt-6 pb-4 border-b border-border/50 shrink-0">
                            <Stepper.Navigation />
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 md:px-10 py-6 md:py-8 min-h-0 custom-scrollbar">
                            <StepperForm isEditing={isEditing} />
                        </div>
                        <DialogFooter className="px-6 md:px-10 py-6 md:py-8 bg-muted/20 border-t border-border/50 shrink-0 flex flex-col gap-3 sm:flex-row sm:justify-between items-center">
                            <Button 
                                type="button" 
                                variant="ghost" 
                                onClick={() => onOpenChange(false)} 
                                disabled={isSaving} 
                                className="w-full sm:w-auto rounded-xl font-bold text-muted-foreground h-12 order-2 sm:order-1"
                            >
                                Cancelar
                            </Button>
                            <div className='flex flex-col sm:flex-row gap-3 w-full sm:w-auto order-1 sm:order-2'>
                                {!stepperProps.isFirstStep && (
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={stepperProps.prevStep} 
                                        disabled={isSaving} 
                                        className="w-full sm:w-auto rounded-xl h-12 border-primary/20 text-primary font-bold"
                                    >
                                        Atrás
                                    </Button>
                                )}
                                
                                <Button
                                    type="button"
                                    loading={isSaving && stepperProps.isLastStep}
                                    disabled={isSaving}
                                    onClick={async () => {
                                        const stepFields: any = {
                                            0: ["name", "email", "phone"],
                                            1: ["role", "password"]
                                        };
                                        const isValid = await trigger(stepFields[stepperProps.activeStep]);
                                        if (isValid) {
                                            if (stepperProps.isLastStep) {
                                                handleSubmit(onSubmit)();
                                            } else {
                                                stepperProps.nextStep();
                                            }
                                        }
                                    }}
                                    className="w-full sm:w-auto rounded-xl h-12 font-bold shadow-lg shadow-primary/20 px-8 bg-primary hover:bg-primary/90 text-white"
                                >
                                    {stepperProps.isLastStep ? (isSaving ? 'Guardando...' : 'Guardar') : 'Siguiente'}
                                    {!stepperProps.isLastStep && <ArrowRight className="ml-2 h-4 w-4" />}
                                </Button>
                            </div>
                        </DialogFooter>
                    </div>
                )}
                </Stepper>
            </form>
        </FormProvider>
      </DialogContent>
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: hsl(var(--primary) / 0.2); border-radius: 10px; }
      `}</style>
    </Dialog>
  );
}
