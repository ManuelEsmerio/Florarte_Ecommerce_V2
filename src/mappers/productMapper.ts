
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
      if (row.specifications) {
          specifications = JSON.parse(row.specifications);
      }
  } catch (e) {
      console.error("Error parsing specifications JSON:", e);
  }
  
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    code: row.sku_short,
    description: row.description,
    short_description: row.short_description,
    specifications: specifications,
    // El tipo Product espera 'price' y 'stock' como number. Si son null (porque hay variantes),
    // devolvemos 0 como un valor seguro por defecto. La lógica de la UI debe manejar esto.
    price: row.price ?? 0,
    sale_price: row.sale_price,
    stock: row.stock ?? 0,
    has_variants: !!row.has_variants, // Coerce 0/1 to boolean
    status: row.status,
    is_deleted: !!row.is_deleted,
    // Mapeamos los nombres de columna de snake_case a camelCase.
    care: row.care_instructions,
    allow_photo: !!row.allow_photo,
    photo_price: row.photo_price ?? undefined,
    
    // Las siguientes propiedades son RELACIONES y deben ser añadidas por el servicio
    // después de realizar las consultas correspondientes a otras tablas.
    // Se inicializan como vacías o nulas.
    tags: [],
    variants: [],
    occasions: [],
  };
}
