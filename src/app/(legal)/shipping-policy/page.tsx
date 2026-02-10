
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ShippingPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold font-headline">
                Políticas de Envío
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground prose max-w-none">
              <p>
                <strong>Última actualización:</strong> 26 de julio de 2024
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">1. Cobertura de Entrega</h2>
              <p>
              Florería Florarte ofrece servicio de entrega a domicilio en Tequila, Jalisco, y en los municipios de la Región Valles. Para envíos fuera de esta zona, será necesario consultar previamente disponibilidad y costos adicionales.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">2. Horarios de Entrega</h2>
              <p>
              Los horarios de entrega se realizan en bloques seleccionables durante la compra. Haremos nuestro mayor esfuerzo por cumplir el horario elegido; sin embargo, este puede verse afectado por factores externos como tráfico, clima, alta demanda o situaciones fortuitas.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">3. Costos de Envío</h2>
              <p>
              El costo de envío se calcula automáticamente en el proceso de compra, con base en la dirección y código postal. Podrán aplicarse cargos adicionales en zonas de difícil acceso o entregas especiales, los cuales serán informados previamente al cliente.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">4. Proceso de Entrega</h2>
              <p>
              Es responsabilidad del cliente proporcionar información completa y correcta. En caso de ausencia del destinatario, intentaremos contactarlo. Si no se logra la entrega, el pedido regresará a tienda y podrá programarse un nuevo intento con costo adicional.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">5. Sustitución de Productos</h2>
              <p>
              En caso de falta de disponibilidad, Florería Florarte podrá sustituir flores, follajes o bases por otros de igual o mayor valor y calidad, procurando conservar el estilo del diseño original. Las flores principales no serán sustituidas sin autorización previa del cliente.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">6. Responsabilidad</h2>
              <p>
              Florería Florarte no será responsable por retrasos derivados de causas ajenas a su operación, tales como accidentes, cierres viales, fenómenos naturales, fallas en servicios externos o eventos de fuerza mayor.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">7. Temporadas de Alta Demanda</h2>
              <p>
              Durante fechas especiales como San Valentín, Día de las Madres u otras temporadas altas, los tiempos de entrega podrán variar y no se garantiza horario exacto.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
