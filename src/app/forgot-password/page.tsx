
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';

const USE_FAKE_AUTH = process.env.NEXT_PUBLIC_USE_FAKE_AUTH === 'true';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
        const response = await fetch('/api/users/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        const data = await response.json();

        if (response.ok) {
            toast({
                title: 'Solicitud Recibida',
                description: data.message,
                variant: 'success'
            });
            setEmail('');
        } else {
            toast({
                title: 'Error',
                description: data.message || 'Ocurrió un error.',
                variant: 'destructive',
            });
        }
    } catch (error) {
        toast({
            title: 'Error de Red',
            description: 'No se pudo conectar con el servidor.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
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
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow flex items-center justify-center">
        <div className="container mx-auto px-4 py-16">
          <Card className="mx-auto max-w-sm">
            <CardHeader>
              <CardTitle className="text-2xl font-bold font-headline">Recuperar Contraseña</CardTitle>
              {USE_FAKE_AUTH ? (
                 <CardDescription className="text-destructive">
                   Esta función no está disponible en modo de desarrollo local.
                 </CardDescription>
              ) : (
                <CardDescription>
                  Ingresa tu correo electrónico para recibir un enlace de recuperación.
                </CardDescription>
              )}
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
                    disabled={isLoading || USE_FAKE_AUTH}
                  />
                </div>
                <Button type="submit" className="w-full" loading={isLoading} disabled={USE_FAKE_AUTH}>
                  Enviar Enlace
                </Button>
              </form>
              <div className="mt-4 text-center text-sm">
                <Link href="/login" className="flex items-center justify-center gap-2 hover:underline">
                  <ArrowLeft className="h-4 w-4" />
                  Volver a Iniciar Sesión
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
