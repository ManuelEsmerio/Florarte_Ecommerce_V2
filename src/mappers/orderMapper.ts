
// src/mappers/orderMapper.ts
import type { Order, OrderItem } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';

/**
 * Mapea una fila de la base de datos a un objeto Order limpio.
 *
 * NOTA IMPORTANTE: Este mapper solo transforma los campos directos de la tabla `orders`.
 * Las propiedades complejas como `items` y `shippingAddress`
 * deben ser añadidas al objeto resultante en la capa de SERVICIO.
 *
 * @param row El objeto de la base de datos.
 * @returns Un objeto Order parcial.
 */
export function mapDbOrderToOrder(row: any): Order {
  return {
    id: row.id,
    user_id: row.user_id,
    address_id: row.address_id,
    coupon_id: row.coupon_id,
    status: row.order_status_code, // Cambiado de row.status a row.order_status_code
    subtotal: parseFloat(row.subtotal),
    coupon_discount: row.coupon_discount ? parseFloat(row.coupon_discount) : undefined,
    shipping_cost: parseFloat(row.shipping_cost),
    total: parseFloat(row.total),
    delivery_date: new Date(row.delivery_date).toISOString().split('T')[0],
    delivery_time_slot: row.delivery_time_slot,
    dedication: row.dedication,
    is_anonymous: !!row.is_anonymous,
    signature: row.signature,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
    
    // Estos campos vienen de JOINs y se añaden en el servicio
    customerName: row.customer_name || '',
    customerEmail: row.customer_email || '',
    customerPhone: row.customer_phone || null,
    recipientName: row.recipient_name || '',
    recipientPhone: row.recipient_phone || '',
    shippingAddress: '', // Se construye en el servicio
    items: [], // Se obtiene por separado
  };
}

/**
 * Mapea las filas de `order_items` a un array de OrderItem.
 */
export function mapDbOrderItemsToOrderItems(rows: any[]): OrderItem[] {
  return rows.map(row => ({
    id: row.id,
    order_id: row.order_id,
    product_id: row.product_id,
    variant_id: row.variant_id,
    quantity: row.quantity,
    price: parseFloat(row.price),
    product_name: row.product_name,
    image: getPublicUrlForPath(row.product_image),
    variant_name: row.variant_name,
    customPhotoUrl: row.custom_photo_url ? getPublicUrlForPath(row.custom_photo_url) : undefined,
  }));
}
