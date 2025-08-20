
// src/repositories/productRepository.ts
import db from '@/lib/db';
import type { DbProduct, ProductStatus, ProductVariant, Occasion } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type TagRow = { name: string } & RowDataPacket;
type ImageRow = { src: string; alt: string; is_primary: boolean } & RowDataPacket;


export const productRepository = {
  /**
   * Obtiene todos los productos para el panel de administración, sin filtrar por estado.
   */
  async findAllForAdmin(): Promise<DbProduct[]> {
    const sql = `SELECT * FROM products ORDER BY created_at DESC;`;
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
      WHERE t.name = 'más vendido' AND p.status = 'publicado'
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
   * Encuentra un producto por su slug.
   */
  async findBySlug(slug: string): Promise<DbProduct | null> {
    const sql = `SELECT * FROM products WHERE slug = ? AND status = 'publicado' LIMIT 1`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [slug]);
    return (rows[0] as DbProduct) || null;
  },
  
  /**
   * Encuentra las variantes de un producto.
   */
  async findVariantsByProductId(productId: number): Promise<ProductVariant[]> {
    const sql = `SELECT id, name, price, sale_price, stock, code, description, dimensions FROM product_variants WHERE product_id = ? ORDER BY price ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as ProductVariant[];
  },

  /**
   * Encuentra las imágenes de un producto.
   */
  async findImagesByProductId(productId: number): Promise<ImageRow[]> {
    const sql = `SELECT image_url as src, alt_text as alt, is_primary FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as ImageRow[];
  },
  
  /**
   * Encuentra las etiquetas de un producto.
   */
  async findTagsByProductId(productId: number): Promise<TagRow[]> {
    const sql = `
      SELECT t.name
      FROM tags t
      INNER JOIN product_tags pt ON t.id = pt.tag_id
      WHERE pt.product_id = ?
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as TagRow[];
  },
  
  /**
   * Encuentra las ocasiones de un producto.
   */
  async findOccasionsByProductId(productId: number): Promise<Occasion[]> {
    const sql = `
      SELECT o.id, o.name, o.slug, o.description
      FROM occasions o
      INNER JOIN product_occasions po ON o.id = po.occasion_id
      WHERE po.product_id = ?
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [productId]);
    return rows as Occasion[];
  },

  /**
   * Encuentra todos los productos que están publicados y tienen existencias.
   */
  async findAllPublishedWithStock(): Promise<DbProduct[]> {
    const sql = `
      SELECT * FROM products p
      WHERE
        p.status = 'publicado' AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0
          ))
        )
      ORDER BY p.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbProduct[];
  },
  
  /**
   * Encuentra todos los productos de una categoría específica que están publicados y con stock.
   */
  async findByCategorySlug(categorySlug: string): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE
        c.slug = ? AND
        p.status = 'publicado' AND (
          (p.has_variants = 0 AND p.stock > 0)
          OR
          (p.has_variants = 1 AND EXISTS (
            SELECT 1 FROM product_variants pv 
            WHERE pv.product_id = p.id AND pv.stock > 0
          ))
        )
      ORDER BY p.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [categorySlug]);
    return rows as DbProduct[];
  },
  
  /**
   * Encuentra todos los productos que son complementos (categoría 'complemento' o sus hijas).
   */
  async findComplements(): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 
        (c.slug = 'complemento' OR c.parent_id = (SELECT id FROM categories WHERE slug = 'complemento'))
        AND p.status = 'publicado' AND p.stock > 0
      ORDER BY c.id, p.price;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbProduct[];
  },

  /**
   * Actualiza el estado de un único producto por su slug.
   */
  async updateStatus(slug: string, status: ProductStatus): Promise<boolean> {
    const sql = 'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?';
    const [result] = await db.query<ResultSetHeader>(sql, [status, slug]);
    return result.affectedRows > 0;
  },
  
  /**
   * Actualiza el estado de múltiples productos por sus slugs.
   */
  async bulkUpdateStatus(slugs: string[], status: ProductStatus): Promise<number> {
    const sql = 'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE slug IN (?)';
    const [result] = await db.query<ResultSetHeader>(sql, [status, slugs]);
    return result.affectedRows;
  },
};
