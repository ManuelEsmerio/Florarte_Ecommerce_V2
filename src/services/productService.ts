// src/services/productService.ts
import { productRepository, type UpsertResult } from '../repositories/productRepository';
import { categoryRepository } from '../repositories/categoryRepository';
import { occasionRepository } from '../repositories/occasionRepository';
import { tagRepository } from '../repositories/tagRepository';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { saveProductImage } from './file.service';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';
import type { PoolConnection } from 'mysql2/promise';
import { mapDbProductToProduct } from '../mappers/productMapper';

// Helper function to enrich multiple products at once for performance
async function enrichProducts(dbProducts: DbProduct[]): Promise<Product[]> {
    if (dbProducts.length === 0) return [];

    const productIds = dbProducts.map(p => p.id);

    // 1. Get variants first, as their IDs are needed for variant images.
    const allVariants = await productRepository.findVariantsByProductIds(productIds);
    const variantIds = allVariants.map(v => v.id);

    // 2. Get all other related data in parallel.
    const [
        allImages,
        allCategories,
        allVariantImages,
        allTags,
        allOccasions,
    ] = await Promise.all([
        productRepository.findImagesByProductIds(productIds),
        categoryRepository.findAll(),
        productRepository.findImagesForVariantIds(variantIds),
        productRepository.findTagsByProductIds(productIds),
        productRepository.findOccasionsByProductIds(productIds),
    ]);

    const imagesByVariantId = new Map(allVariantImages.map(img => [img.variant_id, [...(allVariantImages.filter(i => i.variant_id === img.variant_id))]]));

    return dbProducts.map(dbProduct => {
        const mappedProduct = mapDbProductToProduct(dbProduct);
        const category = allCategories.find(c => c.id === dbProduct.category_id);
        const productImages = allImages.filter(img => img.product_id === dbProduct.id).map(img => ({ ...img, src: getPublicUrlForPath(img.src) }));
        const primaryImage = productImages.find(img => img.is_primary) || productImages[0];
        const tags = allTags.filter(t => t.product_id === dbProduct.id);
        const occasions = allOccasions.filter(o => o.product_id === dbProduct.id);


        const variants = allVariants
            .filter(v => v.product_id === dbProduct.id)
            .map(v => {
                const variantImages = imagesByVariantId.get(v.id)?.map(img => ({ ...img, src: getPublicUrlForPath(img.src)})) || [];
                return {
                    ...v,
                    specifications: typeof v.specifications === 'string' ? JSON.parse(v.specifications) : v.specifications,
                    images: variantImages
                };
            });

        return {
            ...mappedProduct,
            category: category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '', show_on_home: false },
            image: primaryImage ? primaryImage.src : '/placehold.webp',
            images: productImages,
            tags,
            occasions,
            variants,
        } as Product;
    });
}


