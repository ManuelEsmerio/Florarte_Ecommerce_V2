// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import { allProducts } from '@/lib/data/product-data'; // Usamos datos de prueba
import type { Product } from '@/lib/definitions';

export const productService = {
  /**
   * Obtiene los productos recomendados para la página de inicio.
   * En un entorno real, esto consultaría la base de datos.
   */
  async getRecommendedProducts(): Promise<Partial<Product>[]> {
    // Simulación: en un caso real, la lógica sería similar a esto:
    // const dbProducts = await productRepository.findRecommended(4);
    // const products = await Promise.all(dbProducts.map(p => this.enrichProduct(p)));
    // return products;

    // Para la simulación, usamos datos de prueba directamente.
    // Filtramos los productos que tienen la etiqueta 'más vendido' o cuyo ID es par.
    const recommended = allProducts.filter(p => p.tags?.includes('más vendido') || p.id % 2 === 0).slice(0, 4);
    return recommended;
  },
};
