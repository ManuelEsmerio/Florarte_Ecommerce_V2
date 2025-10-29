// src/services/productService.ts
import { productRepository, type UpsertResult } from '../repositories/productRepository';
import { categoryRepository } from '../repositories/categoryRepository';
import { occasionRepository } from '../repositories/occasionRepository';
import { tagRepository } from '../repositories/tagRepository';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { saveProductImage, deleteLocalFile } from './file.service';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';
import type { PoolConnection } from 'mysql2/promise';
import { mapDbProductToProduct, mapDbComplementToProduct } from '../mappers/productMapper';
import _ from 'lodash';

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


const buildUpsertParams = (productData: any, originalProduct?: Product | null) => {
    const isUpdate = !!originalProduct;

    // Si es una actualización, construimos un objeto solo con los campos que cambiaron
    if (isUpdate && originalProduct) {
        const changes: { [key: string]: any } = { p_product_id: originalProduct.id };

        // Compara campos simples
        const simpleFields: (keyof Product)[] = ['name', 'description', 'short_description', 'care', 'allow_photo', 'photo_price', 'price', 'sale_price', 'stock', 'has_variants', 'status'];
        simpleFields.forEach(field => {
            if (!_.isEqual(productData[field], originalProduct[field as keyof Product])) {
                changes[field] = productData[field];
            }
        });

        // Compara campos anidados
        if (productData.category_id !== originalProduct.category?.id) {
            changes.category_id = productData.category_id;
        }
        if (!_.isEqual(productData.specifications, originalProduct.specifications)) {
            changes.p_specifications = productData.specifications;
        }

        const originalTagIds = originalProduct.tags?.map(t => t.id) ?? [];
        if (!_.isEqual(productData.tag_ids?.sort(), originalTagIds.sort())) {
            changes.p_tag_ids_json = JSON.stringify(productData.tag_ids || []);
        }

        const originalOccasionIds = originalProduct.occasions?.map(o => o.id) ?? [];
        if (!_.isEqual(productData.occasion_ids?.sort(), originalOccasionIds.sort())) {
            changes.p_occasion_ids_json = JSON.stringify(productData.occasion_ids || []);
        }

        // Siempre envía imágenes y variantes si existen, el SP maneja la lógica de reemplazo
        if (productData.images) {
            changes.p_images_json = JSON.stringify(productData.images);
        }
        if (productData.variants) {
            changes.p_variants_json = JSON.stringify(productData.variants);
        }

        // Si no hay cambios, no hacemos nada
        if (Object.keys(changes).length <= 1) {
           return null;
        }
        
        return changes;
    }

    // Si es creación, devolvemos el objeto completo
    const nullifyPrice = (value: any) => (value === null || value === undefined || value === 0) ? null : value;
    return {
        p_product_id: 0,
        p_name: productData.name,
        p_slug_opt: productData.slug,
        p_description: productData.description,
        p_short_description: productData.short_description,
        p_care_instructions: productData.care,
        p_category_id: productData.category_id,
        p_allow_photo: productData.allow_photo ? 1 : 0,
        p_photo_price: productData.photo_price,
        p_price: productData.price,
        p_sale_price: nullifyPrice(productData.sale_price),
        p_stock: productData.stock,
        p_has_variants: productData.has_variants ? 1 : 0,
        p_status: productData.status,
        p_specifications: productData.specifications ? JSON.stringify(productData.specifications) : null,
        p_tag_ids_json: productData.tag_ids ? JSON.stringify(productData.tag_ids) : null,
        p_occasion_ids_json: productData.occasion_ids ? JSON.stringify(productData.occasion_ids) : null,
        p_images_json: productData.images ? JSON.stringify(productData.images) : null,
        p_variants_json: productData.variants ? JSON.stringify(productData.variants) : null,
    };
};

