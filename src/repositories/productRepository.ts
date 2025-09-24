

// src/repositories/productRepository.ts
import db from '@/lib/db';
import type { DbProduct, ProductStatus, ProductVariant, Occasion, Tag } from '@/lib/definitions';
import { errorHandler } from '@/utils/api-utils';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

type TagRow = { id: number; name: string } & RowDataPacket;
type ImageRow = { id: number; src: string; alt: string; is_primary: boolean } & RowDataPacket;

export interface UpsertResult {
  id: number;
  code: string;
  slug: string;
  result: number;
  message: string;
}

export const productRepository = {
  /**
   * Obtiene todos los productos para el panel de administración, sin filtrar por estado.
   */
  async findAllForAdmin(): Promise<DbProduct[]> {
    const sql = `SELECT * FROM products WHERE is_deleted = 0 ORDER BY created_at DESC;`;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbProduct[];
  },

  /**
   * Obtiene todos los productos publicados.
   */
  async findAllPublished(): Promise<DbProduct[]> {
    const sql = `
      SELECT * FROM products p
      WHERE
        p.status = 'publicado' AND p.is_deleted = 0 AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0 AND pv.is_deleted = 0
          ))
        )
      ORDER BY p.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbProduct[];
  },
  
  /**
   * Obtiene productos recomendados, excluyendo opcionalmente un slug específico.
   */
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

  /**
   * Obtiene productos relacionados de la misma categoría, excluyendo el actual.
   */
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
  
  /**
   * Encuentra un producto por su slug.
   */
  async findBySlug(slug: string): Promise<DbProduct | null> {
    const sql = `SELECT * FROM products WHERE slug = ? AND is_deleted = 0 LIMIT 1`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slug]);
    return (rows[0] as DbProduct) || null;
  },
  
  /**
   * Encuentra las variantes de un producto.
   */
  async findVariantsByProductId(productId: number): Promise<ProductVariant[]> {
    const sql = `SELECT id, name, price, sale_price, stock, sku_short as code, short_description, specifications, description FROM product_variants WHERE product_id = ? AND is_deleted = 0 ORDER BY price ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as ProductVariant[];
  },

  /**
   * Encuentra las imágenes de un producto.
   */
  async findImagesByProductId(productId: number): Promise<ImageRow[]> {
    const sql = `SELECT id, image_url as src, alt_text as alt, is_primary FROM product_images WHERE product_id = ? AND is_deleted = 0 ORDER BY is_primary DESC, id ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as ImageRow[];
  },
  
  /**
   * Encuentra las imágenes de una variante de producto.
   */
  async findImagesByVariantId(variantId: number): Promise<ImageRow[]> {
    const sql = `SELECT id, image_url as src, alt_text as alt, is_primary FROM product_variant_images WHERE variant_id = ? AND is_deleted = 0 ORDER BY display_order ASC, is_primary DESC, id ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [variantId]);
    return rows as ImageRow[];
  },

  /**
   * Encuentra las etiquetas de un producto.
   */
  async findTagsByProductId(productId: number): Promise<TagRow[]> {
    const sql = `
      SELECT t.id, t.name
      FROM tags t
      INNER JOIN product_tags pt ON t.id = pt.tag_id
      WHERE pt.product_id = ? AND pt.is_deleted = 0
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as TagRow[];
  },
  
  /**
   * Encuentra las ocasiones de un producto.
   */
  async findOccasionsByProductId(productId: number): Promise<Occasion[]> {
    const sql = `
      SELECT o.id, o.name, o.slug, o.description, o.image_url, o.show_on_home
      FROM occasions o
      INNER JOIN product_occasions po ON o.id = po.occasion_id
      WHERE po.product_id = ? AND po.is_deleted = 0
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as Occasion[];
  },

  /**
   * Encuentra todos los productos de una categoría específica que están publicados.
   */
  async findByCategorySlug(categorySlug: string): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE
        c.slug = ? AND
        p.status = 'publicado' AND p.is_deleted = 0 AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0 AND pv.is_deleted = 0
          ))
        )
      ORDER BY p.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [categorySlug]);
    return rows as DbProduct[];
  },
  
  /**
   * Encuentra todos los productos que son complementos (categoría 'complementos' o sus hijas).
   */
  async findComplements(): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 
        (c.slug = 'complementos' OR c.parent_id = (SELECT id FROM categories WHERE slug = 'complementos'))
        AND p.status = 'publicado' AND p.stock > 0 AND p.is_deleted = 0
      ORDER BY c.id, p.price;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbProduct[];
  },
  
  async findComplementsByProductTagsAndOccasions(mainProduct: Product, limit: number): Promise<DbProduct[]> {
    const tagIds = mainProduct.tags?.map(t => t.id) || [];
    const occasionIds = mainProduct.occasions?.map(o => o.id) || [];
    const sql = `
      SELECT p.*,
        (
          (SELECT COUNT(*) FROM product_tags pt WHERE pt.product_id = p.id AND pt.tag_id IN (?)) * 2 +
          (SELECT COUNT(*) FROM product_occasions po WHERE po.product_id = p.id AND po.occasion_id IN (?))
        ) as relevance_score
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 
        (c.slug = 'complementos' OR c.parent_id = (SELECT id FROM categories WHERE slug = 'complementos'))
        AND p.id != ?
        AND p.status = 'publicado' AND p.stock > 0 AND p.is_deleted = 0
      ORDER BY relevance_score DESC, p.id
      LIMIT ?;
    `;
    const params = [
      tagIds.length > 0 ? tagIds : [0], // Evita IN (NULL)
      occasionIds.length > 0 ? occasionIds : [0],
      mainProduct.id,
      limit
    ];
    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as DbProduct[];
  },

   /**
   * Crea o actualiza un producto y sus relaciones usando el SP sp_Product_UpsertFull.
   */
  async upsertFull(connection: PoolConnection, params: any): Promise<UpsertResult> {
      const sql = 'CALL sp_Product_UpsertFull(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @o_product_id, @o_sku_short, @o_slug, @o_result, @o_message)';
      
      const queryParams = [
          params.p_product_id,
          params.p_name,
          params.p_slug_opt,
          params.p_sku_short_prefix,
          params.p_sku_long_prefix,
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

      await connection.query(sql, queryParams);
      
      const [[outParams]] = await connection.query<RowDataPacket[]>('SELECT @o_product_id AS id, @o_sku_short AS code, @o_slug AS slug, @o_result as result, @o_message as message');
      
      return {
        id: outParams.id,
        code: outParams.code,
        slug: outParams.slug,
        result: outParams.result,
        message: outParams.message,
      };
  },
  
  /**
   * Actualiza el estado de un único producto por su slug.
   */
  async updateStatus(connection: PoolConnection, slug: string, status: ProductStatus): Promise<boolean> {
    const sql = 'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?';
    const [result] = await connection.query<ResultSetHeader>(sql, [status, slug]);
    return result.affectedRows > 0;
  },

  /**
   * Realiza un borrado lógico de un producto.
   */
  async softDelete(connection: PoolConnection, productId: number): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>(
        'UPDATE products SET is_deleted = 1, status = "oculto" WHERE id = ?',
        [productId]
    );
    return result.affectedRows > 0;
  },
  
  /**
   * Realiza un borrado lógico de múltiples productos.
   */
  async bulkSoftDelete(connection: PoolConnection, productIds: number[]): Promise<number> {
    if (productIds.length === 0) return 0;
    
    const placeholders = productIds.map(() => '?').join(',');
    const sql = `UPDATE products SET is_deleted = 1, status = 'oculto' WHERE id IN (${placeholders})`;
    
    const [result] = await connection.query<ResultSetHeader>(sql, productIds);
    return result.affectedRows;
  },
  
  /**
   * Actualiza el estado de múltiples productos por sus slugs.
   */
  async bulkUpdateStatus(connection: PoolConnection, slugs: string[], status: ProductStatus): Promise<number> {
    const sql = 'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE slug IN (?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [status, slugs]);
    return result.affectedRows;
  },
};
