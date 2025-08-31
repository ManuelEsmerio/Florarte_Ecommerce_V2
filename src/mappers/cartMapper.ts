
// src/mappers/cartMapper.ts
import type { CartItem, Product } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea un rango de tiempo como "08-12" a "08 AM - 12 PM".
 * @param timeSlot El rango de tiempo de la BD.
 * @returns El rango de tiempo formateado o el original si no se puede parsear.
 */
function formatTimeSlot(timeSlot: string | null | undefined): string {
    if (!timeSlot) return 'No especificado';
    
    // Asumiendo que el formato siempre será "HH AM/PM - HH AM/PM" desde el frontend
    // y solo necesitamos pasarlo.
    return timeSlot;
}

/**
 * Mapea una fila del resultado del SP sp_Cart_GetContents a un objeto CartItem.
 * @param dbItem - El objeto de la fila de la base de datos.
 * @returns Un objeto CartItem para usar en el frontend.
 */
export function mapDbCartItemToCartItem(dbItem: any): CartItem {
  const imageUrl = dbItem.product_image 
    ? getPublicUrlForPath(dbItem.product_image) 
    : 'https://placehold.co/100x100.png'; // Fallback image

  const productName = dbItem.variant_name
    ? `${dbItem.product_name} (${dbItem.variant_name})`
    : dbItem.product_name;

  return {
    id: dbItem.product_id,
    cartItemId: dbItem.id.toString(), // El ID único del renglón en el carrito
    name: productName,
    slug: dbItem.product_slug,
    code: dbItem.variant_code || dbItem.product_code,
    description: null, 
    price: parseFloat(dbItem.unit_price), 
    sale_price: null, 
    stock: -1,
    has_variants: !!dbItem.variant_id,
    status: 'publicado',
    category: {
      id: 0, 
      name: dbItem.category_name,
      slug: dbItem.category_slug,
      prefix: '',
      description: '',
      image_url: '',
    },
    image: imageUrl,
    quantity: parseInt(dbItem.quantity, 10),
    variants: dbItem.variant_id ? [{
      id: dbItem.variant_id,
      name: dbItem.variant_name,
      price: parseFloat(dbItem.unit_price),
      stock: -1,
    }] : [],
    deliveryDate: dbItem.delivery_date ? format(new Date(dbItem.delivery_date), 'yyyy-MM-dd') : 'No especificada',
    deliveryTime: formatTimeSlot(dbItem.delivery_time_slot),
    photoOption: dbItem.custom_photo_url ? 'Con Foto' : 'Sin Foto',
    customPhotoUrl: dbItem.custom_photo_url,
    isComplement: !!dbItem.is_complement,
    parentCartItemId: dbItem.parent_cart_item_id
  };
}
