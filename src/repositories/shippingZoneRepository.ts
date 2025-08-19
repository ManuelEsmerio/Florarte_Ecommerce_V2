import db from '@/lib/db';
import type { DbShippingZone } from '@/lib/definitions';
import type { RowDataPacket } from 'mysql2/promise';

export const shippingZoneRepository = {
  /**
   * Obtiene todas las zonas de envío de la base de datos,
   * ordenadas por código postal.
   * @returns Una promesa que resuelve a un array de DbShippingZone.
   */
  async findAll(): Promise<DbShippingZone[]> {
    const sql = 'SELECT id, postal_code, locality, shipping_cost FROM shipping_zones ORDER BY postal_code ASC';
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbShippingZone[];
  },

  /**
   * Busca una zona de envío específica por su código postal.
   * @param postalCode - El código postal a buscar.
   * @returns Una promesa que resuelve a un objeto DbShippingZone o null si no se encuentra.
   */
  async findByPostalCode(postalCode: string): Promise<DbShippingZone | null> {
    const sql = 'SELECT id, postal_code, locality, shipping_cost FROM shipping_zones WHERE postal_code = ? LIMIT 1';
    const [rows] = await db.query<RowDataPacket[]>(sql, [postalCode]);
    return (rows[0] as DbShippingZone) || null;
  }
};
