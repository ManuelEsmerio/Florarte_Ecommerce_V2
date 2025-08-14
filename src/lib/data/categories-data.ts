// src/lib/data/categories-data.ts
import type { ProductCategory } from '../definitions';

export const productCategories: ProductCategory[] = [
  {
    id: 1,
    name: 'Arreglos Florales',
    slug: 'arreglos',
    prefix: 'ARR',
    description: 'Diseños únicos para toda ocasión, elaborados con las flores más frescas.',
    image_url: '/assets/categories/arreglos.webp',
    parent_id: null,
  },
  {
    id: 2,
    name: 'Ramos Buchones',
    slug: 'ramos',
    prefix: 'RAM',
    description: 'Impresionantes ramos que nunca pasan desapercibidos, perfectos para grandes gestos.',
    image_url: '/assets/categories/ramos.webp',
    parent_id: 1, // Subcategoría de Arreglos Florales
  },
  {
    id: 3,
    name: 'Plantas',
    slug: 'plantas',
    prefix: 'PLA',
    description: 'Un regalo que perdura. Encuentra orquídeas, suculentas y más plantas de interior.',
    image_url: '/assets/categories/plantas.webp',
    parent_id: null,
  },
  {
    id: 4,
    name: 'Paquetes y Regalos',
    slug: 'paquetes',
    prefix: 'PAQ',
    description: 'Combina flores con globos, chocolates o peluches para crear el regalo perfecto.',
    image_url: '/assets/categories/paquetes.webp',
    parent_id: null,
  },
  {
    id: 5,
    name: 'Globos',
    slug: 'globos',
    prefix: 'GLO',
    description: 'Añade un toque de celebración a tu regalo con nuestra selección de globos.',
    image_url: '/assets/categories/globos.webp',
    parent_id: 4, // Subcategoría de Paquetes y Regalos
  },
  {
    id: 6,
    name: 'Chocolates y Dulces',
    slug: 'chocolates',
    prefix: 'CHO',
    description: 'Endulza su día con nuestra variedad de chocolates y dulces gourmet.',
    image_url: '/assets/categories/chocolates.webp',
    parent_id: 4, // Subcategoría de Paquetes y Regalos
  },
  {
    id: 7,
    name: 'Peluches',
    slug: 'peluches',
    prefix: 'PEL',
    description: 'Un compañero suave y tierno para acompañar tus flores.',
    image_url: '/assets/categories/peluches.webp',
    parent_id: 4, // Subcategoría de Paquetes y Regalos
  },
  {
    id: 8,
    name: 'Pasteles',
    slug: 'pastel',
    prefix: 'PAS',
    description: 'Celebra con un delicioso pastel para complementar tu arreglo floral.',
    image_url: 'https://placehold.co/400x300.png',
    parent_id: 4, // Subcategoría de Paquetes y Regalos
  },
  {
    id: 9,
    name: 'Complementos',
    slug: 'complemento',
    prefix: 'COM',
    description: 'Categoría interna para complementos. No mostrar en la UI principal.',
    image_url: 'https://placehold.co/400x300.png',
    parent_id: null,
  },
  {
    id: 10,
    name: 'Flores Exóticas',
    slug: 'flores-exoticas',
    prefix: 'EXO',
    description: 'Descubre arreglos únicos con flores exóticas y poco comunes.',
    image_url: 'https://placehold.co/400x300.png',
    parent_id: 1, // Subcategoría de Arreglos Florales
  },
];
