// src/mappers/productMapper.ts
import type { DbProduct, Product, Tag } from '@/lib/definitions';

/**
 * Mapea una fila de la tabla `products` a un objeto `Product` limpio.
 *
 * NOTA IMPORTANTE: Este mapper solo transforma los campos directos de la tabla `products`.
 * Las propiedades complejas como `category`, `images`, `tags`, `variants`, y `occasions`
 * deben ser añadidas al objeto resultante en la capa de SERVICIO, después de
 * haber hecho las consultas JOIN correspondientes.
 *
 * @param row El objeto DbProduct que viene directamente del repositorio.
 * @returns Un objeto Product parcial, listo para ser enriquecido en la capa de servicio.
 */
export function mapDbProductToProduct(row: DbProduct): Omit<Product, 'category' | 'image' | 'images'> {
  let specifications = null;
  try {
      // El campo specifications puede ser una cadena JSON o nulo.
      if (row.specifications && typeof row.specifications === 'string') {
          specifications = JSON.parse(row.specifications);
      } else if (row.specifications) { // Si ya es un objeto (como puede venir de algunas consultas)
          specifications = row.specifications;
      }
  } catch (e) {
      console.error(`Error parsing specifications JSON for product ID ${row.id}:`, e);
      // Si el JSON es inválido, guardamos el texto crudo para posible depuración.
      specifications = [{ key: "error", value: "Especificaciones inválidas" }];
  }
  
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    // Aseguramos que 'code' se mapee desde el nuevo nombre de columna 'sku_short'.
    code: row.sku_short,
    description: row.description,
    // Mapeamos los nuevos campos.
    short_description: row.short_description,
    specifications: specifications,
    price: row.price ?? 0,
    sale_price: row.sale_price,
    stock: row.stock ?? 0,
    has_variants: !!row.has_variants,
    status: row.status,
    is_deleted: !!row.is_deleted,
    care: row.care_instructions,
    allow_photo: !!row.allow_photo,
    photo_price: row.photo_price ?? undefined,
    
    // Propiedades de relación, se llenarán en el servicio.
    tags: [],
    variants: [],
    occasions: [],
  };
}
