
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Cookie, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CookieConsentBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Si ya existe una decisión guardada, no lo mostramos
    const consent = localStorage.getItem('cookie_consent');
    if (consent === null) {
      // Tiempo reducido para una aparición más inmediata pero suave
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie_consent', 'declined');
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6 transition-all duration-700 ease-out transform",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      )}
    >
      <Card className="shadow-[0_20px_50px_rgba(0,0,0,0.2)] max-w-5xl mx-auto border-primary/10 bg-background/95 backdrop-blur-xl rounded-[2rem] overflow-hidden">
        <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10">
            <div className="flex items-start gap-5">
                 <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Cookie className="h-6 w-6" />
                 </div>
                 <div className="text-sm md:text-base text-left">
                    <h3 className="font-headline font-bold text-lg text-foreground mb-1">Tu privacidad es nuestra prioridad</h3>
                    <p className="text-muted-foreground leading-relaxed font-medium">
                        Utilizamos cookies para mejorar tu experiencia, analizar el uso del sitio y ofrecerte contenido personalizado. Al continuar navegando, aceptas su uso. Consulta nuestro <Link href="/privacy-policy" className="text-primary hover:underline font-bold">Aviso de Privacidad</Link> para más información.
                    </p>
                 </div>
            </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0 w-full md:w-auto">
            <Button 
                asChild
                variant="ghost" 
                className="flex-1 sm:flex-initial rounded-xl font-bold text-muted-foreground hover:text-primary transition-all h-12"
            >
                <Link href="/cookies-policy">
                    <Settings className="w-4 h-4 mr-2" />
                    Configurar
                </Link>
            </Button>
            <Button 
                onClick={handleDecline} 
                variant="outline" 
                className="flex-1 sm:flex-initial rounded-xl border-2 font-bold h-12 px-6"
            >
                Rechazar
            </Button>
            <Button 
                onClick={handleAccept} 
                className="flex-1 sm:flex-initial rounded-xl font-bold shadow-lg shadow-primary/20 h-12 px-8"
            >
                Aceptar todas
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
