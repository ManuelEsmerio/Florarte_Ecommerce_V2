// src/services/productService.ts
import { productRepository, type UpsertResult } from '@/repositories/productRepository';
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
  
  const variants = await Promise.all(variantsData.map(async (v) => {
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
    const variantImages = await productRepository.findImagesByVariantId(v.id);
    return { ...v, specifications: specs, images: variantImages.map(img => ({...img, id: Math.random(), src: getPublicUrlForPath(img.src)})) };
  }));


  const mappedProduct = mapDbProductToProduct(dbProduct);
  
  let productImages = images.map(img => ({ ...img, id: Math.random(), src: getPublicUrlForPath(img.src) }));
  
  let primaryImageSrc = '';
  const primaryProductImage = productImages.find(img => img.is_primary) || productImages[0];
  
  if (primaryProductImage) {
      primaryImageSrc = primaryProductImage.src;
  } else if (variants.length > 0) {
      // Fallback: Si no hay imágenes principales, usa la primaria de la primera variante que tenga.
      const firstVariantWithImages = variants.find(v => v.images && v.images.length > 0);
      const primaryVariantImage = firstVariantWithImages?.images?.find(img => img.is_primary) || firstVariantWithImages?.images?.[0];
      if(primaryVariantImage) {
          primaryImageSrc = primaryVariantImage.src;
      }
  }


  const category = categories.find(c => c.id === dbProduct.category_id);

  return {
    ...mappedProduct,
    is_deleted: dbProduct.is_deleted,
    category: category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '', show_on_home: false },
    image: primaryImageSrc || '/placehold.webp',
    images: productImages,
    tags: tags.map(t => ({ id: t.id, name: t.name })),
    variants,
    occasions,
  };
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
    const categories = await categoryRepository.findAll();
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  async findRelatedProducts(categoryId: number, excludeProductId: number, limit: number = 6): Promise<Product[]> {
    const dbProducts = await productRepository.findRelated(categoryId, excludeProductId, limit);
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  async findComplementProducts(mainProduct: Product): Promise<Product[]> {
    const MAX_COMPLEMENTS = 6;
    // Obtener complementos por relevancia (etiquetas/ocasiones)
    const relevantComplementsDb = await productRepository.findComplementsByProductTagsAndOccasions(mainProduct, MAX_COMPLEMENTS);
    
    let allComplements = await Promise.all(relevantComplementsDb.map(p => enrichProduct(p)));
    
    // Si no tenemos suficientes, rellenamos con otros complementos al azar
    if (allComplements.length < MAX_COMPLEMENTS) {
      const allComplementsGeneralDb = await productRepository.findComplements();
      const existingIds = new Set(allComplements.map(p => p.id));
      const remainingNeeded = MAX_COMPLEMENTS - allComplements.length;
      
      const additionalComplementsDb = allComplementsGeneralDb.filter(p => !existingIds.has(p.id)).slice(0, remainingNeeded);
      const additionalComplements = await Promise.all(additionalComplementsDb.map(p => enrichProduct(p)));
      
      allComplements = [...allComplements, ...additionalComplements];
    }
    
    return allComplements;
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
