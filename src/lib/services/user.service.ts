

import db from '../db';
import bcrypt from 'bcryptjs';
import type { Address } from '@/lib/product-data';
import fs from 'fs';
import path from 'path';

/**
 * Saves a base64 encoded image to the filesystem.
 * This is a self-contained utility within the user service.
 * @param base64Data The base64 data URI (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @param userFolder A unique folder name for the user.
 * @returns The public URL path of the saved image.
 */
const saveBase64Image = (base64Data: string, userFolder: string): string => {
    const match = base64Data.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match) {
        throw new Error('Invalid base64 image data');
    }

    const imageType = match[1]; // e.g., "image/png"
    const base64Image = match[2];
    const extension = imageType.split('/')[1]; // e.g., "png"

    // 2. Create a buffer from the base64 string
    const imageBuffer = Buffer.from(base64Image, 'base64');

    // 3. Define the path and filename
    const filename = `profile_${Date.now()}.${extension}`;
    const userDirPath = path.join(process.cwd(), 'public', 'assets', 'users', userFolder);
    const filePath = path.join(userDirPath, filename);

    // 4. Ensure the directory exists
    // The `recursive: true` option creates parent directories if they don't exist.
    fs.mkdirSync(userDirPath, { recursive: true });

    // 5. Write the file to the public directory
    fs.writeFileSync(filePath, imageBuffer);

    // 6. Return the public URL path
    // path.join uses backslashes on Windows, which doesn't work for URLs.
    // So we manually construct the URL path with forward slashes.
    return `/assets/users/${userFolder}/${filename}`;
}


const mapDbUserToUserObject = (dbUser: any): any => {
    if (!dbUser) return null;

    const { password_hash, profile_pic_url, first_name, last_name, ...rest } = dbUser;

    const name = `${first_name || ''} ${last_name || ''}`.trim();

    const user = {
        ...rest,
        id: dbUser.id,
        dbId: dbUser.id,
        name: name,
        firstName: first_name || '',
        lastName: last_name || '',
        profilePic: profile_pic_url,
        is_deleted: !!dbUser.is_deleted,
        addresses: dbUser.addresses ? dbUser.addresses.map((addr: any) => {
            return {
                id: addr.id,
                name: addr.name,
                recipientName: addr.recipient_name,
                phone: addr.phone,
                streetName: addr.street_name,
                streetNumber: addr.street_number,
                interiorNumber: addr.interior_number,
                neighborhood: addr.neighborhood,
                city: addr.city,
                state: addr.state,
                postalCode: addr.postal_code,
                addressType: addr.address_type,
                reference_notes: addr.reference_notes,
            };
        }) : []
    };
    return user;
}

