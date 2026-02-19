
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
import { Eye, EyeOff, ArrowLeft, Store } from 'lucide-react';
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
    const result = await login({ email, password });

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
        <div className="flex h-screen items-center justify-center bg-[#121212]">
            <LoadingSpinner />
        </div>
    );
  }

  return (
    <div className="dark min-h-screen bg-[#121212] text-white flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-8 px-2">
        <Link href="/" className="flex items-center text-gray-400 hover:text-white transition-colors group">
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
          <h1 className="text-3xl font-headline font-bold mb-2">Iniciar Sesión</h1>
          <p className="text-gray-400 text-sm">Bienvenido de nuevo a Florarte</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="block text-sm font-medium text-gray-300 px-1" htmlFor="email">Correo Electrónico</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="tu@email.com" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={authLoading}
              className="w-full bg-[#2a2a2a] border-gray-700 rounded-xl py-6 px-4 text-white focus:ring-primary focus:border-primary transition-all"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <Label className="block text-sm font-medium text-gray-300" htmlFor="password">Contraseña</Label>
              <Link href="/forgot-password" size="sm" className="text-xs text-primary hover:underline font-medium">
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
                className="w-full bg-[#2a2a2a] border-gray-700 rounded-xl py-6 px-4 text-white focus:ring-primary focus:border-primary transition-all pr-12"
              />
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
          </div>

          <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-pink-900/20 transition-all active:scale-[0.98]" loading={authLoading}>
            Iniciar Sesión
          </Button>
        </form>

        <div className="mt-8 text-center text-sm">
          <span className="text-gray-400">¿No tienes una cuenta?</span>
          <Link href="/register" className="ml-1 text-primary font-bold hover:underline">
            Regístrate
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
