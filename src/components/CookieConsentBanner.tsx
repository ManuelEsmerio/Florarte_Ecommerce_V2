
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Cookie } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CookieConsentBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent');
    if (consent === null) {
      // Use a timeout to avoid layout shift on initial load
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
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
        "fixed bottom-0 left-0 right-0 z-50 p-4 transition-transform duration-500",
        isVisible ? "translate-y-0" : "translate-y-full"
      )}
    >
      <Card className="shadow-2xl max-w-4xl mx-auto">
        <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
                 <Cookie className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                 <div className="text-sm">
                    <h3 className="font-bold text-base text-foreground">Este sitio web utiliza cookies</h3>
                    <p className="text-muted-foreground mt-1">
                        Usamos cookies para mejorar tu experiencia, analizar el tráfico y personalizar el contenido. Al continuar navegando, aceptas nuestro uso de cookies. Lee nuestro <Link href="/cookies-policy" className="underline text-primary hover:text-primary/80">Aviso de Cookies</Link> para más información.
                    </p>
                 </div>
            </div>
          <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
            <Button onClick={handleDecline} variant="outline" className="flex-1 sm:flex-initial">Rechazar</Button>
            <Button onClick={handleAccept} className="flex-1 sm:flex-initial">Aceptar</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
