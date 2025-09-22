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
async function enrichProduct(dbProduct: DbProduct): Promise<Product> {
  const [variantsData, images, tags, occasions, categories] = await Promise.all([
    productRepository.findVariantsByProductId(dbProduct.id),
    productRepository.findImagesByProductId(dbProduct.id),
    productRepository.findTagsByProductId(dbProduct.id),
    productRepository.findOccasionsByProductId(dbProduct.id),
    categoryRepository.findAll(),
  ]);
  
  const variants = variantsData.map(v => {
    let specs = null;
    try {
        if (typeof v.specifications === 'string') {
            specs = JSON.parse(v.specifications);
        } else if (v.specifications) { // It might already be an object
            specs = v.specifications;
        }
    } catch(e) {
      console.error(`Error parsing variant specifications for product ID ${dbProduct.id}, variant ${v.id}:`, e);
    }
    return { ...v, specifications: specs };
  });


  const mappedProduct = mapDbProductToProduct(dbProduct);
  const primaryImage = images.find(img => img.is_primary) || images[0] || null;
  const category = categories.find(c => c.id === dbProduct.category_id);

  return {
    ...mappedProduct,
    is_deleted: dbProduct.is_deleted,
    category: category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '', show_on_home: false },
    image: getPublicUrlForPath(primaryImage?.src || ''),
    images: images.map(img => ({ ...img, id: Math.random(), src: getPublicUrlForPath(img.src) })), // Added random id for client key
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
    const [dbProducts, dbCategories, dbOccasions, dbTags] = await Promise.all([
      productRepository.findAllForAdmin(),
      categoryRepository.findAll(),
      occasionRepository.findAll(),
      tagRepository.findAll(),
    ]);

    const categories = dbCategories.map(c => ({
        ...c,
        image_url: getPublicUrlForPath(c.image_url) || '',
        show_on_home: !!c.show_on_home,
    }));
    
    const occasions = dbOccasions.map(o => ({
        ...o,
        image_url: getPublicUrlForPath(o.image_url) || '',
        show_on_home: !!o.show_on_home,
    }));

    const products = await Promise.all(dbProducts.map(p => enrichProduct(p)));

    return { products, categories, occasions, tags: dbTags };
  },

  /**
   * Crea un nuevo producto, sube sus imágenes y guarda las relaciones.
   */
  async createProduct(productData: any, files: File[], creatorId: number) {
    
    const imageUrls = await Promise.all(
      files.map((file, index) => saveProductImage(file, `${productData.name}-${Date.now()}-${index}`))
    );

    const imagesForDb = imageUrls.map((url, index) => ({
      src: url,
      alt: productData.name,
      is_primary: index === 0
    }));

    const spParams = {
        p_name: productData.name,
        p_slug_opt: productData.slug || null,
        p_code_opt: productData.code || null,
        p_description: productData.description || null,
        p_short_description: productData.short_description || null,
        p_care: productData.care || null,
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo ? 1 : 0,
        p_photo_price: productData.photo_price || 0,
        p_price: productData.has_variants ? null : productData.price,
        p_sale_price: productData.has_variants ? null : (productData.sale_price || null),
        p_stock: productData.has_variants ? null : productData.stock,
        p_has_variants: productData.has_variants ? 1 : 0,
        p_status: productData.status || 'publicado',
        p_specifications: productData.specifications && productData.specifications.length > 0 ? JSON.stringify(productData.specifications) : null,
        p_tag_ids_json: JSON.stringify(productData.tag_ids || []),
        p_occasion_ids_json: JSON.stringify(productData.occasion_ids || []),
        p_images_json: JSON.stringify(imagesForDb),
        p_variants_json: productData.has_variants ? JSON.stringify(productData.variants || []) : JSON.stringify([])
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

    const newImagesForDb = newImageUrls.map((url, index) => ({
      src: url,
      alt: productData.name
    }));

    const combinedImages = [...(productData.existingImages || []), ...newImagesForDb].map((img, index) => ({
        ...img,
        is_primary: index === 0
    }));
    
    const spParams = {
        p_product_id: productData.id,
        p_name: productData.name,
        p_slug_opt: productData.slug || null,
        p_code_opt: productData.code || null,
        p_description: productData.description || null,
        p_short_description: productData.short_description || null,
        p_care: productData.care || null,
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo ? 1 : 0,
        p_photo_price: productData.photo_price || 0,
        p_price: productData.has_variants ? null : productData.price,
        p_sale_price: productData.has_variants ? null : (productData.sale_price || null),
        p_stock: productData.has_variants ? null : productData.stock,
        p_has_variants: productData.has_variants ? 1 : 0,
        p_status: 'publicado',
        p_specifications: productData.specifications && productData.specifications.length > 0 ? JSON.stringify(productData.specifications) : null,
        p_tag_ids_json: JSON.stringify(productData.tag_ids || []),
        p_occasion_ids_json: JSON.stringify(productData.occasion_ids || []),
        p_images_json: JSON.stringify(combinedImages),
        p_variants_json: productData.has_variants ? JSON.stringify(productData.variants || []) : JSON.stringify([])
    };
    
    await dbWithAudit(editorId, async conn => {
        await productRepository.updateFull(conn, spParams);
    });

    return this.getAdminProductList();
  },

  async getRecommendedProducts(limit: number = 4, excludeSlug?: string): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(limit, excludeSlug);
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  async findRelatedProducts(categoryId: number, excludeProductId: number, limit: number = 6): Promise<Product[]> {
    const dbProducts = await productRepository.findRelated(categoryId, excludeProductId, limit);
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  async getPublishedProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findAllPublished();
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  async getPublishedProductsByCategory(categorySlug: string): Promise<Product[]> {
    const dbProducts = await productRepository.findByCategorySlug(categorySlug);
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },
  
  async getCompleteProductDetailsBySlug(slug: string): Promise<Product | null> {
    const dbProduct = await productRepository.findBySlug(slug);
    if (!dbProduct) {
      return null;
    }
    return enrichProduct(dbProduct);
  },

  async getComplementProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findComplements();
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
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
    // El SP ya establece is_deleted = 1, status = 'oculto' y registra en auditoría.
    return dbWithAudit(deleterId, conn => 
      productRepository.softDelete(conn, product.id)
    );
  },
  
  async bulkSoftDelete(slugs: string[], deleterId: number): Promise<number> {
    const productIds: number[] = [];
    for (const slug of slugs) {
        const product = await productRepository.findBySlug(slug);
        if (product) {
            productIds.push(product.id);
        }
    }
    if (productIds.length === 0) {
        return 0;
    }
    
    let deletedCount = 0;
    for (const productId of productIds) {
        // Llamamos al SP para cada producto para asegurar la auditoría individual.
        const success = await dbWithAudit(deleterId, conn => 
            productRepository.softDelete(conn, productId)
        );
        if (success) {
            deletedCount++;
        }
    }
    return deletedCount;
  },
};
