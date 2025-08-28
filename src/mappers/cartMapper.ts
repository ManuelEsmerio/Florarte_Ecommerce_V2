
// src/mappers/cartMapper.ts
import type { CartItem, Product } from '@/lib/definitions';

/**
 * Mapea una fila del resultado del SP sp_Cart_GetContents a un objeto CartItem.
 * @param dbItem - El objeto de la fila de la base de datos.
 * @returns Un objeto CartItem para usar en el frontend.
 */
export function mapDbCartItemToCartItem(dbItem: any): CartItem {
  return {
    id: dbItem.product_id,
    cartItemId: dbItem.cart_item_id.toString(), // El ID único del renglón en el carrito
    name: dbItem.item_name, // Usamos item_name que ya resuelve entre producto y variante
    slug: dbItem.slug,
    code: dbItem.code, // El SP debe devolver el código correcto
    description: null, // No se necesita la descripción completa en el carrito
    price: parseFloat(dbItem.unit_price), // Precio al que se añadió
    sale_price: null, // El precio ya está resuelto en unit_price
    stock: -1, // No gestionamos stock en el frontend del carrito
    has_variants: !!dbItem.variant_id,
    status: 'publicado',
    category: {
      id: 0, // No es crucial para el carrito
      name: dbItem.category_name,
      slug: dbItem.category_slug,
      prefix: '',
      description: '',
      image_url: '',
    },
    image: dbItem.image_url,
    quantity: parseInt(dbItem.quantity, 10),
    // Variante y detalles de foto
    variants: dbItem.variant_id ? [{
      id: dbItem.variant_id,
      name: dbItem.variant_name,
      price: parseFloat(dbItem.unit_price),
      stock: -1,
    }] : [],
    photoOption: dbItem.custom_photo_id ? 'Con Foto' : 'Sin Foto',
    customPhotoUrl: dbItem.custom_photo_url,
  };
}
