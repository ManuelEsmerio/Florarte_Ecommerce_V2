
'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Calendar, CheckCircle2, ShieldCheck, UserCircle, Mail, MessageSquare, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function PrivacyPolicyPage() {
  const sections = [
    { id: 'intro', label: 'Introducción' },
    { id: 'datos', label: '1. Datos Recabados' },
    { id: 'finalidades', label: '2. Finalidades' },
    { id: 'transferencia', label: '3. Transferencias' },
    { id: 'derechos', label: '4. Derechos ARCO' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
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
              <p className="text-xs font-bold text-primary uppercase tracking-widest">¿Dudas?</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Si tiene preguntas sobre su privacidad escriba a:
              </p>
              <a href="mailto:soporte@floreriaflorarte.com" className="block text-sm font-bold text-primary hover:underline truncate">
                soporte@floreriaflorarte.com
              </a>
            </div>
          </aside>

          {/* Contenido Principal */}
          <article className="flex-1 bg-white dark:bg-[#1A1A1A] rounded-[2.5rem] p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in">
            <header className="mb-16">
              <h1 className="font-headline text-4xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-8" id="intro">
                Aviso de Privacidad Integral
              </h1>
              <div className="flex items-center gap-4 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <Calendar className="w-4 h-4 text-primary/60" />
                <span>Última actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">26 de julio de 2024</strong></span>
              </div>
            </header>

            <section className="space-y-16">
              <p className="text-xl leading-relaxed text-slate-600 dark:text-slate-400 font-medium italic border-l-4 border-primary/20 pl-6 mb-12">
                En cumplimiento con lo dispuesto por la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), 
                <strong> Irene García Hernández</strong>, operando bajo el nombre comercial 
                <span className="text-primary font-bold ml-1">"Florería Florarte"</span>, con domicilio en Tequila, Jalisco, es responsable del tratamiento de sus datos personales.
              </p>

              {/* Sección 1 */}
              <div id="datos" className="scroll-mt-28">
                <div className="flex items-center gap-5 mb-8">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">1</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Datos Personales que Recabamos</h2>
                </div>
                <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">Para cumplir con las finalidades señaladas en este Aviso, recabamos:</p>
                <ul className="grid gap-4">
                  {[
                    { title: "Datos de Identificación", desc: "Nombre completo." },
                    { title: "Datos de Contacto", desc: "Teléfono, correo electrónico, domicilio de entrega." },
                    { title: "Datos Fiscales", desc: "RFC, razón social y domicilio fiscal." },
                    { title: "Datos Transaccionales", desc: "Historial de compras y pagos." }
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-4 p-5 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-primary/30 transition-all">
                      <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                      <span className="text-base font-medium">
                        <strong className="text-slate-900 dark:text-white mr-1">{item.title}:</strong> {item.desc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sección 2 */}
              <div id="finalidades" className="scroll-mt-28">
                <div className="flex items-center gap-5 mb-8">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">2</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Finalidades del Tratamiento</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/10 space-y-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" /> Finalidades Primarias
                    </h3>
                    <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400 font-medium">
                      <li>• Registro y administración de cuentas.</li>
                      <li>• Procesamiento y entrega de pedidos.</li>
                      <li>• Emisión de comprobantes fiscales.</li>
                      <li>• Atención a clientes y quejas.</li>
                    </ul>
                  </div>
                  <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/10 space-y-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" /> Finalidades Secundarias
                    </h3>
                    <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-500 font-medium">
                      <li>• Envío de promociones y publicidad.</li>
                      <li>• Encuestas de satisfacción.</li>
                      <li>• Personalización del sitio.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Sección 3 */}
              <div id="derechos" className="scroll-mt-28">
                <div className="flex items-center gap-5 mb-8">
                  <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">3</span>
                  <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Sus Derechos ARCO</h2>
                </div>
                <div className="prose prose-slate dark:prose-invert max-w-none text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                  <p>
                    Usted tiene derecho a conocer qué datos personales tenemos de usted (Acceso), solicitar su corrección (Rectificación), que los eliminemos de nuestros registros (Cancelación) u oponerse al uso de los mismos para fines específicos (Oposición). 
                  </p>
                  <p className="mt-6">
                    Para ejercer estos derechos, puede enviar una solicitud detallada a nuestro equipo legal a través de <span className="text-primary font-bold">soporte@floreriaflorarte.com</span>.
                  </p>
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
