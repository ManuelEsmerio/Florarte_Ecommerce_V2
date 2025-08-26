
// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { categoryRepository } from '@/repositories/categoryRepository';
import { occasionRepository } from '@/repositories/occasionRepository';
import { tagRepository } from '@/repositories/tagRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { saveProductImage, getPublicUrlForPath } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';
import db from '@/lib/db';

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
    
    const newProductId = await dbWithAudit(creatorId, async conn => {
      const [[{ new_product_id }]] = await conn.query('CALL sp_Product_Create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @new_id)', [
        productData.name,
        null, // slug_opt
        productData.code || null,
        productData.description || null,
        productData.price ?? null,
        productData.sale_price ?? null,
        productData.stock ?? null,
        productData.has_variants || false,
        productData.status || 'publicado',
        productData.category_id,
        productData.allow_photo || false,
        productData.photo_price ?? null,
        productData.care || null,
        productData.includes || null,
        productData.dimensions || null
      ]);
      const [[{ new_id }]] = await conn.query('SELECT @new_id as new_id');
      
      if (!new_id) {
        throw new Error('Failed to create product: Could not retrieve new product ID.');
      }
      
      // Lógica para imágenes, variantes, tags y ocasiones
      const imageUrls = await Promise.all(
        files.map((file, index) => saveProductImage(file, `${productData.name}-${new_id}-${Date.now()}-${index}`))
      );
      
      for (let i = 0; i < imageUrls.length; i++) {
        await conn.query(
          'CALL sp_ProductImage_Add(?, ?, ?, ?, ?)',
          [new_id, imageUrls[i], productData.name, i, i === 0]
        );
      }
      
      // ... (lógica para variantes, tags, ocasiones)

      return new_id as number;
    });
    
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
    
    await dbWithAudit(editorId, async conn => {
        await conn.query('CALL sp_Product_Update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
            existingProduct.id,
            productData.name,
            '', // slug_opt, regenerar
            productData.code || null,
            productData.description || null,
            productData.price ?? null,
            productData.sale_price ?? null,
            productData.stock ?? null,
            productData.has_variants || false,
            productData.status || 'publicado',
            productData.category_id,
            productData.allow_photo || false,
            productData.photo_price ?? null,
            productData.care || null,
            productData.includes || null,
            productData.dimensions || null
        ]);

        const newImageUrls = await Promise.all(
          files.map((file, index) => saveProductImage(file, `${slug}-${Date.now()}-${index}`))
        );
        const allImageUrls = [...(productData.existingImages?.map((img: any) => img.src) || []), ...newImageUrls];

        await conn.query('UPDATE product_images SET is_deleted = 1, deleted_at = NOW() WHERE product_id = ?', [existingProduct.id]);
        
        if (allImageUrls.length > 0) {
            for (let i = 0; i < allImageUrls.length; i++) {
                 // La URL puede ser pública, necesitamos la ruta de almacenamiento
                let imagePath = allImageUrls[i];
                const bucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
                if(imagePath.startsWith(`https://storage.googleapis.com/${bucketName}/`)){
                  imagePath = imagePath.replace(`https://storage.googleapis.com/${bucketName}/`, '');
                }
                
                await conn.query(
                  'CALL sp_ProductImage_Add(?, ?, ?, ?, ?)',
                  [existingProduct.id, imagePath, productData.name, i, i === 0]
                );
            }
        }
        // ... (lógica para variantes, tags, ocasiones)
    });
    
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
