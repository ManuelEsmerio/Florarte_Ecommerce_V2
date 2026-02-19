'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowUp,
  Download,
  Truck,
  Undo2,
  Scale,
  FileText,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { cn } from '@/lib/utils';

export default function PrivacyPolicyPage() {
  const { toast } = useToast();
  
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
    doc.setTextColor(233, 30, 99);
    doc.setFont('helvetica', 'bold');
    doc.text('Florería Florarte', margin, cursorY);
    cursorY += 10;

    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Aviso de Privacidad Integral', margin, cursorY);
    cursorY += 8;

    doc.setFontSize(10);
    doc.text('Actualizado: 19 de febrero de 2026', margin, cursorY);
    doc.setLineWidth(0.5);
    cursorY += 5;
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 10;

    // Content
    addText('1. Identidad y Domicilio del Responsable', 13, 'bold', [233, 30, 99]);
    addText('En cumplimiento con lo dispuesto por la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), Irene García Hernández, operando bajo el nombre comercial "Florería Florarte", con domicilio en Tequila, Jalisco, México, es responsable del uso, protección y tratamiento de sus datos personales.');
    addText('Correo de contacto: soporte@floreriaflorarte.com');
    addText('Teléfono: +52 33 1109 1333');

    addText('2. Datos Personales que Recabamos', 13, 'bold', [233, 30, 99]);
    addText('Para la correcta prestación de nuestros servicios, podremos recabar las siguientes categorías de datos personales: Identification, Contacto, Fiscales, Transaccionales y Navegación.');

    addText('3. Finalidades del Tratamiento', 13, 'bold', [233, 30, 99]);
    addText('Sus datos serán utilizados para crear cuenta, procesar pedidos, entregas, facturación y atención al cliente.');

    doc.save('aviso-privacidad-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const legalLinks = [
    { href: '/shipping-policy', label: 'Envío', icon: Truck, active: false },
    { href: '/cancellation-policy', label: 'Reembolsos', icon: Undo2, active: false },
    { href: '/terms-and-conditions', label: 'Términos', icon: FileText, active: false },
    { href: '/privacy-policy', label: 'Privacidad', icon: Scale, active: true },
  ];

  const sections = [
    { id: 'identidad', label: '1. Identidad' },
    { id: 'datos', label: '2. Datos Recabados' },
    { id: 'finalidades', label: '3. Finalidades' },
    { id: 'cookies', label: '4. Cookies' },
    { id: 'transferencia', label: '5. Transferencia' },
    { id: 'derechos', label: '6. Derechos ARCO' },
    { id: 'revocacion', label: '7. Revocación' },
    { id: 'seguridad', label: '8. Seguridad' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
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

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          {/* Navegación Lateral Interna */}
          <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-44">
            <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 mb-6 ml-1">Contenido</h5>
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
          </aside>

          {/* Contenido Principal */}
          <article className="flex-1 w-full">
            <div className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in">
              <header className="mb-12 md:mb-16 border-b border-slate-50 dark:border-white/5 pb-10 md:pb-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Protección de Datos Personales</span>
                  <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-4 text-balance">
                    Aviso de Privacidad <br className="hidden md:block"/><span className="italic text-primary">Integral</span>
                  </h1>
                  <div className="flex items-center justify-center md:justify-start gap-4 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-4">
                    <Calendar className="w-4 h-4 text-primary/60" />
                    <span>Última actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">19 de febrero de 2026</strong></span>
                  </div>
                </div>
                <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2 hover:bg-primary hover:text-white hover:border-primary transition-all">
                  <Download className="w-4 h-4" />
                  Descargar PDF
                </Button>
              </header>

              <section className="space-y-16 md:space-y-20">
                {/* 1. Identidad */}
                <div id="identidad" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">1</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Identidad y Domicilio del Responsable</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-6">
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                      En cumplimiento con la LFPDPPP, <strong className="text-slate-900 dark:text-white">Irene García Hernández</strong>, operando como <span className="text-primary font-bold">"Florería Florarte"</span>, con domicilio en Tequila, Jalisco, México, es responsable del uso, protección y tratamiento de sus datos personales.
                    </p>
                  </div>
                </div>

                {/* Rest of sections here... */}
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
    </div>
  );
}
