// src/repositories/couponRepository.ts
import db from '@/lib/db';
import type { DbCoupon } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

type FindAllParams = {
  search: string;
  status: string[];
  page: number;
  limit: number;
};

export const couponRepository = {
  async findAll({ search, status, page, limit }: FindAllParams): Promise<DbCoupon[]> {
    let sql = 'SELECT * FROM coupons';
    const params: (string | number)[] = [];
    const whereClauses: string[] = [];

    if (search) {
      whereClauses.push('(code LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status.length > 0 && status[0] !== '') {
       const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
       const statusConditions = status.map(s => {
          if (s === 'vigente') return `(valid_until > '${now}' AND (max_uses IS NULL OR uses_count < max_uses))`;
          if (s === 'vencido') return `(valid_until <= '${now}')`;
          if (s === 'utilizado') return `(max_uses IS NOT NULL AND uses_count >= max_uses)`;
          return '';
       }).filter(Boolean);
       
       if(statusConditions.length > 0) {
           whereClauses.push(`(${statusConditions.join(' OR ')})`);
       }
    }
    
    if (whereClauses.length) {
      sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }
    
    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as DbCoupon[];
  },

  async countAll({ search, status }: Omit<FindAllParams, 'page' | 'limit'>): Promise<number> {
    let sql = 'SELECT COUNT(*) as count FROM coupons';
    const params: string[] = [];
    const whereClauses: string[] = [];

    if (search) {
      whereClauses.push('(code LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
     if (status.length > 0 && status[0] !== '') {
       const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
       const statusConditions = status.map(s => {
          if (s === 'vigente') return `(valid_until > '${now}' AND (max_uses IS NULL OR uses_count < max_uses))`;
          if (s === 'vencido') return `(valid_until <= '${now}')`;
          if (s === 'utilizado') return `(max_uses IS NOT NULL AND uses_count >= max_uses)`;
          return '';
       }).filter(Boolean);
       
       if(statusConditions.length > 0) {
           whereClauses.push(`(${statusConditions.join(' OR ')})`);
       }
    }

    if (whereClauses.length) {
      sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows[0].count;
  },

  async findById(id: number): Promise<DbCoupon | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM coupons WHERE id = ?', [id]);
    return (rows[0] as DbCoupon) || null;
  },

  async findByCode(code: string): Promise<DbCoupon | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM coupons WHERE code = ?', [code]);
    return (rows[0] as DbCoupon) || null;
  },

  async create(data: Omit<DbCoupon, 'id' | 'created_at' | 'updated_at'>, connection: PoolConnection): Promise<number> {
    const sql = `INSERT INTO coupons (code, description, discount_type, discount_value, valid_from, valid_until, scope, max_uses, uses_count, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const [result] = await connection.query<ResultSetHeader>(sql, [
      data.code, data.description, data.discount_type, data.discount_value,
      data.valid_from, data.valid_until, data.scope, data.max_uses, data.uses_count, data.user_id
    ]);
    return result.insertId;
  },
  
  async update(id: number, data: Partial<Omit<DbCoupon, 'id' | 'created_at' | 'updated_at'>>, connection: PoolConnection): Promise<boolean> {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);
    const sql = `UPDATE coupons SET ${fields} WHERE id = ?`;
    const [result] = await connection.query<ResultSetHeader>(sql, [...values, id]);
    return result.affectedRows > 0;
  },
  
  async delete(id: number, connection: PoolConnection): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('DELETE FROM coupons WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
  
  async bulkDelete(ids: number[], connection: PoolConnection): Promise<number> {
    if (ids.length === 0) return 0;
    const placeholders = ids.map(() => '?').join(',');
    const sql = `DELETE FROM coupons WHERE id IN (${placeholders})`;
    const [result] = await connection.query<ResultSetHeader>(sql, ids);
    return result.affectedRows;
  }
};
