// src/lib/data/categories-data.ts
import type { ProductCategory } from '../definitions';

// Usamos `let` para que el array sea mutable en memoria por los repositorios mock.
export let productCategories: (ProductCategory & { is_deleted?: boolean, deleted_at?: string })[] = [
  { id: 1, name: 'Arreglos Florales', slug: 'arreglos-florales', prefix: 'ARR', description: 'Diseños únicos para toda ocasión.', image_url: 'images/categories/1/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 2, name: 'Ramos Florales', slug: 'ramos-florales', prefix: 'RAM', description: 'La forma clásica de regalar flores.', image_url: 'images/categories/2/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 3, name: 'Plantas', slug: 'plantas', prefix: 'PLA', description: 'Un regalo que perdura.', image_url: 'images/categories/3/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 4, name: 'Paquetes', slug: 'paquetes', prefix: 'PAQ', description: 'Combina flores con regalos especiales.', image_url: 'images/categories/4/placeholder.webp', parent_id: null, show_on_home: true },
  { id: 5, name: 'Complementos', slug: 'complementos', prefix: 'COM', description: 'Añade un toque extra a tu regalo.', image_url: 'images/categories/5/placeholder.webp', parent_id: null, show_on_home: false },
  { id: 6, name: 'Rosas', slug: 'rosas', prefix: 'ROS', description: 'Clásicas y elegantes rosas.', image_url: 'images/categories/6/placeholder.webp', parent_id: 1, show_on_home: false },
  { id: 7, name: 'Girasoles', slug: 'girasoles', prefix: 'GIR', description: 'Llenos de alegría y energía.', image_url: 'images/categories/7/placeholder.webp', parent_id: 1, show_on_home: false },
  { id: 8, name: 'Globos', slug: 'globos', prefix: 'GLO', description: 'Globos para celebrar.', image_url: 'images/categories/8/placeholder.webp', parent_id: 5, show_on_home: false },
  { id: 9, name: 'Peluches', slug: 'peluches', prefix: 'PEL', description: 'Compañeros suaves y tiernos.', image_url: 'images/categories/9/placeholder.webp', parent_id: 5, show_on_home: false },
  { id: 10, name: 'Chocolates y Dulces', slug: 'chocolates-y-dulces', prefix: 'DUL', description: 'Endulza su día.', image_url: 'images/categories/10/placeholder.webp', parent_id: 5, show_on_home: false },
  { id: 11, name: 'Vinos y Licores', slug: 'vinos-y-licores', prefix: 'VIN', description: 'Un brindis para la ocasión.', image_url: 'images/categories/11/placeholder.webp', parent_id: 5, show_on_home: false },
];
