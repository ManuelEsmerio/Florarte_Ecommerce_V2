
'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Calendar, CheckCircle2, Cookie, Info, ShieldCheck, MousePointer2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CookiesPolicyPage() {
  const sections = [
    { id: 'intro', label: 'Introducción' },
    { id: 'tipos', label: '1. Tipos de Cookies' },
    { id: 'terceros', label: '2. Cookies de Terceros' },
    { id: 'control', label: '3. Control y Gestión' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCFD] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-6xl mx-auto px-6 py-12 md:py-20 w-full">
        <div className="flex flex-col lg:flex-row gap-16 items-start">
          
          {/* Navegación Lateral (Sticky) */}
          <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-28">
            <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 mb-8 ml-1">Contenido</h5>
            <nav className="space-y-5">
              {sections.map((section) => (
                <a 
                  key={section.id}
                  href={`#${section.id}`} 
                  className="group flex items-center gap-4 text-sm font-bold text-slate-500 hover:text-primary transition-all"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 group-hover:bg-primary transition-colors"></span>
                  {section.label}
                </a>
              ))}
            </nav>

            <div className="mt-12 p-8 bg-primary/5 dark:bg-white/5 rounded-[2rem] border border-primary/10 space-y-4">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Cookie className="w-5 h-5" />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Al usar nuestro sitio, usted acepta el uso de cookies para mejorar su experiencia floral.
              </p>
            </div>
          </aside>

          {/* Contenido Principal */}
          <article className="flex-1 bg-white dark:bg-[#1A1A1A] rounded-[2.5rem] p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in">
            <header className="mb-16">
              <h1 className="font-headline text-4xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-8" id="intro">
                Aviso sobre el <br/><span className="italic text-primary">Uso de Cookies</span>
              </h1>
              <div className="flex items-center gap-4 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <Calendar className="w-4 h-4 text-primary/60" />
                <span>Última actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">26 de julio de 2024</strong></span>
              </div>
            </header>

            <section className="space-y-16">
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <p className="text-xl leading-relaxed text-slate-600 dark:text-slate-400 font-medium italic border-l-4 border-primary/20 pl-6 mb-12">
                  En Florería Florarte utilizamos cookies para reconocer su navegador, recordar sus preferencias y ofrecerle una experiencia de compra personalizada y segura.
                </p>
              </div>

              {/* Sección 1 */}
              <div id="tipos" className="scroll-mt-28">
                <div className="flex items-center gap-5 mb-8">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">1</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Tipos de cookies que utilizamos</h2>
                </div>
                <div className="grid gap-4">
                  {[
                    { title: "Cookies Necesarias", desc: "Permiten el funcionamiento básico, acceso a áreas seguras y el carrito de compras.", icon: ShieldCheck },
                    { title: "Cookies de Funcionalidad", desc: "Recuerdan sus preferencias y configuraciones personalizadas.", icon: CheckCircle2 },
                    { title: "Cookies de Análisis", desc: "Nos ayudan a entender el uso del sitio mediante estadísticas anónimas.", icon: MousePointer2 }
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-5 p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/10 transition-all hover:border-primary/20">
                      <item.icon className="w-6 h-6 text-primary shrink-0 mt-1" />
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{item.title}</h4>
                        <p className="text-base text-slate-500 dark:text-slate-400 font-medium">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sección 2 */}
              <div id="control" className="scroll-mt-28">
                <div className="flex items-center gap-5 mb-8">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">2</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Control de cookies</h2>
                </div>
                <div className="space-y-6 md:pl-14">
                  <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">
                    Usted puede configurar su navegador para rechazar o eliminar las cookies en cualquier momento. Tenga en cuenta que la desactivación de algunas cookies puede afectar la funcionalidad del sitio y su experiencia de compra.
                  </p>
                  <div className="flex items-start gap-5 p-6 bg-primary/5 dark:bg-white/5 rounded-3xl border border-primary/10 relative overflow-hidden">
                    <Info className="w-6 h-6 text-primary shrink-0 mt-1" />
                    <p className="text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Para gestionar sus preferencias, consulte la sección de <span className="font-bold text-primary">Ayuda</span> de su navegador preferido (Chrome, Safari, Firefox, etc.).
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
