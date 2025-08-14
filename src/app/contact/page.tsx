// src/app/contact/page.tsx
'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import ContactSection from '@/components/ContactSection';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary">
        <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
           <Breadcrumb className="mb-8">
                <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                 <BreadcrumbItem>
                    <BreadcrumbPage>Contacto</BreadcrumbPage>
                 </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        </div>
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
