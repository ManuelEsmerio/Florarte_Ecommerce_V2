'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  ChevronRight, 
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
  History,
  ShieldCheck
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
    const sections = [
      {
        title: '1. Consideraciones Generales',
        content: 'En Florería Florarte elaboramos productos florales personalizados y perecederos, preparados de manera artesanal conforme a cada pedido. Por esta razón, una vez iniciado el proceso de elaboración, los pedidos no pueden ser cancelados ni reembolsados, salvo en los casos expresamente establecidos en el presente documento. Al realizar una compra, el cliente acepta las presentes Políticas.'
      },
      {
        title: '2. Política de Cancelaciones',
        content: '2.1 Cancelaciones Permitidas: El cliente podrá solicitar la cancelación únicamente cuando este se encuentre en estatus "Pendiente" o "Confirmado", y antes de iniciar su preparación. Se realizará reembolso completo al mismo método de pago.\n\n2.2 Cancelaciones No Permitidas: No es posible cancelar cuando el estatus sea "En Proceso", "En Preparación", "En Ruta" o "Entregado". Tampoco aplica en pedidos con menos de 24h de anticipación o temporadas de alta demanda.\n\n2.3 Temporadas Especiales: En fechas como San Valentín o Día de las Madres, las cancelaciones están sujetas a restricciones adicionales.'
      },
      {
        title: '3. Política de Reembolsos',
        content: '3.1 Casos en los que Aplica: Pedido cancelado en plazo, producto no elaborado, error atribuible a Florarte, daños graves comprobables o entrega incorrecta por causa interna.\n\n3.2 Casos en los que No aplica: Pedido ya elaborado, personalizado, error en datos del cliente, ausencia del destinatario o cambios de opinión tras preparación.'
      },
      {
        title: '4. Procedimiento para Solicitar Reembolso',
        content: 'Contactar a Atención al Cliente dentro de las primeras 24h. Proporcionar número de pedido, evidencia fotográfica y descripción clara al correo: soporte@floreriaflorarte.com'
      },
      {
        title: '5. Evaluación y Resolución',
        content: 'Todas las solicitudes serán analizadas. Florarte se reserva el derecho de ofrecer reembolso total o parcial, reposición del producto o saldo a favor según cada caso.'
      },
      {
        title: '6. Plazo de Reembolso',
        content: 'Se procesará en un plazo de 3 a 7 días hábiles, dependiendo del método de pago y la institución bancaria.'
      },
      {
        title: '7. Responsabilidad y Limitación',
        content: 'La responsabilidad máxima se limita al monto efectivamente pagado por el cliente.'
      },
      {
        title: '8. Modificaciones a la Política',
        content: 'Nos reservamos el derecho de modificar estas políticas en cualquier momento. Las actualizaciones estarán disponibles en nuestro sitio web.'
      },
      {
        title: '9. Contacto',
        content: 'Email: soporte@floreriaflorarte.com | Teléfono: Consulte canales oficiales.'
      }
    ];

    sections.forEach(s => {
      addText(s.title, 13, 'bold', [255, 46, 128]);
      addText(s.content);
      cursorY += 5;
    });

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
        {/* Pill Navigation */}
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

        {/* Header Section */}
        <header className="mb-10 md:mb-12 text-center md:text-left px-2 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-4">
            <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight tracking-tight text-balance">
              Política de Reembolsos y <br className="hidden md:block"/><span className="italic text-primary">Cancelaciones</span>
            </h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary/60" />
                Actualización: 2026
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary/60" />
                Lectura de 6 min
              </span>
            </div>
          </div>
          <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2 shrink-0 bg-white dark:bg-zinc-900">
            <Download className="w-4 h-4" />
            Descargar PDF
          </Button>
        </header>

        {/* Main Content Card */}
        <section className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5">
          
          <div className="space-y-16">
            {/* 1. Consideraciones */}
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">1</span>
                <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Consideraciones Generales</h2>
              </div>
              <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium sm:pl-14">
                En Florería Florarte elaboramos productos florales personalizados y perecederos, preparados de manera artesanal conforme a cada pedido. Por esta razón, una vez iniciado el proceso de elaboración, los pedidos no pueden ser cancelados ni reembolsados.
              </p>
            </div>

            {/* 2. Política de Cancelaciones */}
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">2</span>
                <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Cancelaciones</h2>
              </div>
              <div className="sm:pl-14 space-y-8">
                <div className="p-6 bg-emerald-50/50 dark:bg-emerald-500/5 rounded-3xl border border-emerald-100 dark:border-emerald-500/20">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-600 mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> 2.1 Cancelaciones Permitidas</h3>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Únicamente cuando el pedido esté en estatus <span className="font-bold text-slate-900 dark:text-white">"Pendiente" o "Confirmado"</span> antes de su preparación.</p>
                </div>
                <div className="p-6 bg-red-50/50 dark:bg-red-500/5 rounded-3xl border border-red-100 dark:border-red-500/20">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-red-600 mb-3 flex items-center gap-2"><XCircle className="w-4 h-4"/> 2.2 Cancelaciones No Permitidas</h3>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">No será posible cancelar cuando el estatus sea "En Proceso", "En Preparación", "En Ruta" o "Entregado", o en pedidos con menos de 24h de anticipación.</p>
                </div>
              </div>
            </div>

            {/* 3. Política de Reembolsos */}
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">3</span>
                <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Reembolsos</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:pl-14">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">Casos que aplica</h3>
                  {["Pedido cancelado en plazo", "Producto no elaborado", "Error de Florarte", "Daños graves", "Entrega incorrecta"].map((t, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-emerald-50/30 dark:bg-emerald-500/5 rounded-xl text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {t}
                    </div>
                  ))}
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">Casos que NO aplica</h3>
                  {["Pedido elaborado", "Datos incorrectos", "Ausencia del destinatario", "Cambio de opinión", "Daños post-entrega"].map((t, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-red-50/30 dark:bg-red-500/5 rounded-xl text-xs font-bold">
                      <XCircle className="w-4 h-4 text-red-500" /> {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4-9. Procedimiento y Contacto */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:pl-14">
              <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <MessageSquare className="w-5 h-5"/>
                  <h3 className="font-bold">4. Solicitar Reembolso</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">Enviar solicitud dentro de 24h con # pedido y fotos a <strong className="text-foreground">soporte@floreriaflorarte.com</strong></p>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <History className="w-5 h-5"/>
                  <h3 className="font-bold">6. Plazo de Reembolso</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">Una vez aprobado, el proceso toma de <strong className="text-foreground">3 a 7 días hábiles</strong>.</p>
              </div>
            </div>
          </div>

          {/* Support CTA */}
          <div className="mt-20 pt-12 border-t border-slate-100 dark:border-white/5 text-center">
            <div className="inline-flex p-4 bg-primary/5 rounded-full mb-6">
              <Headphones className="w-8 h-8 text-primary" />
            </div>
            <h4 className="text-2xl font-headline font-bold text-slate-900 dark:text-white mb-3">¿Necesitas ayuda con tu pedido?</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-10 max-w-lg mx-auto font-medium px-4">Nuestro equipo de Atención al Cliente está listo para escucharte.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4">
              <Button size="lg" className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg shadow-xl shadow-primary/20 gap-3 group" onClick={handleRefundRequest}>
                <DollarSign className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Solicitar Reembolso
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full sm:w-auto h-14 md:h-16 px-10 rounded-full font-bold text-base md:text-lg border-2 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all duration-300 gap-3 bg-transparent" 
                asChild
              >
                <Link href="/customer-service">
                  Ver Ayuda General
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Scroll Top */}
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
