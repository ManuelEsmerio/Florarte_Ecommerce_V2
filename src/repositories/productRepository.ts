
// src/repositories/productRepository.ts
import db from '@/lib/db';
import type { DbProduct } from '@/lib/definitions';
import type { RowDataPacket } from 'mysql2/promise';

export const productRepository = {
  /**
   * Obtiene una lista de productos recomendados.
   * En esta implementación simulada, se basa en la etiqueta "más vendido".
   * @param limit - El número máximo de productos a devolver.
   * @returns Una promesa que resuelve a un array de DbProduct.
   */
  async findRecommended(limit: number = 4): Promise<DbProduct[]> {
    // Esta consulta busca productos que tengan la etiqueta 'más vendido'
    // y los ordena de forma descendente por fecha de creación para mostrar los más nuevos primero.
    const sql = `
      SELECT p.*
      FROM products p
      INNER JOIN product_tags pt ON p.id = pt.product_id
      INNER JOIN tags t ON pt.tag_id = t.id
      WHERE t.name = 'más vendido' AND p.status = 'publicado'
      ORDER BY p.created_at DESC
      LIMIT ?
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [limit]);
    return rows as DbProduct[];
  },

  /**
   * Encuentra todos los productos que están publicados y tienen existencias.
   * Si un producto tiene variantes, se incluye si al menos una variante tiene stock.
   * @returns Una promesa que resuelve a un array de DbProduct.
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
   * @param categorySlug - El slug de la categoría por la cual filtrar.
   * @returns Una promesa que resuelve a un array de DbProduct.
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
  }
};
