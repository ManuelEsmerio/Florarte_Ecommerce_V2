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
  MessageCircle,
  Truck,
  Undo2,
  FileText,
  Scale,
  ShieldCheck,
  Globe,
  MousePointer2,
  ExternalLink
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
import { cn } from '@/lib/utils';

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
    const margin = 20;
    const pageWidth = 210;
    const contentWidth = pageWidth - (margin * 2);
    let cursorY = 20;

    const addText = (text: string, size = 11, style = 'normal', color = [0, 0, 0]) => {
      doc.setFontSize(size);
      doc.setFont('helvetica', style);
      doc.setTextColor(color[0], color[1], color[2]);
      const lines = doc.splitTextToSize(text, contentWidth);
      
      if (cursorY + (lines.length * (size * 0.5)) > 280) {
        doc.addPage();
        cursorY = 20;
      }
      
      doc.text(lines, margin, cursorY);
      cursorY += (lines.length * (size * 0.5)) + 5;
    };

    // Header
    doc.setFontSize(22);
    doc.setTextColor(255, 46, 128); // Rosa Florarte
    doc.setFont('helvetica', 'bold');
    doc.text('AVISO DE USO DE COOKIES', margin, cursorY);
    cursorY += 10;

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Florería Florarte', margin, cursorY);
    cursorY += 8;

    doc.setFontSize(10);
    doc.text('Última actualización: 19 de febrero de 2026', margin, cursorY);
    doc.setLineWidth(0.5);
    cursorY += 5;
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 10;

    const sections = [
      { title: '1. ¿Qué son las Cookies?', content: 'Las cookies son pequeños archivos de texto que se almacenan en su dispositivo al visitar un sitio web. Estas permiten reconocer su navegador, recordar información y mejorar su experiencia de navegación.' },
      { title: '2. Tipos de Cookies que Utilizamos', content: 'a) Necesarias: Funcionamiento básico (login, carrito, seguridad). b) Preferencias: Idioma y ubicación. c) Analíticas: Tráfico y comportamiento. d) Marketing: Anuncios relevantes.' },
      { title: '3. Finalidad del Uso de Cookies', content: 'Optimizar navegación, facilitar procesos de compra, garantizar seguridad, analizar desempeño, mejorar contenidos y ofrecer promociones.' },
      { title: '4. Cookies de Terceros', content: 'Podemos utilizar cookies de plataformas de pago, herramientas analíticas y redes sociales, las cuales se rigen por sus propias políticas.' },
      { title: '5. Consentimiento del Usuario', content: 'Al acceder se solicita su consentimiento. Puede aceptar todas, rechazar no esenciales o configurar preferencias.' },
      { title: '6. Gestión y Desactivación', content: 'El usuario puede configurar su navegador (Chrome, Firefox, Safari, Edge) para bloquear o eliminar cookies en cualquier momento.' },
      { title: '7. Relación con Aviso de Privacidad', content: 'El tratamiento de datos se realiza conforme a nuestro Aviso de Privacidad disponible en el sitio web.' },
      { title: '8. Cambios al Aviso', content: 'Nos reservamos el derecho de modificar este aviso. Las actualizaciones estarán disponibles en el sitio.' },
      { title: '9. Contacto', content: 'Dudas: soporte@floreriaflorarte.com | +52 33 1109 1333' }
    ];

    sections.forEach(s => {
      addText(s.title, 13, 'bold', [255, 46, 128]);
      addText(s.content);
      cursorY += 5;
    });

    doc.save('aviso-uso-cookies-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento oficial se está descargando.' });
  };

  const handleSaveSettings = () => {
    localStorage.setItem('cookie_preferences', JSON.stringify(cookiePrefs));
    setIsSettingsOpen(false);
    toast({ title: 'Preferencias guardadas', description: 'Tus ajustes de privacidad han sido actualizados.' });
  };

  const legalLinks = [
    { href: '/shipping-policy', label: 'Envío', icon: Truck, active: false },
    { href: '/cancellation-policy', label: 'Reembolsos', icon: Undo2, active: false },
    { href: '/terms-and-conditions', label: 'Términos', icon: FileText, active: false },
    { href: '/privacy-policy', label: 'Privacidad', icon: Scale, active: false },
    { href: '/cookies-policy', label: 'Cookies', icon: Cookie, active: true },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCFD] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-16 w-full">
        {/* Pill Navigation - Sticky */}
        <div className="flex justify-center mb-12 sticky top-24 z-40 px-2">
          <nav className="inline-flex items-center bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl p-1.5 rounded-full border border-slate-200 dark:border-white/10 shadow-xl shadow-black/5 overflow-x-auto no-scrollbar max-w-full">
            {legalLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-300 font-bold text-xs md:text-sm whitespace-nowrap",
                  link.active 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-white"
                )}
              >
                <link.icon className={cn("w-4 h-4", link.active ? "text-white" : "text-slate-400")} />
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <article className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 border-b border-slate-50 dark:border-white/5 pb-10 text-center md:text-left">
              <div>
                <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Gestión de Privacidad</span>
                <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
                  Aviso de Uso de <br className="hidden md:block"/><span className="italic text-primary">Cookies</span>
                </h1>
                <div className="flex items-center justify-center md:justify-start gap-4 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-6">
                  <Calendar className="w-4 h-4 text-primary/60" />
                  <span>Actualización: 19 de febrero de 2026</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <Button onClick={handleDownloadPDF} variant="outline" className="h-12 px-6 rounded-full font-bold gap-2 bg-white dark:bg-zinc-900 border-2">
                  <Download className="w-4 h-4" />
                  PDF
                </Button>
                <Button onClick={() => setIsSettingsOpen(true)} className="h-12 px-8 rounded-full font-bold shadow-xl shadow-primary/20 gap-3 group">
                  <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                  Configurar
                </Button>
              </div>
            </header>

            <section className="space-y-16">
              {/* 1. Definición */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">1</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">¿Qué son las Cookies?</h2>
                </div>
                <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed sm:pl-14">
                  Las cookies son pequeños archivos de texto que se almacenan en su dispositivo al visitar un sitio web. Estas permiten reconocer su navegador, recordar información y mejorar su experiencia de navegación.
                </p>
              </div>

              {/* 2. Tipos */}
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">2</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Tipos de Cookies que Utilizamos</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:pl-14">
                  {[
                    { label: 'Necesarias', icon: ShieldCheck, text: 'Inicio de sesión, carrito y seguridad.' },
                    { label: 'Preferencias', icon: Globe, text: 'Idioma, ubicación y ajustes personales.' },
                    { label: 'Analíticas', icon: LineChart, text: 'Tráfico y comportamiento de usuarios.' },
                    { label: 'Marketing', icon: Megaphone, text: 'Anuncios relevantes y campañas.' },
                  ].map((item) => (
                    <div key={item.label} className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 group hover:border-primary/30 transition-all">
                      <item.icon className="w-6 h-6 text-primary mb-3" />
                      <h4 className="font-bold text-sm uppercase tracking-widest text-slate-900 dark:text-white mb-1">{item.label}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Finalidad */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">3</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Finalidad del Uso</h2>
                </div>
                <div className="bg-slate-50 dark:bg-white/5 rounded-3xl p-8 border border-slate-100 dark:border-white/5 sm:pl-14">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0">
                    {["Optimizar navegación", "Facilitar procesos de compra", "Garantizar seguridad", "Analizar desempeño", "Mejorar contenidos", "Ofrecer promociones"].map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                        <CheckCircle2 className="w-4 h-4 text-primary" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 6. Gestión */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">6</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Gestión y Desactivación</h2>
                </div>
                <div className="sm:pl-14 space-y-6">
                  <p className="text-base text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                    Puede configurar su navegador para bloquear, eliminar o restringir las cookies en cualquier momento. Tenga en cuenta que esto puede afectar el funcionamiento del sitio.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {['Chrome', 'Firefox', 'Safari', 'Edge'].map(browser => (
                      <Button key={browser} variant="outline" size="sm" className="rounded-xl h-10 font-bold gap-2 group">
                        {browser}
                        <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Premium Support CTA */}
            <div className="mt-20 p-8 md:p-16 bg-slate-950 rounded-[2.5rem] md:rounded-[3.5rem] text-center relative overflow-hidden shadow-2xl">
              <h3 className="font-headline text-3xl md:text-5xl text-white mb-4 md:mb-6 relative z-10 font-bold px-4">¿Aún tienes dudas?</h3>
              <p className="text-slate-400 max-w-2xl mx-auto mb-8 md:mb-10 relative z-10 text-base md:text-xl font-medium leading-relaxed px-4">
                Nuestro equipo de atención al cliente está listo para ayudarte con cualquier consulta sobre tu privacidad.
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
                  className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg border-2 border-primary/20 text-white hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 bg-transparent"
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
      </main>

      {/* Floating Scroll Top */}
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
            <DialogTitle className="text-2xl font-headline font-bold">Privacidad</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2 font-medium">
              Selecciona qué tipos de cookies deseas permitir.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">Necesarias</Label>
                <p className="text-xs text-muted-foreground font-medium">Obligatorias para el funcionamiento.</p>
              </div>
              <Switch checked={true} disabled />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">De Análisis</Label>
                <p className="text-xs text-muted-foreground font-medium">Para mejorar nuestro servicio.</p>
              </div>
              <Switch 
                checked={cookiePrefs.analytics} 
                onCheckedChange={(val) => setCookiePrefs({...cookiePrefs, analytics: val})} 
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-bold">Publicitarias</Label>
                <p className="text-xs text-muted-foreground font-medium">Para mostrar ofertas relevantes.</p>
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
