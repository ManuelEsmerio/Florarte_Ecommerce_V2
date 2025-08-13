
import db from '../db';
import { Testimonial } from '../definitions';

type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export const testimonialService = {
  // Check if a user has at least one completed order.
  checkIfUserCanReview: async (userId: number): Promise<boolean> => {
    const query = `SELECT 1 FROM orders WHERE user_id = ? AND status = 'delivered' LIMIT 1`;
    const [rows] = await db.query(query, [userId]);
    return (rows as any[]).length > 0;
  },

  // Create a new testimonial
  create: async (data: { userId: number; orderId?: number; rating: number; comment: string }): Promise<Testimonial> => {
    const { userId, orderId, rating, comment } = data;
    
    if (!orderId) {
        throw new Error('Se requiere una referencia al pedido para dejar una reseña.');
    }

    const [existing] = await db.query('SELECT id FROM testimonials WHERE order_id = ?', [orderId]);
    if ((existing as any[]).length > 0) {
        throw new Error('Ya existe una reseña para este pedido.');
    }
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('SET @current_user_id = ?', [userId]);

      const query = 'INSERT INTO testimonials (user_id, order_id, rating, comment, status) VALUES (?, ?, ?, ?, ?)';
      const [result] = await connection.query(query, [userId, orderId, rating, comment, 'pending']);
      
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();

      const id = (result as any).insertId;
      const [testimonialRows] = await db.query('SELECT * FROM testimonials WHERE id = ?', [id]);
      return (testimonialRows as any)[0];

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Update an existing testimonial
  update: async (id: number, data: { rating: number; comment: string }, userId: number): Promise<Testimonial> => {
    const { rating, comment } = data;
    
    const [existingRows] = await db.query('SELECT * FROM testimonials WHERE id = ? AND user_id = ?', [id, userId]);
    const existingTestimonial = (existingRows as any)[0];

    if (!existingTestimonial) {
        throw new Error('Reseña no encontrada o no tienes permiso para editarla.');
    }
    if (existingTestimonial.status !== 'pending') {
        throw new Error('Solo puedes editar reseñas que estén pendientes de aprobación.');
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('SET @current_user_id = ?', [userId]);
      
      const query = 'UPDATE testimonials SET rating = ?, comment = ?, status = ? WHERE id = ?';
      await connection.query(query, [rating, comment, 'pending', id]);

      await connection.query('SET @current_user_id = NULL');
      await connection.commit();
      
      const [updatedRows] = await db.query('SELECT * FROM testimonials WHERE id = ?', [id]);
      return (updatedRows as any)[0];

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Get all approved testimonials for public display
  getAllPublic: async (): Promise<Testimonial[]> => {
    const query = `
      SELECT t.id, t.rating, t.comment, t.created_at as createdAt, 
             u.id as userId, CONCAT(u.first_name, ' ', u.last_name) as userName, u.profile_pic_url as userProfilePic
      FROM testimonials t
      JOIN users u ON t.user_id = u.id
      WHERE t.status = 'approved' AND u.is_deleted = 0
      ORDER BY t.created_at DESC
      LIMIT 3;
    `;
    const [rows] = await db.query(query);
    return rows as Testimonial[];
  },

  // Get all testimonials for admin panel
  getAllAdmin: async (): Promise<Testimonial[]> => {
    const query = `
      SELECT t.id, t.rating, t.comment, t.status, t.created_at as createdAt, t.order_id as orderId,
             u.id as userId, CONCAT(u.first_name, ' ', u.last_name) as userName
      FROM testimonials t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC;
    `;
    const [rows] = await db.query(query);
    return rows as Testimonial[];
  },

  // Update testimonial status (approve/reject)
  updateStatus: async (id: number, status: TestimonialStatus, actorId: number): Promise<boolean> => {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('SET @current_user_id = ?', [actorId]);

      const query = `UPDATE testimonials SET status = ? WHERE id = ?`;
      const [result] = await connection.query(query, [status, id]);

      await connection.query('SET @current_user_id = NULL');
      await connection.commit();
      return (result as any).affectedRows > 0;
    } catch(error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Delete a testimonial
  delete: async (id: number, actorId: number): Promise<boolean> => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query('SET @current_user_id = ?', [actorId]);

        const query = `DELETE FROM testimonials WHERE id = ?`;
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
  },
};
