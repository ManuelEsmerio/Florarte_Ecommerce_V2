
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Isotype } from './icons/Isotype';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from './ui/form';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Flower2, RefreshCw } from 'lucide-react';

const newsletterSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido.'),
});

type NewsletterFormValues = z.infer<typeof newsletterSchema>;

const FacebookIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path></svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg>
);

const TwitterIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"></path></svg>
);

const PaymentIcons = () => (
  <div className="flex flex-wrap justify-center items-center gap-8 mb-8">
    <svg className="h-6 w-auto text-slate-400 dark:text-slate-500 fill-current opacity-70 hover:opacity-100 transition-opacity" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12.87 16.513l2.257-5.75h1.22l-2.257 5.75h-1.22zm4.312-5.75h1.166c.21 0 .376.1.488.318l2.094 5.432h-1.272l-.254-.716h-2.348l-.22 0.716h-1.24l1.586-5.75zm1.513 1.156l-.805 2.536h1.61l-.805-2.536zm-8.243-1.156h-1.118l.848 3.525-1.025-3.525h-1.19L6.5 16.513h1.22l1.378-5.75h1.246l-0.89 5.75h1.22l1.09-5.75zm-6.023 0h1.118l-1.09 5.75h-1.118l1.09-5.75z"></path></svg>
    <svg className="h-6 w-auto text-slate-400 dark:text-slate-500 fill-current opacity-70 hover:opacity-100 transition-opacity" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M15.111 15.633a3.611 3.611 0 1 0 0-7.222 3.611 3.611 0 0 0 0 7.222zm-6.222 0a3.611 3.611 0 1 0 0-7.222 3.611 3.611 0 0 0 0 7.222zm3.111-5.61a3.593 3.593 0 0 1 1.556 2.001 3.593 3.593 0 0 1-1.556 2a3.593 3.593 0 0 1-1.555-2c0-.773.245-1.487.666-2.068.256-.056.518-.088.789-.088l.1-.001z"></path></svg>
    <svg className="h-6 w-auto text-slate-400 dark:text-slate-500 fill-current opacity-70 hover:opacity-100 transition-opacity" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M1 4h22v16H1V4zm2.1 2.1v11.8h17.8V6.1H3.1zM5 14h2.5l.4-1.2h1.6l.4 1.2H12l-1.8-5.3H9.2L7.4 14H5zm4.2-2.3l-.6-1.8-.6 1.8h1.2zM13 8.7v5.3h1.2V9.8l1.5 2.5 1.5-2.5v4.2h1.2V8.7h-1.4L15.7 11l-1.3-2.3H13z"></path></svg>
    <svg className="h-5 w-auto text-slate-400 dark:text-slate-500 fill-current opacity-70 hover:opacity-100 transition-opacity" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M18.17 7.02c-.34 2.85-2.25 4.35-4.8 4.35H11.5c-.35 0-.6.25-.65.6l-.75 4.8c-.05.3.15.55.45.55h2.15c.35 0 .6-.25.65-.6l.05-.25.5-3.1.05-.3c.05-.3.3-.55.6-.55h.45c2.45 0 4.35-1 4.9-3.85.25-1.25.1-2.2-.6-2.9-.35-.35-.8-.55-1.35-.7zM15.4 3c-.55 0-1.05.15-1.45.45-.65.45-1.05 1.2-1.2 2.15l-.8 5c-.05.3.15.55.45.55h1.9c2.45 0 4.35-1 4.9-3.85.25-1.25.1-2.2-.6-2.9C18.05 3.55 16.9 3 15.4 3z"></path></svg>
    <div className="flex items-center text-[10px] font-bold tracking-tighter text-slate-400 dark:text-slate-500 border border-current px-2 py-0.5 rounded opacity-70 hover:opacity-100 transition-opacity">OXXO PAY</div>
  </div>
);

export function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: NewsletterFormValues) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    toast.success('¡Suscrito!', {
      description: 'Te hemos añadido a nuestra lista de correos.',
    });
    form.reset();
    setIsSubmitting(false);
  };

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
    <footer className="bg-background dark:bg-zinc-950 text-slate-600 dark:text-slate-400 pt-16 pb-8 border-t border-slate-200 dark:border-white/5 font-sans transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-16">
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/20">
                <Isotype className="h-6 w-6 brightness-0 invert dark:brightness-0" />
              </div>
              <span className="text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight">Florarte</span>
            </div>
            <p className="text-base leading-relaxed max-w-sm">
              Creando momentos inolvidables con el lenguaje de las flores en Tequila, Jalisco y la Región Valles.
            </p>
            <div className="flex items-center gap-5">
              <a href="#" className="social-icon text-slate-400 dark:text-slate-500 hover:text-primary transition-all duration-300 hover:-translate-y-1" aria-label="Facebook">
                <FacebookIcon />
              </a>
              <a href="#" className="social-icon text-slate-400 dark:text-slate-500 hover:text-primary transition-all duration-300 hover:-translate-y-1" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href="#" className="social-icon text-slate-400 dark:text-slate-500 hover:text-primary transition-all duration-300 hover:-translate-y-1" aria-label="Twitter">
                <TwitterIcon />
              </a>
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-8">Colecciones</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link href="/products/all" className="hover:text-primary transition-colors">Ver Todo</Link></li>
              <li><Link href="/categories/arreglos-florales" className="hover:text-primary transition-colors">Arreglos</Link></li>
              <li><Link href="/categories/ramos-florales" className="hover:text-primary transition-colors">Ramos</Link></li>
              <li><Link href="/categories/plantas" className="hover:text-primary transition-colors">Plantas</Link></li>
              <li><Link href="/categories/paquetes" className="hover:text-primary transition-colors">Paquetes</Link></li>
              <li><Link href="/categories/complementos" className="hover:text-primary transition-colors">Complementos</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-8">Empresa</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link href="/about" className="hover:text-primary transition-colors">Sobre Nosotros</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contacto</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
              <li><Link href="/customer-service" className="hover:text-primary transition-colors">Ayuda</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-8">Newsletter</h4>
            <p className="text-sm mb-6 leading-relaxed">Suscríbete para recibir ofertas exclusivas y consejos de cuidado floral.</p>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input 
                          placeholder="Tu correo electrónico" 
                          {...field} 
                          className="h-12 rounded bg-slate-100 dark:bg-white/5 border-none focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  loading={isSubmitting}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium rounded transition-all shadow-lg shadow-primary/20 active:scale-[0.98]"
                >
                  Suscribirse
                </Button>
              </form>
            </Form>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-12 border-t border-slate-200 dark:border-white/5 flex flex-col items-center">
          <PaymentIcons />
          
          <nav className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-xs text-slate-400 dark:text-slate-500 mb-8">
            {legalLinks.map((link, index) => (
              <React.Fragment key={link.href}>
                <Link href={link.href} className="hover:text-primary transition-all active:scale-95">
                  {link.label}
                </Link>
                {index < legalLinks.length - 1 && (
                  <span className="hidden md:inline w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>
                )}
              </React.Fragment>
            ))}
          </nav>

          <p className="text-[11px] text-slate-400 dark:text-slate-600 uppercase tracking-widest text-center font-bold">
            &copy; {currentYear} Florarte. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
