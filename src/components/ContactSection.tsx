
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

const contactSchema = z.object({
    name: z.string().min(3, 'El nombre es requerido.'),
    email: z.string().email('Por favor, ingresa un correo válido.'),
    subject: z.string().min(5, 'El asunto es muy corto.'),
    message: z.string().min(10, 'El mensaje es muy corto.'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const ContactSection = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const { handleSubmit, reset } = form;

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error('No se pudo enviar el mensaje.');
        }

        toast({
            title: '¡Mensaje Enviado!',
            description: 'Gracias por contactarnos. Te responderemos pronto.',
        });
        reset({ name: '', email: '', subject: '', message: '' });

    } catch (error) {
        toast({
            title: 'Error',
            description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
            variant: 'destructive',
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline">
              Ponte en Contacto
            </h2>
            <p className="mt-4 text-muted-foreground">
              ¿Tienes alguna pregunta o necesitas un arreglo personalizado?
              Estamos aquí para ayudarte en Tequila y toda la Región Valles.
            </p>
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-4">
                <Phone className="h-6 w-6 text-primary" />
                <a href="tel:+52331109133" className="hover:text-primary transition-colors">+52 33 1109 1333</a>
              </div>
              <div className="flex items-center gap-4">
                <Mail className="h-6 w-6 text-primary" />
                <a href="mailto:contacto@floreriaflorarte.com" className="hover:text-primary transition-colors">contacto@floreriaflorarte.com</a>
              </div>
              <div className="flex items-center gap-4">
                <MapPin className="h-6 w-6 text-primary" />
                <span>Av. Sixto Gorjón #68, Centro, Tequila, Jalisco, México</span>
              </div>
            </div>
            {/* Map Placeholder */}
            <div className="mt-8 h-64 rounded-lg bg-muted overflow-hidden">
                <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3728.453392394018!2d-103.83984568899824!3d20.85382347712314!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x84260317e0615555%3A0x242488d35368a5!2sC.%20Sixto%20Gorj%C3%B3n%2068%2C%20Centro%2C%2046400%20Tequila%2C%20Jal.!5e0!3m2!1ses-419!2smx!4v1716333939633!5m2!1ses-419!2smx"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Ubicación de Florería Florarte"
                ></iframe>
            </div>
          </div>
           <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">Tu Nombre</FormLabel>
                            <FormControl>
                                <Input placeholder="Tu Nombre" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">Tu Correo Electrónico</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="Tu Correo Electrónico" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">Asunto</FormLabel>
                            <FormControl>
                                <Input placeholder="Asunto" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">Tu Mensaje</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Tu Mensaje" rows={5} {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
                Enviar Mensaje
                </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default ContactSection;
