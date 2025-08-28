
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { Alegreya, Alegreya_Sans } from 'next/font/google';
import GlobalComponents from '@/components/GlobalComponents';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ProductProvider } from '@/context/ProductContext';
import CartSessionBootstrap from '@/components/CartSessionBootstrap';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://floreriaflorarte.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Florería Florarte en Tequila, Jalisco - Flores a Domicilio en Región Valles',
    template: `%s - Florería Florarte`
  },
  description:
    'Florería Florarte, tu mejor opción en Tequila, Jalisco. Enviamos flores y regalos a domicilio en toda la Región Valles. Arreglos florales, ramos y plantas para toda ocasión. ¡Compra ahora!',
  icons: {
    icon: '/florarte_favicon.ico',
  },
  openGraph: {
    title: 'Florería Florarte en Tequila, Jalisco',
    description: 'Enviamos flores y regalos a domicilio en toda la Región Valles.',
    url: siteUrl,
    siteName: 'Florería Florarte',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Florería Florarte',
      },
    ],
    locale: 'es_MX',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Florería Florarte en Tequila, Jalisco',
    description: 'Enviamos flores y regalos a domicilio en toda la Región Valles.',
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f472b6' },
    { media: '(prefers-color-scheme: dark)', color: '#201a24' },
  ],
}

const fontHeadline = Alegreya({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-headline',
});

const fontSans = Alegreya_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
  weight: ['400', '500', '700'],
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased', fontHeadline.variable, fontSans.variable)}>
        <CartSessionBootstrap />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="florarte-theme"
        >
          <AuthProvider>
            <ProductProvider>
              <CartProvider>
                  {children}
                  <Toaster />
                  <GlobalComponents />
              </CartProvider>
            </ProductProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
