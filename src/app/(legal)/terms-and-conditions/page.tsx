'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  ArrowRight, 
  ShieldCheck, 
  Scale, 
  Image as ImageIcon, 
  Flower2, 
  Truck, 
  ArrowUp,
  Download,
  Undo2,
  FileText,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { cn } from '@/lib/utils';

export default function TermsAndConditionsPage() {
  const { toast } = useToast();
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
    doc.text('Términos y Condiciones de Uso', 20, 35);
    doc.setFontSize(10);
    doc.text('Actualizado: 19 de febrero de 2026', 20, 45);
    doc.setLineWidth(0.5);
    doc.line(20, 50, 190, 50);
    doc.setFontSize(11);
    const content = doc.splitTextToSize(
      'Bienvenido a Florería Florarte. Al navegar y comprar en floreriaflorarte.com, usted acepta estos términos. Los precios incluyen IVA. Nos reservamos el derecho de sustitución de flores por falta de existencia, garantizando siempre el valor y calidad. Los pedidos son cancelables únicamente en estatus pendiente.',
      170
    );
    doc.text(content, 20, 60);
    doc.save('terminos-condiciones-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const legalLinks = [
    { href: '/shipping-policy', label: 'Envío', icon: Truck, active: false },
    { href: '/cancellation-policy', label: 'Reembolsos', icon: Undo2, active: false },
    { href: '/terms-and-conditions', label: 'Términos', icon: FileText, active: true },
    { href: '/privacy-policy', label: 'Privacidad', icon: Scale, active: false },
  ];

  const sections = [
    { id: 'aceptacion', title: 'Aceptación de Términos', num: '01' },
    { id: 'cuentas', title: 'Cuentas de Usuario', num: '02' },
    { id: 'pagos', title: 'Precios y Facturación', num: '03' },
    { id: 'intelectual', title: 'Propiedad Intelectual', num: '04' },
    { id: 'perecederos', title: 'Productos Perecederos', num: '05' },
    { id: 'envios', title: 'Envíos y Cancelaciones', num: '06' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCFB] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-16 w-full">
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

        {/* Header de la página */}
        <header className="mb-12 md:mb-16 animate-fade-in text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Actualización: 19 de febrero de 2026
            </div>
            
            <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-tight tracking-tight text-balance">
              Términos y <br className="hidden md:block"/><span className="italic text-primary">Condiciones</span> de Uso
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed font-medium mx-auto md:mx-0">
              Bienvenido a Florería Florarte. Al acceder, navegar y realizar compras en el sitio web <span className="text-primary">floreriaflorarte.com</span>, usted acepta estos Términos y Condiciones.
            </p>
          </div>
          <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2 shrink-0">
            <Download className="w-4 h-4" />
            Descargar PDF
          </Button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          
          {/* Navegación Lateral Interna */}
          <aside className="lg:col-span-4 sticky top-44 hidden lg:block animate-fade-in">
            <div className="space-y-8">
              <div className="bg-white dark:bg-[#1A1A1A] border border-slate-100 dark:border-white/5 p-8 rounded-[2rem] shadow-xl shadow-black/5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-[0.2em] mb-8 border-b border-slate-50 dark:border-white/5 pb-4">
                  Navegación Rápida
                </h3>
                <nav className="space-y-5">
                  {sections.map((section) => (
                    <a 
                      key={section.id}
                      href={`#${section.id}`} 
                      className="group flex items-center gap-4 text-sm font-bold text-slate-500 hover:text-primary transition-all"
                    >
                      <span className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-[10px] group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                        {section.num}
                      </span>
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="bg-primary/5 border-2 border-dashed border-primary/20 p-8 rounded-[2rem] space-y-4">
                <h4 className="text-slate-900 dark:text-white font-bold flex items-center gap-2">
                  <Scale className="w-5 h-5 text-primary" />
                  ¿Necesitas ayuda legal?
                </h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  Nuestro equipo de atención al cliente está disponible para resolver cualquier duda.
                </p>
                <Button variant="link" className="p-0 h-auto font-bold gap-2 group text-primary" asChild>
                  <Link href="/contact">
                    Contactar soporte <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </div>
            </div>
          </aside>

          {/* Contenido Principal */}
          <article className="lg:col-span-8 space-y-16 md:space-y-20 animate-fade-in-up w-full">
            
            <section id="aceptacion" className="scroll-mt-28 group">
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                <span className="text-4xl md:text-5xl font-sans italic text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">01.</span>
                Aceptación de los Términos
              </h2>
              <div className="prose prose-slate dark:prose-invert max-w-none text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                <p>
                  El uso del Sitio implica la aceptación plena de estos Términos. Si no está de acuerdo con ellos, deberá abstenerse de utilizar el Sitio. Nos reservamos el derecho de modificar estos términos en cualquier momento.
                </p>
              </div>
            </section>

            <section id="cuentas" className="scroll-mt-28 group">
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                <span className="text-4xl md:text-5xl font-sans italic text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">02.</span>
                Cuentas de Usuario
              </h2>
              <div className="space-y-6">
                <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                  El Usuario es responsable de mantener la confidencialidad de su cuenta y contraseña. Florería Florarte se reserva el derecho de suspender o cancelar cuentas en caso de uso indebido.
                </p>
                <div className="flex items-start gap-4 md:gap-5 p-5 md:p-6 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-3xl border border-slate-100 dark:border-white/10 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/40"></div>
                  <ShieldCheck className="w-5 h-5 md:w-6 md:h-6 text-primary shrink-0 mt-1" />
                  <p className="text-xs md:text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    Recomendamos utilizar contraseñas seguras y únicas. Usted es responsable de todas las transacciones realizadas bajo su identidad.
                  </p>
                </div>
              </div>
            </section>

            <section id="pagos" className="scroll-mt-28 group">
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                <span className="text-4xl md:text-5xl font-sans italic text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">03.</span>
                Precios, Pagos y Facturación
              </h2>
              <div className="prose prose-slate dark:prose-invert max-w-none text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 space-y-6">
                <p>
                  Los precios se muestran en Pesos Mexicanos (MXN) e incluyen IVA. Los costos de envío se detallan antes de finalizar la compra.
                </p>
              </div>
            </section>

            <section id="intelectual" className="scroll-mt-28 group">
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                <span className="text-4xl md:text-5xl font-sans italic text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">04.</span>
                Propiedad Intelectual
              </h2>
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-7 h-7 md:w-8 md:h-8 text-primary" />
                </div>
                <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                  Todo el contenido del Sitio (diseños florales, fotografías, logotipos y textos) es propiedad de Florería Florarte. Queda prohibida su reproducción no autorizada.
                </p>
              </div>
            </section>

            <section id="perecederos" className="scroll-mt-28 group">
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                <span className="text-4xl md:text-5xl font-sans italic text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">05.</span>
                Productos Perecederos
              </h2>
              <div className="bg-white dark:bg-[#1A1A1A] p-6 md:p-8 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm space-y-4 md:space-y-6">
                <div className="flex items-center gap-3 text-primary font-bold text-sm md:text-base">
                  <Flower2 className="w-5 h-5 md:w-6 md:h-6" />
                  Naturaleza y Variación
                </div>
                <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                  Nuestros productos son de naturaleza viva. Las variaciones naturales en color y apertura de los pétalos son normales.
                </p>
              </div>
            </section>

            <section id="envios" className="scroll-mt-28 group pb-20">
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                <span className="text-4xl md:text-5xl font-sans italic text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">06.</span>
                Envíos, Entregas y Cancelaciones
              </h2>
              <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 mb-8 md:mb-10">
                Contamos con políticas específicas para garantizar que sus flores lleguen en el mejor estado posible siguiendo protocolos de manejo delicado.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="p-6 md:p-8 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-3xl border border-slate-100 dark:border-white/10 group/item hover:border-primary/30 transition-all">
                  <Truck className="w-7 h-7 md:w-8 md:h-8 text-primary mb-4 group-hover/item:scale-110 transition-transform" />
                  <h4 className="font-bold mb-2 text-sm md:text-base">Cobertura Regional</h4>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">Servicio especializado en Tequila, Jalisco y municipios de la Región Valles.</p>
                </div>
                <div className="p-6 md:p-8 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-3xl border border-slate-100 dark:border-white/10 group/item hover:border-primary/30 transition-all">
                  <History className="w-7 h-7 md:w-8 md:h-8 text-primary mb-4 group-hover/item:scale-110 transition-transform" />
                  <h4 className="font-bold mb-2 text-sm md:text-base">Plazos de Cancelación</h4>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">Cancelaciones válidas únicamente en estatus "Pendiente" para reembolso total.</p>
                </div>
              </div>
            </section>

            {/* Premium Support CTA (Dark Theme) */}
            <div className="mt-16 md:mt-20 p-8 md:p-16 bg-slate-950 rounded-[2.5rem] md:rounded-[3.5rem] text-center relative overflow-hidden shadow-2xl">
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
    </div>
  );
}
