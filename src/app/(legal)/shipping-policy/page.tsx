'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Truck, 
  Clock, 
  Map, 
  DollarSign, 
  Package, 
  RefreshCw, 
  ShieldCheck, 
  Megaphone,
  Undo2,
  FileText,
  Scale,
  ArrowRight,
  MessageCircle,
  ArrowUp,
  Download,
  HelpCircle,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

export default function ShippingPolicyPage() {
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
    doc.text('Políticas de Envío y Entrega', margin, cursorY);
    cursorY += 10;

    doc.setFontSize(10);
    doc.text('Actualizado: 26 de julio de 2024', margin, cursorY);
    doc.setLineWidth(0.5);
    cursorY += 5;
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 10;

    // Content - 9 Points
    addText('1. Cobertura de Entrega', 13, 'bold', [233, 30, 99]);
    addText('Florería Florarte ofrece servicio de entrega a domicilio en Tequila, Jalisco, y en los municipios que conforman la Región Valles. Para envíos fuera de esta zona, será necesario consultar previamente la disponibilidad, tiempos y costos adicionales a través de nuestros canales oficiales. Nos reservamos el derecho de rechazar pedidos cuya ubicación represente un riesgo operativo o logístico.');

    addText('2. Horarios de Entrega', 13, 'bold', [233, 30, 99]);
    addText('Los horarios de entrega se realizan en bloques de tiempo seleccionables durante el proceso de compra. Aunque realizamos nuestro mayor esfuerzo por cumplir el horario elegido, este puede verse afectado por factores externos como: Tráfico, Condiciones climáticas, Alta demanda, Accidentes o Situaciones imprevistas. Por lo anterior, los horarios se consideran estimados y no garantizados.');

    addText('3. Costos de Envío', 13, 'bold', [233, 30, 99]);
    addText('El costo de envío se calcula automáticamente durante el proceso de compra, con base en la dirección de entrega, código postal y zona de cobertura. Podrán aplicarse cargos adicionales en zonas de difícil acceso, entregas urgentes, ubicaciones remotas o solicitudes especiales. Cualquier cargo adicional será informado al cliente antes de confirmar su pedido.');

    addText('4. Proceso de Entrega', 13, 'bold', [233, 30, 99]);
    addText('Es responsabilidad del cliente proporcionar información completa, correcta y actualizada. Esto incluye dirección exacta, referencias, teléfono de contacto y nombre del destinatario. En caso de ausencia del destinatario, intentaremos contactarlo. Si no se logra concretar la entrega, el pedido regresará a nuestras instalaciones y podrá reprogramarse un nuevo intento con costo adicional.');

    addText('5. Sustitución de Productos', 13, 'bold', [233, 30, 99]);
    addText('Debido a la naturaleza de los productos florales y su disponibilidad estacional, en ocasiones podrá ser necesario realizar sustituciones. En estos casos se utilizarán flores, follajes o bases de igual o mayor valor y calidad, conservando el estilo original. Las flores principales no serán sustituidas sin autorización previa del cliente.');

    addText('6. Responsabilidad y Fuerza Mayor', 13, 'bold', [233, 30, 99]);
    addText('Florería Florarte no será responsable por retrasos, daños o incumplimientos derivados de causas ajenas a su operación, incluyendo accidentes viales, cierres de calles, fenómenos naturales, fallas en servicios de terceros, manifestaciones o casos fortuitos.');

    addText('7. Temporadas de Alta Demanda', 13, 'bold', [233, 30, 99]);
    addText('Durante fechas especiales como San Valentín o Día de las Madres, los tiempos de entrega podrán ampliarse. Los pedidos se procesan por orden de confirmación y la disponibilidad es limitada.');

    addText('8. Confirmación de Entrega', 13, 'bold', [233, 30, 99]);
    addText('La entrega se considerará realizada cuando el pedido sea recibido por el destinatario, por una persona autorizada o dejado en recepción. A partir de ese momento, la responsabilidad pasa al cliente o destinatario.');

    addText('9. Aclaraciones y Soporte', 13, 'bold', [233, 30, 99]);
    addText('Para cualquier duda relacionada con su envío, puede comunicarse con nosotros a través de soporte@floreriaflorarte.com.');

    doc.save('politica-envio-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const legalLinks = [
    { href: '/shipping-policy', label: 'Envío', icon: Truck, active: true },
    { href: '/cancellation-policy', label: 'Reembolsos', icon: Undo2, active: false },
    { href: '/terms-and-conditions', label: 'Términos', icon: FileText, active: false },
    { href: '/privacy-policy', label: 'Privacidad', icon: Scale, active: false },
  ];

  const policies = [
    {
      id: 1,
      title: '1. Cobertura de Entrega',
      icon: Map,
      content: 'Florería Florarte ofrece servicio de entrega a domicilio en Tequila, Jalisco, y en los municipios que conforman la Región Valles. Para envíos fuera de esta zona, será necesario consultar previamente la disponibilidad, tiempos y costos adicionales a través de nuestros canales oficiales.'
    },
    {
      id: 2,
      title: '2. Horarios de Entrega',
      icon: Clock,
      content: 'Los horarios de entrega se realizan en bloques de tiempo seleccionables durante el proceso de compra. Aunque realizamos nuestro mayor esfuerzo por cumplir el horario elegido, este puede verse afectado por factores externos como tráfico, clima o alta demanda.'
    },
    {
      id: 3,
      title: '3. Costos de Envío',
      icon: DollarSign,
      content: 'El costo de envío se calcula automáticamente con base en la dirección de entrega y código postal. Podrán aplicarse cargos adicionales en zonas de difícil acceso o ubicaciones remotas.'
    },
    {
      id: 4,
      title: '4. Proceso de Entrega',
      icon: Package,
      content: 'Es responsabilidad del cliente proporcionar información completa. En caso de ausencia del destinatario, el pedido regresará a tienda y podrá reprogramarse con costo adicional.'
    },
    {
      id: 5,
      title: '5. Sustitución de Productos',
      icon: RefreshCw,
      content: 'En ocasiones podrá ser necesario realizar sustituciones por flores de igual o mayor valor y calidad, respetando siempre el diseño original.'
    },
    {
      id: 6,
      title: '6. Responsabilidad y Fuerza Mayor',
      icon: ShieldCheck,
      content: 'No somos responsables por retrasos derivados de accidentes, cierres de calles, fenómenos naturales o fallas en servicios de terceros.'
    },
    {
      id: 7,
      title: '7. Temporadas de Alta Demanda',
      icon: Megaphone,
      content: 'En fechas como San Valentín o Día de las Madres, recomendamos realizar pedidos con anticipación ya que los horarios pueden ampliarse.'
    },
    {
      id: 8,
      title: '8. Confirmación de Entrega',
      icon: CheckCircle,
      content: 'La entrega se considera realizada al recibir el destinatario o dejar en recepción autorizada.'
    },
    {
      id: 9,
      title: '9. Aclaraciones y Soporte',
      icon: HelpCircle,
      content: 'Para cualquier duda, escríbenos a soporte@floreriaflorarte.com. Nuestro equipo te atenderá con gusto.'
    }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-16 flex-grow w-full">
        {/* Navegación tipo Cápsula - Estilo Premium */}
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

        {/* Contenido Principal */}
        <article className="space-y-12 md:space-y-16 animate-fade-in w-full">
          <header className="border-b border-slate-200 dark:border-white/5 pb-10 md:pb-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-8">
            <div>
              <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Políticas y Procedimientos</span>
              <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-tight tracking-tight text-balance">
                Políticas de <span className="italic text-primary">Envío</span>
              </h1>
              <div className="flex items-center justify-center md:justify-start gap-3 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                <Truck className="w-4 h-4 text-primary/60" />
                Última actualización: <span className="text-slate-900 dark:text-slate-200">26 de julio de 2024</span>
              </div>
            </div>
            <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2 shrink-0">
              <Download className="w-4 h-4" />
              Descargar PDF
            </Button>
          </header>

          <div className="space-y-12 md:space-y-16">
            {policies.map((policy) => (
              <section key={policy.id} className="group relative pl-0 md:pl-20 animate-fade-in-up">
                <div className="hidden md:flex absolute left-0 top-0 w-14 h-14 rounded-2xl bg-primary/5 dark:bg-primary/10 items-center justify-center text-primary transition-all duration-500 group-hover:scale-110 group-hover:bg-primary group-hover:text-white shadow-lg shadow-primary/5">
                  <policy.icon className="w-7 h-7" />
                </div>
                
                <div className="md:hidden flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <policy.icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-headline text-xl font-bold text-slate-900 dark:text-white leading-tight">{policy.title}</h2>
                </div>
                
                <h2 className="hidden md:block font-headline text-3xl font-bold text-slate-900 dark:text-white mb-4 transition-colors group-hover:text-primary">
                  {policy.title}
                </h2>
                <div className="prose prose-slate dark:prose-invert max-w-none text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                  <p>{policy.content}</p>
                </div>
              </section>
            ))}
          </div>

          {/* CTA Final */}
          <div className="mt-16 md:mt-20 p-8 md:p-16 bg-slate-900 dark:bg-zinc-900 rounded-[2rem] md:rounded-[3rem] text-center relative overflow-hidden shadow-2xl">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
              <Truck className="w-full h-full scale-150 -rotate-12" />
            </div>
            
            <h3 className="font-headline text-2xl md:text-4xl text-white mb-4 md:mb-6 relative z-10 font-bold px-4">¿Aún tienes dudas?</h3>
            <p className="text-slate-400 max-w-xl mx-auto mb-8 md:mb-10 relative z-10 text-sm md:text-lg font-medium leading-relaxed px-4">
              Nuestro equipo de atención al cliente está listo para ayudarte con cualquier consulta sobre tu pedido o nuestras zonas de cobertura.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center relative z-10 px-4">
              <Button 
                asChild
                size="lg"
                className="h-14 md:h-16 px-8 md:px-10 rounded-full font-bold text-base md:text-lg bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 gap-3 group"
              >
                <Link href="/contact">
                  <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Hablar con Soporte
                </Link>
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="h-14 md:h-16 px-8 md:px-10 rounded-full font-bold text-base md:text-lg border-2 border-primary/30 text-white hover:bg-white/10 gap-3 bg-transparent"
                asChild
              >
                <Link href="/customer-service">
                  Ver Ayuda General
                </Link>
              </Button>
            </div>
          </div>
        </article>
      </main>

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
