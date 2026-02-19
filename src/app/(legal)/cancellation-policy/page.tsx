'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  ChevronRight, 
  Info, 
  CheckCircle2, 
  XCircle, 
  DollarSign, 
  Headphones,
  ArrowUp,
  Download,
  Truck,
  Undo2,
  FileText,
  Scale
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { cn } from '@/lib/utils';

export default function CancellationPolicyPage() {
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
    doc.text('Política de Reembolsos y Cancelaciones', 20, 35);
    doc.setFontSize(10);
    doc.text('Actualizado: 26 de julio de 2024', 20, 45);
    doc.setLineWidth(0.5);
    doc.line(20, 50, 190, 50);
    doc.setFontSize(11);
    const content = doc.splitTextToSize(
      'Podrás cancelar tu pedido únicamente mientras se encuentre en estatus "Pendiente". Una vez en proceso, el reembolso no aplica debido a la naturaleza perecedera. Los reembolsos se procesan en un periodo de 3 a 7 días hábiles tras la validación de la solicitud.',
      170
    );
    doc.text(content, 20, 60);
    doc.save('politica-reembolsos-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const handleRefundRequest = () => {
    window.location.href = 'mailto:soporte@floreriaflorarte.com?subject=Solicitud de Reembolso - ORD[Tu Numero]';
  };

  const legalLinks = [
    { href: '/shipping-policy', label: 'Envío', icon: Truck, active: false },
    { href: '/cancellation-policy', label: 'Reembolsos', icon: Undo2, active: true },
    { href: '/terms-and-conditions', label: 'Términos', icon: FileText, active: false },
    { href: '/privacy-policy', label: 'Privacidad', icon: Scale, active: false },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCFD] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-16 w-full">
        {/* Navegación tipo Cápsula */}
        <div className="flex justify-center mb-12">
          <nav className="inline-flex items-center bg-white dark:bg-[#1A1A1A] p-1.5 rounded-full border border-slate-200 dark:border-white/10 shadow-xl shadow-black/5 overflow-x-auto no-scrollbar max-w-full">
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
        <header className="mb-10 md:mb-12 animate-fade-in text-center md:text-left px-2 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <nav className="flex items-center justify-center md:justify-start gap-2 text-[10px] uppercase tracking-[0.3em] text-slate-500 mb-6 md:mb-8">
              <Link href="/" className="hover:text-primary transition-colors font-bold">Inicio</Link>
              <ChevronRight className="w-3 h-3 text-slate-300" />
              <span className="text-slate-400 dark:text-slate-600 font-bold">Políticas</span>
            </nav>
            
            <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 md:mb-8 leading-tight tracking-tight text-balance">
              Política de Reembolsos y <br className="hidden md:block"/><span className="italic text-primary">Cancelaciones</span>
            </h1>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 md:gap-6 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary/60" />
                Actualización: 26 de julio de 2024
              </span>
              <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800"></span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary/60" />
                Lectura de 4 min
              </span>
            </div>
          </div>
          <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2 shrink-0">
            <Download className="w-4 h-4" />
            Descargar PDF
          </Button>
        </header>

        {/* Contenido Principal */}
        <section className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in-up">
          <div className="prose prose-slate dark:prose-invert max-w-none mb-12 md:mb-16">
            <p className="text-lg md:text-xl leading-relaxed text-slate-600 dark:text-slate-400 font-medium italic border-l-4 border-primary/20 pl-5 md:pl-6">
              En Florería Florarte, nos esforzamos por ofrecer la más alta calidad en cada uno de nuestros productos. Entendemos que los planes pueden cambiar, por lo que hemos diseñado políticas claras para brindarte la mejor experiencia de servicio.
            </p>
          </div>

          {/* Sección 1: Cancelación */}
          <div className="mb-16 md:mb-20">
            <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
              <span className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg md:text-xl shadow-lg shadow-primary/5 shrink-0">1</span>
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Cancelación</h2>
            </div>
            
            <div className="space-y-6 sm:pl-10 md:pl-16">
              <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                Podrás cancelar tu pedido desde tu cuenta únicamente mientras se encuentre en estatus <span className="text-primary font-bold uppercase tracking-tighter bg-primary/5 px-2 py-0.5 rounded">"Pendiente"</span>. En este caso, el reembolso se realizará al mismo método de pago utilizado.
              </p>
              
              <div className="flex items-start gap-4 md:gap-5 p-5 md:p-6 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-3xl border border-slate-100 dark:border-white/10 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/40"></div>
                <Info className="w-5 h-5 md:w-6 md:h-6 text-primary shrink-0 mt-1" />
                <p className="text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed">
                  Una vez que el pedido cambie a estatus <span className="text-slate-900 dark:text-white font-bold">"En Proceso"</span> o posterior, no será posible cancelarlo, ya que el arreglo comienza su preparación artesanal personalizada.
                </p>
              </div>

              <ul className="grid gap-3 md:gap-4 mt-6">
                <li className="flex items-start gap-3 md:gap-4 p-3 md:p-4 rounded-xl md:rounded-2xl hover:bg-muted/30 transition-colors">
                  <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm md:text-base font-medium">Pedidos realizados con menos de 24 horas de anticipación no son cancelables automáticamente.</span>
                </li>
                <li className="flex items-start gap-3 md:gap-4 p-3 md:p-4 rounded-xl md:rounded-2xl hover:bg-muted/30 transition-colors">
                  <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm md:text-base font-medium">Durante temporadas de alta demanda (San Valentín, Día de las Madres), las cancelaciones están sujetas a restricciones adicionales por saturación de taller.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Sección 2: Reembolsos */}
          <div className="mb-16 md:mb-20">
            <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
              <span className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg md:text-xl shadow-lg shadow-primary/5 shrink-0">2</span>
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Reembolsos</h2>
            </div>
            
            <div className="sm:pl-10 md:pl-16 space-y-8 md:space-y-10">
              <div>
                <h3 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-6 ml-1">Casos en los que aplica</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {[
                    "Pedido cancelado en el plazo permitido",
                    "Daños comprobables al momento de la entrega",
                    "Error atribuible a Florería Florarte"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3 md:gap-4 bg-slate-50 dark:bg-white/5 p-4 md:p-5 rounded-xl md:rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-emerald-500/30 transition-all">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span className="text-xs md:text-sm font-bold">{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-dashed border-primary/20 bg-primary/5 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10">
                <h3 className="text-lg md:text-xl font-bold mb-6 md:mb-8 flex items-center gap-3 text-primary">
                  <XCircle className="w-5 h-5 md:w-6 md:h-6" />
                  No aplican reembolsos en:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 md:gap-y-6 md:gap-x-10">
                  {[
                    "Error en datos de entrega del cliente",
                    "Ausencia del destinatario en domicilio",
                    "Cambios de opinión tras preparación",
                    "Retrasos por causas ajenas a la empresa"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0"></div>
                      <span className="text-xs md:text-sm font-medium text-slate-600 dark:text-slate-300">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <p className="text-[10px] md:text-xs text-muted-foreground font-medium italic bg-muted/30 p-4 rounded-xl">
                * Los reembolsos se procesan en un plazo de 3 a 7 días hábiles, dependiendo del método de pago y la institución bancaria correspondiente.
              </p>
            </div>
          </div>

          {/* Ayuda CTA */}
          <div className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-slate-100 dark:border-white/5 text-center">
            <div className="inline-flex p-4 bg-primary/5 rounded-full mb-6">
              <Headphones className="w-8 h-8 md:w-10 md:h-10 text-primary" />
            </div>
            <h4 className="text-xl md:text-2xl font-headline font-bold text-slate-900 dark:text-white mb-3">¿Necesitas ayuda con tu pedido?</h4>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mb-10 max-w-lg mx-auto font-medium px-4">Nuestro equipo de Atención al Cliente está listo para escucharte y resolver cualquier inconveniente con tu compra.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 px-4">
              <Button size="lg" className="w-full sm:w-auto h-14 md:h-16 px-8 md:px-10 rounded-full font-bold text-base md:text-lg shadow-xl shadow-primary/20 gap-3 group" onClick={handleRefundRequest}>
                <DollarSign className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Solicitar Reembolso
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 md:h-16 px-8 md:px-10 rounded-full font-bold text-base md:text-lg border-2 border-primary/30 text-white hover:bg-white/10 gap-3 bg-transparent" asChild>
                <Link href="/customer-service">
                  Ver Ayuda General
                </Link>
              </Button>
            </div>
          </div>
        </section>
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
