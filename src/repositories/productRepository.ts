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
   * Obtiene todos los productos publicados con paginación.
   */
  async findAllPublished(limit: number, offset: number): Promise<DbProduct[]> {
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
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [limit, offset]);
    return rows as DbProduct[];
  },

  /**
   * Cuenta el total de productos publicados.
   */
  async countAllPublished(): Promise<number> {
    const sql = `
      SELECT COUNT(p.id) as total
      FROM products p
      WHERE
        p.status = 'publicado' AND p.is_deleted = 0 AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0 AND pv.is_deleted = 0
          ))
        );
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows[0].total;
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
  
  async findVariantsByProductIds(productIds: number[]): Promise<VariantRow[]> {
    if (productIds.length === 0) return [];
    const sql = `SELECT id, product_id, name, price, sale_price, stock, sku_short as code, short_description, specifications, description FROM product_variants WHERE product_id IN (?) AND is_deleted = 0 ORDER BY price ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productIds]);
    return rows as VariantRow[];
  },

  async findImagesByProductIds(productIds: number[]): Promise<ImageRow[]> {
    if (productIds.length === 0) return [];
    const sql = `SELECT product_id, id, image_url as src, alt_text as alt, is_primary FROM product_images WHERE product_id IN (?) AND is_deleted = 0 ORDER BY is_primary DESC, id ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productIds]);
    return rows as ImageRow[];
  },

  async findImagesForVariantIds(variantIds: number[]): Promise<VariantImageRow[]> {
      if (variantIds.length === 0) return [];
      const sql = `SELECT variant_id, id, image_url as src, alt_text as alt, is_primary FROM product_variant_images WHERE variant_id IN (?) AND is_deleted = 0 ORDER BY is_primary DESC, id ASC`;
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


  /**
   * Encuentra todos los productos de una categoría específica (o varias) que están publicados, con paginación.
   */
  async findByCategorySlug(categorySlugs: string | string[], limit: number, offset: number): Promise<DbProduct[]> {
    const slugs = Array.isArray(categorySlugs) ? categorySlugs : [categorySlugs];
    const sql = `
      SELECT p.*
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE
        c.slug IN (?) AND
        p.status = 'publicado' AND p.is_deleted = 0 AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0 AND pv.is_deleted = 0
          ))
        )
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slugs, limit, offset]);
    return rows as DbProduct[];
  },

  async countByCategorySlug(categorySlugs: string | string[]): Promise<number> {
    const slugs = Array.isArray(categorySlugs) ? categorySlugs : [categorySlugs];
    const sql = `
        SELECT COUNT(p.id) as total
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE c.slug IN (?) AND p.status = 'publicado' AND p.is_deleted = 0 AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0 AND pv.is_deleted = 0
          ))
        );
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slugs]);
    return rows[0].total;
  },
  
  /**
   * Obtiene todos los productos de la categoría 'complementos' o sus subcategorías.
   * Aplana los productos con variantes, mostrando cada variante como un producto individual.
   */
  async findComplements(mainProduct?: Product): Promise<any[]> {
    const baseQuery = `
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 
        (c.slug = 'complementos' OR c.parent_id = (SELECT id FROM categories WHERE slug = 'complementos'))
        AND p.status = 'publicado' AND p.is_deleted = 0
    `;

    // Consulta para productos SIN variantes
    const noVariantsSql = `
      SELECT 
        p.id, p.name COLLATE utf8mb4_unicode_ci as name, p.slug, p.sku_short as code, p.description, p.price, p.sale_price, p.stock,
        c.id as category_id, c.name as category_name, c.slug as category_slug,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as image_url
      ${baseQuery}
      AND p.has_variants = 0 AND p.stock > 0
    `;

    // Consulta para productos CON variantes (cada variante es una fila)
    const withVariantsSql = `
      SELECT 
        pv.id, CONCAT(p.name, ' (', pv.name, ')') COLLATE utf8mb4_unicode_ci as name, p.slug, pv.sku_short as code, pv.description, pv.price, pv.sale_price, pv.stock,
        c.id as category_id, c.name as category_name, c.slug as category_slug,
        (SELECT image_url FROM product_variant_images WHERE variant_id = pv.id AND is_primary = 1 LIMIT 1) as image_url
      FROM product_variants pv
      JOIN products p ON pv.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      WHERE 
        (c.slug = 'complementos' OR c.parent_id = (SELECT id FROM categories WHERE slug = 'complementos'))
        AND p.status = 'publicado' AND p.is_deleted = 0
        AND pv.is_deleted = 0 AND pv.stock > 0
    `;
    
    // Unimos ambas consultas
    const finalSql = `${noVariantsSql} UNION ALL ${withVariantsSql} ORDER BY category_id, price;`;

    const [rows] = await db.query<RowDataPacket[]>(finalSql);
    return rows;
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
  
  /**
   * Busca productos por un array de IDs.
   */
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
