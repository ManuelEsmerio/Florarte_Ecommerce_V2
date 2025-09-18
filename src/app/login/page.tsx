
// src/app/login/page.tsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Isotype } from '@/components/icons/Isotype';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { user, login, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && user) {
      const redirectUrl = searchParams.get('redirect') || '/';
      router.push(redirectUrl);
    }
  }, [user, authLoading, router, searchParams]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login(email, password);

    if (result.success) {
        toast({ title: '¡Bienvenido de vuelta!', variant: 'success' });
        const redirectUrl = searchParams.get('redirect') || '/';
        router.push(redirectUrl);
    } else {
        toast({
            title: 'Error de autenticación',
            description: result.message,
            variant: 'destructive',
        });
    }
  };

  if (authLoading || user) {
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
              <CardTitle className="text-2xl font-bold font-headline">Iniciar Sesión</CardTitle>
              <CardDescription>
                Ingresa tu correo para acceder a tu cuenta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="nombre@ejemplo.com" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={authLoading}
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">Contraseña</Label>
                    <Link href="/forgot-password" className="ml-auto inline-block text-sm underline">
                      ¿Olvidaste tu contraseña?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input 
                      id="password" 
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={authLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <Button type="submit" className="w-full" loading={authLoading}>
                  Iniciar Sesión
                </Button>
              </form>
              <div className="mt-4 text-center text-sm">
                ¿No tienes una cuenta?{' '}
                <Link href="/register" className="underline">
                  Regístrate
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
