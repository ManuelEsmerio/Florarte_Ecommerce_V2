
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold font-headline">
                Aviso de Privacidad Integral
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground prose max-w-none">
              <p>
                <strong>Última actualización:</strong> 26 de julio de 2024
              </p>
              <p>
                En cumplimiento con lo dispuesto por la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), Irene García Hernández, en su carácter de persona física con actividad empresarial, operando bajo el nombre comercial “Florería Florarte” (en adelante, “El Responsable”), con domicilio fiscal en Av. Sixto Gorjón #68, Colonia Centro, C.P. 46400, Tequila, Jalisco, México, y con RFC: <strong>[INSERTAR RFC]</strong>, es responsable del tratamiento, uso y protección de sus datos personales.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">1. Datos Personales que Recabamos</h2>
              <p>Para cumplir con las finalidades señaladas en este Aviso, recabamos las siguientes categorías de datos:</p>
              <ul>
                <li><strong>Datos de Identificación:</strong> Nombre completo.</li>
                <li><strong>Datos de Contacto:</strong> Teléfono, correo electrónico, domicilio de entrega.</li>
                <li><strong>Datos Fiscales:</strong> RFC, razón social, régimen fiscal y domicilio fiscal (para facturación).</li>
                <li><strong>Datos Transaccionales:</strong> Historial de compras y pagos (no almacenamos información bancaria sensible).</li>
                <li><strong>Datos de Navegación:</strong> Dirección IP, navegador, sistema operativo, cookies y tecnologías similares.</li>
              </ul>

              <h2 className="text-xl font-semibold text-foreground pt-4">2. Finalidades del Tratamiento de Datos</h2>
              <h4>Finalidades Primarias</h4>
              <p>Necesarias para la prestación del servicio:</p>
              <ul>
                <li>Registro y administración de cuentas.</li>
                <li>Procesamiento, entrega y seguimiento de pedidos.</li>
                <li>Emisión de comprobantes fiscales.</li>
                <li>Atención a clientes, quejas y reclamaciones.</li>
                <li>Prevención de fraudes y validación de información.</li>
              </ul>
              <h4>Finalidades Secundarias</h4>
              <p>No indispensables:</p>
              <ul>
                <li>Envío de promociones y publicidad.</li>
                <li>Encuestas de satisfacción.</li>
                <li>Personalización del sitio.</li>
              </ul>
              <p>Puede solicitar la exclusión de estas finalidades enviando un correo a: 📧 <a href="mailto:soporte@floreriaflorarte.com" className="text-primary hover:underline">soporte@floreriaflorarte.com</a></p>

              <h2 className="text-xl font-semibold text-foreground pt-4">3. Transferencia de Datos</h2>
              <p>Sus datos podrán ser compartidos dentro del territorio nacional con:</p>
              <ul>
                <li>Proveedores de pago (Stripe, PayPal u otros).</li>
                <li>Empresas de mensajería.</li>
                <li>Servicio de Administración Tributaria (SAT).</li>
                <li>Autoridades competentes.</li>
              </ul>
              <p>Estas transferencias no requieren consentimiento conforme al artículo 37 de la LFPDPPP.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">4. Derechos ARCO</h2>
              <p>Usted podrá ejercer sus derechos de:</p>
              <ul>
                <li>✔ Acceso</li>
                <li>✔ Rectificación</li>
                <li>✔ Cancelación</li>
                <li>✔ Oposición</li>
              </ul>
              <p>Mediante solicitud enviada a: 📧 <a href="mailto:soporte@floreriaflorarte.com" className="text-primary hover:underline">soporte@floreriaflorarte.com</a></p>
              <p>La solicitud deberá contener:</p>
              <ul>
                <li>Nombre del titular.</li>
                <li>Documento de identidad.</li>
                <li>Descripción clara de la solicitud.</li>
                <li>Medio de respuesta.</li>
              </ul>
              <p>Responderemos en un plazo máximo de 20 días hábiles, conforme a la ley.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">5. Revocación del Consentimiento</h2>
              <p>Podrá revocar su consentimiento en cualquier momento siguiendo el mismo procedimiento que para los derechos ARCO, considerando que pueden existir obligaciones legales que impidan la eliminación inmediata de sus datos.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">6. Uso de Cookies</h2>
              <p>Utilizamos cookies y tecnologías similares para mejorar su experiencia. Puede consultar los detalles en nuestro <Link href="/cookies-policy" className="text-primary hover:underline">Aviso de Cookies</Link>.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">7. Medidas de Seguridad</h2>
              <p>Florería Florarte implementa medidas administrativas, técnicas y físicas para proteger sus datos personales contra daño, pérdida, alteración, uso indebido o acceso no autorizado.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">8. Cambios al Aviso de Privacidad</h2>
              <p>Este aviso podrá ser modificado en cualquier momento. Las actualizaciones se publicarán en nuestro sitio web oficial.</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
