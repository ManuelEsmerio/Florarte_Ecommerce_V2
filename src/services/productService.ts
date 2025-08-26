// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { categoryRepository } from '@/repositories/categoryRepository';
import { occasionRepository } from '@/repositories/occasionRepository';
import { tagRepository } from '@/repositories/tagRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { saveProductImage, getPublicUrlForPath } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';
import type { PoolConnection } from 'mysql2/promise';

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
    
    // 1. Subir todas las imágenes primero para obtener sus URLs
    const imageUrls = await Promise.all(
      files.map((file, index) => saveProductImage(file, `${productData.name}-${Date.now()}-${index}`))
    );

    // 2. Preparar los parámetros para el Stored Procedure
    const primaryImage = imageUrls.length > 0 ? imageUrls[0] : null;
    const secondaryImages = imageUrls.length > 1 ? imageUrls.slice(1) : [];

    const spParams = {
        p_name: productData.name,
        p_slug_opt: productData.slug || '',
        p_description: productData.description || null,
        p_price: productData.has_variants ? null : productData.price,
        p_sale_price: productData.has_variants ? null : productData.sale_price,
        p_stock: productData.has_variants ? null : productData.stock,
        p_has_variants: productData.has_variants || false,
        p_status: 'publicado',
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo || false,
        p_photo_price: productData.photo_price || null,
        p_care: productData.care || null,
        p_includes: productData.includes || null,
        p_dimensions: productData.dimensions || null,
        p_tag_ids_csv: productData.tag_ids?.join(',') || null,
        p_occasion_ids_csv: productData.occasion_ids?.join(',') || null,
        p_primary_image_url: primaryImage,
        p_primary_image_alt: productData.name,
    };
    
    // 3. Ejecutar la transacción con el SP y las imágenes secundarias
    await dbWithAudit(creatorId, async (conn: PoolConnection) => {
      const { productId } = await productRepository.createFull(conn, spParams);

      if (!productId) {
        throw new Error('Failed to create product: Could not retrieve new product ID.');
      }
      
      // 4. Insertar las imágenes secundarias (si existen)
      if (secondaryImages.length > 0) {
        for (let i = 0; i < secondaryImages.length; i++) {
          await conn.query('CALL sp_ProductImage_Add(?, ?, ?, ?, ?, @p_out_image_id)', [
            productId,
            secondaryImages[i],
            productData.name,
            i + 1, // display_order (0 es la principal)
            0, // is_primary
          ]);
        }
      }
      
      // 5. Insertar las variantes (si existen)
      if (productData.has_variants && productData.variants && productData.variants.length > 0) {
        for (const variant of productData.variants) {
           await conn.query('CALL sp_Variant_Create(?, ?, ?, ?, ?, ?, ?, ?, @p_out_id)', [
             productId,
             variant.name,
             variant.price,
             variant.sale_price || null,
             variant.stock,
             null, // El código se genera en el SP
             variant.dimensions || null,
             variant.description || null,
           ]);
        }
      }
    });
    
    // 6. Después de crear, devolvemos la lista completa y actualizada.
    return this.getAdminProductList();
  },

  /**
   * Actualiza un producto existente.
   */
  async updateProduct(slug: string, productData: any, files: File[], editorId: number) {
    const existingProduct = await productRepository.findBySlug(slug);
    if (!existingProduct) throw new Error("Producto no encontrado para actualizar.");
    
    // 1. Sube los nuevos archivos y obtén sus URLs de almacenamiento.
    const newImageUrls = await Promise.all(
      files.map((file, index) => saveProductImage(file, `${slug}-${Date.now()}-${index}`))
    );

    // 2. Combina las imágenes existentes (que se conservan) con las nuevas.
    const existingImageSrcs = productData.existingImages.map((img: any) => img.src);
    const allFinalImages = [...existingImageSrcs, ...newImageUrls];
    
    // 3. Determina la nueva imagen principal. Será la primera en la lista final.
    const primaryImage = allFinalImages.length > 0 ? allFinalImages[0] : null;
    const secondaryImages = allFinalImages.length > 1 ? allFinalImages.slice(1) : [];

     // El SP solo necesita la URL relativa (la ruta en el bucket)
    const getRelativePath = (fullUrl: string | null): string | null => {
        if (!fullUrl) return null;
        try {
            const url = new URL(fullUrl);
            // Devuelve el path sin la barra inicial, ej: 'products/mi-producto.webp'
            return url.pathname.substring(1).split('/').slice(1).join('/');
        } catch (e) {
            // Si no es una URL completa, asumimos que ya es una ruta relativa
            return fullUrl;
        }
    };
    
    const spParams = {
        p_product_id: existingProduct.id,
        p_name: productData.name,
        p_slug_opt: '', // Regenerar slug a partir del nombre
        p_description: productData.description,
        p_price: productData.has_variants ? null : productData.price,
        p_sale_price: productData.has_variants ? null : productData.sale_price,
        p_stock: productData.has_variants ? null : productData.stock,
        p_has_variants: productData.has_variants,
        p_status: productData.status || 'publicado',
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo,
        p_photo_price: productData.photo_price,
        p_care: productData.care,
        p_includes: productData.includes,
        p_dimensions: productData.dimensions,
        p_tag_ids_csv: productData.tag_ids?.join(',') || null,
        p_occasion_ids_csv: productData.occasion_ids?.join(',') || null,
        p_replace_tags: 1,
        p_replace_occasions: 1,
        p_primary_image_url: getRelativePath(primaryImage),
        p_primary_image_alt: productData.name,
    };

    await dbWithAudit(editorId, async conn => {
        // Llama al SP para actualizar el producto y sus relaciones directas
        await productRepository.update(conn, spParams);
        
        // Ahora, gestiona las imágenes secundarias
        // 1. Eliminar todas las imágenes existentes (el SP se encarga de la principal, aquí las secundarias)
        await conn.query('UPDATE product_images SET is_deleted = 1, deleted_at = NOW() WHERE product_id = ? AND is_primary = 0', [existingProduct.id]);
        
        // 2. Volver a insertar las imágenes secundarias
        if (secondaryImages.length > 0) {
          for (let i = 0; i < secondaryImages.length; i++) {
            await conn.query('CALL sp_ProductImage_Add(?, ?, ?, ?, ?, @p_out_image_id)', [
              existingProduct.id,
              getRelativePath(secondaryImages[i]),
              productData.name,
              i + 1,
              0 // No es primaria
            ]);
          }
        }
        
        // 3. Gestionar variantes
        const existingVariants = await productRepository.findVariantsByProductId(existingProduct.id);
        const variantsToUpdate = productData.variants || [];

        const existingVariantIds = new Set(existingVariants.map(v => v.id));
        const incomingVariantIds = new Set(variantsToUpdate.map((v: ProductVariant) => v.id).filter(Boolean));

        // Eliminar variantes que ya no existen
        for (const existingVariant of existingVariants) {
          if (!incomingVariantIds.has(existingVariant.id)) {
            await conn.query('CALL sp_Variant_Delete(?)', [existingVariant.id]);
          }
        }
        
        // Crear o actualizar variantes
        for (const variant of variantsToUpdate) {
            if (variant.id && existingVariantIds.has(variant.id)) {
                // Actualizar
                await conn.query('CALL sp_Variant_Update(?, ?, ?, ?, ?, ?, ?, ?)', [
                    variant.id,
                    variant.name,
                    variant.price,
                    variant.sale_price || null,
                    variant.stock,
                    variant.code || null,
                    variant.dimensions || null,
                    variant.description || null,
                ]);
            } else {
                // Crear
                 await conn.query('CALL sp_Variant_Create(?, ?, ?, ?, ?, ?, ?, ?, @p_out_id)', [
                     existingProduct.id,
                     variant.name,
                     variant.price,
                     variant.sale_price || null,
                     variant.stock,
                     null, // El código se genera en el SP
                     variant.dimensions || null,
                     variant.description || null,
                 ]);
            }
        }
    });

    return this.getAdminProductList();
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

  async updateProductStatus(slug: string, status: ProductStatus, editorId: number): Promise<boolean> {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
      throw new Error('Producto no encontrado.');
    }
    return dbWithAudit(editorId, conn => productRepository.updateStatus(conn, slug, status));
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
