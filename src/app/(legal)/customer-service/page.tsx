
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Mail, ShieldCheck } from 'lucide-react';

export default function CustomerServicePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold font-headline">
                Atención al Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-muted-foreground">
              <p className="text-lg">
                En Florería Florarte, tu satisfacción es nuestra prioridad. Estamos aquí para ayudarte con cualquier duda, consulta o problema que puedas tener con tu pedido.
              </p>
              
              <div className="grid md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                        <Clock className="w-6 h-6 text-primary" />
                        Horarios de Atención
                    </h2>
                    <p>Nuestro equipo de soporte está disponible para atenderte en los siguientes horarios:</p>
                    <ul className="list-disc list-inside pl-4">
                        <li><strong>Lunes a Viernes:</strong> 9:00 AM - 7:00 PM</li>
                        <li><strong>Sábados y Domingos:</strong> 10:00 AM - 5:00 PM</li>
                    </ul>
                </div>

                 <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                        <Mail className="w-6 h-6 text-primary" />
                        Contacto por Correo
                    </h2>
                    <p>Para cualquier problema o consulta sobre tu pedido, por favor, envíanos un correo a:</p>
                    <p className="font-bold text-lg text-primary">
                        <a href="mailto:soporte@floreriaflorarte.com" className="hover:underline">
                            soporte@floreriaflorarte.com
                        </a>
                    </p>
                </div>
              </div>

              <div className="pt-6">
                <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                    Nuestro Compromiso de Servicio
                </h2>
                <p className="mt-4">
                    Entendemos que cada situación es importante. Atendemos todos los reportes y consultas en el orden en que son recibidos. Te pedimos un poco de paciencia mientras nuestro equipo revisa tu caso con la atención que merece. Nos comprometemos a darte una respuesta en un plazo no mayor a 24 horas hábiles.
                </p>
                <p className="mt-2">
                    Para agilizar el proceso, te recomendamos incluir tu número de pedido (ej. ORD1234) en el asunto de tu correo.
                </p>
              </div>

            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
