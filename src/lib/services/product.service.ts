
// src/lib/services/product.service.ts

import db from '../db';
import type { Product, ProductStatus } from '../definitions';
import slugify from 'slugify';

const PLACEHOLDER_IMAGE = 'https://placehold.co/600x600.png';

/**
 * Fetches images for a list of product IDs.
 * This helper function is used to avoid N+1 query problems.
 * @param connection - The database connection.
 * @param productIds - An array of product IDs.
 * @returns A map of product ID to an array of its images.
 */
async function getProductImages(connection: any, productIds: number[]): Promise<Map<number, any[]>> {
    if (productIds.length === 0) return new Map();
    const [imagesResult] = await connection.query(
        'SELECT product_id, image_url, alt_text, is_primary FROM product_images WHERE product_id IN (?) ORDER BY is_primary DESC, id ASC',
        [productIds]
    );
    const imagesMap = new Map<number, any[]>();
    for (const image of (imagesResult as any[])) {
        if (!imagesMap.has(image.product_id)) {
            imagesMap.set(image.product_id, []);
        }
        imagesMap.get(image.product_id)!.push({
            src: image.image_url,
            alt: image.alt_text,
            is_primary: image.is_primary,
        });
    }
    return imagesMap;
}

/**
 * Fetches variants for a list of product IDs.
 * @param connection The database connection.
 * @param productIds An array of product IDs.
 * @returns A map of product ID to an array of its variants.
 */
async function getProductVariants(connection: any, productIds: number[]): Promise<Map<number, any[]>> {
    if (productIds.length === 0) return new Map();
    const [variantsResult] = await connection.query(
        'SELECT * FROM product_variants WHERE product_id IN (?) ORDER BY price ASC',
        [productIds]
    );
    const variantsMap = new Map<number, any[]>();
    for (const variant of (variantsResult as any[])) {
        if (!variantsMap.has(variant.product_id)) {
            variantsMap.set(variant.product_id, []);
        }
        variantsMap.get(variant.product_id)!.push(variant);
    }
    return variantsMap;
}


/**
 * Fetches tags for a list of product IDs.
 * @param connection - The database connection.
 * @param productIds - An array of product IDs.
 * @returns A map of product ID to an array of its tags.
 */
async function getProductTags(connection: any, productIds: number[]): Promise<Map<number, string[]>> {
    if (productIds.length === 0) return new Map();
    const [tagsResult] = await connection.query(`
        SELECT pt.product_id, t.name 
        FROM tags t
        JOIN product_tags pt ON t.id = pt.tag_id
        WHERE pt.product_id IN (?)
    `, [productIds]);
    const tagsMap = new Map<number, string[]>();
    for (const tag of (tagsResult as any[])) {
        if (!tagsMap.has(tag.product_id)) {
            tagsMap.set(tag.product_id, []);
        }
        tagsMap.get(tag.product_id)!.push(tag.name);
    }
    return tagsMap;
}

/**
 * Maps raw database rows to structured Product objects.
 * This function centralizes the logic for creating the final product object, ensuring consistency.
 * @param rows - Raw data rows from the database.
 * @param imagesMap - A map of product images.
 * @param tagsMap - A map of product tags.
 * @returns An array of formatted Product objects.
 */
function mapRowsToProducts(rows: any[], imagesMap: Map<number, any[]>, tagsMap: Map<number, string[]>, variantsMap: Map<number, any[]>): Product[] {
    return rows.map((row: any) => {
        const images = imagesMap.get(row.id) || [];
        const primaryImage = images.find(img => img.is_primary)?.src || images[0]?.src || PLACEHOLDER_IMAGE;
        const variants = variantsMap.get(row.id) || [];

        return {
            ...row,
            price: parseFloat(row.price),
            sale_price: row.sale_price ? parseFloat(row.sale_price) : null,
            image: primaryImage,
            images: images.map(img => ({...img, is_primary: !!img.is_primary })),
            tags: tagsMap.get(row.id) || [],
            variants: variants.map(v => ({
                ...v,
                price: parseFloat(v.price),
                sale_price: v.sale_price ? parseFloat(v.sale_price) : null
            })),
            category: {
              id: row.category_id,
              name: row.category_name,
              slug: row.category_slug,
              prefix: row.category_prefix
            }
        };
    });
}

