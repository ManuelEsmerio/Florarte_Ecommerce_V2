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
  Download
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
    doc.text('Actualizado: 26 de julio de 2024', 20, 45);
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
          <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-28">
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
                    <span>Última actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">26 de julio de 2024</strong></span>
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
                    <p className="mt-8 text-sm text-muted-foreground italic border-t border-border/50 pt-4">
                      Al continuar navegando en nuestro sitio, aceptas el uso de cookies conforme a este aviso. Puedes configurar, bloquear o eliminar las cookies desde tu navegador en cualquier momento. Sin embargo, algunas funciones del sitio podrían verse afectadas.
                    </p>
                  </div>
                </div>

                {/* Sección 1: Definición */}
                <div id="definition" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">1</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">¿Qué son las cookies?</h2>
                  </div>
                  <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed sm:pl-10 md:pl-14">
                    Las cookies son pequeños archivos de texto que se almacenan en su dispositivo al visitar un sitio web. Permiten reconocer su navegador, recordar sus preferencias y mejorar su experiencia de navegación, asegurando que el sitio funcione de manera eficiente.
                  </p>
                </div>

                {/* Sección 2: Tipos */}
                <div id="types" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-8 md:mb-10">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">2</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Tipos de cookies que utilizamos</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 sm:pl-10 md:pl-14">
                    {[
                      { title: "Cookies Necesarias", desc: "Permiten el funcionamiento básico, acceso a áreas seguras y el carrito de compras.", icon: Lock },
                      { title: "De Funcionalidad", desc: "Recuerdan sus preferencias, historial y configuraciones personalizadas.", icon: Star },
                      { title: "De Análisis", desc: "Nos ayudan a entender el uso del sitio mediante estadísticas anónimas.", icon: LineChart },
                      { title: "De Publicidad", desc: "Permiten mostrar contenido promocional relevante basado en sus intereses.", icon: Megaphone }
                    ].map((item, i) => (
                      <div key={i} className="flex flex-col p-6 md:p-8 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-[2rem] border border-slate-100 dark:border-white/10 transition-all hover:border-primary/30 group">
                        <item.icon className="w-7 h-7 md:w-8 md:h-8 text-primary mb-5 md:mb-6 transition-transform group-hover:scale-110" />
                        <h4 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-2">{item.title}</h4>
                        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sección 3: Terceros */}
                <div id="third-party" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">3</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Cookies de terceros</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14">
                    <div className="bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-[2rem] p-6 md:p-8 border-l-4 border-primary">
                      <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium m-0 leading-relaxed">
                        Algunas cookies pueden ser gestionadas por proveedores externos, tales como Google Analytics o redes sociales. Estos terceros son responsables de sus propias políticas de privacidad.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sección 4: Consentimiento */}
                <div id="consent" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">4</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Consentimiento</h2>
                  </div>
                  <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed sm:pl-10 md:pl-14">
                    Al acceder por primera vez al sitio, se mostrará un banner de consentimiento mediante el cual podrá aceptar, rechazar o configurar el uso de cookies no esenciales. Si continúa navegando sin cambiar su configuración, consideraremos que acepta el uso de las cookies necesarias para el sitio.
                  </p>
                </div>

                {/* Sección 5: Gestión */}
                <div id="manage" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-8 md:mb-10">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">5</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">¿Cómo gestionar las cookies?</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-6 md:space-y-8">
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                      Usted puede configurar su navegador para rechazar o eliminar las cookies en cualquier momento:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                      {[
                        "Google Chrome: Configuración > Privacidad",
                        "Safari: Preferencias > Privacidad",
                        "Firefox: Opciones > Privacidad y Seguridad",
                        "Edge: Configuración > Cookies y Permisos"
                      ].map((text, i) => (
                        <div key={i} className="flex items-center gap-3 md:gap-4 bg-slate-50 dark:bg-white/5 p-4 md:p-5 rounded-xl md:rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-primary/20 transition-all">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                          <span className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-300">{text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Footer de la tarjeta */}
              <div className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-slate-100 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-4 md:gap-5">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shrink-0">
                    <HelpCircle className="w-6 h-6 md:w-7 md:h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Para más información</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Consulte nuestro Aviso de Privacidad Integral</p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-3 md:gap-4 w-full md:w-auto">
                  <Button variant="outline" className="flex-1 md:flex-initial h-12 px-6 rounded-full font-bold border-2 gap-2" onClick={handleDownloadPDF}>
                    <Download className="w-4 h-4" />
                    Descargar PDF
                  </Button>
                  <Button asChild className="flex-1 md:flex-initial h-12 px-6 rounded-full font-bold shadow-lg shadow-primary/20">
                    <Link href="/">Volver al Inicio</Link>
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
