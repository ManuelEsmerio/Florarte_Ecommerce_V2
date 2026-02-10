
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
                Bienvenido a Florería Florarte. Al acceder y utilizar nuestro sitio web (floreriaflorarte.com) y realizar una compra, usted (en adelante, "el Usuario") acepta y se obliga a cumplir los siguientes términos y condiciones. Por favor, léalos detenidamente.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">1. Aceptación de los Términos</h2>
              <p>
                El uso de este sitio web constituye su aceptación de estos Términos y Condiciones, así como de nuestro <Link href="/privacy-policy" className="text-primary hover:underline">Aviso de Privacidad</Link> y <Link href="/cookies-policy" className="text-primary hover:underline">Aviso de Cookies</Link>. Si no está de acuerdo con alguno de estos términos, por favor, no utilice nuestro sitio.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">2. Cuentas de Usuario</h2>
              <p>
                Para realizar compras, es posible que necesite crear una cuenta. El Usuario es el único responsable de mantener la confidencialidad de su cuenta y contraseña, así como de restringir el acceso a sus dispositivos. Acepta la responsabilidad de todas las actividades que ocurran bajo su cuenta. Florería Florarte se reserva el derecho de rechazar el servicio, cancelar cuentas o pedidos a su entera discreción.
              </p>
              
               <h2 className="text-xl font-semibold text-foreground pt-4">3. Precios, Pagos y Facturación</h2>
              <p>
                Todos los precios están expresados en Pesos Mexicanos (MXN) e incluyen el Impuesto al Valor Agregado (IVA), salvo que se indique lo contrario. Los costos de envío se detallan en nuestra <Link href="/shipping-policy" className="text-primary hover:underline">Política de Envíos</Link> y se desglosarán en el resumen de compra antes de finalizar el pago. Nos reservamos el derecho de cambiar los precios en cualquier momento sin previo aviso. El pago debe ser realizado en su totalidad a través de las pasarelas de pago disponibles (Stripe, PayPal) antes de la preparación y envío del pedido.
              </p>
              <p>Si requiere factura (CFDI), deberá solicitarla al momento de realizar la compra y proporcionar los datos fiscales correctos (RFC, Razón Social, Régimen Fiscal y Código Postal). No se emitirán facturas de pedidos de meses anteriores.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">4. Propiedad Intelectual</h2>
              <p>
                Todo el contenido incluido en este sitio, como textos, gráficos, logotipos, íconos de botones, imágenes, clips de audio, descargas digitales y software, es propiedad de Florería Florarte o de sus proveedores de contenido y está protegido por las leyes mexicanas e internacionales de derechos de autor.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">5. Productos y Naturaleza Perecedera</h2>
               <p>Nuestros productos, principalmente arreglos florales, son de naturaleza perecedera. Esto significa que su vida útil es limitada y depende del cuidado que reciban. Nos esforzamos por entregar productos de la más alta frescura. Consulte nuestra <Link href="/shipping-policy" className="text-primary hover:underline">Política de Envíos</Link> para conocer nuestra política de sustitución de flores en caso de no disponibilidad.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">6. Política de Envíos y Entregas</h2>
              <p>Los detalles sobre nuestra cobertura, horarios, costos y procesos de entrega se describen en nuestra <Link href="/shipping-policy" className="text-primary hover:underline">Política de Envíos</Link>, la cual forma parte integral de estos términos.</p>
              
               <h2 className="text-xl font-semibold text-foreground pt-4">7. Política de Cancelaciones y Devoluciones</h2>
              <p>Las condiciones para cancelar un pedido, solicitar una devolución o un reembolso están estipuladas en nuestra <Link href="/cancellation-policy" className="text-primary hover:underline">Política de Devoluciones y Cancelaciones</Link>.</p>

              <h2 className="text-xl font-semibold text-foreground pt-4">8. Limitación de Responsabilidad</h2>
              <p>Florería Florarte se compromete a proporcionar un servicio de calidad. Nuestra responsabilidad en caso de cualquier incumplimiento o defecto en el servicio se limitará, como máximo, al reembolso del monto total pagado por el Usuario por el pedido en cuestión. No seremos responsables por daños indirectos, incidentales o consecuentes que resulten del uso de este sitio web o de los productos adquiridos. Esta limitación no aplicará en casos de negligencia grave o dolo por parte de Florería Florarte.</p>

               <h2 className="text-xl font-semibold text-foreground pt-4">9. Ley Aplicable y Jurisdicción</h2>
              <p>
                Estos términos y condiciones se rigen e interpretan de acuerdo con las leyes de los Estados Unidos Mexicanos. Para la resolución de cualquier controversia, las partes se someten a la jurisdicción de los tribunales competentes de la ciudad de Tequila, Jalisco, renunciando a cualquier otro fuero que pudiere corresponderles por razón de sus domicilios presentes o futuros. Asimismo, se reconoce la competencia de la Procuraduría Federal del Consumidor (PROFECO) en la vía administrativa para resolver cualquier controversia sobre la interpretación o cumplimiento de este contrato.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