export const userService = {
  findById: async (id: number) => {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ? AND is_deleted = 0', [id]);
    const userFromDb = (rows as any)[0];
    if (userFromDb) {
        const [addresses] = await db.query('SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at DESC', [userFromDb.id]);
        userFromDb.addresses = addresses;
    }
    return mapDbUserToUserObject(userFromDb);
  },
  
  findByDbId: async (id: number) => {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ? AND is_deleted = 0', [id]);
    const userFromDb = (rows as any)[0];
    if (userFromDb) {
        const [addresses] = await db.query('SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at DESC', [userFromDb.id]);
        userFromDb.addresses = addresses;
    }
    return userFromDb;
  },

  findByEmail: async (email: string) => {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ? AND is_deleted = 0', [email]);
     const userFromDb = (rows as any)[0];
    if (userFromDb) {
        const [addresses] = await db.query('SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at DESC', [userFromDb.id]);
        userFromDb.addresses = addresses;
    }
    return userFromDb;
  },
  
  findAll: async (options: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
    status?: 'active' | 'deleted' | 'all';
    role?: 'customer' | 'admin' | 'delivery';
  }): Promise<{ users: any[], total: number }> => {
    const {
        page = 1,
        limit = 10,
        sortBy = 'id',
        sortOrder = 'desc',
        search,
        status = 'active',
        role,
    } = options;
    const offset = (page - 1) * limit;

    let baseQuery = `
      FROM users
      WHERE 1=1
    `;
    const params: (string | number)[] = [];

    if (status === 'active') {
        baseQuery += ' AND is_deleted = 0';
    } else if (status === 'deleted') {
        baseQuery += ' AND is_deleted = 1';
    }
    
    if (search) {
      baseQuery += ' AND (CONCAT(first_name, " ", last_name) LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }
    
    if (role) {
        baseQuery += ' AND role = ?';
        params.push(role);
    }

    const [countRows] = await db.query(`SELECT COUNT(*) as total ${baseQuery}`, params);
    const total = (countRows as any)[0].total;

    const validSortColumns = ['id', 'name', 'email', 'role'];
    const safeSortBy = validSortColumns.includes(sortBy) ? (sortBy === 'name' ? 'first_name' : sortBy) : 'id';
    const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const dataQuery = `
      SELECT id, first_name, last_name, email, role, phone, profile_pic_url, is_deleted
      ${baseQuery}
      ORDER BY ${safeSortBy} ${safeSortOrder}
      LIMIT ? OFFSET ?
    `;

    const [rows] = await db.query(dataQuery, [...params, limit, offset]);
    
    return { users: (rows as any[]).map(row => mapDbUserToUserObject(row)), total };
  },

  create: async (data: { name: string; email: string; password?: string; role: 'customer' | 'admin' | 'delivery' }) => {
    const { name, email, password, role } = data;

    const existingUser = await userService.findByEmail(email);
    if (existingUser) {
      throw new Error('El correo electrónico ya está registrado.');
    }

    const nameParts = name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');

    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const query = 'INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)';
    const [result] = await db.query(query, [firstName, lastName, email, hashedPassword, role]);

    const newUserId = (result as any).insertId;
    return await userService.findById(newUserId);
  },

  update: async (id: number, actorId: number, data: { name: string; email: string; phone?: string | null; profilePic?: string | null; role?: 'customer' | 'admin' | 'delivery', password?: string | null }) => {
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        const userToUpdate = await userService.findByEmail(data.email);
        if (userToUpdate && userToUpdate.id !== id) {
            throw new Error('El correo electrónico ya está en uso por otra cuenta.');
        }

        const [currentUserRows] = await connection.query('SELECT * FROM users WHERE id = ?', [id]);
        const currentUserData = (currentUserRows as any)[0];
        if (!currentUserData) {
            throw new Error('Usuario no encontrado.');
        }
        
        let profilePicUrl = data.profilePic;
        if (profilePicUrl && profilePicUrl.startsWith('data:image')) {
            const folderName = `${id}`;
            profilePicUrl = saveBase64Image(profilePicUrl, folderName);
        } else {
            profilePicUrl = currentUserData.profile_pic_url;
        }
        
        const nameParts = data.name.split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ');

        let passwordHash = currentUserData.password_hash;
        if (data.password && data.password.length > 0) {
            passwordHash = await bcrypt.hash(data.password, 10);
        }

        await connection.query('SET @current_user_id = ?', [actorId]);
        
        const updateQuery = `
            UPDATE users SET 
            first_name = ?, last_name = ?, email = ?, phone = ?, role = ?, profile_pic_url = ?, password_hash = ?
            WHERE id = ?
        `;

        await connection.query(updateQuery, [
            firstName,
            lastName,
            data.email,
            data.phone || null,
            data.role || currentUserData.role,
            profilePicUrl,
            passwordHash,
            id
        ]);

        await connection.query('SET @current_user_id = NULL');
        
        await connection.commit();
        
        return await userService.findById(id);

    } catch (error) {
        await connection.rollback();
        console.error("Database update error:", error);
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error('Hubo un error al guardar los datos en el servidor.');
    } finally {
        connection.release();
    }
  },

  delete: async (id: number, actorId: number): Promise<boolean> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        // Check for active orders
        const [activeOrders] = await connection.query(
            "SELECT id FROM orders WHERE user_id = ? AND status IN ('processing', 'shipped')",
            [id]
        );

        if ((activeOrders as any[]).length > 0) {
            throw new Error('Este usuario tiene pedidos activos y no puede ser eliminado.');
        }

        await connection.query('SET @current_user_id = ?', [actorId]);
        
        const [result] = await connection.query('CALL DeleteUser(?)', [id]);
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
  
  bulkDelete: async (ids: number[], actorId: number): Promise<number> => {
    if (!ids || ids.length === 0) return 0;
  
    const connection = await db.getConnection();
    await connection.beginTransaction();
  
    try {
      await connection.query('SET @current_user_id = ?', [actorId]);
      
      let processedCount = 0;
      for (const id of ids) {
        if (!Number.isInteger(id)) {
          console.warn(`ID inválido en bulkDelete: ${id}`);
          continue;
        }
        
        const [userRows] = await connection.query('SELECT id, is_deleted FROM users WHERE id = ?', [id]);
        if ((userRows as any[]).length === 0) {
            continue; // Skip if user doesn't exist
        }
        
        const user = (userRows as any)[0];
        if (user.is_deleted) {
            processedCount++; // Count it as processed even if already deleted
            continue;
        }

        const [activeOrders] = await connection.query(
            "SELECT id FROM orders WHERE user_id = ? AND status IN ('processing', 'shipped')",
            [id]
        );

        if ((activeOrders as any[]).length > 0) {
             console.warn(`User with ID ${id} has active orders and will not be deleted.`);
            continue; 
        }
  
        const [result] = await connection.query('CALL DeleteUser(?)', [id]);
        const affectedRows = (result as any).affectedRows;
        if (affectedRows > 0) {
            processedCount++;
        }
      }
  
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();

      return processedCount;

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },  
  
  addAddress: async (userId: number, address: Omit<Address, 'id'>) => {
    const { name, recipientName, phone, streetName, streetNumber, interiorNumber, neighborhood, city, state, postalCode, addressType, reference_notes } = address;
    const query = 'INSERT INTO addresses (user_id, name, recipient_name, phone, street_name, street_number, interior_number, neighborhood, city, state, postal_code, address_type, reference_notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await db.query(query, [userId, name, recipientName, phone, streetName, streetNumber, interiorNumber || null, neighborhood, city, state, postalCode, addressType, reference_notes || null]);
  },

  updateAddress: async (addressId: number, address: Address) => {
    const { name, recipientName, phone, streetName, streetNumber, interiorNumber, neighborhood, city, state, postalCode, addressType, reference_notes } = address;
    const query = 'UPDATE addresses SET name = ?, recipient_name = ?, phone = ?, street_name = ?, street_number = ?, interior_number = ?, neighborhood = ?, city = ?, state = ?, postal_code = ?, address_type = ?, reference_notes = ? WHERE id = ?';
    await db.query(query, [name, recipientName, phone, streetName, streetNumber, interiorNumber || null, neighborhood, city, state, postalCode, addressType, reference_notes || null, addressId]);
  },

  deleteAddress: async (addressId: number) => {
    const query = 'DELETE FROM addresses WHERE id = ?';
    await db.query(query, [addressId]);
  },
  
  generatePasswordResetToken: async (userId: number): Promise<string> => {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
    const user = (rows as any)[0];
    if (!user) throw new Error('Usuario no encontrado');

    const token = require('crypto').randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setMinutes(expires.getMinutes() + 30); // Token valid for 30 minutes

    await db.query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [userId, token, expires]
    );

    return token;
  },
  
  resetPassword: async (token: string, newPassword: string): Promise<{ success: boolean, message: string }> => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const [tokenRows] = await connection.query('SELECT * FROM password_reset_tokens WHERE token = ? AND expires_at > NOW()', [token]);
        const tokenData = (tokenRows as any)[0];
        if (!tokenData) {
            await connection.rollback();
            return { success: false, message: 'El enlace ha expirado o no es válido.' };
        }
        
        const [userRows] = await connection.query('SELECT * FROM users WHERE id = ?', [tokenData.user_id]);
        const user = (userRows as any)[0];
        if (!user) {
            await connection.rollback();
            return { success: false, message: 'Usuario no encontrado.' };
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await connection.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, user.id]);
        
        await connection.query('DELETE FROM password_reset_tokens WHERE token = ?', [token]);
        
        await connection.commit();
        
        return { success: true, message: 'Tu contraseña ha sido actualizada con éxito. Ya puedes iniciar sesión.' };
    } catch(error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  changePassword: async (userId: number, currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [userId]);
    const user = (rows as any)[0];

    if (!user) {
        return { success: false, message: 'Usuario no encontrado.' };
    }
    if (!user.password_hash) {
        return { success: false, message: 'No puedes cambiar la contraseña de una cuenta creada con un proveedor social.' };
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
        return { success: false, message: 'La contraseña actual es incorrecta.' };
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHashedPassword, userId]);

    return { success: true, message: 'Contraseña actualizada con éxito.' };
  },
  
  createFromFirebase: async (uid: string, email?: string, name?: string): Promise<any> => {
    const nameParts = name?.split(' ') || ['Usuario', 'Nuevo'];
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');

    const query = 'INSERT INTO users (first_name, last_name, email, role, firebase_uid) VALUES (?, ?, ?, ?, ?)';
    const [result] = await db.query(query, [firstName, lastName, email || null, 'customer', uid]);
    const newUserId = (result as any).insertId;
    return await userService.findByDbId(newUserId);
  },

  findByFirebaseUid: async (uid: string) => {
    const [rows] = await db.query('SELECT * FROM users WHERE firebase_uid = ? AND is_deleted = 0', [uid]);
    return (rows as any)[0];
  },

  mapDbUserToUserObject: mapDbUserToUserObject,
};
