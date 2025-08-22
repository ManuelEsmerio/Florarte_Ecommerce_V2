
// src/repositories/peakDateRepository.ts
import db from '@/lib/db';
import type { PeakDate } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export const peakDateRepository = {
  /**
   * Obtiene todas las fechas pico de la base de datos.
   */
  async findAll(): Promise<PeakDate[]> {
    const sql = `SELECT * FROM peak_dates ORDER BY start_date DESC;`;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as PeakDate[];
  },

  async findById(id: number): Promise<PeakDate | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM peak_dates WHERE id = ?', [id]);
    return (rows[0] as PeakDate) || null;
  },
  
  async create(data: Omit<PeakDate, 'id'>): Promise<number> {
    const sql = 'INSERT INTO peak_dates (name, start_date, end_date, price_multiplier) VALUES (?, ?, ?, ?)';
    const [result] = await db.query<ResultSetHeader>(sql, [data.name, data.start_date, data.end_date, data.price_multiplier]);
    return result.insertId;
  },
  
  async update(id: number, data: Partial<Omit<PeakDate, 'id'>>): Promise<boolean> {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);
    const sql = `UPDATE peak_dates SET ${fields} WHERE id = ?`;
    const [result] = await db.query<ResultSetHeader>(sql, [...values, id]);
    return result.affectedRows > 0;
  },
  
  async delete(id: number): Promise<boolean> {
    const [result] = await db.query<ResultSetHeader>('DELETE FROM peak_dates WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
