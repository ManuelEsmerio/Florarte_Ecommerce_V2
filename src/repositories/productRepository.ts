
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
};
