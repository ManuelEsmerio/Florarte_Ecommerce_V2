// src/services/productService.ts
import { productRepository } from '../repositories/productRepository';
import { categoryRepository } from '../repositories/categoryRepository';
import { occasionRepository } from '../repositories/occasionRepository';
import { tagRepository } from '../repositories/tagRepository';
import type { Product, DbProduct, ProductCategory, Occasion, ProductStatus, ProductVariant, Tag } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { mapDbProductToProduct, mapDbComplementToProduct } from '../mappers/productMapper';

// Mock de dbWithAudit, ya que no hay transacciones reales
const dbWithAudit = async <T>(userId: number, fn: () => Promise<T>): Promise<T> => fn();

// Helper para enriquecer productos con sus relaciones
async function enrichProducts(dbProducts: Product[]): Promise<Product[]> {
    // En el modo MOCK, los datos del producto ya vienen enriquecidos desde product-data.ts
    return dbProducts.map(p => ({
        ...p,
        image: getPublicUrlForPath(p.image),
        images: p.images?.map(img => ({...img, src: getPublicUrlForPath(img.src)})),
        variants: p.variants?.map(v => ({
            ...v,
            images: v.images?.map(img => ({...img, src: getPublicUrlForPath(img.src)}))
        }))
    }));
}

export const productService = {
  async getAdminProductList() {
    const [
      dbProducts, 
      dbCategories, 
      dbOccasions, 
      dbTags
    ] = await Promise.all([
      productRepository.findAllForAdmin(),
      categoryRepository.findAll(),
      occasionRepository.findAll(),
      tagRepository.findAll(),
    ]);

    const products = await enrichProducts(dbProducts);

    return { products, categories: dbCategories, occasions: dbOccasions, tags: dbTags };
  },

  async createProduct(productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, creatorId: number): Promise<any> {
    const enrichedData = {
        ...productData,
        images: imageFiles.main.map(file => ({
            src: URL.createObjectURL(file), alt: file.name, is_primary: true
        })),
        variants: productData.variants.map((v: any, index: number) => ({
            ...v,
            images: (imageFiles.variants.find(vf => vf.index === index)?.files || []).map(file => ({
                src: URL.createObjectURL(file), alt: file.name, is_primary: true
            }))
        }))
    }
    const result = await dbWithAudit(creatorId, async () => {
      return productRepository.saveFull(enrichedData);
    });
    return result;
  },

  async updateProduct(slug: string, productData: any, imageFiles: { main: File[], variants: { index: number, files: File[] }[] }, editorId: number): Promise<any> {
    const originalProduct = await this.getCompleteProductDetailsBySlug(slug);
    if (!originalProduct) throw new Error('Producto original no encontrado');

    const result = await dbWithAudit(editorId, async () => {
        return productRepository.saveFull({ ...productData, id: originalProduct.id });
    });
    return result;
  },
  
  async getRecommendedProducts(limit: number = 8, excludeSlug?: string): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(limit, excludeSlug);
    return enrichProducts(dbProducts);
  },

  async findRelatedProducts(categoryId: number, excludeProductId: number, limit: number = 6): Promise<Product[]> {
    const dbProducts = await productRepository.findRelated(categoryId, excludeProductId, limit);
    return enrichProducts(dbProducts);
  },

  async findComplementProducts(mainProduct: Product): Promise<Product[]> {
    // Obtenemos 1 producto al azar de cada subcategoría de Complementos (Hijas de ID 5)
    const allCategories = await categoryRepository.findAll();
    const complementSubs = allCategories.filter(c => c.parent_id === 5);
    
    const allProducts = await productRepository.findAllForAdmin();
    const diverseComplements: Product[] = [];

    for (const sub of complementSubs) {
        const subProducts = allProducts.filter(p => p.category.id === sub.id && p.status === 'publicado' && !p.is_deleted);
        if (subProducts.length > 0) {
            // Seleccionamos uno al azar de esta subcategoría
            const randomProduct = subProducts[Math.floor(Math.random() * subProducts.length)];
            diverseComplements.push(randomProduct);
        }
    }

    // Si por alguna razón no hay diversos, devolvemos los genéricos
    if (diverseComplements.length === 0) {
        const genericComplements = await productRepository.findComplements();
        return enrichProducts(genericComplements.slice(0, 10));
    }

    return enrichProducts(diverseComplements);
  },

  async getPublishedProducts(page: number = 1, limit: number = 25): Promise<{ products: Product[], total: number }> {
    const offset = (page - 1) * limit;
    const allPublished = await productRepository.findAllPublished();
    const products = await enrichProducts(allPublished.slice(offset, offset + limit));
    return { products, total: allPublished.length };
  },
  
  async getProductsByIds(productIds: number[]): Promise<Product[]> {
    if (productIds.length === 0) return [];
    const dbProducts = await productRepository.findProductsByIds(productIds);
    return enrichProducts(dbProducts);
  },

  async getPublishedProductsByCategory(categorySlug: string, page: number = 1, limit: number = 25): Promise<{ products: Product[], total: number }> {
    const offset = (page - 1) * limit;
    const allProducts = await productRepository.findByCategorySlug(categorySlug);
    const products = await enrichProducts(allProducts.slice(offset, offset + limit));
    return { products, total: allProducts.length };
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
    return dbWithAudit(editorId, () => productRepository.updateStatus(slug, status));
  },

  async softDeleteProduct(slug: string, deleterId: number): Promise<boolean> {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
        throw new Error('Producto no encontrado para eliminar.');
    }
    return dbWithAudit(deleterId, () => 
      productRepository.softDelete(product.id)
    );
  },
  
  async bulkSoftDelete(slugs: string[], deleterId: number): Promise<number> {
    let deletedCount = 0;
    for (const slug of slugs) {
        const success = await this.softDeleteProduct(slug, deleterId);
        if (success) deletedCount++;
    }
    return deletedCount;
  },

   async bulkUpdateStatus(slugs: string[], status: ProductStatus, editorId: number): Promise<number> {
    let updatedCount = 0;
    for (const slug of slugs) {
        const success = await this.updateProductStatus(slug, status, editorId);
        if (success) updatedCount++;
    }
    return updatedCount;
  },
};
