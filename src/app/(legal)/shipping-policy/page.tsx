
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
  ChevronRight,
  MessageCircle,
  Undo2,
  FileText,
  Scale,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ShippingPolicyPage() {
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
      
      <main className="max-w-7xl mx-auto px-6 py-12 md:py-20 flex-grow">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Sidebar de Centro Legal */}
          <aside className="lg:w-1/4">
            <div className="sticky top-32 space-y-8">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-6 ml-4">Centro Legal</h3>
                <nav className="flex flex-col gap-2">
                  {legalLinks.map((link) => (
                    <Link 
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "group flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm",
                        link.active 
                          ? "bg-primary/10 text-primary border-l-4 border-primary shadow-sm" 
                          : "hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400"
                      )}
                    >
                      <link.icon className={cn("w-5 h-5", link.active ? "text-primary" : "text-slate-400 group-hover:text-primary")} />
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="p-8 bg-white dark:bg-[#1E1E1E] rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-xl shadow-black/5">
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
          <article className="lg:w-3/4 space-y-16 pb-24 animate-fade-in">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-12">
              <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Políticas y Procedimientos</span>
              <h1 className="font-headline text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-8 leading-tight tracking-tight">
                Políticas de <span className="italic text-primary">Envío</span>
              </h1>
              <div className="flex items-center gap-3 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <Truck className="w-4 h-4 text-primary/60" />
                Última actualización: <span className="text-slate-900 dark:text-slate-200">26 de julio de 2024</span>
              </div>
            </header>

            <div className="space-y-16">
              {policies.map((policy) => (
                <section key={policy.id} className="group relative pl-0 md:pl-20 animate-fade-in-up">
                  <div className="hidden md:flex absolute left-0 top-0 w-14 h-14 rounded-2xl bg-primary/5 dark:bg-primary/10 items-center justify-center text-primary transition-all duration-500 group-hover:scale-110 group-hover:bg-primary group-hover:text-white shadow-lg shadow-primary/5">
                    <policy.icon className="w-7 h-7" />
                  </div>
                  <div className="md:hidden flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <policy.icon className="w-5 h-5" />
                    </div>
                    <h2 className="font-headline text-2xl font-bold text-slate-900 dark:text-white">{policy.title}</h2>
                  </div>
                  <h2 className="hidden md:block font-headline text-3xl font-bold text-slate-900 dark:text-white mb-4 transition-colors group-hover:text-primary">
                    {policy.title}
                  </h2>
                  <div className="prose prose-slate dark:prose-invert max-w-none text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                    <p>{policy.content}</p>
                  </div>
                </section>
              ))}
            </div>

            {/* CTA Final */}
            <div className="mt-20 p-10 md:p-16 bg-slate-900 dark:bg-zinc-900 rounded-[3rem] text-center relative overflow-hidden shadow-2xl">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <Truck className="w-full h-full scale-150 -rotate-12" />
              </div>
              
              <h3 className="font-headline text-3xl md:text-4xl text-white mb-6 relative z-10 font-bold">¿Aún tienes dudas?</h3>
              <p className="text-slate-400 max-w-xl mx-auto mb-10 relative z-10 text-lg font-medium leading-relaxed">
                Nuestro equipo de atención al cliente está listo para ayudarte con cualquier consulta sobre tu pedido o nuestras zonas de cobertura.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
                <Button 
                  asChild
                  size="lg"
                  className="h-16 px-10 rounded-full font-bold text-lg bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 gap-3 group"
                >
                  <Link href="/contact">
                    <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Hablar con Soporte
                  </Link>
                </Button>
                <Button 
                  variant="outline"
                  size="lg"
                  className="h-16 px-10 rounded-full font-bold text-lg border-2 border-white/10 text-white hover:bg-white/5 gap-3"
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

      <Footer />
    </div>
  );
}
