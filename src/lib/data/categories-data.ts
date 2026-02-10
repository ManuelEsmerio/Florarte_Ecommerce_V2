// src/lib/data/categories-data.ts
import type { ProductCategory } from '../definitions';

// Usamos `let` para que el array sea mutable en memoria por los repositorios mock.
export let productCategories: (ProductCategory & { is_deleted?: boolean, deleted_at?: string })[] = [
  { id: 1, name: 'Arreglos Florales', slug: 'arreglos-florales', prefix: 'ARR', description: 'Diseños únicos para toda ocasión.', image_url: 'images/categories/1/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 2, name: 'Ramos Florales', slug: 'ramos-florales', prefix: 'RAM', description: 'La forma clásica de regalar flores.', image_url: 'images/categories/2/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 3, name: 'Plantas', slug: 'plantas', prefix: 'PLA', description: 'Un regalo que perdura.', image_url: 'images/categories/3/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 4, name: 'Paquetes', slug: 'paquetes', prefix: 'PAQ', description: 'Combina flores con regalos especiales.', image_url: 'images/categories/4/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 5, name: 'Complementos', slug: 'complementos', prefix: 'COM', description: 'Añade un toque extra a tu regalo.', image_url: 'images/categories/5/placeholder.webp', parent_id: null, show_on_home: false },
];
