
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ToastAction } from '@/components/ui/toast';
import { Isotype } from '@/components/icons/Isotype';

const registerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Por favor, ingresa un correo electrónico válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  agreedToTerms: z.boolean().refine(val => val === true, {
    message: 'Debes aceptar los términos y condiciones para registrarte.',
  }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSocialLoading, setIsSocialLoading] = useState(false);
    const { user, login, loginWithGoogle, loginWithFacebook, loading: authLoading } = useAuth();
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
        setIsLoading(true);
        try {
            const response = await fetch('/api/users/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data),
            });

            const result = await response.json();
            
            if (result.success) {
                // After a successful DB registration, log the user in via the context
                await login(data.email, data.password);
                toast({ title: '¡Cuenta creada con éxito!', description: 'Hemos iniciado sesión por ti.' });
                router.push('/');
            } else {
                toast({
                    title: 'Error en el registro',
                    description: result.message || 'No se pudo completar el registro.',
                    variant: 'destructive',
                    action: result.errorCode === 'auth/email-already-in-use' ? (
                        <ToastAction altText="Iniciar Sesión" asChild>
                            <Link href="/login">Iniciar Sesión</Link>
                        </ToastAction>
                    ) : undefined,
                });
            }
        } catch (error) {
            toast({
                title: 'Error inesperado',
                description: 'Ocurrió un error al intentar registrar la cuenta.',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSocialLogin = async (provider: 'google' | 'facebook') => {
      if (!loginWithGoogle || !loginWithFacebook) return;
      setIsSocialLoading(true);
      try {
        const loginFn = provider === 'google' ? loginWithGoogle : loginWithFacebook;
        const { success, message } = await loginFn();
        if (success) {
          toast({ title: '¡Bienvenido!' });
          router.push('/');
        } else {
          toast({ title: 'Error de autenticación social', description: message, variant: 'destructive' });
        }
      } catch (error) {
         toast({
            title: 'Error inesperado',
            description: 'No se pudo iniciar sesión con tu red social.',
            variant: 'destructive',
        });
      } finally {
        setIsSocialLoading(false);
      }
    }

    if (authLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <LoadingSpinner />
            </div>
        );
    }

  return (
     <div className="flex min-h-screen flex-col bg-secondary">
      <header className="p-4 bg-background">
        <Link
          href="/"
          className="text-primary w-fit"
          aria-label="Volver a la página de inicio"
        >
          <Isotype className="h-12 w-auto" />
        </Link>
      </header>
      <main className="flex-grow flex items-center justify-center">
        <div className="container mx-auto px-4 py-16">
            <Card className="mx-auto max-w-sm">
                <CardHeader>
                <CardTitle className="text-2xl font-bold font-headline">Crear Cuenta</CardTitle>
                <CardDescription>
                    Ingresa tus datos para crear una nueva cuenta
                </CardDescription>
                </CardHeader>
                <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
                      <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nombre Completo</FormLabel>
                              <FormControl>
                                <Input placeholder="Juan Pérez" {...field} disabled={isLoading || isSocialLoading} />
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
                              <FormLabel>Correo electrónico</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="nombre@ejemplo.com" {...field} disabled={isLoading || isSocialLoading} />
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
                              <FormLabel>Contraseña</FormLabel>
                              <div className="relative">
                                  <FormControl>
                                      <Input 
                                          type={showPassword ? "text" : "password"}
                                          {...field}
                                          disabled={isLoading || isSocialLoading}
                                      />
                                  </FormControl>
                                  <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary"
                                      onClick={() => setShowPassword(!showPassword)}
                                  >
                                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                      <span className="sr-only">{showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}</span>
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
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                               <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    disabled={isLoading || isSocialLoading}
                                  />
                                </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel className="text-sm font-normal">
                                    Acepto los{' '}
                                    <Link href="/terms-and-conditions" className="underline hover:text-primary">
                                        términos y condiciones
                                    </Link>
                                </FormLabel>
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />

                      <Button type="submit" className="w-full" loading={isLoading || isSocialLoading}>
                          Crear Cuenta
                      </Button>
                  </form>
                </Form>
                <div className="mt-4 text-center text-sm">
                    ¿Ya tienes una cuenta?{' '}
                    <Link href="/login" className="underline">
                    Iniciar Sesión
                    </Link>
                </div>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
