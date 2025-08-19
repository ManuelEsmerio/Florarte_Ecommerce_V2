
// src/services/categoryService.ts
import { categoryRepository } from '@/repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';

export const categoryService = {
  /**
   * Obtiene las categorías que se mostrarán en la página de inicio.
   * Ahora obtiene los datos desde la base de datos.
   */
  async getHomePageCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findMainCategories();
    return dbCategories;
  },

  /**
   * Obtiene todas las categorías para los filtros.
   */
  async getAllCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories;
  },
};
