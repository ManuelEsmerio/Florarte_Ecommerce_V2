
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CancellationPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold font-headline">
                Política de Devoluciones y Cancelaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground prose max-w-none">
              <p>
                <strong>Última actualización:</strong> 26 de julio de 2024
              </p>
              <p>
                En Florería Florarte buscamos garantizar tu satisfacción. Sin embargo, debido a la naturaleza perecedera de nuestros productos, las cancelaciones y devoluciones están sujetas a las siguientes condiciones.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">1. Política de Cancelación</h2>
              <p>Podrás cancelar tu pedido desde tu cuenta únicamente mientras se encuentre en estatus “Pendiente”. En este caso, el reembolso se realizará al mismo método de pago utilizado.</p>
              <p>
                Una vez que el pedido cambie a estatus “En Proceso” o posterior, no será posible cancelarlo, ya que el arreglo comienza su preparación.
              </p>
              <p>
                Los pedidos realizados con menos de 24 horas de anticipación a la fecha de entrega no son cancelables automáticamente. En estos casos, deberás contactarnos de inmediato para evaluar la solicitud.
              </p>
              <p>
                Durante temporadas de alta demanda (San Valentín, Día de las Madres u otras fechas especiales), las cancelaciones podrán estar sujetas a restricciones adicionales.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">2. Política de Reembolsos</h2>
               <h4>Proceso de Reembolso</h4>
               <p>Los reembolsos aplican únicamente cuando:</p>
                <ul>
                    <li>El pedido haya sido cancelado dentro del plazo permitido.</li>
                    <li>El producto presente daños comprobables al momento de la entrega.</li>
                    <li>Exista un error atribuible a Florería Florarte.</li>
                </ul>
               <p>En estos casos, el monto a reembolsar será determinado por nuestro equipo de Atención al Cliente.</p>
               <p>No aplican reembolsos en casos de:</p>
                <ul>
                    <li>Error en los datos proporcionados por el cliente.</li>
                    <li>Ausencia del destinatario.</li>
                    <li>Cambios de opinión posteriores a la preparación.</li>
                    <li>Retrasos ocasionados por causas ajenas a la empresa.</li>
                </ul>
               <p>Los reembolsos se procesan en un plazo de 3 a 7 días hábiles, dependiendo del método de pago y la institución bancaria.</p>
               <p>Para pagos realizados en tiendas de conveniencia o transferencias SPEI, será necesario contactar a nuestro equipo para coordinar el proceso.</p>

                <h2 className="text-xl font-semibold text-foreground pt-4">3. Casos de Fuerza Mayor</h2>
                <p>
                    Florería Florarte no será responsable por cancelaciones, retrasos o afectaciones derivadas de eventos fuera de su control, como fenómenos naturales, cierres viales, fallas en servicios externos o situaciones de emergencia.
                </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
