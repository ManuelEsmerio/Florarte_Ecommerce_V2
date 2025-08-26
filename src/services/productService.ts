// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { categoryRepository } from '@/repositories/categoryRepository';
import { occasionRepository } from '@/repositories/occasionRepository';
import { tagRepository } from '@/repositories/tagRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { saveProductImage, getPublicUrlForPath } from '@/utils/file-utils';
import slugify from 'slugify';
import { dbWithAudit } from '@/lib/db';

// Helper function to enrich a product with related data
async function enrichProduct(dbProduct: DbProduct, allCategories: ProductCategory[]): Promise<Product> {
  const [variants, images, tags, occasions] = await Promise.all([
    productRepository.findVariantsByProductId(dbProduct.id),
    productRepository.findImagesByProductId(dbProduct.id),
    productRepository.findTagsByProductId(dbProduct.id),
    productRepository.findOccasionsByProductId(dbProduct.id),
  ]);
  
  const mappedProduct = mapDbProductToProduct(dbProduct);
  const primaryImage = images.find(img => img.is_primary) || images[0] || null;
  const category = allCategories.find(c => c.id === dbProduct.category_id);

  return {
    ...mappedProduct,
    is_deleted: dbProduct.is_deleted,
    category: category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '' },
    image: getPublicUrlForPath(primaryImage?.src || ''),
    images: images.map(img => ({ ...img, src: getPublicUrlForPath(img.src) })),
    tags: tags.map(t => ({ id: t.id, name: t.name })),
    variants,
    occasions,
  };
}


export const productService = {
  /**
   * Obtiene la lista completa de productos para el panel de administración.
   */
  async getAdminProductList() {
    const [dbProducts, categories, occasions, tags] = await Promise.all([
      productRepository.findAllForAdmin(),
      categoryRepository.findAll(),
      occasionRepository.findAll(),
      tagRepository.findAll(),
    ]);

    const products = await Promise.all(dbProducts.map(p => enrichProduct(p, categories)));

    return { products, categories, occasions, tags };
  },

  /**
   * Crea un nuevo producto, sube sus imágenes y guarda las relaciones.
   */
  async createProduct(productData: any, files: File[], creatorId: number): Promise<Product> {
    const slug = slugify(productData.name, { lower: true, strict: true });
    
    const imageUrls = await Promise.all(
      files.map((file, index) => 
        saveProductImage(file, `${slug}-${Date.now()}-${index}`)
      )
    );
    
    const allOccasions = await occasionRepository.findAll();
    const occasionNames = productData.occasion_ids
      ?.map((id: number) => allOccasions.find(o => o.id === id)?.name)
      .filter(Boolean)
      .join(',') || '';

    const allTags = await tagRepository.findAll();
    const tagNames = productData.tag_ids
        ?.map((id: number) => allTags.find(t => t.id === id)?.name)
        .filter(Boolean)
        .join(',') || '';

    const productToCreate = {
      ...productData,
      slug,
      tag_names: tagNames,
      occasion_names: occasionNames,
    };

    const newProductId = await dbWithAudit(creatorId, conn => 
      productRepository.create(conn, productToCreate, imageUrls)
    );
    
    const newDbProduct = await productRepository.findById(newProductId);
    if (!newDbProduct) throw new Error("Fallo al recuperar el producto recién creado.");
    
    const categories = await categoryRepository.findAll();
    return enrichProduct(newDbProduct, categories);
  },

  /**
   * Actualiza un producto existente.
   */
  async updateProduct(slug: string, productData: any, files: File[], editorId: number): Promise<Product> {
    const existingProduct = await productRepository.findBySlug(slug);
    if (!existingProduct) throw new Error("Producto no encontrado para actualizar.");
    
    const newSlug = productData.name ? slugify(productData.name, { lower: true, strict: true }) : slug;

    const newImageUrls = await Promise.all(
      files.map((file, index) => 
        saveProductImage(file, `${newSlug}-${Date.now()}-${index}`)
      )
    );

    const allImageUrls = [...(productData.existingImages?.map((img: any) => img.src) || []), ...newImageUrls];
    
    const allOccasions = await occasionRepository.findAll();
    const occasionNames = productData.occasion_ids
      ?.map((id: number) => allOccasions.find(o => o.id === id)?.name)
      .filter(Boolean)
      .join(',') || '';

    const allTags = await tagRepository.findAll();
    const tagNames = productData.tag_ids
        ?.map((id: number) => allTags.find(t => t.id === id)?.name)
        .filter(Boolean)
        .join(',') || '';
    
    const productToUpdate = {
        ...productData,
        slug: newSlug,
        tag_names: tagNames,
        occasion_names: occasionNames,
    };
    
    await dbWithAudit(editorId, conn => 
      productRepository.update(conn, existingProduct.id, productToUpdate, allImageUrls)
    );
    
    const updatedDbProduct = await productRepository.findById(existingProduct.id);
    if (!updatedDbProduct) throw new Error("Fallo al recuperar el producto actualizado.");

    const categories = await categoryRepository.findAll();
    return enrichProduct(updatedDbProduct, categories);
  },

  async getRecommendedProducts(limit: number = 4, excludeSlug?: string): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(limit, excludeSlug);
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p, categories)));
  },

  async getPublishedProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findAllPublishedWithStock();
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p, categories)));
  },

  async getPublishedProductsByCategory(categorySlug: string): Promise<Product[]> {
    const dbProducts = await productRepository.findByCategorySlug(categorySlug);
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p, categories)));
  },
  
  async getCompleteProductDetailsBySlug(slug: string): Promise<Product | null> {
    const [dbProduct, categories] = await Promise.all([
      productRepository.findBySlug(slug),
      categoryRepository.findAll()
    ]);
    if (!dbProduct) {
      return null;
    }
    return enrichProduct(dbProduct, categories);
  },

  async getComplementProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findComplements();
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p, categories)));
  },

  async updateProductStatus(slug: string, status: ProductStatus): Promise<boolean> {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
      throw new Error('Producto no encontrado.');
    }
    // Asumiendo que el usuario que actualiza es el ID 1 (admin)
    // En una app real, este ID debería venir de la sesión del usuario.
    return dbWithAudit(1, conn => productRepository.updateStatus(conn, slug, status));
  },

  async softDeleteProduct(slug: string, deleterId: number): Promise<boolean> {
    return dbWithAudit(deleterId, conn => 
      productRepository.softDelete(conn, slug)
    );
  },
  
  async bulkUpdateStatus(slugs: string[], status: ProductStatus, editorId: number): Promise<number> {
    return dbWithAudit(editorId, conn =>
      productRepository.bulkUpdateStatus(conn, slugs, status)
    );
  },
};
