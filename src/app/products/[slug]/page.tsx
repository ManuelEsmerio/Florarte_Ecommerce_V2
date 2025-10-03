// src/app/products/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/ProductDetail';
import ProductCarousel from '@/components/ProductCarousel';
import RecentlyViewedProducts from '@/components/RecentlyViewedProducts';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { productService } from '@/services/productService';
import type { Metadata, ResolvingMetadata } from 'next';
import { getPublicUrlForPath } from '@/utils/file-utils';

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await productService.getCompleteProductDetailsBySlug(params.slug);

  if (!product) {
    return {
      title: 'Producto no encontrado',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://floreriaflorarte.com';
  const imageUrls = product.images?.map(img => getPublicUrlForPath(img.src)) || [];

  return {
    title: product.name,
    description: product.short_description || product.description,
    openGraph: {
      title: product.name,
      description: product.short_description || product.description || '',
      url: `${siteUrl}/products/${product.slug}`,
      images: imageUrls.length > 0 ? imageUrls : [getPublicUrlForPath(product.image)],
      type: 'website',
      siteName: 'Florería Florarte',
    },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  
  const product = await productService.getCompleteProductDetailsBySlug(slug);

  if (!product) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image,
    description: product.description,
    sku: product.code,
    offers: {
      '@type': 'Offer',
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/products/${product.slug}`,
      priceCurrency: 'MXN',
      price: product.sale_price || product.price,
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        <ProductDetail product={product} complementProducts={[]} />
        
        <ProductCarousel
          title="Productos Similares"
          subtitle={`Otros productos en la categoría ${product.category.name}`}
          context="pdp-similar"
          productId={product.id}
          categoryId={product.category.id}
        />
        
        <ProductCarousel
          title="Frecuentemente Comprados Juntos"
          subtitle="Completa tu regalo con estos detalles"
          context="pdp-bought-together"
          productId={product.id}
        />

        <RecentlyViewedProducts currentSlug={slug!} />
      </main>
      <Footer />
    </>
  );
}