export const productService = {
  /**
   * Fetches all publicly visible products, with optional filters.
   * Excludes 'complementos' by default unless specifically requested via category filter.
   * @param options - Filtering options like category, limit, name, etc.
   * @returns An array of public products.
   */
  getAllPublic: async (options: { 
    category?: string; 
    limit?: number; 
    name?: string; 
    slugs?: string[], 
    is_complement?: boolean,
    is_secondary?: boolean 
  }): Promise<Product[]> => {
    const { category, limit, name, slugs, is_complement, is_secondary } = options;
    let query = `
        SELECT 
            p.*, 
            c.name as category_name,
            c.slug as category_slug,
            c.is_primary as is_category_primary
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.status = 'publicado' AND p.is_deleted = 0
    `;
    const params: any[] = [];

    // Filter by category, excluding complements by default
    if (category) {
        query += ' AND c.slug = ?';
        params.push(category);
    } else if (is_complement) {
        query += " AND c.slug = 'complementos'";
    } else if (is_secondary) {
        query += " AND c.is_primary = 0 AND c.slug != 'complementos'";
    } else {
        query += " AND c.slug != 'complementos'";
    }
    
    // Filter by name or code
    if (name) {
        query += ' AND (p.name LIKE ? OR p.code LIKE ?)';
        params.push(`%${name}%`, `%${name}%`);
    }
    // Filter by a list of slugs
    if (slugs && slugs.length > 0) {
        query += ' AND p.slug IN (?)';
        params.push(slugs);
    }
    
    // Apply a limit if provided
    if (limit) {
        query += ' LIMIT ?';
        params.push(limit);
    }

    const connection = await db.getConnection();
    try {
        const [rows] = await connection.query(query, params);
        const products = rows as any[];
        const productIds = products.map(p => p.id);
        
        const [imagesMap, tagsMap, variantsMap] = await Promise.all([
            getProductImages(connection, productIds),
            getProductTags(connection, productIds),
            getProductVariants(connection, productIds)
        ]);
        
        return mapRowsToProducts(products, imagesMap, tagsMap, variantsMap);
    } finally {
        connection.release();
    }
  },
  
  /**
   * Fetches all products for the admin panel, ignoring status filters.
   * @returns An array of all non-deleted products.
   */
  getAllForAdmin: async (): Promise<Product[]> => {
    const connection = await db.getConnection();
    try {
        const [rows] = await connection.query(`
            SELECT p.*, c.name as category_name, c.slug as category_slug, c.prefix as category_prefix
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_deleted = 0
            ORDER BY p.id DESC
        `);
        const products = rows as any[];
        const productIds = products.map(p => p.id);
        
        const [imagesMap, tagsMap, variantsMap] = await Promise.all([
            getProductImages(connection, productIds),
            getProductTags(connection, productIds),
            getProductVariants(connection, productIds),
        ]);

        return mapRowsToProducts(products, imagesMap, tagsMap, variantsMap);
    } finally {
        connection.release();
    }
  },
  
  /**
   * Fetches a single product by its slug.
   * @param slug - The product slug.
   * @param isAdmin - If true, fetches the product regardless of its status.
   * @returns The product object or null if not found.
   */
  getBySlug: async (slug: string, isAdmin: boolean = false): Promise<Product | null> => {
    const connection = await db.getConnection();
    try {
        let query = `
            SELECT p.*, c.name as category_name, c.slug as category_slug, c.prefix as category_prefix
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.slug = ? AND p.is_deleted = 0
        `;
        
        if (!isAdmin) {
            query += " AND p.status = 'publicado'";
        }
        
        const [rows] = await connection.query(query, [slug]);

        if ((rows as any[]).length === 0) return null;
        
        const product = (rows as any)[0];
        const [imagesMap, tagsMap, variantsMap] = await Promise.all([
            getProductImages(connection, [product.id]),
            getProductTags(connection, [product.id]),
            getProductVariants(connection, [product.id]),
        ]);

        return mapRowsToProducts([product], imagesMap, tagsMap, variantsMap)[0];
    } finally {
        connection.release();
    }
  },

  /**
   * Fetches a single product by its ID.
   * @param id - The product ID.
   * @returns The product object or null if not found.
   */
  getById: async (id: number): Promise<Product | null> => {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ? AND is_deleted = 0', [id]);
    return (rows as any)[0] || null;
  },

   getByIds: async (ids: number[]) => {
    if (ids.length === 0) return [[]];
    return await db.query('SELECT * FROM products WHERE id IN (?) AND is_deleted = 0', [ids]);
  },

  /**
   * Creates a new product and its associated data (tags, images).
   * It calls the `CreateProduct` stored procedure.
   * @param data - The product data, including the pre-generated slug.
   * @param actorId - The ID of the user performing the action.
   * @returns The newly created product.
   */
  create: async (data: any, actorId: number): Promise<Product> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
      const { tags, images, variants, ...productData } = data;
      
      const [result] = await connection.query('CALL CreateProduct(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        productData.name,
        productData.code || null,
        productData.slug,
        productData.description,
        productData.has_variants,
        productData.price,
        productData.sale_price,
        productData.stock,
        productData.category_id,
        productData.status,
        productData.care,
        actorId,
        JSON.stringify(tags || []),
        JSON.stringify(variants || []),
        JSON.stringify(images || [])
      ]);
      
      const procedureResult = (result as any[])[0];
      const productSlug = procedureResult[0].slug;

      if (!productSlug) {
        throw new Error('El procedimiento CreateProduct no devolvió el slug.');
      }
      
      await connection.commit();
      const newProduct = await productService.getBySlug(productSlug, true);
      return newProduct!;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  /**
   * Updates an existing product by calling the `UpdateProduct` stored procedure.
   * @param originalSlug - The original slug of the product to update.
   * @param data - The new product data, including a potentially new slug.
   * @param actorId - The ID of the user performing the action.
   * @returns The updated product.
   */
  update: async (originalSlug: string, data: any, actorId: number): Promise<Product | null> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
        const { tags, images, variants, ...productData } = data;
        
        const [currentProductRows] = await connection.query('SELECT * FROM products WHERE slug = ? AND is_deleted = 0', [originalSlug]);
        const currentProduct = (currentProductRows as any)[0];

        if (!currentProduct) {
            throw new Error('Producto no encontrado.');
        }
        
        const productId = currentProduct.id;

        const params = [
            productId,
            productData.name ?? currentProduct.name,
            productData.code ?? currentProduct.code,
            productData.slug ?? originalSlug,
            productData.description ?? currentProduct.description,
            productData.has_variants ?? currentProduct.has_variants,
            productData.price ?? currentProduct.price,
            productData.sale_price === '' ? null : (productData.sale_price ?? currentProduct.sale_price),
            productData.stock ?? currentProduct.stock,
            productData.status ?? currentProduct.status,
            productData.category_id ?? currentProduct.category_id,
            productData.care ?? currentProduct.care,
            actorId,
            JSON.stringify(tags || []),
            JSON.stringify(variants || []),
            JSON.stringify(images || [])
        ];
        
        const [updateResult] = await connection.query('CALL UpdateProduct(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', params);
        
        const newSlug = (updateResult as any)[0][0].slug;
      
        await connection.commit();

        return await productService.getBySlug(newSlug, true);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  /**
   * Soft-deletes a product, marking it as deleted in the database.
   * @param slug - The slug of the product to delete.
   * @param actorId - The ID of the user performing the action.
   * @returns True if successful, false otherwise.
   */
  delete: async (slug: string, actorId: number): Promise<boolean> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
      await connection.query('SET @current_user_id = ?', [actorId]);
      const [result] = await connection.query('UPDATE products SET is_deleted = 1, deleted_at = NOW() WHERE slug = ?', [slug]);
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();
      return (result as any).affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
  
  /**
   * Updates the status of multiple products at once.
   * @param slugs - An array of product slugs to update.
   * @param status - The new status to apply.
   * @param actorId - The ID of the user performing the action.
   * @returns True if successful, false otherwise.
   */
  bulkUpdateStatus: async (slugs: string[], status: ProductStatus, actorId: number): Promise<boolean> => {
    if (slugs.length === 0) return true;

    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
      await connection.query('SET @current_user_id = ?', [actorId]);
      
      const query = 'UPDATE products SET status = ? WHERE slug IN (?)';
      const [result] = await connection.query(query, [status, slugs]);
      
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();
      
      return (result as any).affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
  
  /**
   * Verifies the stock levels for a list of cart items against the database.
   * @param items - An array of items with product ID and quantity.
   * @returns An array of items that are out of stock.
   */
  verifyStock: async(items: {id: number, quantity: number}[]): Promise<{id: number, name: string}[]> => {
    if (!items || items.length === 0) {
        return [];
    }
    
    const productIds = items.map(item => item.id);
    const query = `SELECT id, name, stock FROM products WHERE id IN (?)`;
    const [products] = await db.query(query, [productIds]);
    
    const outOfStockItems: {id: number, name: string}[] = [];
    
    for (const item of items) {
        const product = (products as any[]).find(p => p.id === item.id);
        if (product && product.stock < item.quantity) {
            outOfStockItems.push({ id: product.id, name: product.name });
        }
    }
    
    return outOfStockItems;
  }
};
