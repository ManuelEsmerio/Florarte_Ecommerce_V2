
import db from '../db';
import type { ShippingZone } from '../definitions';

export const shippingService = {
  getAllZones: async (): Promise<ShippingZone[]> => {
    const query = 'SELECT * FROM shipping_zones ORDER BY postal_code ASC';
    const [rows] = await db.query(query);
    return rows as ShippingZone[];
  },
  
  getZoneByPostalCode: async (postalCode: string): Promise<ShippingZone | null> => {
    const query = 'SELECT * FROM shipping_zones WHERE postal_code = ?';
    const [rows] = await db.query(query, [postalCode]);
    return (rows as any)[0] || null;
  },
  
  createZone: async (data: Omit<ShippingZone, 'id'>, actorId: number): Promise<ShippingZone> => {
    const { postal_code, locality, shipping_cost } = data;
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('SET @current_user_id = ?', [actorId]);

      const query = 'INSERT INTO shipping_zones (postal_code, locality, shipping_cost) VALUES (?, ?, ?)';
      const [result] = await connection.query(query, [postal_code, locality, shipping_cost]);
      
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();

      const insertId = (result as any).insertId;
      return { id: insertId, ...data };

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  updateZone: async (id: number, data: Partial<Omit<ShippingZone, 'id'>>, actorId: number): Promise<ShippingZone | null> => {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('SET @current_user_id = ?', [actorId]);
      
      // Fetch current data to merge with new data
      const [currentRows] = await connection.query('SELECT * FROM shipping_zones WHERE id = ?', [id]);
      if ((currentRows as any[]).length === 0) {
        throw new Error('Zona de envío no encontrada.');
      }
      const currentZone = (currentRows as any)[0];
      const updatedZone = { ...currentZone, ...data };

      const query = 'UPDATE shipping_zones SET postal_code = ?, locality = ?, shipping_cost = ? WHERE id = ?';
      await connection.query(query, [updatedZone.postal_code, updatedZone.locality, updatedZone.shipping_cost, id]);
      
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();

      const [rows] = await db.query('SELECT * FROM shipping_zones WHERE id = ?', [id]);
      return (rows as any)[0] || null;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  deleteZone: async (id: number, actorId: number): Promise<boolean> => {
     const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query('SET @current_user_id = ?', [actorId]);

        const query = 'DELETE FROM shipping_zones WHERE id = ?';
        const [result] = await connection.query(query, [id]);

        await connection.query('SET @current_user_id = NULL');
        await connection.commit();

        return (result as any).affectedRows > 0;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  }
};
