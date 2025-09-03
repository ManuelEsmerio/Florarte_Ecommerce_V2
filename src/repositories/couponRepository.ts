// src/repositories/couponRepository.ts
import db from '@/lib/db';
import type { DbCoupon, User, Product, ProductCategory } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

type FindAllParams = {
  search: string;
  status: string[];
  page: number;
  limit: number;
};

type CreateCouponParams = {
  p_code: string;
  p_description: string;
  p_discount_type: string;
  p_discount_value: number;
  p_scope: string;
  p_max_uses: number | null;
  p_valid_from: Date;
  p_valid_until: Date | null;
  p_user_ids_csv: string | null;
  p_category_ids_csv: string | null;
  p_product_ids_csv: string | null;
}

type UpdateCouponParams = CreateCouponParams & { p_coupon_id: number; };

type ValidateForCartParams = {
  couponCode: string;
  sessionId: string | null;
  userId: number | null;
  includeComplements: 0 | 1;
};

type ValidateForCartResult = {
  coupon_id: number;
  result: number;
  message: string;
  scope: string;
  discountType: string;
  discountValue: number;
  eligibleSubtotal: number;
  appliedAmount: number;
}


export const couponRepository = {
  async findAll({ search, status, page, limit }: FindAllParams): Promise<DbCoupon[]> {
    let sql = 'SELECT * FROM coupons WHERE is_deleted = 0';
    const params: (string | number)[] = [];
    const whereClauses: string[] = [];

    if (search) {
      whereClauses.push('(code LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status.length > 0 && status[0] !== '') {
       const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
       const statusConditions = status.map(s => {
          if (s === 'vigente') return `(valid_until IS NULL OR valid_until > '${now}') AND (max_uses IS NULL OR uses_count < max_uses)`;
          if (s === 'vencido') return `(valid_until IS NOT NULL AND valid_until <= '${now}')`;
          if (s === 'utilizado') return `(max_uses IS NOT NULL AND uses_count >= max_uses)`;
          return '';
       }).filter(Boolean);
       
       if(statusConditions.length > 0) {
           whereClauses.push(`(${statusConditions.join(' OR ')})`);
       }
    }
    
    if (whereClauses.length) {
      sql += ` AND ${whereClauses.join(' AND ')}`;
    }
    
    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as DbCoupon[];
  },

  async countAll({ search, status }: Omit<FindAllParams, 'page' | 'limit'>): Promise<number> {
    let sql = 'SELECT COUNT(*) as count FROM coupons WHERE is_deleted = 0';
    const params: string[] = [];
    const whereClauses: string[] = [];

    if (search) {
      whereClauses.push('(code LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
     if (status.length > 0 && status[0] !== '') {
       const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
       const statusConditions = status.map(s => {
          if (s === 'vigente') return `(valid_until IS NULL OR valid_until > '${now}') AND (max_uses IS NULL OR uses_count < max_uses)`;
          if (s === 'vencido') return `(valid_until IS NOT NULL AND valid_until <= '${now}')`;
          if (s === 'utilizado') return `(max_uses IS NOT NULL AND uses_count >= max_uses)`;
          return '';
       }).filter(Boolean);
       
       if(statusConditions.length > 0) {
           whereClauses.push(`(${statusConditions.join(' OR ')})`);
       }
    }

    if (whereClauses.length) {
      sql += ` AND ${whereClauses.join(' AND ')}`;
    }

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows[0].count;
  },

  async findById(id: number): Promise<DbCoupon | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM coupons WHERE id = ? AND is_deleted = 0', [id]);
    return (rows[0] as DbCoupon) || null;
  },

  async findByCode(code: string): Promise<DbCoupon | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM coupons WHERE code = ? AND is_deleted = 0', [code]);
    return (rows[0] as DbCoupon) || null;
  },

  async create(connection: PoolConnection, params: CreateCouponParams): Promise<number> {
    const sql = 'CALL sp_Coupon_Create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @new_id)';
    await connection.query(sql, [
      params.p_code,
      params.p_description,
      params.p_discount_type,
      params.p_discount_value,
      params.p_scope,
      params.p_max_uses,
      params.p_valid_from,
      params.p_valid_until,
      params.p_user_ids_csv,
      params.p_category_ids_csv,
      params.p_product_ids_csv
    ]);
    const [[{ new_id }]] = await connection.query('SELECT @new_id as new_id');
    return new_id as number;
  },
  
  async update(connection: PoolConnection, params: UpdateCouponParams): Promise<boolean> {
    const sql = 'CALL sp_Coupon_Update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [
        params.p_coupon_id,
        params.p_code,
        params.p_description,
        params.p_discount_type,
        params.p_discount_value,
        params.p_scope,
        params.p_max_uses,
        params.p_valid_from,
        params.p_valid_until,
        params.p_user_ids_csv,
        params.p_category_ids_csv,
        params.p_product_ids_csv
    ]);
    return result.affectedRows > 0;
  },
  
  async delete(connection: PoolConnection, id: number): Promise<boolean> {
    const sql = 'UPDATE coupons SET is_deleted = 1, deleted_at = now() WHERE id = ?';
    const [result] = await connection.query<ResultSetHeader>(sql, [id]);
    return result.affectedRows > 0;
  },
  
  async bulkDelete(connection: PoolConnection, ids: number[]): Promise<number> {
    if (ids.length === 0) return 0;
    const placeholders = ids.map(() => '?').join(',');
    const sql = `UPDATE coupons SET is_deleted = 1, deleted_at = now() WHERE id IN (${placeholders})`;
    const [result] = await connection.query<ResultSetHeader>(sql, ids);
    return result.affectedRows;
  },

  async findRelatedUsers(couponId: number): Promise<Pick<User, 'id' | 'name'>[]> {
    const [rows] = await db.query<RowDataPacket[]>(`
      SELECT u.id, u.name 
      FROM cupon_user cu 
      JOIN users u ON cu.user_id = u.id 
      WHERE cu.coupon_id = ? AND u.is_deleted = 0
    `, [couponId]);
    return rows as Pick<User, 'id' | 'name'>[];
  },

  async findRelatedProducts(couponId: number): Promise<Pick<Product, 'id' | 'name'>[]> {
    const [rows] = await db.query<RowDataPacket[]>(`
      SELECT p.id, p.name 
      FROM cupon_product cp
      JOIN products p ON cp.product_id = p.id
      WHERE cp.coupon_id = ? AND p.is_deleted = 0
    `, [couponId]);
    return rows as Pick<Product, 'id' | 'name'>[];
  },

  async findRelatedCategories(couponId: number): Promise<Pick<ProductCategory, 'id' | 'name'>[]> {
     const [rows] = await db.query<RowDataPacket[]>(`
      SELECT c.id, c.name
      FROM coupon_categories cc
      JOIN categories c ON cc.category_id = c.id
      WHERE cc.coupon_id = ? AND c.is_deleted = 0
    `, [couponId]);
    return rows as Pick<ProductCategory, 'id' | 'name'>[];
  },

  async validateForCart(params: ValidateForCartParams): Promise<ValidateForCartResult> {
    const sql = 'CALL sp_Coupon_ValidateForCart(?, ?, ?, ?, @p_out_coupon_id, @p_out_result, @p_out_message, @p_out_scope, @p_out_discount_type, @p_out_discount_value, @p_out_eligible_subtotal, @p_out_applied_amount)';
    await db.query(sql, [params.couponCode, params.sessionId, params.userId, params.includeComplements]);
    const [[result]] = await db.query<RowDataPacket[]>('SELECT @p_out_coupon_id as coupon_id, @p_out_result as result, @p_out_message as message, @p_out_scope as scope, @p_out_discount_type as discountType, @p_out_discount_value as discountValue, @p_out_eligible_subtotal as eligibleSubtotal, @p_out_applied_amount as appliedAmount');
    
    return {
      coupon_id: result.coupon_id,
      result: Number(result.result),
      message: result.message,
      scope: result.scope,
      discountType: result.discountType,
      discountValue: Number(result.discountValue),
      eligibleSubtotal: Number(result.eligibleSubtotal),
      appliedAmount: Number(result.appliedAmount)
    };
  }
};
