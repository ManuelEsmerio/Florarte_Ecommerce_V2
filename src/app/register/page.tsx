
// src/app/register/page.tsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff, ArrowLeft, Store } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Isotype } from '@/components/icons/Isotype';

const registerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Por favor, ingresa un correo electrónico válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  agreedToTerms: z.boolean().refine(val => val === true, {
    message: 'Debes aceptar los términos y condiciones.',
  }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const { user, register, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    
    const form = useForm<RegisterFormValues>({
      resolver: zodResolver(registerSchema),
      defaultValues: {
        name: '',
        email: '',
        password: '',
        agreedToTerms: false,
      },
    });

    useEffect(() => {
        if (!authLoading && user) {
        router.push('/');
        }
    }, [user, authLoading, router]);

    const onSubmit = async (data: RegisterFormValues) => {
        const result = await register(data);

        if (result.success) {
          toast({
            title: '¡Cuenta creada con éxito!',
            description: 'Bienvenido a la familia Florarte.',
            variant: 'success'
          });
        } else {
          toast({
            title: 'Error al registrarse',
            description: result.message,
            variant: 'destructive',
          });
        }
    };

    if (authLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#121212]">
                <LoadingSpinner />
            </div>
        );
    }

  return (
     <div className="dark min-h-screen bg-[#121212] text-white flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-8 px-2">
        <Link href="/login" className="flex items-center text-gray-400 hover:text-white transition-colors group">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div className="flex-1 flex justify-center">
          <div className="bg-white p-2 rounded-full">
            <Isotype className="h-10 w-10" />
          </div>
        </div>
        <div className="w-8"></div>
      </div>

      <main className="w-full max-w-md bg-[#1e1e1e] rounded-[2rem] p-8 shadow-2xl border border-gray-800 animate-fade-in-up">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-headline font-bold mb-2">Crear Cuenta</h1>
          <p className="text-gray-400 text-sm">Únete hoy a Florarte</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-300">Nombre Completo</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Juan Pérez" 
                      {...field} 
                      className="bg-[#2a2a2a] border-gray-700 rounded-xl py-6 px-4 text-white focus:ring-primary focus:border-primary transition-all"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-300">Correo electrónico</FormLabel>
                  <FormControl>
                    <Input 
                      type="email" 
                      placeholder="tu@email.com" 
                      {...field} 
                      className="bg-[#2a2a2a] border-gray-700 rounded-xl py-6 px-4 text-white focus:ring-primary focus:border-primary transition-all"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-300">Contraseña</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input 
                        type={showPassword ? "text" : "password"}
                        {...field}
                        className="bg-[#2a2a2a] border-gray-700 rounded-xl py-6 px-4 text-white focus:ring-primary focus:border-primary transition-all pr-12"
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute inset-y-0 right-0 h-full px-3 text-gray-400 hover:bg-transparent hover:text-white"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="agreedToTerms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-1">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="border-gray-600 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal text-gray-400">
                      Acepto los{' '}
                      <Link href="/terms-and-conditions" className="text-primary hover:underline">
                        términos y condiciones
                      </Link>
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-pink-900/20 transition-all active:scale-[0.98]">
              Crear Cuenta
            </Button>
          </form>
        </Form>

        <div className="mt-8 text-center text-sm">
          <span className="text-gray-400">¿Ya tienes una cuenta?</span>
          <Link href="/login" className="ml-1 text-primary font-bold hover:underline">
            Inicia Sesión
          </Link>
        </div>
      </main>

      <footer className="mt-10">
        <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm transition-colors group">
          <Store className="h-5 w-5" />
          <span>Volver a la tienda</span>
        </Link>
      </footer>
    </div>
  );
}
