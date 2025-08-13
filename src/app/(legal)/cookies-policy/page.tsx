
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
                Este Aviso de Cookies explica cómo <strong>Florería Florarte</strong> ("nosotros", "nuestro") utiliza cookies y tecnologías similares para reconocerte cuando visitas nuestro sitio web en floreriaflorarte.com. Explica qué son estas tecnologías y por qué las usamos, así como tus derechos para controlar nuestro uso de ellas.
              </p>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">1. ¿Qué es una cookie?</h2>
              <p>
                Una cookie es un pequeño archivo de texto que un sitio web guarda en tu computadora o dispositivo móvil cuando visitas el sitio. Permite que el sitio web recuerde tus acciones y preferencias (como inicio de sesión, idioma, tamaño de fuente y otras preferencias de visualización) durante un período de tiempo, para que no tengas que volver a introducirlas cada vez que regresas al sitio o navegas de una página a otra.
              </p>

              <h2 className="text-xl font-semibold text-foreground pt-4">2. ¿Por qué usamos cookies?</h2>
              <p>Utilizamos cookies por varias razones, que se detallan a continuación:</p>
               <ul>
                <li><strong>Cookies Esenciales:</strong> Son estrictamente necesarias para proporcionarte los servicios disponibles a través de nuestro sitio web y para usar algunas de sus funciones, como el acceso a áreas seguras y el funcionamiento del carrito de compras.</li>
                <li><strong>Cookies de Rendimiento y Funcionalidad:</strong> Estas cookies se utilizan para mejorar el rendimiento y la funcionalidad de nuestro sitio web, pero no son esenciales para su uso. Sin embargo, sin estas cookies, ciertas funcionalidades (como recordar los productos en tu carrito) pueden no estar disponibles.</li>
                <li><strong>Cookies de Análisis y Personalización:</strong> Recopilan información que se utiliza de forma agregada para ayudarnos a comprender cómo se utiliza nuestro sitio web o cuán efectivas son nuestras campañas de marketing, o para ayudarnos a personalizar nuestro sitio web para ti.</li>
                <li><strong>Cookies de Publicidad:</strong> Se utilizan para hacer que los mensajes publicitarios sean más relevantes para ti. Realizan funciones como evitar que el mismo anuncio vuelva a aparecer continuamente y, en algunos casos, seleccionar anuncios que se basan en tus intereses.</li>
              </ul>
              
              <h2 className="text-xl font-semibold text-foreground pt-4">3. Tipos de Cookies que Utilizamos</h2>
              <h4>Cookies de Sesión</h4>
              <p>Son cookies temporales que permanecen en el archivo de cookies de tu navegador hasta que abandonas el sitio. Son esenciales para el correcto funcionamiento de ciertas aplicaciones o funcionalidades del sitio.</p>
              <h4>Cookies Persistentes</h4>
              <p>Son cookies que permanecen en tu dispositivo durante un período de tiempo más largo (la duración depende de la vida útil de la cookie específica y de la configuración de tu navegador). Se activan cada vez que visitas el sitio que creó esa cookie en particular.</p>
             
              <h2 className="text-xl font-semibold text-foreground pt-4">4. ¿Cómo puedes controlar las cookies?</h2>
              <p>Tienes derecho a decidir si aceptas o rechazas las cookies. Puedes ejercer tus preferencias de cookies a través de nuestro banner de consentimiento de cookies.</p>
              <p>Además, puedes configurar o modificar los controles de tu navegador web para aceptar o rechazar cookies. Si eliges rechazar las cookies, aún puedes usar nuestro sitio web, aunque tu acceso a algunas funcionalidades y áreas puede estar restringido.</p>

               <h2 className="text-xl font-semibold text-foreground pt-4">5. Cambios a este Aviso de Cookies</h2>
               <p>Podemos actualizar este Aviso de Cookies de vez en cuando para reflejar, por ejemplo, cambios en las cookies que utilizamos o por otras razones operativas, legales o regulatorias. Por lo tanto, te recomendamos que visites este Aviso de Cookies regularmente para mantenerte informado sobre nuestro uso de cookies y tecnologías relacionadas.</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
