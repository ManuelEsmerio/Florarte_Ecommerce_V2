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
  Scale,
  MessageSquare,
  AlertTriangle,
  ShieldCheck,
  History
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
    doc.text('Políticas de Reembolsos y Cancelaciones', margin, cursorY);
    cursorY += 10;

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Florería Florarte', margin, cursorY);
    cursorY += 8;

    doc.setFontSize(10);
    doc.text('Última actualización: 26 de julio de 2026', margin, cursorY);
    doc.setLineWidth(0.5);
    cursorY += 5;
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 10;

    // Content
    addText('1. Consideraciones Generales', 13, 'bold', [255, 46, 128]);
    addText('En Florería Florarte elaboramos productos florales personalizados y perecederos, preparados de manera artesanal conforme a cada pedido. Por esta razón, una vez iniciado el proceso de elaboración, los pedidos no pueden ser cancelados ni reembolsados, salvo en los casos expresamente establecidos en el presente documento. Al realizar una compra, el cliente acepta las presentes Políticas.');

    addText('2. Política de Cancelaciones', 13, 'bold', [255, 46, 128]);
    addText('2.1 Cancelaciones Permitidas: Podrá solicitar la cancelación únicamente en estatus "Pendiente" o "Confirmado", antes de iniciar su preparación. Se realizará reembolso completo al mismo método de pago.');
    addText('2.2 Cancelaciones No Permitidas: No es posible cancelar en estatus "En Proceso", "En Preparación", "En Ruta" o "Entregado". Tampoco en pedidos con menos de 24h de anticipación o temporadas de alta demanda.');
    addText('2.3 Temporadas Especiales: En fechas como San Valentín o Día de las Madres, las cancelaciones tienen restricciones adicionales por saturación de taller.');

    addText('3. Política de Reembolsos', 13, 'bold', [255, 46, 128]);
    addText('3.1 Casos en los que aplica: Pedido cancelado en plazo, error atribuible a Florarte, daños graves comprobables o entrega incorrecta.');
    addText('3.2 Casos en los que No aplica: Pedido elaborado, personalizado, error en datos del cliente, ausencia del destinatario o cambios de opinión tras preparación.');

    addText('4. Procedimiento para Solicitar Reembolso', 13, 'bold', [255, 46, 128]);
    addText('Contactar a Atención al Cliente dentro de las primeras 24h. Proporcionar número de pedido, evidencia fotográfica y descripción al correo: soporte@floreriaflorarte.com');

    addText('5. Evaluación y Resolución', 13, 'bold', [255, 46, 128]);
    addText('Florarte se reserva el derecho de ofrecer reembolso total o parcial, reposición del producto o saldo a favor según cada caso analizado.');

    addText('6. Plazo de Reembolso', 13, 'bold', [255, 46, 128]);
    addText('Se procesará en un plazo de 3 a 7 días hábiles, dependiendo del banco.');

    addText('7. Responsabilidad y Limitación', 13, 'bold', [255, 46, 128]);
    addText('La responsabilidad se limita al monto efectivamente pagado por el cliente.');

    addText('8. Modificaciones', 13, 'bold', [255, 46, 128]);
    addText('Nos reservamos el derecho de modificar estas políticas. Actualizaciones en floreriaflorarte.com');

    addText('9. Contacto', 13, 'bold', [255, 46, 128]);
    addText('Email: soporte@floreriaflorarte.com | Teléfono: Consulte canales oficiales.');

    doc.save('politicas-reembolsos-cancelaciones-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento oficial se está descargando.' });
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
            
            <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 leading-tight tracking-tight text-balance">
              Política de Reembolsos y <br className="hidden md:block"/><span className="italic text-primary">Cancelaciones</span>
            </h1>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 md:gap-6 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary/60" />
                Actualización: 26 de julio de 2026
              </span>
              <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800"></span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary/60" />
                Lectura de 6 min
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
          
          {/* 1. Consideraciones Generales */}
          <div className="mb-12 md:mb-16">
            <div className="flex items-center gap-4 mb-6 md:mb-8">
              <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">1</span>
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Consideraciones Generales</h2>
            </div>
            <div className="prose prose-slate dark:prose-invert max-w-none sm:pl-14">
              <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                En Florería Florarte elaboramos productos florales personalizados y perecederos, preparados de manera artesanal conforme a cada pedido. Por esta razón, una vez iniciado el proceso de elaboración, los pedidos no pueden ser cancelados ni reembolsados, salvo en los casos expresamente establecidos en este documento.
              </p>
            </div>
          </div>

          {/* 2. Política de Cancelación */}
          <div className="mb-12 md:mb-16">
            <div className="flex items-center gap-4 mb-6 md:mb-8">
              <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">2</span>
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Cancelaciones</h2>
            </div>
            
            <div className="space-y-8 sm:pl-14">
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-500"/> 2.1 Cancelaciones Permitidas</h3>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Podrás solicitar la cancelación únicamente mientras el pedido esté en estatus <span className="font-bold uppercase tracking-tighter text-slate-900 dark:text-white bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded">"Pendiente"</span> o "Confirmado". Se realizará reembolso completo.</p>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><XCircle className="w-5 h-5 text-red-500"/> 2.2 Cancelaciones No Permitidas</h3>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 mb-4">No será posible cancelar cuando el pedido esté "En Proceso", "En Preparación", "En Ruta" o "Entregado".</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {["Pedidos con < 24h de anticipación", "Pedidos urgentes", "Temporadas de alta demanda", "Pedidos corporativos"].map((text, i) => (
                    <div key={i} className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                      <span className="text-xs font-bold">{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-3">2.3 Temporadas Especiales</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 italic">En San Valentín, Día de las Madres y festivos, las cancelaciones están sujetas a restricciones adicionales por saturación.</p>
              </div>
            </div>
          </div>

          {/* 3. Política de Reembolsos */}
          <div className="mb-12 md:mb-16">
            <div className="flex items-center gap-4 mb-6 md:mb-8">
              <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">3</span>
              <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Reembolsos</h2>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:pl-14">
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-600">3.1 Casos que APLICA</h3>
                <div className="space-y-2">
                  {[
                    "Cancelación en plazo permitido",
                    "Producto no elaborado",
                    "Error atribuible a Florarte",
                    "Daños graves comprobables",
                    "Entrega incorrecta"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-emerald-50/50 dark:bg-emerald-500/5 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-bold">{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-red-600">3.2 Casos que NO APLICA</h3>
                <div className="space-y-2">
                  {[
                    "Pedido ya elaborado",
                    "Error en datos del cliente",
                    "Ausencia del destinatario",
                    "Cambios de opinión",
                    "Retrasos por causas externas"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-red-50/50 dark:bg-red-500/5 rounded-xl border border-red-100 dark:border-red-500/20">
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="text-xs font-bold">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4-9. Procedimientos, Plazos y Contacto */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:pl-14 mb-12">
            <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-3 mb-4 text-primary">
                <MessageSquare className="w-5 h-5"/>
                <h3 className="font-bold">4. Solicitar Reembolso</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">Contactar dentro de las 24h posteriores enviando # pedido y fotos a <strong className="text-foreground">soporte@floreriaflorarte.com</strong></p>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-3 mb-4 text-primary">
                <History className="w-5 h-5"/>
                <h3 className="font-bold">6. Plazo de Reembolso</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">Una vez aprobado, el reembolso se procesa en un plazo de <strong className="text-foreground font-headline">3 a 7 días hábiles</strong>.</p>
            </div>
          </div>

          {/* Ayuda CTA */}
          <div className="mt-16 pt-12 border-t border-slate-100 dark:border-white/5 text-center">
            <div className="inline-flex p-4 bg-primary/5 rounded-full mb-6">
              <Headphones className="w-8 h-8 text-primary" />
            </div>
            <h4 className="text-2xl font-headline font-bold text-slate-900 dark:text-white mb-3">¿Necesitas ayuda con tu pedido?</h4>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mb-10 max-w-lg mx-auto font-medium px-4">Nuestro equipo de Atención al Cliente está listo para escucharte y resolver cualquier inconveniente con tu compra.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4">
              <Button size="lg" className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg shadow-xl shadow-primary/20 gap-3 group" onClick={handleRefundRequest}>
                <DollarSign className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Solicitar Reembolso
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg border-2 border-primary/30 text-slate-700 dark:text-white hover:bg-primary/5 gap-3" asChild>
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
