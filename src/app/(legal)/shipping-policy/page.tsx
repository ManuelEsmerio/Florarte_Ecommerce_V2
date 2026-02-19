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
  Download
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
    doc.setFontSize(22);
    doc.setTextColor(233, 30, 99);
    doc.text('Florería Florarte', 20, 20);
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Políticas de Envío y Entrega', 20, 35);
    doc.setFontSize(10);
    doc.text('Actualizado: 26 de julio de 2024', 20, 45);
    doc.setLineWidth(0.5);
    doc.line(20, 50, 190, 50);
    doc.setFontSize(11);
    const content = doc.splitTextToSize(
      'Ofrecemos envíos en Tequila y Región Valles. Los horarios se eligen en bloques de tiempo. El costo se calcula por código postal. Si el destinatario no se encuentra, se intentará contacto y de lo contrario se reprogramará con cargo extra. En fechas pico como 14 de febrero o 10 de mayo, el horario es abierto.',
      170
    );
    doc.text(content, 20, 60);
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
      content: 'Florería Florarte ofrece servicio de entrega a domicilio en Tequila, Jalisco, y en los municipios de la Región Valles. Para envíos fuera de esta zona, será necesario consultar previamente disponibilidad y costos adicionales mediante nuestros canales oficiales.'
    },
    {
      id: 2,
      title: '2. Horarios de Entrega',
      icon: Clock,
      content: 'Los horarios de entrega se realizan en bloques seleccionables durante el proceso de compra. Haremos nuestro mayor esfuerzo por cumplir el horario elegido; sin embargo, este puede verse afectado por factores externos como tráfico, clima, alta demanda o situaciones fortuitas.'
    },
    {
      id: 3,
      title: '3. Costos de Envío',
      icon: DollarSign,
      content: 'El costo de envío se calcula automáticamente en el proceso de compra, con base en la dirección y código postal. Podrán aplicarse cargos adicionales en zonas de difícil acceso o entregas especiales, los cuales serán informados previamente al cliente.'
    },
    {
      id: 4,
      title: '4. Proceso de Entrega',
      icon: Package,
      content: 'Es responsabilidad del cliente proporcionar información completa y correcta. En caso de ausencia del destinatario, intentaremos contactarlo. Si no se logra la entrega, el pedido regresará a tienda y podrá programarse un nuevo intento con costo adicional.'
    },
    {
      id: 5,
      title: '5. Sustitución de Productos',
      icon: RefreshCw,
      content: 'En caso de falta de disponibilidad, Florería Florarte podrá sustituir flores, follajes o bases por otros de igual o mayor valor y calidad, procurando conservar el estilo del diseño original. Las flores principales no serán sustituidas sin autorización previa del cliente.'
    },
    {
      id: 6,
      title: '6. Responsabilidad',
      icon: ShieldCheck,
      content: 'Florería Florarte no será responsable por retrasos derivados de causas ajenas a su operación, tales como accidentes, cierres viales, fenómenos naturales, fallas en servicios externos o eventos de fuerza mayor.'
    },
    {
      id: 7,
      title: '7. Temporadas de Alta Demanda',
      icon: Megaphone,
      content: 'Durante fechas especiales (San Valentín, Día de las Madres, etc.), los horarios de entrega podrán ser más amplios de lo habitual. Recomendamos realizar sus pedidos con suficiente anticipación para garantizar la disponibilidad.'
    }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#121212] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-20 flex-grow w-full">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
          
          {/* Sidebar de Centro Legal */}
          <aside className="lg:w-1/4">
            <div className="sticky top-32 space-y-6 md:space-y-8">
              <div className="bg-white dark:bg-[#1E1E1E] p-2 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm lg:shadow-none lg:bg-transparent lg:border-none lg:p-0">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-4 md:mb-6 ml-4 hidden lg:block">Centro Legal</h3>
                <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar gap-2 p-2 lg:p-0">
                  {legalLinks.map((link) => (
                    <Link 
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "group flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 rounded-xl md:rounded-2xl transition-all duration-300 font-bold text-xs md:text-sm whitespace-nowrap",
                        link.active 
                          ? "bg-primary/10 text-primary border-l-2 md:border-l-4 border-primary shadow-sm" 
                          : "hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400"
                      )}
                    >
                      <link.icon className={cn("w-4 h-4 md:w-5 md:h-5", link.active ? "text-primary" : "text-slate-400 group-hover:text-primary")} />
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="hidden lg:block p-8 bg-white dark:bg-[#1E1E1E] rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-xl shadow-black/5">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 italic font-medium leading-relaxed">
                  ¿Necesitas ayuda con tu entrega o cobertura?
                </p>
                <a 
                  href="https://wa.me/523311091333" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary font-bold text-sm flex items-center gap-2 hover:translate-x-1 transition-transform"
                >
                  Escríbenos por WhatsApp
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </aside>

          {/* Contenido Principal de Políticas */}
          <article className="lg:w-3/4 space-y-12 md:space-y-16 pb-24 animate-fade-in w-full">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-10 md:pb-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-8">
              <div>
                <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Políticas y Procedimientos</span>
                <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 md:mb-8 leading-tight tracking-tight text-balance">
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
                  {/* Icono Escritorio */}
                  <div className="hidden md:flex absolute left-0 top-0 w-14 h-14 rounded-2xl bg-primary/5 dark:bg-primary/10 items-center justify-center text-primary transition-all duration-500 group-hover:scale-110 group-hover:bg-primary group-hover:text-white shadow-lg shadow-primary/5">
                    <policy.icon className="w-7 h-7" />
                  </div>
                  
                  {/* Título e Icono Móvil */}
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
                  className="h-14 md:h-16 px-8 md:px-10 rounded-full font-bold text-base md:text-lg border-2 border-white/10 text-white hover:bg-white/5 gap-3"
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
