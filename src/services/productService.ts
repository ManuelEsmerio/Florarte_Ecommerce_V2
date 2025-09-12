

// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { categoryRepository } from '@/repositories/categoryRepository';
import { occasionRepository } from '@/repositories/occasionRepository';
import { tagRepository } from '@/repositories/tagRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { saveProductImage } from './file.service';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';
import type { PoolConnection } from 'mysql2/promise';

// Helper function to enrich a product with related data
async function enrichProduct(dbProduct: DbProduct, allCategories: ProductCategory[]): Promise<Product> {
  const [variantsData, images, tags, occasions] = await Promise.all([
    productRepository.findVariantsByProductId(dbProduct.id),
    productRepository.findImagesByProductId(dbProduct.id),
    productRepository.findTagsByProductId(dbProduct.id),
    productRepository.findOccasionsByProductId(dbProduct.id),
  ]);
  
  const variants = variantsData.map(v => {
    let specs = null;
    try {
        if(v.specifications){
          specs = JSON.parse(v.specifications as any);
        }
    } catch(e) {
      //
    }
    return { ...v, specifications: specs };
  });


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

/**
 * Safely stringifies data for a JSON column. If the input is not a valid
 * object or array, it wraps it in a { "raw": "..." } object to prevent
 * MySQL from misinterpreting it as a number.
 * @param data The data to stringify.
 * @returns A valid JSON string or NULL.
 */
function safeJsonStringify(data: any): string | null {
  if (data === null || data === undefined) {
    return null;
  }
  // If it's an array or an object, stringify it directly
  if (Array.isArray(data) || (typeof data === 'object' && data !== null)) {
    // Filter out empty specifications
    if (Array.isArray(data) && data.every(item => !item.key && !item.value)) {
        return null;
    }
    return JSON.stringify(data);
  }
  // If it's a string that might not be JSON, wrap it.
  if (typeof data === 'string' && data.trim() !== '') {
    return JSON.stringify({ raw: data });
  }
  // For other primitives or empty strings, return null.
  return null;
}


export const productService = {
  /**
   * Obtiene la lista completa de productos para el panel de administración.
   */
  async getAdminProductList() {
    const [dbProducts, dbCategories, dbOccasions, dbTags] = await Promise.all([
      productRepository.findAllForAdmin(),
      categoryRepository.findAll(),
      occasionRepository.findAll(),
      tagRepository.findAll(),
    ]);

    // Ensure category images have full public URLs
    const categories = dbCategories.map(c => ({
        ...c,
        image_url: getPublicUrlForPath(c.image_url)
    }));

    const products = await Promise.all(dbProducts.map(p => enrichProduct(p, categories)));

    return { products, categories, occasions: dbOccasions, tags: dbTags };
  },

  /**
   * Crea un nuevo producto, sube sus imágenes y guarda las relaciones.
   * Devuelve el conjunto de datos completo para actualizar el contexto del frontend.
   */
  async createProduct(productData: any, files: File[], creatorId: number) {
    
    const imageUrls = await Promise.all(
      files.map((file, index) => saveProductImage(file, `${productData.name}-${Date.now()}-${index}`))
    );

    const imageAlts = files.map(file => productData.name);
    
     const variantsCsv = (productData.variants || [])
      .map((v: any) => [
        v.id || 0,
        v.name || '',
        v.price,
        v.sale_price || null,
        v.stock,
        v.short_description || '',
        v.description || '',
        safeJsonStringify(v.specifications),
      ].join('|')).join(';');

    const spParams = {
        p_name: productData.name,
        p_slug_opt: '',
        p_description: productData.description || null,
        p_price: productData.has_variants ? null : productData.price,
        p_sale_price: productData.has_variants ? null : (productData.sale_price || null),
        p_stock: productData.has_variants ? null : productData.stock,
        p_has_variants: productData.has_variants || false,
        p_status: 'publicado',
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo || false,
        p_photo_price: productData.photo_price || null,
        p_care: productData.care || null,
        p_short_description: productData.short_description || null,
        p_specifications: safeJsonStringify(productData.specifications),
        p_tag_ids_csv: productData.tag_ids?.join(',') || null,
        p_occasion_ids_csv: productData.occasion_ids?.join(',') || null,
        p_image_urls_csv: imageUrls.join(','),
        p_image_alts_csv: imageAlts.join(','),
        p_variants_csv: productData.has_variants ? variantsCsv : null,
    };
    
    await dbWithAudit(creatorId, async (conn: PoolConnection) => {
      await productRepository.createFull(conn, spParams);
    });
    
    return this.getAdminProductList();
  },

  /**
   * Actualiza un producto existente.
   */
  async updateProduct(slug: string, productData: any, files: File[], editorId: number) {
    const existingProduct = await productRepository.findBySlug(slug);
    if (!existingProduct) throw new Error("Producto no encontrado para actualizar.");
    
    const newImageUrls = await Promise.all(
      files.map((file, index) => saveProductImage(file, `${slug}-${Date.now()}-${index}`))
    );

    const finalImageUrls = [
      ...(productData.existingImages || []).map((img: any) => img.src.replace(getPublicUrlForPath(''), '')), // Strip base URL
      ...newImageUrls
    ];
    
    const finalImageAlts = finalImageUrls.map(() => productData.name);

    const submittedVariants = productData.variants || [];
    const existingVariants = await productRepository.findVariantsByProductId(existingProduct.id);

    const submittedVariantIds = new Set(submittedVariants.map((v: any) => v.id).filter(Boolean));
    const variantIdsToDelete = existingVariants
        .filter(ev => !submittedVariantIds.has(ev.id))
        .map(ev => ev.id);

    const variantsCsv = submittedVariants
      .map((v: any) => [
        v.id || 0,
        v.name || '',
        v.price,
        v.sale_price || null,
        v.stock,
        v.short_description || '',
        v.description || '',
        safeJsonStringify(v.specifications)
      ].join('|')).join(';');

    const spParams = {
        p_product_id: existingProduct.id,
        p_name: productData.name,
        p_slug_opt: '', 
        p_description: productData.description,
        p_price: productData.has_variants ? null : productData.price,
        p_sale_price: productData.has_variants ? null : (productData.sale_price || null),
        p_stock: productData.has_variants ? null : productData.stock,
        p_has_variants: productData.has_variants,
        p_status: productData.status || 'publicado',
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo,
        p_photo_price: productData.photo_price,
        p_care: productData.care,
        p_short_description: productData.short_description || null,
        p_specifications: safeJsonStringify(productData.specifications),
        p_tag_ids_csv: productData.tag_ids?.join(',') || null,
        p_occasion_ids_csv: productData.occasion_ids?.join(',') || null,
        p_replace_images: 1, 
        p_image_urls_csv: finalImageUrls.join(','),
        p_image_alts_csv: finalImageAlts.join(','),
        p_replace_tags: 1, 
        p_replace_occasions: 1, 
        p_variants_csv: productData.has_variants ? variantsCsv : null,
        p_variant_ids_to_delete_csv: variantIdsToDelete.join(',') || null
    };
    
    await dbWithAudit(editorId, async conn => {
        await productRepository.updateFull(conn, spParams);
    });

    return this.getAdminProductList();
  },

  async getRecommendedProducts(limit: number = 4, excludeSlug?: string): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(limit, excludeSlug);
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p, categories)));
  },

  async findRelatedProducts(categoryId: number, excludeProductId: number, limit: number = 4): Promise<Product[]> {
    const dbProducts = await productRepository.findRelated(categoryId, excludeProductId, limit);
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p, categories)));
  },

  async getPublishedProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findAllPublished();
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

  async updateProductStatus(slug: string, status: ProductStatus, editorId: number): Promise<boolean> {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
      throw new Error('Producto no encontrado.');
    }
    return dbWithAudit(editorId, conn => productRepository.updateStatus(conn, slug, status));
  },

  async softDeleteProduct(slug: string, deleterId: number): Promise<boolean> {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
        throw new Error('Producto no encontrado para eliminar.');
    }
    return dbWithAudit(deleterId, conn => 
      productRepository.softDelete(conn, product.id, deleterId, 'Eliminado desde el panel de administración')
    );
  },
  
  async bulkUpdateStatus(slugs: string[], status: ProductStatus, editorId: number): Promise<number> {
    return dbWithAudit(editorId, conn =>
      productRepository.bulkUpdateStatus(conn, slugs, status)
    );
  },
};

    

    
