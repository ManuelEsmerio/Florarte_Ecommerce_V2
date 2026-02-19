'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  Mail, 
  MessageSquare, 
  ArrowUp,
  Download
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

export default function PrivacyPolicyPage() {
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
    doc.text('Aviso de Privacidad Integral', 20, 35);
    doc.setFontSize(10);
    doc.text('Actualizado: 26 de julio de 2024', 20, 45);
    doc.setLineWidth(0.5);
    doc.line(20, 50, 190, 50);
    doc.setFontSize(11);
    const content = doc.splitTextToSize(
      'En Florería Florarte, protegemos tus datos personales conforme a la LFPDPPP. Los datos recabados como nombre, teléfono y dirección son utilizados exclusivamente para la entrega de pedidos, facturación y mejora del servicio. Tienes derecho a ejercer tus derechos ARCO en cualquier momento escribiendo a soporte@floreriaflorarte.com.',
      170
    );
    doc.text(content, 20, 60);
    doc.save('aviso-privacidad-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const sections = [
    { id: 'intro', label: 'Introducción' },
    { id: 'datos', label: '1. Datos Recabados' },
    { id: 'finalidades', label: '2. Finalidades' },
    { id: 'cookies', label: '3. Uso de Cookies' },
    { id: 'derechos', label: '4. Sus Derechos' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-20 w-full">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          
          {/* Navegación Lateral (Sticky) */}
          <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-28">
            <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 mb-8 ml-1">Contenido</h5>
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
          <article className="flex-1 w-full">
            <div className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-black/5 dark:shadow-none border border-slate-100 dark:border-white/5 animate-fade-in">
              <header className="mb-12 md:mb-16 border-b border-slate-50 dark:border-white/5 pb-10 md:pb-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Protección de Datos</span>
                  <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-4 text-balance" id="intro">
                    Aviso de Privacidad <br className="hidden md:block"/><span className="italic text-primary">Integral</span>
                  </h1>
                  <div className="flex items-center justify-center md:justify-start gap-4 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-4">
                    <Calendar className="w-4 h-4 text-primary/60" />
                    <span>Última actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">26 de julio de 2024</strong></span>
                  </div>
                </div>
                <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2">
                  <Download className="w-4 h-4" />
                  Descargar PDF
                </Button>
              </header>

              <section className="space-y-16 md:space-y-20">
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  <p className="text-lg md:text-xl leading-relaxed text-slate-600 dark:text-slate-400 font-medium italic border-l-4 border-primary/20 pl-5 md:pl-6 mb-10 md:mb-12">
                    En cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), 
                    <strong> Irene García Hernández</strong>, operando como <span className="text-primary font-bold">"Florería Florarte"</span>, 
                    con domicilio en Tequila, Jalisco, es responsable del tratamiento de sus datos personales.
                  </p>
                </div>

                {/* Sección 1 */}
                <div id="datos" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">1</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Datos Personales que Recabamos</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-6">
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium">Para cumplir con las finalidades señaladas, recabamos las siguientes categorías de datos:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                      {[
                        { title: "Identificación", desc: "Nombre completo y firma." },
                        { title: "Contacto", desc: "Teléfono, correo y domicilio de entrega." },
                        { title: "Fiscales", desc: "RFC, razón social y régimen fiscal." },
                        { title: "Transaccionales", desc: "Historial de compras y métodos de pago." },
                        { title: "Navegación", desc: "Dirección IP, navegador y cookies." }
                      ].map((item, i) => (
                        <div key={i} className="flex items-start gap-3 md:gap-4 p-5 md:p-6 bg-slate-50 dark:bg-white/5 rounded-xl md:rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-primary/30 transition-all">
                          <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm md:text-base font-medium leading-relaxed">
                            <strong className="text-slate-900 dark:text-white mr-1">{item.title}:</strong> {item.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sección 2 */}
                <div id="finalidades" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">2</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Finalidades del Tratamiento</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="p-6 md:p-8 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-[2.5rem] border border-slate-100 dark:border-white/10 space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <h3 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-primary">Finalidades Primarias</h3>
                      </div>
                      <p className="text-xs md:text-sm text-slate-500 italic">Necesarias para el servicio:</p>
                      <ul className="space-y-3 text-sm md:text-base text-slate-600 dark:text-slate-400 font-medium list-disc pl-4">
                        <li>Registro y administración de su cuenta.</li>
                        <li>Procesamiento y entrega de sus pedidos.</li>
                        <li>Emisión de facturación electrónica.</li>
                        <li>Atención a clientes y reclamaciones.</li>
                      </ul>
                    </div>
                    <div className="p-6 md:p-8 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-[2.5rem] border border-slate-100 dark:border-white/10 space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-500 shrink-0">
                          <MessageSquare className="w-5 h-5" />
                        </div>
                        <h3 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400">Finalidades Secundarias</h3>
                      </div>
                      <p className="text-xs md:text-sm text-slate-500 italic">No indispensables:</p>
                      <ul className="space-y-3 text-sm md:text-base text-slate-500 dark:text-slate-500 font-medium list-disc pl-4">
                        <li>Envío de promociones y publicidad.</li>
                        <li>Encuestas de satisfacción del servicio.</li>
                        <li>Personalización de su experiencia.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Sección 3 */}
                <div id="cookies" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">3</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Uso de Cookies</h2>
                  </div>
                  <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed sm:pl-10 md:pl-14">
                    Utilizamos cookies para reconocer su navegador y ofrecerle una navegación más fluida. Estas nos permiten recordar sus preferencias y mejorar la seguridad del sitio. Puede deshabilitarlas en cualquier momento desde los ajustes de su navegador.
                  </p>
                </div>

                {/* Sección 4 */}
                <div id="derechos" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">4</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Sus Derechos ARCO</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-8">
                    <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                      Usted tiene derecho a conocer qué datos personales tenemos de usted (Acceso), solicitar su corrección (Rectificación), que los eliminemos de nuestros registros (Cancelación) u oponerse al uso de los mismos para fines específicos (Oposición). 
                    </p>
                    <div className="p-6 md:p-8 bg-primary/5 dark:bg-white/5 rounded-2xl md:rounded-[2rem] border-2 border-dashed border-primary/20 text-center">
                      <p className="text-sm md:text-base font-bold text-slate-900 dark:text-white mb-4">Para ejercer estos derechos, envíe su solicitud a:</p>
                      <a href="mailto:soporte@floreriaflorarte.com" className="text-base md:text-lg font-bold text-primary hover:underline break-all">
                        soporte@floreriaflorarte.com
                      </a>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </article>
        </div>
      </main>

      {/* Botón Flotante para subir */}
      <button 
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl flex items-center justify-center hover:bg-primary dark:hover:bg-primary dark:hover:text-white transition-all group z-40 active:scale-90"
      >
        <ArrowUp className="w-5 h-5 md:w-6 md:h-6 group-hover:-translate-y-1 transition-transform" />
      </button>

      <Footer />
    </div>
  );
}
