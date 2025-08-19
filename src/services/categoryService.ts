// src/services/categoryService.ts
import { categoryRepository } from '@/repositories/categoryRepository';
import { productCategories as mockCategories } from '@/lib/data/categories-data';
import type { ProductCategory } from '@/lib/definitions';

export const categoryService = {
  /**
   * Obtiene las categorías que se mostrarán en la página de inicio.
   * En un entorno de producción, esto llamaría al repositorio.
   * Aquí, usamos datos de prueba para la simulación.
   */
  async getHomePageCategories(): Promise<ProductCategory[]> {
    // Simulación: en un caso real, la lógica sería similar a esto:
    // const dbCategories = await categoryRepository.findMainCategories();
    // return dbCategories;
    
    // Usamos datos de prueba para esta implementación
    const mainCategories = mockCategories.filter(c => !c.parent_id);
    const desiredOrder = ["arreglos", "plantas", "paquetes"];
    
    const sortedData = mainCategories.sort((a, b) => {
        const indexA = desiredOrder.indexOf(a.slug);
        const indexB = desiredOrder.indexOf(b.slug);
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    return sortedData.filter(c => c.slug !== 'complemento');
  },
};