const buildUpsertParams = (productData: any, mainImagesForDb: any[], variantImagesForDb: { index: number, images: any[] }[]) => {
    const hasVariants = !!productData.has_variants;

    const variantsWithImages = productData.variants?.map((variant: any, index: number) => {
        const variantImgData = variantImagesForDb.find(v => v.index === index);
        const existingImages = variant.images?.filter((img:any) => !img.isNew).map((img:any) => ({ image_url: img.src, alt_text: img.alt, is_primary: img.is_primary })) || [];
        const newImages = variantImgData?.images?.map((img:any) => ({ image_url: img.src, alt_text: img.alt, is_primary: img.is_primary })) || [];
        
        return {
            ...variant,
            images: [...existingImages, ...newImages]
        };
    }) || [];

    const mainImagesData = mainImagesForDb.map(img => ({...img, image_url: img.src, alt_text: img.alt}));

    return {
        p_product_id: productData.id || 0,
        p_name: productData.name,
        p_slug_opt: productData.slug || null,
        p_sku_short_prefix: null,
        p_sku_long_prefix: null,
        p_description: productData.description || null,
        p_short_description: productData.short_description || null,
        p_care_instructions: productData.care || null,
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo ? 1 : 0,
        p_photo_price: productData.allow_photo ? (productData.photo_price || 0) : 0,
        p_price: hasVariants ? null : (productData.price || 0),
        p_sale_price: hasVariants ? null : (productData.sale_price || null),
        p_stock: hasVariants ? null : (productData.stock || 0),
        p_has_variants: hasVariants ? 1 : 0,
        p_status: productData.status || 'publicado',
        p_specifications: JSON.stringify(productData.specifications || []),
        p_tag_ids_json: JSON.stringify(productData.tag_ids || []),
        p_occasion_ids_json: JSON.stringify(productData.occasion_ids || []),
        p_images_json: JSON.stringify(mainImagesData),
        p_variants_json: hasVariants ? JSON.stringify(variantsWithImages) : JSON.stringify([])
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
    
    const products = await enrichProducts(dbProducts);

    return { products, categories, occasions: dbOccasions, tags: dbTags };
  },

  /**
   * Crea un nuevo producto, sube sus imágenes y guarda las relaciones.
   */
  async createProduct(productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, creatorId: number): Promise<UpsertResult> {
    
    const mainImageUrls = await Promise.all(
      imageFiles.main.map((file, index) => saveProductImage(file, `new-${Date.now()}-${index}`))
    );
    const mainImagesForDb = mainImageUrls.map((url, index) => ({
      src: url, alt: productData.name, is_primary: index === 0
    }));

    const variantImagesForDb = await Promise.all(
        imageFiles.variants.map(async v => ({
            index: v.index,
            images: await Promise.all(v.files.map(async (file, imgIndex) => {
                const url = await saveProductImage(file, `new-var-${v.index}-${Date.now()}-${imgIndex}`);
                return { src: url, alt: productData.variants[v.index].name, is_primary: imgIndex === 0 };
            }))
        }))
    );

    const spParams = buildUpsertParams({ ...productData, id: 0 }, mainImagesForDb, variantImagesForDb);
    
    const result = await dbWithAudit(creatorId, async (conn: PoolConnection) => {
      return productRepository.upsertFull(conn, spParams);
    });
    
    if (result.result <= 0) {
      throw new Error(result.message);
    }
    
    return result;
  },

  /**
   * Actualiza un producto existente.
   */
  async updateProduct(slug: string, productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, editorId: number): Promise<UpsertResult> {
    const existingProduct = await productRepository.findBySlug(slug);
    if (!existingProduct) throw new Error("Producto no encontrado para actualizar.");
    
    const mainImageUrls = await Promise.all(
        imageFiles.main.map((file, index) => saveProductImage(file, `${slug}-main-${Date.now()}-${index}`))
    );
    const mainImagesForDb = [...(productData.main_images?.filter((img:any) => !img.isNew) || []), ...mainImageUrls.map((url, index) => ({
      src: url, alt: productData.name
    }))].map((img, index) => ({ ...img, is_primary: index === 0 }));
    

    const variantImagesForDb = await Promise.all(
        imageFiles.variants.map(async v => ({
            index: v.index,
            images: await Promise.all(v.files.map(async (file, imgIndex) => {
                const url = await saveProductImage(file, `${slug}-var-${v.index}-${Date.now()}-${imgIndex}`);
                return { src: url, alt: productData.variants[v.index].name, is_primary: imgIndex === 0 };
            }))
        }))
    );
    
    const spParams = buildUpsertParams({ ...productData, id: existingProduct.id }, mainImagesForDb, variantImagesForDb);
    
    const result = await dbWithAudit(editorId, async conn => {
        return productRepository.upsertFull(conn, spParams);
    });

    if (result.result <= 0) {
      throw new Error(result.message);
    }

    return result;
  },

  async getRecommendedProducts(limit: number = 4, excludeSlug?: string): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(limit, excludeSlug);
    return enrichProducts(dbProducts);
  },

  async findRelatedProducts(categoryId: number, excludeProductId: number, limit: number = 6): Promise<Product[]> {
    const dbProducts = await productRepository.findRelated(categoryId, excludeProductId, limit);
    return enrichProducts(dbProducts);
  },

  async findComplementProducts(mainProduct: Product): Promise<Product[]> {
    const MAX_COMPLEMENTS = 6;
    // Obtener complementos por relevancia (etiquetas/ocasiones)
    const relevantComplementsDb = await productRepository.findComplementsByProductTagsAndOccasions(mainProduct, MAX_COMPLEMENTS);
    
    let allComplements = await enrichProducts(relevantComplementsDb);
    
    // Si no tenemos suficientes, rellenamos con otros complementos al azar
    if (allComplements.length < MAX_COMPLEMENTS) {
      const allComplementsGeneralDb = await productRepository.findComplements();
      const existingIds = new Set(allComplements.map(p => p.id));
      const remainingNeeded = MAX_COMPLEMENTS - allComplements.length;
      
      const additionalComplementsDb = allComplementsGeneralDb.filter(p => !existingIds.has(p.id)).slice(0, remainingNeeded);
      const additionalComplements = await enrichProducts(additionalComplementsDb);
      
      allComplements = [...allComplements, ...additionalComplements];
    }
    
    return allComplements;
  },

  async getPublishedProducts(page: number = 1, limit: number = 25): Promise<{ products: Product[], total: number }> {
    const offset = (page - 1) * limit;
    const [dbProducts, total] = await Promise.all([
      productRepository.findAllPublished(limit, offset),
      productRepository.countAllPublished()
    ]);
    const products = await enrichProducts(dbProducts);
    return { products, total };
  },
  
  async getProductsByIds(productIds: number[]): Promise<Product[]> {
    if (productIds.length === 0) return [];
    const dbProducts = await productRepository.findProductsByIds(productIds);
    return enrichProducts(dbProducts);
  },

  async getPublishedProductsByCategory(categorySlug: string, page: number = 1, limit: number = 25): Promise<{ products: Product[], total: number }> {
    const offset = (page - 1) * limit;

    const parentCategory = await categoryRepository.findBySlug(categorySlug);
    let slugsToFetch: string[] = [categorySlug];

    if (parentCategory && !parentCategory.parent_id) {
        const subcategories = await categoryRepository.findSubcategories(parentCategory.id);
        slugsToFetch = [categorySlug, ...subcategories.map(s => s.slug)];
    }
    
    const [dbProducts, total] = await Promise.all([
      productRepository.findByCategorySlug(slugsToFetch, limit, offset),
      productRepository.countByCategorySlug(slugsToFetch)
    ]);
    const products = await enrichProducts(dbProducts);
    return { products, total };
  },
  
  async getCompleteProductDetailsBySlug(slug: string): Promise<Product | null> {
    const dbProduct = await productRepository.findBySlug(slug);
    if (!dbProduct) {
      return null;
    }
    const [enrichedProduct] = await enrichProducts([dbProduct]);
    return enrichedProduct;
  },
  
  async getCompleteProductDetailsById(id: number): Promise<Product | null> {
    const dbProduct = await productRepository.findById(id);
    if (!dbProduct) {
      return null;
    }
    const [enrichedProduct] = await enrichProducts([dbProduct]);
    return enrichedProduct;
  },

  async getComplementProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findComplements();
    return enrichProducts(dbProducts);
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
   async bulkUpdateStatus(slugs: string[], status: ProductStatus, editorId: number): Promise<number> {
    const updatedCount = await dbWithAudit(editorId, async (conn) => {
        let count = 0;
        for (const slug of slugs) {
            const success = await productRepository.updateStatus(conn, slug, status);
            if (success) count++;
        }
        return count;
    });
    return updatedCount;
  },
};
