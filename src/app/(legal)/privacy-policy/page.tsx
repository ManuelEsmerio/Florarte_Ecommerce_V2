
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
                De conformidad con lo dispuesto en la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), <strong>Florería Florarte</strong> (en adelante "El Responsable"), con domicilio fiscal en Av. Sixto Gorjón #68, Colonia Centro, C.P. 46400, Tequila, Jalisco, México y con RFC: FLOA850401XXX, es responsable del tratamiento y protección de sus datos personales.
              </p>
              <h2 className="text-xl font-semibold text-foreground pt-4">1. ¿Qué datos personales recabamos?</h2>
              <p>
                Para llevar a cabo las finalidades descritas en este aviso, recabamos las siguientes categorías de datos personales:
              </p>
              <ul>
                <li><strong>Datos de Identificación:</strong> Nombre completo, firma.</li>
                <li><strong>Datos de Contacto:</strong> Correo electrónico, número de teléfono, domicilio de entrega (calle, número, colonia, código postal, ciudad, estado).</li>
                <li><strong>Datos Fiscales:</strong> Registro Federal de Contribuyentes (RFC), domicilio fiscal (en caso de requerir factura).</li>
                <li><strong>Datos Transaccionales:</strong> Información de pagos (no almacenamos números de tarjeta de crédito, estos son procesados por nuestros proveedores de pago certificados), historial de compras.</li>
                <li><strong>Datos de Uso del Sitio Web:</strong> Dirección IP, tipo de navegador, sistema operativo, y datos recolectados a través de cookies y otras tecnologías (ver nuestro Aviso de Cookies).</li>
              </ul>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">2. ¿Para qué fines utilizamos sus datos personales?</h2>
              <p>
                Sus datos personales serán utilizados para las siguientes finalidades:
              </p>
              <h4>Finalidades Primarias (Necesarias para el servicio):</h4>
               <ul>
                <li>Crear y gestionar su cuenta de usuario en nuestro sitio web.</li>
                <li>Procesar, dar seguimiento, entregar y cobrar sus pedidos.</li>
                <li>Realizar la facturación correspondiente a sus compras.</li>
                <li>Contactarlo para dar seguimiento al servicio o resolver cualquier incidencia relacionada con su pedido.</li>
                <li>Atender sus solicitudes de información, quejas o reclamaciones.</li>
                <li>Validar la veracidad de su información y prevenir fraudes.</li>
              </ul>
               <h4>Finalidades Secundarias (No necesarias, pero nos permiten ofrecerle un mejor servicio):</h4>
                 <ul>
                <li>Enviarle comunicaciones promocionales, descuentos y novedades sobre nuestros productos.</li>
                <li>Realizar encuestas de satisfacción para mejorar la calidad de nuestro servicio.</li>
                <li>Personalizar su experiencia de navegación en nuestro sitio web.</li>
              </ul>
              <p>
                Si no desea que sus datos personales sean tratados para estas finalidades secundarias, puede manifestar su negativa enviando un correo a <a href="mailto:soporte@floreriaflorarte.com">soporte@floreriaflorarte.com</a>.
              </p>

               <h2 className="text-xl font-semibold text-foreground pt-4">3. ¿Con quién compartimos su información?</h2>
               <p>Le informamos que sus datos personales son compartidos dentro del país con las siguientes personas, empresas, organizaciones o autoridades distintas a nosotros, para los siguientes fines:</p>
                <ul>
                    <li><strong>Proveedores de Servicios de Pago (ej. Stripe, PayPal):</strong> Para procesar de forma segura sus transacciones.</li>
                    <li><strong>Empresas de Mensajería y Logística:</strong> Para realizar la entrega de sus pedidos.</li>
                    <li><strong>Autoridades competentes:</strong> En caso de ser requerido por una orden judicial o disposición legal.</li>
                </ul>
                <p>No requerimos su consentimiento para estas transferencias, ya que son necesarias para cumplir con las obligaciones derivadas de la relación jurídica con usted, de conformidad con el artículo 37 de la LFPDPPP.</p>

               <h2 className="text-xl font-semibold text-foreground pt-4">4. Derechos ARCO (Acceso, Rectificación, Cancelación y Oposición)</h2>
              <p>
                Usted tiene derecho a Acceder a sus datos personales, solicitar su Rectificación en caso de ser inexactos, pedir su Cancelación cuando considere que no se utilizan adecuadamente, así como Oponerse a su tratamiento para fines específicos. Para ejercer sus derechos ARCO, por favor envíe una solicitud por escrito al correo <a href="mailto:soporte@floreriaflorarte.com">soporte@floreriaflorarte.com</a>, la cual deberá contener:
              </p>
              <ul>
                  <li>Nombre completo del titular.</li>
                  <li>Documento que acredite su identidad (ej. INE, pasaporte).</li>
                  <li>Descripción clara y precisa de los datos sobre los que busca ejercer su derecho.</li>
              </ul>
              <p>Nos comunicaremos con usted en un plazo máximo de 20 días hábiles para informarle sobre la procedencia de su solicitud, y si resulta procedente, se hará efectiva dentro de los 15 días hábiles siguientes a la fecha en que se comunique la respuesta.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">5. Revocación del Consentimiento</h2>
              <p>Usted puede revocar el consentimiento que nos haya otorgado para el tratamiento de sus datos personales. Sin embargo, es importante que tenga en cuenta que no en todos los casos podremos atender su solicitud o concluir el uso de forma inmediata, ya que es posible que por alguna obligación legal requiramos seguir tratando sus datos. Para revocar su consentimiento, deberá presentar su solicitud en los mismos términos que para los derechos ARCO.</p>
              

               <h2 className="text-xl font-semibold text-foreground pt-4">6. Uso de Cookies y Tecnologías de Rastreo</h2>
                <p>Utilizamos cookies y otras tecnologías para mejorar su experiencia en nuestro sitio web. Para más información sobre cómo las utilizamos y cómo puede deshabilitarlas, por favor consulte nuestro <Link href="/cookies-policy" className="text-primary hover:underline">Aviso de Cookies</Link>.</p>

               <h2 className="text-xl font-semibold text-foreground pt-4">7. Cambios al Aviso de Privacidad</h2>
              <p>
                El presente aviso de privacidad puede sufrir modificaciones, cambios o actualizaciones derivadas de nuevos requerimientos legales o de nuestras prácticas de privacidad. Nos comprometemos a mantenerlo informado sobre los cambios que pueda sufrir el presente, a través de nuestro sitio web.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
