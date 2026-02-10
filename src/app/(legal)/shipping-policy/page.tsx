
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
                Florería Florarte ofrece servicio de entrega a domicilio en la ciudad de Tequila, Jalisco, y en los municipios que conforman la Región Valles. Para entregas fuera de esta área, por favor contáctanos para verificar la disponibilidad y costos adicionales.
              </p>
              <h2 className="text-xl font-semibold text-foreground pt-4">2. Horarios de Entrega</h2>
              <p>
                Nuestros horarios de entrega se dividen en bloques que podrás seleccionar al momento de realizar tu compra. Hacemos nuestro mejor esfuerzo por cumplir con el horario seleccionado, sin embargo, no podemos garantizar una hora exacta de entrega debido a factores externos como el tráfico o las condiciones climáticas.
              </p>
              <h2 className="text-xl font-semibold text-foreground pt-4">3. Costos de Envío</h2>
              <p>
                El costo de envío se calculará automáticamente durante el proceso de checkout, basado en la dirección y código postal de entrega. Te invitamos a revisar nuestra tabla de costos de envío por zona para tener una referencia clara antes de iniciar tu compra. Podrían aplicarse cargos adicionales para entregas en zonas de difícil acceso.
              </p>
               <h2 className="text-xl font-semibold text-foreground pt-4">4. Proceso de Entrega</h2>
              <p>
                Es responsabilidad del cliente proporcionar una dirección de entrega correcta y completa, incluyendo referencias si es posible. En caso de que el destinatario no se encuentre en el domicilio, nuestro repartidor intentará contactarlo por teléfono. Si no es posible completar la entrega, el arreglo floral regresará a nuestra tienda y se podrá programar un segundo intento de entrega con un costo adicional.
              </p>
               <h2 className="text-xl font-semibold text-foreground pt-4">5. Política de Sustitución</h2>
              <p>
                Nos reservamos el derecho de sustituir flores, follajes o bases por otros de igual o mayor valor y calidad, manteniendo siempre la estética y el diseño del arreglo original, en caso de no contar con disponibilidad de algún elemento. Esta sustitución se realizará sin previo aviso, garantizando la satisfacción del cliente.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
