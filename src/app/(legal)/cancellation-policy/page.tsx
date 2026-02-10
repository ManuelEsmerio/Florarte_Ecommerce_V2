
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
                En Florería Florarte, nuestro objetivo es garantizar tu completa satisfacción. Entendemos que pueden surgir situaciones que requieran una cancelación o una devolución. A continuación, detallamos nuestras políticas, diseñadas para ser justas tanto para nuestros clientes como para la naturaleza perecedera de nuestros productos.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">1. Política de Cancelación</h2>
              <p>Podrás cancelar tu pedido desde tu cuenta siempre y cuando se encuentre en el estatus de "Pendiente". Al cancelar tu pedido, la devolución se emitirá al mismo método de pago con el que hiciste el pedido.</p>
              <p>
                Una vez que tu pedido se encuentre en el estatus de “En Proceso” o posteriores, ya no será posible cancelarlo. Esto se debe a que nuestros arreglos florales son <strong>productos perecederos</strong> y se preparan con anticipación para garantizar su frescura y entrega puntual.
              </p>
              <p>
                Si tu pedido fue realizado con menos de 24 horas de antelación a la fecha de entrega, no podrás cancelarlo automáticamente desde tu cuenta. En este caso, deberás <a href="/contact" className="text-primary hover:underline">contactarnos</a> inmediatamente para que nuestro equipo evalúe la posibilidad de cancelación.
              </p>
              <p>Si necesitas ayuda para cancelar un pedido, no dudes en <a href="/contact" className="text-primary hover:underline">contactarnos</a>.</p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">2. Política de Reembolsos</h2>
               <h4>Proceso de Reembolso</h4>
               <p>En caso de que canceles tu pedido desde tu cuenta en el estado permitido, el reembolso incluirá el total del pedido.</p>
               <p>Si reportaste algún inconveniente con un pedido dentro de las primeras 48 horas después de la entrega y solicitaste una devolución, la cantidad reembolsada dependerá de lo acordado con nuestro equipo de Atención al Cliente.</p>
               <p>Las devoluciones tardan de 3 a 7 días hábiles en reflejarse en el mismo método de pago con el que hiciste la compra. Si después de ese periodo aún no recibes tu dinero, te recomendamos contactar a tu banco.</p>
               <p>Si solicitaste el reembolso de un pedido que pagaste en OXXO, Tiendas, o con transferencia SPEI, por favor <a href="/contact" className="text-primary hover:underline">contáctanos</a> para coordinar el proceso.</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
