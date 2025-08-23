// src/mappers/cartMapper.ts
import { CartItem, DbCartItem, ProductCategory, ProductVariant } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';

export function mapDbCartItemToCartItem(dbItem: DbCartItem): CartItem {
  
  const variant: ProductVariant | undefined = dbItem.variant_id ? {
      id: dbItem.variant_id,
      name: dbItem.variant_name || '',
      price: parseFloat(String(dbItem.variant_price)) || 0,
      sale_price: dbItem.variant_sale_price,
      stock: 0, // Stock check should be done in service layer
      code: '',
  } : undefined;

  return {
    id: dbItem.product_id,
    cartItemId: String(dbItem.id),
    name: dbItem.variant_name ? `${dbItem.product_name} - ${dbItem.variant_name}` : dbItem.product_name,
    slug: dbItem.product_slug,
    code: dbItem.product_code,
    description: null,
    price: parseFloat(String(dbItem.unit_price)),
    stock: 0, 
    has_variants: !!dbItem.variant_id,
    status: 'publicado',
    category: {} as ProductCategory, // This should be enriched if needed
    image: getPublicUrlForPath(dbItem.product_image),
    variants: variant ? [variant] : undefined,
    quantity: dbItem.quantity,
    customPhotoUrl: dbItem.custom_photo_url || undefined,
  };
}
