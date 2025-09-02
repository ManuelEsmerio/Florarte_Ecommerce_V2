// src/components/Hero.tsx
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { ShippingDateSelector } from './ShippingDateSelector';

export const Hero = () => {
    return (
        <section className="relative w-full bg-secondary text-white">
            {/* Background Image */}
            <div className="relative h-[60vh] lg:h-[70vh]">
                <Image
                    src="/assets/banner/banner-florarte-2.png"
                    alt="Arreglos florales para toda ocasión"
                    layout="fill"
                    objectFit="cover"
                    className="brightness-90"
                    priority
                    data-ai-hint="vibrant flower arrangement"
                />
                 {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {/* Content */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-4">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-headline leading-tight mb-4 animate-fade-in-up text-shadow-lg">
                        Flores que Hablan por Ti
                    </h1>
                    <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-8 animate-fade-in-up text-shadow-md" style={{ animationDelay: '150ms' }}>
                        Encuentra el arreglo perfecto para cada ocasión. Entregas en Tequila, Jalisco y toda la Región Valles.
                    </p>
                    <Button asChild size="lg" className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                        <Link href="/products/all">Ver Catálogo</Link>
                    </Button>
                </div>
            </div>

            {/* Shipping Selector Bar */}
            <div className="bg-background w-full py-4 -mt-12 relative z-20">
                <ShippingDateSelector />
            </div>
        </section>
    );
};
