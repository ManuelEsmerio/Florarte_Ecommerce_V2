
// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, OkPacket } from 'mysql2/promise';

type UpsertParams = {
    sessionId: string;
    userId: number | null;
    mode: 'add' | 'set';
    productId: number;
    variantId: number | null;
    quantity: number;
    customPhotoId: number | null;
    customPhotoUrl: string | null;
}

type UpsertResult = {
    itemId: number | null;
    totalItems: number;
    subtotal: number;
    resultCode: number;
    message: string;
}

type GetContentsResult = {
    items: any[];
    totals: { totalItems: number; subtotal: number };
}

export const cartRepository = {
  /**
   * Llama al SP para añadir, actualizar o eliminar un ítem del carrito.
   * @param params - Los parámetros para el SP.
   * @returns El resultado de la operación desde el SP.
   */
  async upsertItem(params: UpsertParams): Promise<UpsertResult> {
    const { sessionId, userId, mode, productId, variantId, quantity, customPhotoId, customPhotoUrl } = params;
    const sql = 'CALL sp_Cart_UpsertItem(?, ?, ?, ?, ?, ?, ?, ?, @item_id, @items, @subtotal, @ok, @msg)';
    
    await db.query(sql, [
        sessionId,
        userId,
        mode,
        productId,
        variantId,
        quantity,
        customPhotoId,
        customPhotoUrl
    ]);
    
    const [[result]] = await db.query<RowDataPacket[]>('SELECT @item_id as itemId, @items as totalItems, @subtotal as subtotal, @ok as resultCode, @msg as message');

    return {
        itemId: result.itemId,
        totalItems: Number(result.totalItems || 0),
        subtotal: Number(result.subtotal || 0),
        resultCode: Number(result.resultCode),
        message: result.message
    };
  },

  /**
   * Llama al SP para obtener el contenido del carrito.
   * Devuelve tanto los items como los totales.
   */
  async getContents(params: { userId: number | null, sessionId: string }): Promise<GetContentsResult> {
    const { userId, sessionId } = params;
    const sql = 'CALL sp_Cart_GetContents(?, ?)';
    
    const [results] = await db.query<RowDataPacket[][]>(sql, [sessionId, userId]);
    
    const items = results[0];
    const totalsRow = results[1] && results[1][0];
    
    const totals = {
        totalItems: totalsRow ? Number(totalsRow.total_items) : 0,
        subtotal: totalsRow ? Number(totalsRow.subtotal) : 0,
    };
    
    return { items, totals };
  },

  /**
   * Llama al SP para sincronizar un carrito de invitado con una cuenta de usuario
   * y devuelve el contenido del carrito fusionado.
   */
  async syncAndGet(userId: number, sessionId: string): Promise<GetContentsResult> {
    const sql = 'CALL sp_Cart_SyncAndGet(?, ?)';
    
    const [results] = await db.query<RowDataPacket[][]>(sql, [sessionId, userId]);
    
    const items = results[0];
    const totalsRow = results[1] && results[1][0];
    
    const totals = {
        totalItems: totalsRow ? Number(totalsRow.total_items) : 0,
        subtotal: totalsRow ? Number(totalsRow.subtotal) : 0,
    };

    return { items, totals };
  }
};
