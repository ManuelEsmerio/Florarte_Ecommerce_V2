

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Leaf, Target, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow">
        <section className="relative h-[50vh] w-full">
          <Image
            src="https://placehold.co/1920x800.png"
            alt="Interior de la florería Florarte con arreglos florales"
            layout="fill"
            objectFit="cover"
            className="brightness-50"
            priority
            data-ai-hint="flower shop interior"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className="text-5xl font-bold text-white font-headline">
              Nuestra Historia
            </h1>
          </div>
        </section>

        <section className="py-16 sm:py-24 bg-secondary">
          <div className="container mx-auto px-4 md:px-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl font-bold font-headline text-center">
                  Pasión por las Flores, Tradición en Tequila
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 text-muted-foreground text-lg text-center max-w-3xl mx-auto">
                <p>
                  Florería Florarte nació en el corazón de Tequila, Jalisco, de un sueño familiar por compartir la belleza y el lenguaje de las flores. Desde nuestra fundación en 2010, hemos dedicado cada día a crear arreglos que no solo decoran, sino que también transmiten emociones, celebran momentos y conectan personas.
                </p>
                <p>
                  Somos más que una florería; somos artesanos de la naturaleza, curadores de momentos felices y cómplices de tus sorpresas. Nuestra conexión con la Región Valles nos permite seleccionar las flores más frescas y vibrantes, asegurando que cada ramo y arreglo sea una obra de arte única.
                </p>
                 <p>
                  Gracias por dejarnos ser parte de tu historia y por confiar en nosotros para llevar alegría a quienes más quieres.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
        
        <section className="py-16 sm:py-24">
            <div className="container mx-auto px-4 md:px-6">
                 <div className="grid md:grid-cols-3 gap-12 text-center">
                    <div className="flex flex-col items-center">
                        <Heart className="h-12 w-12 text-primary mb-4" />
                        <h3 className="text-2xl font-bold font-headline mb-2">Nuestra Pasión</h3>
                        <p className="text-muted-foreground">Crear momentos inolvidables a través de la belleza de las flores, con diseños únicos y un servicio al cliente excepcional.</p>
                    </div>
                     <div className="flex flex-col items-center">
                        <Target className="h-12 w-12 text-primary mb-4" />
                        <h3 className="text-2xl font-bold font-headline mb-2">Nuestra Misión</h3>
                        <p className="text-muted-foreground">Ser la florería de referencia en Tequila y la Región Valles, reconocida por nuestra calidad, creatividad y compromiso con la satisfacción del cliente.</p>
                    </div>
                     <div className="flex flex-col items-center">
                        <Leaf className="h-12 w-12 text-primary mb-4" />
                        <h3 className="text-2xl font-bold font-headline mb-2">Nuestros Valores</h3>
                        <p className="text-muted-foreground">Calidad, frescura, creatividad, puntualidad y un profundo respeto por la naturaleza y nuestros clientes.</p>
                    </div>
                 </div>
            </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
