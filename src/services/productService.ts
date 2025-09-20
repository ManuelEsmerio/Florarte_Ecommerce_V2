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
    category: category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '' },
    image: getPublicUrlForPath(primaryImage?.src || ''),
    images: images.map(img => ({ ...img, id: Math.random(), src: getPublicUrlForPath(img.src) })), // Added random id for client key
    tags: tags.map(t => ({ id: t.id, name: t.name })),
    variants,
    occasions,
  };
}


/**
 * Normaliza un valor a null si es undefined, null, o una cadena vacía/espacios.
 * @param value El valor a normalizar.
 * @returns El valor original o null.
 */
function nullify(value: any): any | null {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

/**
 * Convierte un valor a un número o null, manejando de forma segura los valores no numéricos.
 * @param value El valor a convertir.
 * @returns Un número o null.
 */
function toNullableNumber(value: any): number | null {
    const normalized = nullify(value);
    if (normalized === null) return null;
    const num = Number(normalized);
    return isFinite(num) ? num : null;
}

/**
 * Convierte de forma segura un objeto a una cadena JSON.
 * Si el objeto es nulo, inválido o vacío, devuelve null.
 * Si falla la conversión, lo envuelve en un objeto 'raw' para que el SP lo maneje.
 * @param data El objeto a convertir.
 * @returns Una cadena JSON o null.
 */
function safeJsonStringify(data: any): string | null {
  if (data === null || data === undefined) return null;
  if (Array.isArray(data) && data.length === 0) return null;
  if (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0) return null;
  
  try {
    const jsonString = JSON.stringify(data);
    // Evita guardar "[]" o "{}" vacíos si no se desea
    if (jsonString === '[]' || jsonString === '{}') return null;
    return jsonString;
  } catch (e) {
    // Si la serialización falla, se envuelve el valor como texto plano.
    // El SP es tolerante y lo guardará como `{"raw":"texto problemático"}`.
    return JSON.stringify({ raw: String(data) });
  }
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
        image_url: getPublicUrlForPath(c.image_url)
    }));

    const products = await Promise.all(dbProducts.map(p => enrichProduct(p)));

    return { products, categories, occasions: dbOccasions, tags: dbTags };
  },

  /**
   * Crea un nuevo producto, sube sus imágenes y guarda las relaciones.
   */
  async createProduct(productData: any, files: File[], creatorId: number) {
    
    // Sube las imágenes a Firebase Storage y obtiene sus rutas.
    const imageUrls = await Promise.all(
      files.map((file, index) => saveProductImage(file, `${productData.name}-${Date.now()}-${index}`))
    );

    const imageAlts = files.map(file => productData.name);
    
    // --- CONSTRUCCIÓN DE `variants_csv` PARA CREAR ---
    // Formato por variante: "name|price|sale|stock|short_desc|desc|specifications_json"
    // Las variantes se separan por ";"
    // CLAVE: Los valores nulos o indefinidos se convierten en cadenas vacías ('').
    const variantsCsv = (productData.variants || [])
      .map((v: any) => [
        nullify(v.name) ?? '',
        toNullableNumber(v.price) ?? '0',
        toNullableNumber(v.sale_price) ?? '', // Se convierte en '' si es null
        toNullableNumber(v.stock) ?? '',
        nullify(v.short_description) ?? '',
        nullify(v.description) ?? '',
        safeJsonStringify(v.specifications) ?? '' // Convierte las especificaciones a JSON seguro
      ].join('|')).join(';');

    // --- PARÁMETROS PARA EL STORED PROCEDURE `sp_Product_CreateFull` ---
    // Este objeto de parámetros se pasará a la base de datos.
    const spParams = {
        p_name: productData.name,
        p_slug_opt: productData.slug,
        p_description: productData.description,
        p_price: toNullableNumber(productData.price),
        p_sale_price: toNullableNumber(productData.sale_price),
        p_stock: toNullableNumber(productData.stock),
        p_has_variants: productData.has_variants || false,
        p_status: 'publicado',
        p_category_id: toNullableNumber(productData.category_id),
        p_allow_photo: productData.allow_photo || false,
        p_photo_price: toNullableNumber(productData.photo_price),
        p_care: productData.care,
        p_short_description: productData.short_description,
        p_specifications: productData.has_variants ? null : safeJsonStringify(productData.specifications), // Especificaciones del producto principal
        p_tag_ids_csv: productData.tag_ids?.join(',') || null,
        p_occasion_ids_csv: productData.occasion_ids?.join(',') || null,
        p_image_urls_csv: imageUrls.join(','),
        p_image_alts_csv: imageAlts.join(','),
        p_variants_csv: productData.has_variants ? variantsCsv : null,
    };
    
    // Se ejecuta el SP dentro de una transacción auditada.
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

    // Combina imágenes existentes y nuevas.
    const finalImageUrls = [
      ...(productData.existingImages || []).map((img: any) => img.src.replace(getPublicUrlForPath(''), '')),
      ...newImageUrls
    ];
    
    const finalImageAlts = finalImageUrls.map(() => productData.name);

    // --- LÓGICA PARA VARIANTES ---
    const submittedVariants = productData.variants || [];
    const existingVariants = await productRepository.findVariantsByProductId(existingProduct.id);

    const submittedVariantIds = new Set(submittedVariants.map((v: any) => v.id).filter(Boolean));
    const variantIdsToDelete = existingVariants
        .filter(ev => !submittedVariantIds.has(ev.id))
        .map(ev => ev.id);

    // --- CONSTRUCCIÓN DE `variants_csv` PARA ACTUALIZACIÓN ---
    // Formato: "id|name|price|sale|stock|short_desc|desc|specifications_json"
    // Si el ID es 0 o nulo, el SP creará una nueva variante. Si tiene ID, la actualizará.
    const variantsCsv = submittedVariants
      .map((v: any) => {
          const salePrice = toNullableNumber(v.sale_price);
          return [
              v.id || 0,
              nullify(v.name) ?? '',
              toNullableNumber(v.price) ?? '0',
              salePrice === null ? '' : String(salePrice),
              toNullableNumber(v.stock) ?? '',
              nullify(v.short_description) ?? '',
              nullify(v.description) ?? '',
              safeJsonStringify(v.specifications) ?? ''
          ].join('|');
      }).join(';');

    // --- PARÁMETROS PARA EL STORED PROCEDURE `sp_Product_UpdateFull` ---
    const spParams = {
        p_product_id: existingProduct.id,
        p_name: productData.name,
        p_slug_opt: '', // Se pasa vacío para que el SP lo regenere si el nombre cambia.
        p_description: productData.description,
        p_price: toNullableNumber(productData.price),
        p_sale_price: toNullableNumber(productData.sale_price),
        p_stock: toNullableNumber(productData.stock),
        p_has_variants: productData.has_variants,
        p_status: productData.status || 'publicado',
        p_category_id: toNullableNumber(productData.category_id),
        p_allow_photo: productData.allow_photo,
        p_photo_price: toNullableNumber(productData.photo_price),
        p_care: productData.care,
        p_short_description: productData.short_description,
        p_specifications: productData.has_variants ? null : safeJsonStringify(productData.specifications), // Especificaciones del producto principal.
        p_tag_ids_csv: productData.tag_ids?.join(',') || null,
        p_occasion_ids_csv: productData.occasion_ids?.join(',') || null,
        p_replace_images: 1, 
        p_image_urls_csv: finalImageUrls.join(',') || null,
        p_image_alts_csv: finalImageAlts.join(',') || null,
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
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  async findRelatedProducts(categoryId: number, excludeProductId: number, limit: number = 4): Promise<Product[]> {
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
