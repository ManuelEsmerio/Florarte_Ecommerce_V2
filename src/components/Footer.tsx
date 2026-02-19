'use client';

import Link from 'next/link';
import { Facebook, Instagram, Twitter } from 'lucide-react';
import { Isotype } from './icons/Isotype';
import { usePathname } from 'next/navigation';
import { useIsMobile } from '@/hooks/use-mobile';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const isMobile = useIsMobile();

  // En mobile, ocultamos el footer en todas las páginas excepto en el Home (/)
  // Esto ayuda a reducir el ruido visual y enfocar al usuario en el contenido o flujo de compra.
  if (isMobile && pathname !== '/') {
    return null;
  }

  const legalLinks = [
    { href: '/customer-service', label: 'Atención al Cliente' },
    { href: '/shipping-policy', label: 'Políticas de Envío' },
    { href: '/cancellation-policy', label: 'Política de Cancelación' },
    { href: '/substitution-policy', label: 'Política de Sustitución' },
    { href: '/terms-and-conditions', label: 'Términos y Condiciones' },
    { href: '/privacy-policy', label: 'Aviso de Privacidad' },
    { href: '/cookies-policy', label: 'Aviso de Cookies' },
  ];

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-12 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 text-sm">

          <div className="col-span-2 lg:col-span-2 text-center md:text-left">
            <Link href="/" className="flex items-center justify-center md:justify-start space-x-2 mb-4">
              <Isotype className="h-8 w-8 text-foreground" />
              <span className="text-2xl font-bold font-headline text-foreground">Florarte</span>
            </Link>
            <p className="text-muted-foreground pr-0 lg:pr-8">
              Creando momentos inolvidables con el lenguaje de las flores en Tequila, Jalisco y la Región Valles.
            </p>
          </div>

          <div>
            <h3 className="font-bold uppercase tracking-wider text-foreground mb-4">Colecciones</h3>
            <nav className="flex flex-col space-y-2 text-muted-foreground">
              <Link href="/products/all" className="hover:text-primary transition-colors">Ver Todo</Link>
              <Link href="/categories/arreglos-florales" className="hover:text-primary transition-colors">Arreglos</Link>
              <Link href="/categories/ramos-florales" className="hover:text-primary transition-colors">Ramos</Link>
              <Link href="/categories/plantas" className="hover:text-primary transition-colors">Plantas</Link>
              <Link href="/categories/paquetes" className="hover:text-primary transition-colors">Paquetes</Link>
              <Link href="/categories/complementos" className="hover:text-primary transition-colors">Complementos</Link>
            </nav>
          </div>

          <div>
            <h3 className="font-bold uppercase tracking-wider text-foreground mb-4">Empresa</h3>
            <nav className="flex flex-col space-y-2 text-muted-foreground">
              <Link href="/about" className="hover:text-primary transition-colors">Sobre Nosotros</Link>
              <Link href="/contact" className="hover:text-primary transition-colors">Contacto</Link>
              <Link href="/blog" className="hover:text-primary transition-colors">Blog</Link>
            </nav>
          </div>

          <div className="col-span-2 md:col-span-1 text-center md:text-left">
            <h3 className="font-bold uppercase tracking-wider text-foreground mb-4">Síguenos</h3>
            <div className="flex space-x-4 justify-center md:justify-start">
              <a href="https://www.facebook.com/p/Floreria-Florarte-100063689794836/?locale=es_LA#_=_" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors"><Facebook /></a>
              <a href="https://www.instagram.com/floreria_florarte/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors"><Instagram /></a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors"><Twitter /></a>
            </div>
          </div>

        </div>
        <div className="mt-12 pt-8 border-t border-border/50 text-center text-sm text-muted-foreground flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; {currentYear} Florarte. Todos los derechos reservados.</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {legalLinks.map(link => (
              <Link key={link.href} href={link.href} className="hover:text-primary transition-colors">{link.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