export const productService = {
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

  async createProduct(productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, creatorId: number): Promise<UpsertResult> {
    const mainImageUrls = await Promise.all(
        imageFiles.main.map(file => saveProductImage(file, `new-${Date.now()}`))
    );
    const mainImagesForDb = mainImageUrls.map((url, index) => ({
        id: 0, image_url: url, alt_text: productData.name, display_order: index + 1, is_primary: index === 0
    }));

    const variantsWithImages = await Promise.all(
        (productData.variants || []).map(async (variant: any, index: number) => {
            const variantImgData = imageFiles.variants.find(v => v.index === index);
            const newImageUrls = await Promise.all(
                (variantImgData?.files || []).map(file => saveProductImage(file, `new-var-${index}-${Date.now()}`))
            );
            const newImages = newImageUrls.map((url, imgIndex) => ({
                id: 0, image_url: url, alt_text: variant.name, display_order: imgIndex + 1, is_primary: imgIndex === 0
            }));
            return { ...variant, images: newImages };
        })
    );

    const finalProductData = {
        ...productData,
        images: mainImagesForDb,
        variants: variantsWithImages.map((v: any) => ({...v, sale_price: v.sale_price === 0 ? null : v.sale_price})),
        sale_price: productData.sale_price === 0 ? null : productData.sale_price,
    };
    
    const spParams = buildUpsertParams(finalProductData);
    if (!spParams) throw new Error("No data provided for product creation.");
    
    const result = await dbWithAudit(creatorId, async (conn: PoolConnection) => {
      return productRepository.saveFull(conn, spParams);
    });
    
    if (result.result !== 'ok') {
      throw new Error(result.message);
    }
    
    return result;
  },

  async updateProduct(slug: string, productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, editorId: number): Promise<UpsertResult> {
    const originalProduct = await this.getCompleteProductDetailsBySlug(slug);
    if(!originalProduct) throw new Error('Producto original no encontrado para la actualización');

    const mainImageUrls = await Promise.all(
        (imageFiles.main || []).map(file => saveProductImage(file, `${originalProduct.slug}-main-${Date.now()}`))
    );
    
    const existingMainImages = (productData.images || []).filter((img: any) => !img.isNew);
    let displayOrderCounter = existingMainImages.length;
    
    const newMainImages = mainImageUrls.map((url, index) => ({
        id: 0, image_url: url, alt_text: productData.name, display_order: displayOrderCounter + index + 1, is_primary: false, isNew: true
    }));

    const finalMainImages = [...existingMainImages, ...newMainImages];

    const variantsWithImages = await Promise.all(
      (productData.variants || []).map(async (variant: any, index: number) => {
        const variantImgData = imageFiles.variants.find(v => v.index === index);
        const newImageUrls = await Promise.all(
          (variantImgData?.files || []).map(file => saveProductImage(file, `${originalProduct.slug}-var-${index}-${Date.now()}`))
        );

        const existingVariantImages = (variant.images || []).filter((img: any) => !img.isNew);
        let variantDisplayOrderCounter = existingVariantImages.length;

        const newImages = newImageUrls.map((url, imgIndex) => ({
          id: 0, image_url: url, alt_text: variant.name, display_order: variantDisplayOrderCounter + imgIndex + 1, is_primary: false, isNew: true
        }));
        
        return { ...variant, sale_price: variant.sale_price === 0 ? null : variant.sale_price, images: [...existingVariantImages, ...newImages] };
      })
    );

    const finalProductData = {
        ...productData,
        images: finalMainImages,
        variants: variantsWithImages,
        sale_price: productData.sale_price === 0 ? null : productData.sale_price,
    };
    
    const spParams = buildUpsertParams(finalProductData, originalProduct);

    if (!spParams) {
        return { id: originalProduct.id, code: originalProduct.code, slug: originalProduct.slug, result: 'ok', message: 'No se detectaron cambios.' };
    }
    
    const result = await dbWithAudit(editorId, async conn => {
        return productRepository.saveFull(conn, spParams);
    });

    if (result.result !== 'ok') {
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
    const dbComplements = await productRepository.findComplements(mainProduct);
    return dbComplements.map(mapDbComplementToProduct);
  },

  async getPublishedProducts(page: number = 1, limit: number = 25): Promise<{ products: Product[], total: number }> {
    const offset = (page - 1) * limit;
    const dbProducts = await productRepository.findAllPublished(limit, offset);
    const total = await productRepository.countAllPublished();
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

    const dbProducts = await productRepository.findByCategorySlug(categorySlug, limit, offset);
    const total = await productRepository.countByCategorySlug(categorySlug);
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
    const dbRows = await productRepository.findComplements();
    return dbRows.map(mapDbComplementToProduct);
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
