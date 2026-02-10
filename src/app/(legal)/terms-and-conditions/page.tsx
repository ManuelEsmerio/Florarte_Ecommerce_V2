
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function TermsAndConditionsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold font-headline">
                Términos y Condiciones de Uso
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground prose max-w-none">
              <p>
                <strong>Última actualización:</strong> 26 de julio de 2024
              </p>
              <p>
                Bienvenido a Florería Florarte. Al acceder, navegar y realizar compras en el sitio web floreriaflorarte.com (en adelante, el “Sitio”), usted acepta estos Términos y Condiciones, así como nuestro <Link href="/privacy-policy" className="text-primary hover:underline">Aviso de Privacidad</Link>, <Link href="/cookies-policy" className="text-primary hover:underline">Aviso de Cookies</Link> y políticas relacionadas.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">1. Aceptación de los Términos</h2>
              <p>
                El uso del Sitio implica la aceptación plena de estos Términos. Si no está de acuerdo con ellos, deberá abstenerse de utilizar el Sitio.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">2. Cuentas de Usuario</h2>
              <p>
                El Usuario es responsable de mantener la confidencialidad de su cuenta y contraseña, así como de todas las actividades realizadas desde ella. Florería Florarte se reserva el derecho de suspender o cancelar cuentas y pedidos en caso de uso indebido, incumplimiento de estos términos o actividades sospechosas.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">3. Precios, Pagos y Facturación</h2>
              <p>
                Los precios se muestran en Pesos Mexicanos (MXN) e incluyen IVA, salvo indicación expresa. Los costos de envío se detallan antes de finalizar la compra. Florería Florarte se reserva el derecho de corregir errores tipográficos, precios incorrectos o fallas técnicas, incluso después de realizada la compra.
              </p>
              <p>
                El pago deberá realizarse en su totalidad mediante las pasarelas disponibles (Stripe, PayPal u otras). La facturación (CFDI) deberá solicitarla al momento de la compra, proporcionando datos fiscales correctos. No se emitirán facturas de periodos anteriores.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">4. Propiedad Intelectual</h2>
              <p>
                Todo el contenido del Sitio es propiedad de Florería Florarte o de sus licenciantes y está protegido por la legislación mexicana e internacional. Queda prohibida su reproducción, distribución o uso no autorizado.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">5. Productos Perecederos</h2>
              <p>
                Los productos ofrecidos son de naturaleza perecedera. Las variaciones naturales no constituyen defecto. Consulte las políticas de sustitución y entrega para más información.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">6. Envíos, Entregas y Cancelaciones</h2>
              <p>
                Las condiciones aplicables a envíos, entregas, cancelaciones y devoluciones se rigen por las políticas correspondientes, las cuales forman parte integral de estos Términos.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">7. Uso del Sitio</h2>
              <p>
                El Usuario se compromete a utilizar el Sitio de forma lícita y adecuada. Queda prohibido cualquier uso que pueda afectar la seguridad, disponibilidad o funcionamiento del Sitio, así como el uso automatizado o fraudulento.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">8. Enlaces a Terceros</h2>
              <p>
                El Sitio puede contener enlaces a servicios de terceros. Florería Florarte no se responsabiliza por el contenido, funcionamiento o políticas de dichos sitios externos.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">9. Limitación de Responsabilidad</h2>
              <p>
                La responsabilidad de Florería Florarte se limitará, en su caso, al monto efectivamente pagado por el Usuario por el pedido correspondiente. No se responderá por daños indirectos, incidentales o consecuentes, salvo en casos de negligencia grave o dolo conforme a la legislación aplicable.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">10. Modificaciones</h2>
              <p>
                Florería Florarte podrá modificar estos Términos en cualquier momento. Las modificaciones entrarán en vigor a partir de su publicación en el Sitio.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">11. Ley Aplicable y Jurisdicción</h2>
              <p>
                Estos Términos se rigen por las leyes de los Estados Unidos Mexicanos. Para cualquier controversia, las partes se someten a los tribunales competentes de Tequila, Jalisco, reconociendo la competencia de la PROFECO en la vía administrativa.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
