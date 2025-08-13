

import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { ProductDetail } from '@/components/ProductDetail';
import ProductCarousel from '@/components/ProductCarousel';
import RecentlyViewedProducts from '@/components/RecentlyViewedProducts';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Product } from '@/lib/product-data';
import { cookies } from 'next/headers';
import { productService } from '@/lib/services/product.service';
import { categoryService } from '@/lib/services/category.service';


export async function generateStaticParams() {
  const products = await productService.getAllPublic({});
 
  return products.map((product) => ({
    slug: product.slug,
  }));
}

async function getProductData(slug: string): Promise<{ product: Product, recommendedProducts: Product[] }> {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:9002';
    
    // Pass cookies to the API request to handle authentication
    const cookieStore = cookies();
    const fakeAuthCookie = cookieStore.get('fake_auth_user');
    const headers: HeadersInit = {};
    if (fakeAuthCookie) {
        headers['X-Fake-Auth-User'] = fakeAuthCookie.value;
    }
    
    try {
        const product = await productService.getBySlug(slug, false);

        if (!product) {
            // This will trigger the notFound() UI
            throw new Error('Product not found');
        }
        
        // Fetch recommended products
        let recommendedProducts: Product[] = [];
        if (product.category) {
             recommendedProducts = await productService.getAllPublic({ category: product.category.slug, limit: 5 });
        }
        
        return { product, recommendedProducts };
    } catch (error) {
        // Any error in fetching, including the one thrown above, will lead to the notFound page
        notFound();
    }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { product } = await getProductData(params.slug);
  return {
    title: `${product.name} | Florarte`,
    description: product.description,
    openGraph: {
      images: [product.image, ...(product.images?.map(img => img.src) || [])],
    },
  };
}

type ProductPageProps = {
  params: {
    slug: string;
  };
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = params;
  const { product, recommendedProducts } = await getProductData(slug);
  
  const filteredRecommended = recommendedProducts.filter(p => p.slug !== slug).slice(0, 4);
  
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
        <ProductDetail product={product} />
        <ProductCarousel
          title="También te podría interesar"
          subtitle={`Otros productos en la categoría ${product.category.name}`}
          products={filteredRecommended}
        />
        <RecentlyViewedProducts currentSlug={slug} />
      </main>
      <Footer />
    </>
  );
}
