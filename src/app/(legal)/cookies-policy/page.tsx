
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CookiesPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold font-headline">
                Aviso sobre el Uso de Cookies
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground prose max-w-none">
              <p>
                <strong>Última actualización:</strong> 26 de julio de 2024
              </p>
              <p>
                Florería Florarte informa a los usuarios del sitio web floreriaflorarte.com sobre el uso de cookies y tecnologías similares, en cumplimiento con la legislación aplicable en materia de protección de datos personales.
              </p>
              <p>
                El presente Aviso tiene como finalidad explicar qué son las cookies, cómo las utilizamos y las opciones disponibles para que usted pueda gestionarlas.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">1. ¿Qué son las cookies?</h2>
              <p>
                Las cookies son pequeños archivos de texto que se almacenan en su dispositivo al visitar un sitio web. Permiten reconocer su navegador, recordar sus preferencias y mejorar su experiencia de navegación.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">2. Tipos de cookies que utilizamos</h2>
              <p>En nuestro sitio web utilizamos las siguientes categorías:</p>
               <ul>
                <li><strong>a) Cookies necesarias:</strong> Permiten el funcionamiento básico del sitio, incluyendo acceso a áreas seguras, carrito de compras y procesos de pago.</li>
                <li><strong>b) Cookies de funcionalidad:</strong> Facilitan recordar preferencias del usuario, historial de navegación y configuraciones personalizadas.</li>
                <li><strong>c) Cookies de análisis:</strong> Nos ayudan a conocer el uso del sitio mediante estadísticas anónimas, como páginas visitadas, tiempo de permanencia y patrones de navegación. Podemos utilizar herramientas como Google Analytics u otras similares.</li>
                <li><strong>d) Cookies de publicidad:</strong> Permiten mostrar contenido promocional relevante, incluyendo anuncios basados en intereses, a través de plataformas de terceros.</li>
              </ul>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">3. Cookies de terceros</h2>
              <p>Algunas cookies pueden ser gestionadas por proveedores externos, tales como plataformas de análisis, redes sociales o servicios publicitarios. Estos terceros son responsables de sus propias políticas de privacidad.</p>
             
              <h2 className="text-xl font-semibold text-foreground pt-4">4. Consentimiento</h2>
              <p>Al acceder por primera vez al sitio, se mostrará un banner de consentimiento mediante el cual podrá aceptar, rechazar o configurar el uso de cookies no esenciales.</p>
              <p>Usted puede modificar o revocar su consentimiento en cualquier momento desde la configuración de su navegador o mediante las herramientas disponibles en el sitio.</p>

               <h2 className="text-xl font-semibold text-foreground pt-4">5. Control de cookies</h2>
               <p>Puede configurar su navegador para:</p>
                <ul>
                    <li>Aceptar todas las cookies</li>
                    <li>Rechazar cookies</li>
                    <li>Eliminar cookies existentes</li>
                    <li>Recibir alertas antes de aceptar cookies</li>
                </ul>
                <p>La desactivación de cookies puede afectar el funcionamiento del sitio.</p>
                
               <h2 className="text-xl font-semibold text-foreground pt-4">6. Relación con datos personales</h2>
                <p>Algunas cookies pueden recopilar información considerada como dato personal conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Dicho tratamiento se rige por nuestro Aviso de Privacidad Integral.</p>

               <h2 className="text-xl font-semibold text-foreground pt-4">7. Actualizaciones</h2>
               <p>Florería Florarte podrá modificar este Aviso en cualquier momento. Cualquier cambio será publicado en el sitio web y entrará en vigor a partir de su publicación.</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
