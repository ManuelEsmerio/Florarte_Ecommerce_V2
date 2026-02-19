'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  CheckCircle2, 
  Cookie, 
  Settings,
  ArrowRight,
  ArrowUp,
  Lock,
  Star,
  LineChart,
  Megaphone,
  HelpCircle,
  Download,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

export default function CookiesPolicyPage() {
  const { toast } = useToast();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [cookiePrefs, setCookiePrefs] = useState({
    necessary: true,
    functional: true,
    analytics: false,
    advertising: false
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(233, 30, 99);
    doc.text('Florería Florarte', 20, 20);
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Aviso sobre el Uso de Cookies', 20, 35);
    doc.setFontSize(10);
    doc.text('Actualizado: 19 de febrero de 2026', 20, 45);
    doc.setLineWidth(0.5);
    doc.line(20, 50, 190, 50);
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Uso de Cookies y Tecnologías Similares', 20, 60);
    
    doc.setFont('helvetica', 'normal');
    const intro = doc.splitTextToSize(
      'En Florería Florarte, utilizamos cookies para mejorar tu experiencia, analizar el uso del sitio y ofrecerte contenido personalizado. Al continuar navegando, aceptas su uso. Consulta nuestro Aviso de Privacidad para más información.',
      170
    );
    doc.text(intro, 20, 70);

    doc.setFont('helvetica', 'bold');
    doc.text('Las cookies nos permiten:', 20, 85);
    doc.setFont('helvetica', 'normal');
    doc.text([
      '- Recordar tus preferencias y datos de sesión',
      '- Facilitar el proceso de compra',
      '- Analizar el tráfico y comportamiento de los usuarios',
      '- Optimizar nuestros servicios y campañas publicitarias'
    ], 25, 95);

    const consentText = doc.splitTextToSize(
      'Al continuar navegando en nuestro sitio, aceptas el uso de cookies conforme a este aviso. Puedes configurar, bloquear o eliminar las cookies desde tu navegador en cualquier momento. Sin embargo, algunas funciones del sitio podrían verse afectadas.',
      170
    );
    doc.text(consentText, 20, 125);

    doc.setFont('helvetica', 'bold');
    doc.text('Para más información, consulta nuestro Aviso de Privacidad en floreriaflorarte.com', 20, 145);

    doc.save('politica-de-cookies-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const handleSaveSettings = () => {
    localStorage.setItem('cookie_preferences', JSON.stringify(cookiePrefs));
    setIsSettingsOpen(false);
    toast({ title: 'Preferencias guardadas', description: 'Tus ajustes de privacidad han sido actualizados.', variant: 'success' });
  };

  const sections = [
    { id: 'intro', label: 'Introducción' },
    { id: 'definition', label: '1. ¿Qué son?' },
    { id: 'types', label: '2. Tipos de Cookies' },
    { id: 'third-party', label: '3. Terceros' },
    { id: 'consent', label: '4. Consentimiento' },
    { id: 'manage', label: '5. Gestión' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCFD] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-20 w-full">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          
          {/* Navegación Lateral (Sticky) */}
          <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-32">
            <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 dark:text-gray-500 mb-8 ml-1">Contenido</h5>
            <nav className="flex flex-col space-y-4 text-sm border-l-2 border-slate-100 dark:border-white/5">
              {sections.map((section) => (
                <a 
                  key={section.id}
                  href={`#${section.id}`} 
                  className="pl-4 border-l-2 border-transparent -ml-[2px] text-slate-500 hover:text-primary hover:border-primary transition-all font-medium"
                >
                  {section.label}
                </a>
              ))}
            </nav>

            <div className="mt-12 p-8 bg-primary/5 dark:bg-white/5 rounded-[2rem] border border-primary/10 space-y-4">
              <p className="text-xs font-medium text-primary uppercase tracking-widest">¿Tienes dudas?</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                Nuestro equipo de soporte está listo para ayudarte.
              </p>
              <Link href="/contact" className="text-sm font-bold text-primary hover:underline flex items-center gap-2 group">
                Contactar soporte <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </aside>

          {/* Contenido Principal */}
          <article className="flex-1 w-full">
            <div className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in">
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 md:mb-16 border-b border-slate-50 dark:border-white/5 pb-10 md:pb-12 text-center md:text-left">
                <div>
                  <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Información Legal</span>
                  <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight text-balance" id="intro">
                    Aviso sobre el <br className="hidden md:block"/><span className="italic text-primary">Uso de Cookies</span>
                  </h1>
                  <div className="flex items-center justify-center md:justify-start gap-4 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-6">
                    <Calendar className="w-4 h-4 text-primary/60" />
                    <span>Actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">19 de febrero de 2026</strong></span>
                  </div>
                </div>
                <Button onClick={() => setIsSettingsOpen(true)} className="h-14 px-8 rounded-full font-bold shadow-xl shadow-primary/20 gap-3 group w-full md:w-auto">
                  <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                  Configurar Cookies
                </Button>
              </header>

              <section className="space-y-16 md:space-y-20">
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  <p className="text-lg md:text-xl leading-relaxed text-slate-600 dark:text-slate-400 font-medium italic border-l-4 border-primary/20 pl-5 md:pl-6 mb-10">
                    Utilizamos cookies para mejorar tu experiencia, analizar el uso del sitio y ofrecerte contenido personalizado. Al continuar navegando, aceptas su uso. Consulta nuestro <Link href="/privacy-policy" className="text-primary hover:underline font-bold">Aviso de Privacidad</Link> para más información.
                  </p>

                  <div className="bg-slate-50 dark:bg-white/5 rounded-3xl p-8 mb-12 border border-slate-100 dark:border-white/5">
                    <p className="text-base font-semibold mb-4">En Florería Florarte, las cookies nos permiten:</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0 m-0">
                      {[
                        "Recordar tus preferencias y datos de sesión",
                        "Facilitar el proceso de compra",
                        "Analizar el tráfico y comportamiento de los usuarios",
                        "Optimizar nuestros servicios y campañas publicitarias"
                      ].map((benefit, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Rest of sections... */}
              </section>

              {/* Premium Support CTA (Dark Theme) */}
              <div className="mt-20 p-8 md:p-16 bg-slate-950 rounded-[2.5rem] md:rounded-[3.5rem] text-center relative overflow-hidden shadow-2xl">
                <h3 className="font-headline text-3xl md:text-5xl text-white mb-4 md:mb-6 relative z-10 font-bold px-4">¿Aún tienes dudas?</h3>
                <p className="text-slate-400 max-w-2xl mx-auto mb-8 md:mb-10 relative z-10 text-base md:text-xl font-medium leading-relaxed px-4">
                  Nuestro equipo de atención al cliente está listo para ayudarte con cualquier consulta.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10 px-4 items-center">
                  <Button asChild size="lg" className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg bg-primary hover:bg-primary/90 shadow-[0_0_30px_rgba(255,45,120,0.3)] gap-3 group border-none">
                    <Link href="/contact" className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      Hablar con Soporte
                    </Link>
                  </Button>
                  <Button 
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg border-2 border-white/20 text-white hover:bg-white hover:text-slate-900 transition-all duration-300 bg-transparent"
                    asChild
                  >
                    <Link href="/customer-service">
                      Ver Ayuda General
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </main>

      {/* Botón Flotante para subir */}
      <button 
        onClick={scrollToTop}
        className="fixed bottom-24 right-6 w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl flex items-center justify-center hover:bg-primary dark:hover:bg-primary dark:hover:text-white transition-all group z-40 active:scale-90"
      >
        <ArrowUp className="w-5 h-5 md:w-6 md:h-6 group-hover:-translate-y-1 transition-transform" />
      </button>

      <Footer />

      {/* Modal de Configuración de Cookies */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-md p-8 rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline font-bold">Configuración de Privacidad</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">
              Selecciona qué tipos de cookies deseas permitir durante tu navegación.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">Cookies Necesarias</Label>
                <p className="text-xs text-muted-foreground">Obligatorias para el carrito y seguridad.</p>
              </div>
              <Switch checked={true} disabled />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">De Funcionalidad</Label>
                <p className="text-xs text-muted-foreground">Recuerdan tus preferencias del sitio.</p>
              </div>
              <Switch 
                checked={cookiePrefs.functional} 
                onCheckedChange={(val) => setCookiePrefs({...cookiePrefs, functional: val})} 
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">De Análisis</Label>
                <p className="text-xs text-muted-foreground">Nos ayudan a mejorar el servicio.</p>
              </div>
              <Switch 
                checked={cookiePrefs.analytics} 
                onCheckedChange={(val) => setCookiePrefs({...cookiePrefs, analytics: val})} 
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">De Publicidad</Label>
                <p className="text-xs text-muted-foreground">Ofertas personalizadas para ti.</p>
              </div>
              <Switch 
                checked={cookiePrefs.advertising} 
                onCheckedChange={(val) => setCookiePrefs({...cookiePrefs, advertising: val})} 
              />
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleSaveSettings} className="w-full h-12 rounded-2xl font-bold text-lg">
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
