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
  Download,
  User,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  Globe,
  Lock,
  RefreshCw,
  Info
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
    doc.text('Aviso de Privacidad Integral', margin, cursorY);
    cursorY += 10;

    doc.setFontSize(10);
    doc.text('Actualizado: 26 de julio de 2024', margin, cursorY);
    doc.setLineWidth(0.5);
    cursorY += 5;
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 10;

    // Content
    addText('1. Identidad y Domicilio del Responsable', 13, 'bold', [233, 30, 99]);
    addText('En cumplimiento con lo dispuesto por la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), Irene García Hernández, operando bajo el nombre comercial "Florería Florarte", con domicilio en Tequila, Jalisco, México, es responsable del uso, protección y tratamiento de sus datos personales.');
    addText('Correo de contacto: soporte@floreriaflorarte.com');
    addText('Teléfono: +52 33 1109 1333');

    addText('2. Datos Personales que Recabamos', 13, 'bold', [233, 30, 99]);
    addText('Para la correcta prestación de nuestros servicios, podremos recabar las siguientes categorías de datos personales:');
    addText('a) Datos de Identificación: Nombre completo, Firma, Identificación oficial (en casos específicos).');
    addText('b) Datos de Contacto: Teléfono, Correo electrónico, Domicilio de entrega.');
    addText('c) Datos Fiscales: RFC, Razón social, Régimen fiscal, Constancia de situación fiscal.');
    addText('d) Datos Transaccionales: Historial de compras, Productos adquiridos, Información de facturación, Métodos de pago.');
    addText('e) Datos de Navegación: Dirección IP, Tipo de navegador, Sistema operativo, Cookies, Páginas visitadas.');

    addText('3. Finalidades del Tratamiento', 13, 'bold', [233, 30, 99]);
    addText('3.1 Finalidades Primarias (Necesarias): Crear y administrar su cuenta, Procesar pedidos y entregas, Emitir comprobantes fiscales, Gestionar pagos, Brindar atención al cliente, Atender quejas y aclaraciones, Cumplir obligaciones legales.');
    addText('3.2 Finalidades Secundarias (Opcionales): Envío de promociones, Ofertas personalizadas, Publicidad, Encuestas de satisfacción, Estudios de mercado, Mejora de productos y servicios.');

    addText('4. Uso de Cookies', 13, 'bold', [233, 30, 99]);
    addText('Nuestro sitio web utiliza cookies para mejorar tu experiencia, recordar preferencias, analizar tráfico y aumentar seguridad. Puede deshabilitarlas desde su navegador.');

    addText('5. Transferencia de Datos Personales', 13, 'bold', [233, 30, 99]);
    addText('Florería Florarte podrá compartir sus datos únicamente con pasarelas de pago, proveedores logísticos, servicios de mensajería y autoridades competentes. No vendemos sus datos.');

    addText('6. Derechos ARCO', 13, 'bold', [233, 30, 99]);
    addText('Usted tiene derecho a Acceso, Rectificación, Cancelación y Oposición. Para ejercerlos, envíe una solicitud a soporte@floreriaflorarte.com con su nombre, medio de contacto e identificación.');

    addText('7. Revocación del Consentimiento', 13, 'bold', [233, 30, 99]);
    addText('Puede revocar su consentimiento en cualquier momento enviando un correo a soporte@floreriaflorarte.com. La revocación no tendrá efectos retroactivos.');

    addText('8. Medidas de Seguridad', 13, 'bold', [233, 30, 99]);
    addText('Implementamos medidas técnicas y administrativas como servidores seguros, protocolos SSL y accesos restringidos para prevenir accesos no autorizados o pérdida de información.');

    addText('9. Cambios al Aviso', 13, 'bold', [233, 30, 99]);
    addText('Nos reservamos el derecho de modificar este Aviso. Las actualizaciones estarán disponibles en www.floreriaflorarte.com.');

    addText('10. Consentimiento del Titular', 13, 'bold', [233, 30, 99]);
    addText('Al proporcionar sus datos personales y utilizar nuestros servicios, usted reconoce haber leído y aceptado el presente Aviso de Privacidad.');

    doc.save('aviso-privacidad-florarte.pdf');
    toast({ title: 'Descarga iniciada', description: 'El documento PDF se está descargando.' });
  };

  const sections = [
    { id: 'identidad', label: '1. Identidad' },
    { id: 'datos', label: '2. Datos Recabados' },
    { id: 'finalidades', label: '3. Finalidades' },
    { id: 'cookies', label: '4. Cookies' },
    { id: 'transferencia', label: '5. Transferencia' },
    { id: 'derechos', label: '6. Derechos ARCO' },
    { id: 'revocacion', label: '7. Revocación' },
    { id: 'seguridad', label: '8. Seguridad' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#0F0F0F] text-slate-800 dark:text-slate-300 font-sans transition-colors duration-300">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-20 w-full">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          
          {/* Navegación Lateral (Sticky) */}
          <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-28">
            <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 mb-6 ml-1">Contenido</h5>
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
              <p className="text-xs font-bold text-primary uppercase tracking-widest">¿Dudas sobre privacidad?</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Escriba a nuestro oficial de privacidad:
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
                  <span className="text-primary font-bold tracking-[0.3em] text-[10px] uppercase mb-4 block">Protección de Datos Personales</span>
                  <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-4 text-balance">
                    Aviso de Privacidad <br className="hidden md:block"/><span className="italic text-primary">Integral</span>
                  </h1>
                  <div className="flex items-center justify-center md:justify-start gap-4 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-4">
                    <Calendar className="w-4 h-4 text-primary/60" />
                    <span>Última actualización: <strong className="text-slate-900 dark:text-slate-200 ml-1">26 de julio de 2024</strong></span>
                  </div>
                </div>
                <Button onClick={handleDownloadPDF} variant="outline" className="rounded-full h-12 px-6 border-2 font-bold gap-2 hover:bg-primary hover:text-white hover:border-primary transition-all">
                  <Download className="w-4 h-4" />
                  Descargar PDF
                </Button>
              </header>

              <section className="space-y-16 md:space-y-20">
                {/* 1. Identidad */}
                <div id="identidad" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">1</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Identidad y Domicilio del Responsable</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-6">
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                      En cumplimiento con la LFPDPPP, <strong className="text-slate-900 dark:text-white">Irene García Hernández</strong>, operando como <span className="text-primary font-bold">"Florería Florarte"</span>, con domicilio en Tequila, Jalisco, México, es responsable del uso, protección y tratamiento de sus datos personales.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center gap-4 border border-slate-100 dark:border-white/10">
                        <Mail className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Correo de contacto</p>
                          <p className="text-sm font-bold">soporte@floreriaflorarte.com</p>
                        </div>
                      </div>
                      <div className="p-5 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center gap-4 border border-slate-100 dark:border-white/10">
                        <Phone className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Teléfono</p>
                          <p className="text-sm font-bold">+52 33 1109 1333</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Datos Recabados */}
                <div id="datos" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">2</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Datos Personales que Recabamos</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-6">
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium">Para la correcta prestación de nuestros servicios, podremos recabar:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                      {[
                        { title: "Identificación", desc: "Nombre completo, firma e identificación oficial.", icon: User },
                        { title: "Contacto", desc: "Teléfono, correo y domicilio de entrega.", icon: MapPin },
                        { title: "Fiscales", desc: "RFC, razón social y régimen fiscal.", icon: FileText },
                        { title: "Transaccionales", desc: "Historial de compras y métodos de pago.", icon: CreditCard },
                        { title: "Navegación", desc: "IP, navegador, cookies y páginas visitadas.", icon: Globe }
                      ].map((item, i) => (
                        <div key={i} className="flex items-start gap-4 p-5 md:p-6 bg-slate-50 dark:bg-white/5 rounded-xl md:rounded-2xl border border-slate-100 dark:border-white/10 transition-all hover:border-primary/30">
                          <item.icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm md:text-base font-medium leading-relaxed">
                            <strong className="text-slate-900 dark:text-white mr-1">{item.title}:</strong> {item.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-2xl border border-primary/10 italic text-sm text-slate-500 dark:text-slate-400">
                      <Info className="w-5 h-5 text-primary shrink-0" />
                      <p>Florería Florarte no recaba datos personales sensibles, salvo en los casos estrictamente necesarios y con consentimiento expreso.</p>
                    </div>
                  </div>
                </div>

                {/* 3. Finalidades */}
                <div id="finalidades" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">3</span>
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
                      <ul className="space-y-3 text-sm md:text-base text-slate-600 dark:text-slate-400 font-medium list-disc pl-4">
                        <li>Administración de su cuenta.</li>
                        <li>Procesamiento de pedidos y entregas.</li>
                        <li>Emisión de facturación.</li>
                        <li>Atención a clientes y quejas.</li>
                        <li>Cumplimiento de obligaciones legales.</li>
                      </ul>
                    </div>
                    <div className="p-6 md:p-8 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-[2.5rem] border border-slate-100 dark:border-white/10 space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-500 shrink-0">
                          <MessageSquare className="w-5 h-5" />
                        </div>
                        <h3 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400">Finalidades Secundarias</h3>
                      </div>
                      <ul className="space-y-3 text-sm md:text-base text-slate-500 dark:text-slate-500 font-medium list-disc pl-4">
                        <li>Envío de promociones y publicidad.</li>
                        <li>Ofertas personalizadas.</li>
                        <li>Encuestas de satisfacción.</li>
                        <li>Mejora de productos y servicios.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 4. Cookies */}
                <div id="cookies" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">4</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Uso de Cookies</h2>
                  </div>
                  <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed sm:pl-10 md:pl-14">
                    Nuestro sitio web utiliza cookies para mejorar su experiencia, recordar preferencias, analizar tráfico y aumentar seguridad. Puede deshabilitarlas desde su navegador. Sin embargo, algunas funciones podrían verse limitadas. Para más información consulte nuestro <Link href="/cookies-policy" className="text-primary hover:underline font-bold">Aviso de Cookies</Link>.
                  </p>
                </div>

                {/* 5. Transferencia */}
                <div id="transferencia" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">5</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Transferencia de Datos</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-6">
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium">Florería Florarte podrá compartir sus datos únicamente con:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {["Pasarelas de pago (Stripe/PayPal)", "Proveedores logísticos", "Servicios de mensajería", "Autoridades competentes"].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/10">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                          <span className="text-sm font-bold">{item}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-sm italic text-muted-foreground font-medium">Estas transferencias son necesarias para la prestación del servicio. En ningún caso venderemos sus datos.</p>
                  </div>
                </div>

                {/* 6. Derechos ARCO */}
                <div id="derechos" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">6</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Sus Derechos ARCO</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 space-y-8">
                    <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                      Usted tiene derecho a conocer qué datos personales tenemos de usted (Acceso), solicitar su corrección (Rectificación), que los eliminemos (Cancelación) u oponerse al uso de los mismos (Oposición).
                    </p>
                    <div className="p-8 bg-primary/5 dark:bg-white/5 rounded-[2rem] border-2 border-dashed border-primary/20 text-center space-y-4">
                      <p className="text-sm md:text-base font-bold text-slate-900 dark:text-white">Para ejercerlos, envíe su solicitud a:</p>
                      <a href="mailto:soporte@floreriaflorarte.com" className="text-lg md:text-xl font-bold text-primary hover:underline break-all block">
                        soporte@floreriaflorarte.com
                      </a>
                      <p className="text-xs text-muted-foreground max-w-sm mx-auto uppercase tracking-tighter">Incluya nombre, medio de contacto, copia de identificación y descripción clara de la solicitud.</p>
                    </div>
                  </div>
                </div>

                {/* 7. Revocación */}
                <div id="revocacion" className="scroll-mt-28">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">7</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Revocación del Consentimiento</h2>
                  </div>
                  <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed sm:pl-10 md:pl-14">
                    Usted puede revocar en cualquier momento el consentimiento otorgado para el tratamiento de sus datos personales enviando un correo a soporte@floreriaflorarte.com. La revocación no tendrá efectos retroactivos.
                  </p>
                </div>

                {/* 8. Seguridad */}
                <div id="seguridad" className="scroll-mt-28 pb-20">
                  <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
                    <span className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shadow-lg shadow-primary/5 shrink-0">8</span>
                    <h2 className="text-2xl md:text-3xl font-headline font-bold text-slate-900 dark:text-white">Medidas de Seguridad</h2>
                  </div>
                  <div className="sm:pl-10 md:pl-14 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { title: "Servidores Seguros", icon: Lock },
                      { title: "Protocolos SSL/TLS", icon: ShieldCheck },
                      { title: "Accesos Restringidos", icon: User },
                      { title: "Monitoreo Constante", icon: RefreshCw }
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4 p-5 bg-emerald-50/50 dark:bg-emerald-950/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                        <item.icon className="w-5 h-5 text-emerald-600" />
                        <span className="text-sm font-bold text-emerald-800 dark:text-emerald-400">{item.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Footer de la tarjeta */}
              <div className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-slate-100 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Su consentimiento es vital</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Al utilizar nuestros servicios, usted acepta este aviso.</p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 md:gap-4 w-full md:w-auto">
                  <Button variant="outline" className="flex-1 md:flex-initial h-12 px-6 rounded-full font-bold border-2 gap-2" onClick={handleDownloadPDF}>
                    <Download className="w-4 h-4" />
                    Descargar PDF
                  </Button>
                  <Button asChild className="flex-1 md:flex-initial h-12 px-6 rounded-full font-bold shadow-lg shadow-primary/20">
                    <Link href="/">Volver al Inicio</Link>
                  </Button>
                </div>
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
