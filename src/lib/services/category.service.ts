
import db from '../db';
import type { ProductCategory } from '../product-data';

const safeSlug = (s: string) => {
    return s.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start of text
        .replace(/-+$/, '');            // Trim - from end of text
};

export const categoryService = {
  getAll: async (options?: { is_primary?: boolean }): Promise<ProductCategory[]> => {
    let query = 'SELECT * FROM categories';
    const params: any[] = [];
    
    if (options?.is_primary !== undefined) {
      query += ' WHERE is_primary = ?';
      params.push(options.is_primary);
    }
    
    query += ' ORDER BY name ASC';

    const [rows] = await db.query(query, params);
    return (rows as any[]).map(row => ({...row, is_primary: !!row.is_primary })) as ProductCategory[];
  },

  getBySlug: async (slug: string): Promise<ProductCategory | null> => {
    const query = 'SELECT * FROM categories WHERE slug = ?';
    const [rows] = await db.query(query, [slug]);
    if ((rows as any[]).length > 0) {
      const row = (rows as any)[0];
      return {...row, is_primary: !!row.is_primary } as ProductCategory;
    }
    return null;
  },
  
  create: async (data: Omit<ProductCategory, 'id' | 'slug'>, actorId: number): Promise<ProductCategory> => {
    const { name, prefix, description, image_url, is_primary = false } = data;
    const slug = safeSlug(name);
    
    const [existing] = await db.query('SELECT id FROM categories WHERE slug = ? OR prefix = ?', [slug, prefix]);
    if((existing as any[]).length > 0) {
        throw new Error('Ya existe una categoría con un nombre o prefijo similar.');
    }
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('SET @current_user_id = ?', [actorId]);

      const query = 'INSERT INTO categories (name, slug, prefix, description, image_url, is_primary) VALUES (?, ?, ?, ?, ?, ?)';
      const [result] = await connection.query(query, [name, slug, prefix, description, image_url, is_primary]);
      
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();

      const insertId = (result as any).insertId;
      return { id: insertId, slug, ...data, is_primary: is_primary ?? false };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  update: async (id: number, data: Partial<Omit<ProductCategory, 'id' | 'slug'>>, actorId: number): Promise<ProductCategory | null> => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query('SET @current_user_id = ?', [actorId]);

        const [currentRows] = await connection.query('SELECT * FROM categories WHERE id = ?', [id]);
        if((currentRows as any[]).length === 0) {
            await connection.rollback()
            return null;
        }
        const currentCategory = (currentRows as any)[0];
        
        const newName = data.name ?? currentCategory.name;
        const newSlug = data.name ? safeSlug(data.name) : currentCategory.slug;
        const newPrefix = data.prefix ?? currentCategory.prefix;
        
        const [existing] = await connection.query('SELECT id FROM categories WHERE (slug = ? OR prefix = ?) AND id != ?', [newSlug, newPrefix, id]);
        if((existing as any[]).length > 0) {
            await connection.rollback();
            throw new Error('Ya existe otra categoría con un nombre o prefijo similar.');
        }

        const updatedCategoryData = {
            name: data.name ?? currentCategory.name,
            slug: newSlug,
            prefix: newPrefix,
            description: data.description ?? currentCategory.description,
            image_url: data.image_url ?? currentCategory.image_url,
            is_primary: data.is_primary ?? currentCategory.is_primary,
        };
        
        const query = 'UPDATE categories SET name = ?, slug = ?, prefix = ?, description = ?, image_url = ?, is_primary = ? WHERE id = ?';
        await connection.query(query, [
            updatedCategoryData.name, 
            updatedCategoryData.slug, 
            updatedCategoryData.prefix, 
            updatedCategoryData.description, 
            updatedCategoryData.image_url, 
            updatedCategoryData.is_primary, 
            id
        ]);
        
        await connection.query('SET @current_user_id = NULL');
        await connection.commit();

        return {id, ...updatedCategoryData, is_primary: !!updatedCategoryData.is_primary };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  delete: async (id: number, actorId: number): Promise<boolean> => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        const [products] = await connection.query('SELECT COUNT(*) as count FROM products WHERE category_id = ? AND is_deleted = 0', [id]);
        if ((products as any)[0].count > 0) {
            await connection.rollback();
            throw new Error('No se puede eliminar la categoría porque tiene productos asociados.');
        }

        await connection.query('SET @current_user_id = ?', [actorId]);
        const query = 'DELETE FROM categories WHERE id = ?';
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
