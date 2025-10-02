import { MetadataRoute } from 'next';
 
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://floreriaflorarte.com';
  
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'yearly', priority: 1 },
    { url: `${siteUrl}/products/all`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.6 },
    { url: `${siteUrl}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  ];

  try {
    // Se asume que las APIs devuelven un objeto con una propiedad `data` que contiene el array.
    const productsRes = await fetch(`${siteUrl}/api/products`);
    const productsData = await productsRes.json();
    const products = productsData.data.products || [];

    const categoriesRes = await fetch(`${siteUrl}/api/categories`);
    const categoriesData = await categoriesRes.json();
    const categories = categoriesData.data || [];

    const blogRes = await fetch(`${siteUrl}/api/blog`); // Asumiendo que tienes un endpoint para blog
    const blogPosts = await blogRes.json();

    const productPages: MetadataRoute.Sitemap = products.map((product: any) => ({
      url: `${siteUrl}/products/${product.slug}`,
      lastModified: new Date(product.updated_at || new Date()),
      priority: 0.9,
    }));

    const categoryPages: MetadataRoute.Sitemap = categories.map((category: any) => ({
      url: `${siteUrl}/categories/${category.slug}`,
      lastModified: new Date(),
      priority: 0.7,
    }));
    
    // Asumiendo que el endpoint de blog devuelve un formato compatible
    const blogPages: MetadataRoute.Sitemap = blogPosts.map((post: any) => ({
        url: `${siteUrl}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        priority: 0.7,
    }));

    return [...staticPages, ...productPages, ...categoryPages, ...blogPages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    // Devuelve solo las páginas estáticas si falla la obtención de datos dinámicos.
    return staticPages;
  }
}
