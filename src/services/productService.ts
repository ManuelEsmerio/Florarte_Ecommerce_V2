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

const buildUpsertParams = (productData: any, originalProductData?: Product | null) => {
    const isUpdate = !!(originalProductData && productData.id);
    const changes: Record<string, any> = {};

    // For updates, we only send fields that have changed.
    if (isUpdate) {
        // Simple fields
        const simpleFields: (keyof Product)[] = ['name', 'description', 'short_description', 'care', 'category_id', 'allow_photo', 'photo_price', 'price', 'sale_price', 'stock', 'has_variants', 'status'];
        simpleFields.forEach(field => {
            if (!_.isEqual(productData[field], originalProductData[field as keyof Product])) {
                changes[field] = productData[field];
            }
        });

        // Complex fields (JSON)
        if (!_.isEqual(productData.specifications, originalProductData.specifications)) changes.specifications = productData.specifications;
        if (!_.isEqual(productData.tag_ids, originalProductData.tags?.map(t => t.id))) changes.p_tag_ids_json = JSON.stringify(productData.tag_ids || []);
        if (!_.isEqual(productData.occasion_ids, originalProductData.occasions?.map(o => o.id))) changes.p_occasion_ids_json = JSON.stringify(productData.occasion_ids || []);
        
        // Deep comparison for images and variants
        if (!_.isEqual(productData.images, originalProductData.images)) changes.p_images_json = JSON.stringify(productData.images || []);
        if (!_.isEqual(productData.variants, originalProductData.variants)) changes.p_variants_json = JSON.stringify(productData.variants || []);
    }

    const nullify = (value: any) => (value === 0 ? 0 : value || null);
    const nullifyPrice = (value: any) => (value === null || value === undefined || value === 0) ? null : value;

    return {
        p_product_id: productData.id || 0,
        p_name: isUpdate ? changes.name ?? null : productData.name,
        p_slug_opt: null,
        p_description: isUpdate ? changes.description ?? null : productData.description,
        p_short_description: isUpdate ? changes.short_description ?? null : productData.short_description,
        p_care_instructions: isUpdate ? changes.care ?? null : productData.care,
        p_category_id: isUpdate ? changes.category_id ?? null : productData.category_id,
        p_allow_photo: isUpdate ? (changes.allow_photo === undefined ? null : (changes.allow_photo ? 1 : 0)) : (productData.allow_photo ? 1 : 0),
        p_photo_price: isUpdate ? nullify(changes.photo_price) : nullify(productData.photo_price),
        p_price: isUpdate ? nullify(changes.price) : nullify(productData.price),
        p_sale_price: isUpdate ? nullifyPrice(changes.sale_price) : nullifyPrice(productData.sale_price),
        p_stock: isUpdate ? nullify(changes.stock) : nullify(productData.stock),
        p_has_variants: isUpdate ? (changes.has_variants === undefined ? null : (changes.has_variants ? 1 : 0)) : (productData.has_variants ? 1 : 0),
        p_status: isUpdate ? changes.status ?? null : productData.status,
        p_specifications: isUpdate ? (changes.specifications === undefined ? null : JSON.stringify(changes.specifications || [])) : JSON.stringify(productData.specifications || []),
        p_tag_ids_json: isUpdate ? changes.p_tag_ids_json : JSON.stringify(productData.tag_ids || []),
        p_occasion_ids_json: isUpdate ? changes.p_occasion_ids_json : JSON.stringify(productData.occasion_ids || []),
        p_images_json: isUpdate ? changes.p_images_json : JSON.stringify(productData.images || []),
        p_variants_json: isUpdate ? changes.p_variants_json : JSON.stringify(productData.variants || []),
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
    // 1. Guardar imágenes nuevas y obtener sus rutas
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
        variants: variantsWithImages,
    };
    
    // 2. Construir los parámetros para el SP
    const spParams = buildUpsertParams(finalProductData);
    
    // 3. Llamar al SP
    const result = await dbWithAudit(creatorId, async (conn: PoolConnection) => {
      return productRepository.saveFull(conn, spParams);
    });
    
    if (result.result !== 'ok') {
      throw new Error(result.message);
    }
    
    return result;
  },

  async updateProduct(originalProduct: Product, productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, editorId: number): Promise<UpsertResult> {
    // 1. Guardar las nuevas imágenes y obtener sus URLs
    const mainImageUrls = await Promise.all(
        imageFiles.main.map(file => saveProductImage(file, `${originalProduct.slug}-main-${Date.now()}`))
    );
    const newMainImages = mainImageUrls.map((url, index) => ({
        id: 0, image_url: url, alt_text: productData.name, display_order: (productData.images?.length || 0) + index + 1
    }));
    
    // Filtramos las imágenes que son realmente nuevas (las que tienen un 'file' asociado) y las que se conservan
    const finalMainImages = [
        ...(productData.images || []).filter((img: any) => !img.isNew),
        ...newMainImages,
    ];

    const variantsWithImages = await Promise.all(
      (productData.variants || []).map(async (variant: any, index: number) => {
        const variantImgData = imageFiles.variants.find(v => v.index === index);
        const newImageUrls = await Promise.all(
          (variantImgData?.files || []).map(file => saveProductImage(file, `${originalProduct.slug}-var-${index}-${Date.now()}`))
        );
        const newImages = newImageUrls.map((url, imgIndex) => ({
          id: 0, image_url: url, alt_text: variant.name, display_order: (variant.images?.filter((img:any) => !img.isNew).length || 0) + imgIndex + 1
        }));
        
        const existingImages = (variant.images || []).filter((img: any) => !img.isNew);
        return { ...variant, images: [...existingImages, ...newImages] };
      })
    );

    const finalProductData = {
        ...productData,
        images: finalMainImages,
        variants: variantsWithImages,
    };
    
    // 2. Construir el payload solo con los campos que cambiaron
    const spParams = buildUpsertParams(finalProductData, originalProduct);
    
    // 3. Llamar al SP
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
