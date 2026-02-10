// src/lib/data/product-data.ts
import type { Address, Product, ProductCategory, ProductVariant, Tag, Occasion } from "../definitions";
import { productCategories } from './categories-data';
import { allOccasions } from './occasion-data';
import { allTags } from './tag-data';

// Helper functions to avoid repeating object literals and ensure data integrity
const findCat = (id: number): ProductCategory => productCategories.find(c => c.id === id)!;
const findOcc = (id: number): Occasion => allOccasions.find(o => o.id === id)!;
const findTag = (id: number): Tag => allTags.find(t => t.id === id)!;

export const allProducts: Product[] = [
  // --- Arreglos Florales ---
  {
    id: 2,
    name: 'Arreglo de Girasoles "Sol Radiante"',
    slug: 'arreglo-girasoles-sol-radiante',
    code: 'ARR-GIR-001',
    description: 'Un arreglo vibrante que captura la alegría del sol. Compuesto por girasoles frescos, follaje de temporada en una base de cerámica.',
    short_description: 'Arreglo alegre con girasoles frescos en base de cerámica, perfecto para cumpleaños y para animar el día.',
    price: 750,
    sale_price: null,
    stock: 15,
    has_variants: false,
    status: 'publicado',
    category: findCat(7), // Arreglos de Girasoles
    tags: [findTag(1), findTag(5), findTag(7)], // Más vendido, Moderno, Recomendado
    care: 'Mantener en un lugar iluminado sin sol directo. Añadir agua cada dos días para mantener el oasis húmedo.',
    image: 'images/products/2/main.webp',
    images: [
      { id: 21, src: 'images/products/2/main.webp', alt: 'Arreglo de Girasoles Sol Radiante', is_primary: true },
      { id: 22, src: 'https://placehold.co/600x600/f59e0b/ffffff?text=Detalle+Girasol', alt: 'Detalle de un girasol', is_primary: false },
      { id: 23, src: 'https://placehold.co/600x600/fbbf24/ffffff?text=Vista+Lateral', alt: 'Vista lateral del arreglo', is_primary: false }
    ],
    variants: [],
    occasions: [findOcc(1)], // Cumpleaños
    allow_photo: false,
  },
  {
    id: 3,
    name: 'Caja de Lujo "Corazón de Rosas"',
    slug: 'caja-lujo-corazon-rosas',
    code: 'ARR-ROS-005',
    description: 'Impresionante caja en forma de corazón rellena de rosas frescas. Un regalo de lujo para una ocasión inolvidable.',
    short_description: 'Lujosa caja en forma de corazón con rosas frescas, el detalle perfecto para aniversarios.',
    price: 1200,
    sale_price: null,
    stock: 8,
    has_variants: true,
    status: 'publicado',
    category: findCat(6), // Arreglos de Rosas
    tags: [findTag(2), findTag(4)], // Nuevo, Elegante
    care: 'Las rosas vienen en un oasis floral. Mantener hidratado añadiendo un poco de agua al centro cada dos días.',
    image: 'images/products/3/main.webp',
    images: [
      { id: 31, src: 'images/products/3/main.webp', alt: 'Caja de Lujo Corazón de Rosas Rojas', is_primary: true },
      { id: 32, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Detalle+Caja', alt: 'Detalle de la caja', is_primary: false },
      { id: 33, src: 'https://placehold.co/600x600/7f1d1d/ffffff?text=Vista+Cenital', alt: 'Vista cenital de la caja', is_primary: false },
    ],
    variants: [
      { id: 1, product_id: 3, name: 'Rosas Rojas', price: 1200, stock: 5, code: 'ARR-ROS-005-R',
        images: [
          { id: 311, src: 'images/products/3/main.webp', alt: 'Caja con rosas rojas', is_primary: true },
          { id: 312, src: 'https://placehold.co/600x600/dc2626/ffffff?text=Rojas+Cerrada', alt: 'Caja cerrada con rosas rojas', is_primary: false },
          { id: 313, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Detalle+Rojas', alt: 'Detalle de las rosas rojas en la caja', is_primary: false },
        ]
      },
      { id: 2, product_id: 3, name: 'Rosas Rosas', price: 1150, stock: 3, code: 'ARR-ROS-005-P',
        images: [
          { id: 321, src: 'https://placehold.co/600x600/f472b6/ffffff?text=Rosas+Rosas', alt: 'Caja con rosas rosas', is_primary: true },
          { id: 322, src: 'https://placehold.co/600x600/ec4899/ffffff?text=Vista+Superior', alt: 'Vista superior de la caja con rosas rosas', is_primary: false },
          { id: 323, src: 'https://placehold.co/600x600/f9a8d4/ffffff?text=Lazo+Caja', alt: 'Detalle del lazo de la caja', is_primary: false },
        ]
      },
    ],
    occasions: [findOcc(2), findOcc(3), findOcc(7)], // Aniversario, Amor, San Valentín
    allow_photo: true,
    photo_price: 60,
  },
  
  // --- Ramos Florales ---
  {
    id: 1,
    name: 'Ramo de 12 Rosas Rojas',
    slug: 'ramo-12-rosas-rojas',
    code: 'RAM-ROS-001',
    description: 'Un clásico que nunca falla. Ramo de 12 hermosas rosas rojas de tallo largo, perfecto para expresar amor y pasión. Envuelto elegantemente para una presentación impecable.',
    short_description: 'Clásico ramo de 12 rosas rojas frescas, ideal para aniversarios y declaraciones de amor.',
    price: 850,
    sale_price: 799,
    stock: 20,
    has_variants: false,
    status: 'publicado',
    category: findCat(8), // Ramos de Rosas
    tags: [findTag(1), findTag(7), findTag(4)], // Más Vendido, Recomendado, Elegante
    care: 'Al recibir, corta los tallos en diagonal y colócalos en agua fresca. Cambia el agua cada dos días.',
    image: 'images/products/1/main.webp',
    images: [
      { id: 11, src: 'images/products/1/main.webp', alt: 'Ramo de 12 Rosas Rojas', is_primary: true },
      { id: 12, src: 'images/products/1/secondary.webp', alt: 'Detalle de las rosas', is_primary: false },
      { id: 13, src: 'https://placehold.co/600x600/991b1b/ffffff?text=Envoltura', alt: 'Detalle de la envoltura del ramo', is_primary: false },
    ],
    variants: [],
    occasions: [findOcc(2), findOcc(3), findOcc(7)], // Aniversario, Amor, San Valentín
    allow_photo: false,
  },
  {
    id: 5,
    name: 'Ramo Primaveral',
    slug: 'ramo-primaveral',
    code: 'RAM-MIX-002',
    description: 'Una explosión de color con flores de temporada como gerberas, lilis y astromelias.',
    short_description: 'Ramo colorido con flores de temporada, perfecto para alegrar cualquier día.',
    price: 950,
    sale_price: null,
    stock: 18,
    has_variants: false,
    status: 'publicado',
    category: findCat(10), // Bouquets Mixtos
    image: 'images/products/5/main.webp',
    images: [
        { id: 51, src: 'images/products/5/main.webp', alt: 'Ramo Primaveral', is_primary: true },
        { id: 52, src: 'https://placehold.co/600x600/84cc16/ffffff?text=Detalle+Lilis', alt: 'Detalle de lilis en el ramo', is_primary: false },
        { id: 53, src: 'https://placehold.co/600x600/a78bfa/ffffff?text=Colores', alt: 'Variedad de colores del ramo', is_primary: false },
    ],
    variants: [],
    tags: [findTag(2), findTag(5)], // Nuevo, Moderno
    occasions: [findOcc(1), findOcc(5)], // Cumpleaños, Nacimiento
    allow_photo: false,
  },
  {
    id: 201, name: 'Ramo de Tulipanes', slug: 'ramo-tulipanes', code: 'RAM-TUL-001',
    description: 'Elegante ramo de tulipanes frescos, un símbolo de amor perfecto. Envuelto en papel coreano de lujo.',
    price: 950, stock: 25, category: findCat(9), // Ramos de Tulipanes
    tags: [findTag(4), findTag(7)], // Elegante, Recomendado
    image: 'https://placehold.co/400x400/f472b6/ffffff?text=Tulipanes',
    has_variants: true, status: 'publicado', occasions: [findOcc(2), findOcc(3), findOcc(7)],
    variants: [
        { id: 2011, name: '10 Rojos', price: 950, stock: 15, code: 'RAM-TUL-001-R', images: [
          {id: 20111, src: 'https://placehold.co/600x600/ef4444/ffffff?text=10+Rojos', alt:'Tulipanes Rojos', is_primary: true},
          {id: 20112, src: 'https://placehold.co/600x600/dc2626/ffffff?text=Detalle', alt:'Tulipanes Rojos Detalle', is_primary: false},
          {id: 20113, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Brote', alt:'Tulipanes Rojos Brote', is_primary: false},
        ]},
        { id: 2012, name: '10 Rosas', price: 900, stock: 10, code: 'RAM-TUL-001-P', images: [
          {id: 20121, src: 'https://placehold.co/600x600/f472b6/ffffff?text=10+Rosas', alt:'Tulipanes Rosas', is_primary: true},
          {id: 20122, src: 'https://placehold.co/600x600/ec4899/ffffff?text=Detalle', alt:'Tulipanes Rosas Detalle', is_primary: false},
          {id: 20123, src: 'https://placehold.co/600x600/f9a8d4/ffffff?text=Brote', alt:'Tulipanes Rosas Brote', is_primary: false},
        ]},
    ]
  },
  {
    id: 202, name: 'Ramo de Gerberas Multicolor', slug: 'ramo-gerberas-multicolor', code: 'RAM-GER-001',
    description: 'Un estallido de color y alegría con 15 gerberas de diversos tonos.',
    price: 650, stock: 30, category: findCat(10), // Bouquets Mixtos
    tags: [findTag(5)], image: 'https://placehold.co/400x400/fbbf24/ffffff?text=Gerberas',
    images: [
        {id: 2021, src: 'https://placehold.co/600x600/fbbf24/ffffff?text=Gerberas+1', alt:'Gerberas Multicolor', is_primary: true},
        {id: 2022, src: 'https://placehold.co/600x600/f59e0b/ffffff?text=Gerberas+2', alt:'Gerberas Detalle', is_primary: false},
        {id: 2023, src: 'https://placehold.co/600x600/f97316/ffffff?text=Gerberas+3', alt:'Gerberas Vista Superior', is_primary: false},
    ],
    has_variants: false, status: 'publicado', occasions: [findOcc(1)]
  },
  {
    id: 203, name: 'Bouquet de Lisianthus', slug: 'bouquet-lisianthus', code: 'RAM-LIS-001',
    description: 'Delicado y sofisticado bouquet de lisianthus, perfecto para una ocasión elegante.',
    price: 800, stock: 20, category: findCat(10), // Bouquets Mixtos
    tags: [findTag(4)], image: 'https://placehold.co/400x400/a78bfa/ffffff?text=Lisianthus',
    images: [
        {id: 2031, src: 'https://placehold.co/600x600/a78bfa/ffffff?text=Lisianthus+1', alt:'Bouquet de Lisianthus', is_primary: true},
        {id: 2032, src: 'https://placehold.co/600x600/8b5cf6/ffffff?text=Lisianthus+2', alt:'Lisianthus Detalle', is_primary: false},
        {id: 2033, src: 'https://placehold.co/600x600/7c3aed/ffffff?text=Lisianthus+3', alt:'Lisianthus Vista Lateral', is_primary: false},
    ],
    has_variants: false, status: 'publicado', occasions: [findOcc(4)]
  },
  {
    id: 204, name: 'Ramo de 24 Rosas', slug: 'ramo-24-rosas', code: 'RAM-ROS-002',
    description: 'Un gran gesto de amor. Ramo de 24 rosas de tallo largo.',
    price: 1500, stock: 10, category: findCat(8), // Ramos de Rosas
    tags: [findTag(4), findTag(1)], image: 'https://placehold.co/400x400/dc2626/ffffff?text=24+Rosas',
    has_variants: true, status: 'publicado', occasions: [findOcc(2), findOcc(3), findOcc(7)],
    variants: [
        { id: 2041, name: 'Rojas', price: 1500, stock: 5, code: 'RAM-ROS-002-R', images: [
            {id: 20411, src: 'https://placehold.co/600x600/dc2626/ffffff?text=24+Rojas', alt:'24 Rosas Rojas', is_primary: true},
            {id: 20412, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Detalle', alt:'24 Rosas Rojas Detalle', is_primary: false},
            {id: 20413, src: 'https://placehold.co/600x600/991b1b/ffffff?text=Envoltura', alt:'Envoltura de lujo', is_primary: false},
        ]},
        { id: 2042, name: 'Rosas', price: 1450, stock: 5, code: 'RAM-ROS-002-P', images: [
            {id: 20421, src: 'https://placehold.co/600x600/f472b6/ffffff?text=24+Rosas', alt:'24 Rosas Rosadas', is_primary: true},
            {id: 20422, src: 'https://placehold.co/600x600/ec4899/ffffff?text=Detalle', alt:'24 Rosas Rosadas Detalle', is_primary: false},
            {id: 20423, src: 'https://placehold.co/600x600/db2777/ffffff?text=Vista', alt:'24 Rosas Rosadas Vista', is_primary: false},
        ]},
    ]
  },
  
  // --- Plantas ---
  {
    id: 4,
    name: 'Orquídea Phalaenopsis Blanca',
    slug: 'orquidea-phalaenopsis-blanca',
    code: 'PLA-ORQ-001',
    description: 'Una elegante orquídea Phalaenopsis de dos varas en una maceta de cerámica. Un regalo sofisticado y duradero.',
    short_description: 'Elegante orquídea Phalaenopsis blanca, ideal como regalo sofisticado para decorar cualquier espacio.',
    price: 980,
    sale_price: null,
    stock: 12,
    has_variants: false,
    status: 'publicado',
    category: findCat(3), // Plantas
    tags: [findTag(4), findTag(7)], // Elegante, Recomendado
    care: 'Regar una vez por semana con poca agua. Evitar encharcamientos y luz solar directa.',
    image: 'images/products/4/main.webp',
    images: [
      { id: 41, src: 'images/products/4/main.webp', alt: 'Orquídea Phalaenopsis Blanca', is_primary: true },
      { id: 42, src: 'https://placehold.co/600x600/f5f5f5/333333?text=Flor', alt: 'Detalle de la flor de la orquídea', is_primary: false },
      { id: 43, src: 'https://placehold.co/600x600/e5e5e5/333333?text=Maceta', alt: 'Maceta de cerámica de la orquídea', is_primary: false },
    ],
    variants: [],
    occasions: [],
    allow_photo: false,
  },
   {
    id: 6,
    name: 'Planta Cuna de Moisés',
    slug: 'planta-cuna-de-moises',
    code: 'PLA-CUN-001',
    description: 'Elegante planta Cuna de Moisés (Spathiphyllum) en maceta, conocida por purificar el aire.',
    short_description: 'Planta de interior Cuna de Moisés, fácil de cuidar y purificadora de aire.',
    price: 680,
    sale_price: null,
    stock: 10,
    has_variants: false,
    status: 'publicado',
    category: findCat(3), // Plantas
    image: 'images/products/6/main.webp',
    images: [
        { id: 61, src: 'images/products/6/main.webp', alt: 'Planta Cuna de Moisés', is_primary: true },
        { id: 62, src: 'https://placehold.co/600x600/4ade80/ffffff?text=Hoja', alt: 'Detalle de hoja de Cuna de Moisés', is_primary: false },
        { id: 63, src: 'https://placehold.co/600x600/22c55e/ffffff?text=Flor', alt: 'Flor blanca de Cuna de Moisés', is_primary: false },
    ],
    variants: [],
    tags: [],
    occasions: [],
    allow_photo: false,
  },

  // --- Paquetes ---
  {
    id: 7,
    name: 'Paquete de Celebración',
    slug: 'paquete-de-celebracion',
    code: 'PAQ-CEL-001',
    description: 'El paquete perfecto para celebrar. Incluye un ramo de flores de temporada, un peluche y una caja de chocolates.',
    short_description: 'Paquete completo con flores, peluche y chocolates. Ideal para cumpleaños y aniversarios.',
    price: 1500,
    sale_price: 1399,
    stock: 5,
    has_variants: false,
    status: 'publicado',
    category: findCat(4), // Paquetes
    image: 'images/products/7/main.webp',
    images: [
        { id: 71, src: 'images/products/7/main.webp', alt: 'Paquete de Celebración', is_primary: true },
        { id: 72, src: 'https://placehold.co/600x600/a78bfa/ffffff?text=Chocolates', alt: 'Caja de chocolates del paquete', is_primary: false },
        { id: 73, src: 'https://placehold.co/600x600/f472b6/ffffff?text=Ramo', alt: 'Ramo de flores del paquete', is_primary: false },
    ],
    variants: [],
    tags: [findTag(1), findTag(3)], // Más Vendido, Oferta
    occasions: [findOcc(1), findOcc(2)], // Cumpleaños, Aniversario
    allow_photo: false,
  },
  
  // --- Complementos ---
  {
    id: 101,
    name: 'Peluche de Oso Clásico',
    slug: 'peluche-oso-clasico',
    code: 'COM-PEL-001',
    description: 'Un suave y tierno oso de peluche, el complemento perfecto para cualquier arreglo floral.',
    price: 350,
    sale_price: null,
    stock: 30,
    has_variants: false,
    status: 'publicado',
    category: findCat(11), // Peluches
    image: 'images/products/101/main.webp',
    images: [
        { id: 1011, src: 'images/products/101/main.webp', alt: 'Peluche de Oso Clásico', is_primary: true },
        { id: 1012, src: 'https://placehold.co/600x600/a16207/ffffff?text=Detalle', alt: 'Detalle del peluche', is_primary: false },
        { id: 1013, src: 'https://placehold.co/600x600/854d0e/ffffff?text=Textura', alt: 'Textura del peluche', is_primary: false },
    ],
    variants: [], tags: [], occasions: [], allow_photo: false,
  },
  {
    id: 102,
    name: 'Globo "Te Quiero"',
    slug: 'globo-te-quiero',
    code: 'COM-GLO-001',
    description: 'Globo metálico de 18 pulgadas con la frase "Te Quiero".',
    price: 150,
    sale_price: null,
    stock: 50,
    has_variants: false,
    status: 'publicado',
    category: findCat(12), // Globos
    image: 'images/products/102/main.webp',
    images: [
        { id: 1021, src: 'images/products/102/main.webp', alt: 'Globo Te Quiero', is_primary: true },
        { id: 1022, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Flotando', alt: 'Globo flotando', is_primary: false },
        { id: 1023, src: 'https://placehold.co/600x600/dc2626/ffffff?text=Brillo', alt: 'Brillo del globo', is_primary: false },
    ],
    variants: [], tags: [], occasions: [], allow_photo: false,
  },
].map(p => ({ ...p, is_deleted: false, created_at: new Date(), updated_at: new Date() } as any));


export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
}

// TODO: This can be removed if the types are imported from definitions
export type { Address, Product, ProductCategory, ProductVariant };
