
// src/lib/data/product-data.ts
import type { Product, ProductCategory, ProductVariant, Tag, Occasion } from "../definitions";
import { productCategories } from './categories-data';
import { allOccasions } from './occasion-data';
import { allTags } from './tag-data';

// Helper functions
const findCat = (id: number): ProductCategory => productCategories.find(c => c.id === id)!;
const findOcc = (id: number): Occasion => allOccasions.find(o => o.id === id)!;
const findTag = (id: number): Tag => allTags.find(t => t.id === id)!;

const initialProducts: Product[] = [
  // --- Arreglos Florales ---
  {
    id: 2,
    name: 'Arreglo de Girasoles "Sol Radiante"',
    slug: 'arreglo-girasoles-sol-radiante',
    code: 'ARR-GIR-001',
    description: 'Un arreglo vibrante que captura la alegría del sol. Compuesto por girasoles frescos, follaje de temporada en una base de cerámica.',
    short_description: 'Arreglo alegre con girasoles frescos en base de cerámica, perfecto para cumpleaños.',
    price: 750,
    sale_price: null,
    stock: 15,
    has_variants: false,
    status: 'publicado',
    category: findCat(7),
    tags: [findTag(1), findTag(5), findTag(7)],
    care: 'Mantener en un lugar iluminado sin sol directo.',
    image: 'https://picsum.photos/seed/sun1/600/600',
    images: [
      { id: 21, src: 'https://picsum.photos/seed/sun1/600/600', alt: 'Arreglo de Girasoles', is_primary: true },
    ],
    variants: [],
    occasions: [findOcc(1)],
    allow_photo: false,
  },
  {
    id: 3,
    name: 'Caja de Lujo "Corazón de Rosas"',
    slug: 'caja-lujo-corazon-rosas',
    code: 'ARR-ROS-005',
    description: 'Impresionante caja en forma de corazón rellena de rosas frescas. Un regalo de lujo.',
    short_description: 'Lujosa caja en forma de corazón con rosas frescas.',
    price: 1200,
    sale_price: null,
    stock: 8,
    has_variants: true,
    status: 'publicado',
    category: findCat(6),
    tags: [findTag(2), findTag(4)],
    care: 'Las rosas vienen en un oasis floral. Mantener hidratado.',
    image: 'https://picsum.photos/seed/roseheart/600/600',
    images: [
      { id: 31, src: 'https://picsum.photos/seed/roseheart/600/600', alt: 'Caja Corazón', is_primary: true },
    ],
    variants: [
      { id: 1, name: 'Rosas Rojas', price: 1200, stock: 5, code: 'ARR-ROS-005-R' },
      { id: 2, name: 'Rosas Rosas', price: 1150, stock: 3, code: 'ARR-ROS-005-P' },
    ],
    occasions: [findOcc(2), findOcc(3), findOcc(7)],
    allow_photo: true,
    photo_price: 60,
  },
  {
    id: 1,
    name: 'Ramo de 12 Rosas Rojas',
    slug: 'ramo-12-rosas-rojas',
    code: 'RAM-ROS-001',
    description: 'Un clásico que nunca falla. Ramo de 12 hermosas rosas rojas.',
    short_description: 'Clásico ramo de 12 rosas rojas frescas.',
    price: 850,
    sale_price: 799,
    stock: 20,
    has_variants: false,
    status: 'publicado',
    category: findCat(8),
    tags: [findTag(1), findTag(7), findTag(4)],
    image: 'https://picsum.photos/seed/roses12/600/600',
    images: [
      { id: 11, src: 'https://picsum.photos/seed/roses12/600/600', alt: 'Ramo 12 Rosas', is_primary: true },
    ],
    variants: [],
    occasions: [findOcc(2), findOcc(3), findOcc(7)],
    allow_photo: false,
  },
  {
    id: 101,
    name: 'Peluche de Oso Clásico',
    slug: 'peluche-oso-clasico',
    code: 'COM-PEL-001',
    description: 'Un suave y tierno oso de peluche.',
    price: 350,
    stock: 30,
    category: findCat(11),
    image: 'https://picsum.photos/seed/bear/600/600',
    images: [{id: 1011, src: 'https://picsum.photos/seed/bear/600/600', alt: 'Oso', is_primary: true}],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 102,
    name: 'Globo "Te Quiero"',
    slug: 'globo-te-quiero',
    code: 'COM-GLO-001',
    description: 'Globo metálico de 18 pulgadas.',
    price: 150,
    stock: 50,
    category: findCat(12),
    image: 'https://picsum.photos/seed/balloon/600/600',
    images: [{id: 1021, src: 'https://picsum.photos/seed/balloon/600/600', alt: 'Globo', is_primary: true}],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
].map(p => ({ ...p, is_deleted: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }));

const globalForProducts = global as unknown as { allProducts: Product[] };
export let allProducts = globalForProducts.allProducts || initialProducts;

if (process.env.NODE_ENV !== 'production') {
  globalForProducts.allProducts = allProducts;
}
