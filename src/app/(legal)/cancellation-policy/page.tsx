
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
  ArrowUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function CancellationPolicyPage() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCFD] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-4xl mx-auto px-6 py-12 md:py-20">
        {/* Header de la página */}
        <header className="mb-12 animate-fade-in">
          <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-slate-500 mb-8">
            <Link href="/" className="hover:text-primary transition-colors font-bold">Inicio</Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-slate-400 dark:text-slate-600 font-bold">Políticas</span>
          </nav>
          
          <h1 className="font-headline text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-8 leading-tight tracking-tight">
            Política de Reembolsos y <br/><span className="italic text-primary">Cancelaciones</span>
          </h1>
          
          <div className="flex flex-wrap items-center gap-6 text-slate-500 text-xs font-bold uppercase tracking-widest">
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
        </header>

        {/* Contenido Principal */}
        <section className="bg-white dark:bg-[#1A1A1A] rounded-[2.5rem] p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in-up">
          <div className="prose prose-slate dark:prose-invert max-w-none mb-16">
            <p className="text-xl leading-relaxed text-slate-600 dark:text-slate-400 font-medium italic border-l-4 border-primary/20 pl-6">
              En Florería Florarte, nos esforzamos por ofrecer la más alta calidad en cada uno de nuestros productos. Entendemos que los planes pueden cambiar, por lo que hemos diseñado políticas claras para brindarte la mejor experiencia de servicio.
            </p>
          </div>

          {/* Sección 1: Cancelación */}
          <div className="mb-20">
            <div className="flex items-center gap-5 mb-8">
              <span className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shadow-lg shadow-primary/5">1</span>
              <h2 className="text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Cancelación</h2>
            </div>
            
            <div className="space-y-6 md:pl-16">
              <p className="text-lg leading-relaxed">
                Podrás cancelar tu pedido desde tu cuenta únicamente mientras se encuentre en estatus <span className="text-primary font-bold uppercase tracking-tighter bg-primary/5 px-2 py-0.5 rounded">"Pendiente"</span>. En este caso, el reembolso se realizará al mismo método de pago utilizado.
              </p>
              
              <div className="flex items-start gap-5 p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/10 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/40"></div>
                <Info className="w-6 h-6 text-primary shrink-0 mt-1" />
                <p className="text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed">
                  Una vez que el pedido cambie a estatus <span className="text-slate-900 dark:text-white font-bold">"En Proceso"</span> o posterior, no será posible cancelarlo, ya que el arreglo comienza su preparación artesanal personalizada.
                </p>
              </div>

              <ul className="grid gap-4 mt-8">
                <li className="flex items-start gap-4 p-4 rounded-2xl hover:bg-muted/30 transition-colors">
                  <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />
                  <span className="text-sm font-medium">Pedidos realizados con menos de 24 horas de anticipación no son cancelables automáticamente.</span>
                </li>
                <li className="flex items-start gap-4 p-4 rounded-2xl hover:bg-muted/30 transition-colors">
                  <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />
                  <span className="text-sm font-medium">Durante temporadas de alta demanda (San Valentín, Día de las Madres), las cancelaciones están sujetas a restricciones adicionales por saturación de taller.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Sección 2: Reembolsos */}
          <div className="mb-20">
            <div className="flex items-center gap-5 mb-8">
              <span className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shadow-lg shadow-primary/5">2</span>
              <h2 className="text-3xl font-headline font-bold text-slate-900 dark:text-white">Política de Reembolsos</h2>
            </div>
            
            <div className="md:pl-16 space-y-10">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-6 ml-1">Casos en los que aplica</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    "Pedido cancelado en el plazo permitido",
                    "Daños comprobables al momento de la entrega",
                    "Error atribuible a Florería Florarte"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-4 bg-slate-50 dark:bg-white/5 p-5 rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-emerald-500/30 transition-all">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm font-bold">{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-dashed border-primary/20 bg-primary/5 rounded-[2.5rem] p-8 md:p-10">
                <h3 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                  <XCircle className="w-6 h-6" />
                  No aplican reembolsos en:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-10">
                  {[
                    "Error en datos de entrega del cliente",
                    "Ausencia del destinatario en domicilio",
                    "Cambios de opinión tras preparación",
                    "Retrasos por causas ajenas a la empresa"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0"></div>
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground font-medium italic bg-muted/30 p-4 rounded-xl">
                * Los reembolsos se procesan en un plazo de 3 a 7 días hábiles, dependiendo del método de pago y la institución bancaria correspondiente.
              </p>
            </div>
          </div>

          {/* Sección 3: Fuerza Mayor */}
          <div className="mb-12">
            <div className="flex items-center gap-5 mb-8">
              <span className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shadow-lg shadow-primary/5">3</span>
              <h2 className="text-3xl font-headline font-bold text-slate-900 dark:text-white">Casos de Fuerza Mayor</h2>
            </div>
            <div className="md:pl-16">
              <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                Florería Florarte no será responsable por cancelaciones, retrasos o afectaciones derivadas de eventos fuera de su control, como fenómenos naturales, cierres viales, fallas en servicios externos o situaciones de emergencia sanitaria global.
              </p>
            </div>
          </div>

          {/* Ayuda CTA */}
          <div className="mt-20 pt-16 border-t border-slate-100 dark:border-white/5 text-center">
            <div className="inline-flex p-4 bg-primary/5 rounded-full mb-6">
              <Headphones className="w-10 h-10 text-primary" />
            </div>
            <h4 className="text-2xl font-headline font-bold text-slate-900 dark:text-white mb-4">¿Necesitas ayuda con tu pedido?</h4>
            <p className="text-slate-500 dark:text-slate-400 mb-10 max-w-lg mx-auto font-medium">Nuestro equipo de Atención al Cliente está listo para escucharte y resolver cualquier inconveniente con tu compra.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto h-16 px-10 rounded-full font-bold text-lg shadow-xl shadow-primary/20 gap-3 group">
                <DollarSign className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Solicitar Reembolso
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-16 px-10 rounded-full font-bold text-lg border-2 gap-3" asChild>
                <Link href="/contact">
                  <Headphones className="w-5 h-5" />
                  Contactar Soporte
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Footer de navegación legal */}
        <footer className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-12 py-16 border-t border-slate-200 dark:border-white/10">
          <div className="space-y-6">
            <h5 className="font-bold text-slate-900 dark:text-white uppercase text-[10px] tracking-[0.3em]">Políticas Legales</h5>
            <ul className="space-y-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              <li><Link href="/terms-and-conditions" className="hover:text-primary transition-colors">Términos de Uso</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-primary transition-colors">Aviso de Privacidad</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-primary transition-colors">Política de Envíos</Link></li>
              <li><Link href="/cookies-policy" className="hover:text-primary transition-colors">Uso de Cookies</Link></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h5 className="font-bold text-slate-900 dark:text-white uppercase text-[10px] tracking-[0.3em]">Explorar Tienda</h5>
            <ul className="space-y-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-primary transition-colors">Nuestra Historia</Link></li>
              <li><Link href="/products/all" className="hover:text-primary transition-colors">Colecciones</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">Blog Floral</Link></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h5 className="font-bold text-slate-900 dark:text-white uppercase text-[10px] tracking-[0.3em]">Síguenos</h5>
            <div className="flex gap-4">
              {['facebook', 'instagram', 'twitter'].map((social) => (
                <a 
                  key={social} 
                  href="#" 
                  className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:bg-primary hover:text-white transition-all shadow-sm"
                >
                  <span className="sr-only">{social}</span>
                  {/* Simplificado por motivos de demo, usar iconos reales de lucide */}
                  <div className="w-5 h-5 bg-current mask-social" />
                </a>
              ))}
            </div>
          </div>
        </footer>
        
        <div className="text-center py-10 text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em]">
          © 2024 Florería Florarte. Elevando momentos.
        </div>
      </main>

      {/* Botón Flotante para subir */}
      <button 
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl flex items-center justify-center hover:bg-primary dark:hover:bg-primary dark:hover:text-white transition-all group z-40"
      >
        <ArrowUp className="w-6 h-6 group-hover:-translate-y-1 transition-transform" />
      </button>

      <Footer />
    </div>
  );
}
