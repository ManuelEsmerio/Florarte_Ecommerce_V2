// src/repositories/productRepository.ts
import db from '@/lib/db';
import type { DbProduct, ProductStatus, ProductVariant, Occasion, Tag, Product } from '@/lib/definitions';
import { errorHandler } from '@/utils/api-utils';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

type TagRow = { id: number; name: string; product_id: number } & RowDataPacket;
type ImageRow = { id: number; src: string; alt: string; is_primary: boolean, product_id: number } & RowDataPacket;
type VariantImageRow = { id: number; src: string; alt: string; is_primary: boolean, variant_id: number } & RowDataPacket;
type OccasionRow = Occasion & { product_id: number } & RowDataPacket;
type VariantRow = ProductVariant & { product_id: number } & RowDataPacket;

export interface UpsertResult {
  id: number;
  code: string;
  slug: string;
  result: string;
  message: string;
}

export const productRepository = {
  async findAllForAdmin(): Promise<DbProduct[]> {
    const sql = `SELECT * FROM products WHERE is_deleted = 0 ORDER BY created_at DESC;`;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbProduct[];
  },

  async findAllPublished(limit: number, offset: number): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM products p
      WHERE p.status = 'publicado' AND p.is_deleted = 0
      LIMIT ? OFFSET ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [limit, offset]);
    return rows as DbProduct[];
  },

  async countAllPublished(): Promise<number> {
    const sql = `SELECT COUNT(id) as total FROM v_products_catalog`;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows[0].total;
  },

  async findRecommended(limit: number = 4, excludeSlug?: string): Promise<DbProduct[]> {
    let sql = `
      SELECT p.*
      FROM products p
      INNER JOIN product_tags pt ON p.id = pt.product_id
      INNER JOIN tags t ON pt.tag_id = t.id
      WHERE t.name = 'más vendido' AND p.status = 'publicado' AND p.is_deleted = 0
    `;
    const params: (string | number)[] = [];
    if (excludeSlug) {
      sql += ' AND p.slug != ?';
      params.push(excludeSlug);
    }
    sql += ' ORDER BY p.created_at DESC LIMIT ?';
    params.push(limit);

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as DbProduct[];
  },

  async findRelated(categoryId: number, excludeProductId: number, limit: number = 6): Promise<DbProduct[]> {
    const sql = `
        SELECT * 
        FROM products 
        WHERE category_id = ? 
        AND id != ? 
        AND status = 'publicado' 
        AND is_deleted = 0
        ORDER BY RAND()
        LIMIT ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [categoryId, excludeProductId, limit]);
    return rows as DbProduct[];
  },

  async findById(id: number): Promise<DbProduct | null> {
    const sql = `SELECT * FROM products WHERE id = ? AND is_deleted = 0 LIMIT 1`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [id]);
    return (rows[0] as DbProduct) || null;
  },

  async findBySlug(slug: string): Promise<DbProduct | null> {
    const sql = `SELECT * FROM products WHERE slug = ? AND is_deleted = 0 LIMIT 1`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slug]);
    return (rows[0] as DbProduct) || null;
  },
  
  async findVariantsByProductIds(productIds: number[]): Promise<VariantRow[]> {
    if (productIds.length === 0) return [];
    const sql = `SELECT id, product_id, name, price, sale_price, stock, sku_short as code, short_description, specifications, description FROM product_variants WHERE product_id IN (?) AND is_deleted = 0 ORDER BY price ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productIds]);
    return rows as VariantRow[];
  },

  async findImagesByProductIds(productIds: number[]): Promise<ImageRow[]> {
    if (productIds.length === 0) return [];
    const sql = `SELECT product_id, id, image_url as src, alt_text as alt, is_primary FROM product_images WHERE product_id IN (?) AND is_deleted = 0 ORDER BY display_order ASC, id ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productIds]);
    return rows as ImageRow[];
  },

  async findImagesForVariantIds(variantIds: number[]): Promise<VariantImageRow[]> {
      if (variantIds.length === 0) return [];
      const sql = `SELECT variant_id, id, image_url as src, alt_text as alt, is_primary FROM product_variant_images WHERE variant_id IN (?) AND is_deleted = 0 ORDER BY display_order ASC, id ASC`;
      const [rows] = await db.query<RowDataPacket[]>(sql, [variantIds]);
      return rows as VariantImageRow[];
  },

  async findTagsByProductIds(productIds: number[]): Promise<TagRow[]> {
    if (productIds.length === 0) return [];
    const sql = `
      SELECT t.id, t.name, pt.product_id
      FROM tags t
      INNER JOIN product_tags pt ON t.id = pt.tag_id
      WHERE pt.product_id IN (?)
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productIds]);
    return rows as TagRow[];
  },

  async findOccasionsByProductIds(productIds: number[]): Promise<OccasionRow[]> {
    if (productIds.length === 0) return [];
    const sql = `
      SELECT o.id, o.name, o.slug, o.description, o.image_url, o.show_on_home, po.product_id
      FROM occasions o
      INNER JOIN product_occasions po ON o.id = po.occasion_id
      WHERE po.product_id IN (?)
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productIds]);
    return rows as OccasionRow[];
  },
  
  async findByCategorySlug(categorySlugs: string | string[], limit: number, offset: number): Promise<any[]> {
    const slugs = Array.isArray(categorySlugs) ? categorySlugs : [categorySlugs];
    const sql = `
      SELECT *
      FROM v_products_catalog
      WHERE category_slug IN (?)
      ORDER BY id DESC
      LIMIT ? OFFSET ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slugs, limit, offset]);
    return rows;
  },

  async countByCategorySlug(categorySlugs: string | string[]): Promise<number> {
    const slugs = Array.isArray(categorySlugs) ? categorySlugs : [categorySlugs];
    const sql = `
        SELECT COUNT(id) as total
        FROM v_products_catalog
        WHERE category_slug IN (?);
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slugs]);
    return rows[0].total;
  },
  
  async findComplements(mainProduct?: Product): Promise<any[]> {
    const sql = `
      SELECT * 
      FROM v_products_catalog
      WHERE category_slug = 'complementos' OR category_slug IN (SELECT slug FROM categories WHERE parent_id = (SELECT id FROM categories WHERE slug = 'complementos'))
      ORDER BY category_id, price;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows;
  },

  async saveFull(connection: PoolConnection, params: any): Promise<UpsertResult> {
    const sql = 'CALL sp_Product_SaveFull(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    
    const queryParams = [
        params.p_product_id,
        params.p_name,
        params.p_slug_opt,
        params.p_description,
        params.p_short_description,
        params.p_care_instructions,
        params.p_category_id,
        params.p_allow_photo,
        params.p_photo_price,
        params.p_price,
        params.p_sale_price,
        params.p_stock,
        params.p_has_variants,
        params.p_status,
        params.p_specifications,
        params.p_tag_ids_json,
        params.p_occasion_ids_json,
        params.p_images_json,
        params.p_variants_json
    ];
    
    // El SP ahora tiene 24 parámetros (19 IN y 5 OUT)
    const outParamsSetup = 'SET @o_id=NULL, @o_sku=NULL, @o_slug=NULL, @o_res=NULL, @o_msg=NULL;';
    const spCall = `CALL sp_Product_SaveFull(${queryParams.map(() => '?').join(',')}, @o_id, @o_sku, @o_slug, @o_res, @o_msg);`;
    const selectOutParams = 'SELECT @o_id as id, @o_sku as code, @o_slug as slug, @o_res as result, @o_msg as message;';
    
    await connection.query(outParamsSetup);
    await connection.query(spCall, queryParams);
    const [[outParams]] = await connection.query<RowDataPacket[]>(selectOutParams);
    
    return outParams as UpsertResult;
  },

  async updateStatus(connection: PoolConnection, slug: string, status: ProductStatus): Promise<boolean> {
    const sql = 'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?';
    const [result] = await connection.query<ResultSetHeader>(sql, [status, slug]);
    return result.affectedRows > 0;
  },

  async softDelete(connection: PoolConnection, productId: number): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>(
        'UPDATE products SET is_deleted = 1, status = "oculto" WHERE id = ?',
        [productId]
    );
    return result.affectedRows > 0;
  },
  
  async bulkSoftDelete(connection: PoolConnection, productIds: number[]): Promise<number> {
    if (productIds.length === 0) return 0;
    const placeholders = productIds.map(() => '?').join(',');
    const sql = `UPDATE products SET is_deleted = 1, status = 'oculto' WHERE id IN (${placeholders})`;
    const [result] = await connection.query<ResultSetHeader>(sql, productIds);
    return result.affectedRows;
  },
  
  async bulkUpdateStatus(connection: PoolConnection, slugs: string[], status: ProductStatus): Promise<number> {
    const sql = 'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE slug IN (?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [status, slugs]);
    return result.affectedRows;
  },
  
  async findProductsByIds(productIds: number[]): Promise<DbProduct[]> {
    if (productIds.length === 0) return [];
    const placeholders = productIds.map(() => '?').join(',');
    const sql = `
      SELECT * FROM products 
      WHERE id IN (${placeholders}) AND is_deleted = 0 AND status = 'publicado'
      ORDER BY FIELD(id, ${placeholders});
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [...productIds, ...productIds]);
    return rows as DbProduct[];
  },
};
