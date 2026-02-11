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
      { id: 21, src: 'https://placehold.co/600x600/f59e0b/ffffff?text=Sol+Radiante+1', alt: 'Arreglo de Girasoles Sol Radiante', is_primary: true },
      { id: 22, src: 'https://placehold.co/600x600/fbbf24/ffffff?text=Sol+Radiante+2', alt: 'Detalle de un girasol', is_primary: false },
      { id: 23, src: 'https://placehold.co/600x600/fde68a/4d2c0b?text=Sol+Radiante+3', alt: 'Vista lateral del arreglo', is_primary: false }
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
      { id: 31, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Corazón+Rosas+1', alt: 'Caja de Lujo Corazón de Rosas Rojas', is_primary: true },
      { id: 32, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Corazón+Rosas+2', alt: 'Detalle de la caja', is_primary: false },
      { id: 33, src: 'https://placehold.co/600x600/7f1d1d/ffffff?text=Corazón+Rosas+3', alt: 'Vista cenital de la caja', is_primary: false },
    ],
    variants: [
      { id: 1, product_id: 3, name: 'Rosas Rojas', price: 1200, stock: 5, code: 'ARR-ROS-005-R',
        images: [
          { id: 311, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Rojas+1', alt: 'Caja con rosas rojas', is_primary: true },
          { id: 312, src: 'https://placehold.co/600x600/dc2626/ffffff?text=Rojas+2', alt: 'Caja cerrada con rosas rojas', is_primary: false },
          { id: 313, src: 'https://placehold.co/600x600/f87171/ffffff?text=Rojas+3', alt: 'Detalle de las rosas rojas en la caja', is_primary: false },
        ]
      },
      { id: 2, product_id: 3, name: 'Rosas Rosas', price: 1150, stock: 3, code: 'ARR-ROS-005-P',
        images: [
          { id: 321, src: 'https://placehold.co/600x600/f472b6/ffffff?text=Rosas+1', alt: 'Caja con rosas rosas', is_primary: true },
          { id: 322, src: 'https://placehold.co/600x600/ec4899/ffffff?text=Rosas+2', alt: 'Vista superior de la caja con rosas rosas', is_primary: false },
          { id: 323, src: 'https://placehold.co/600x600/f9a8d4/ffffff?text=Rosas+3', alt: 'Lazo de la caja', is_primary: false },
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
      { id: 11, src: 'https://placehold.co/600x600/dc2626/ffffff?text=12+Rosas+1', alt: 'Ramo de 12 Rosas Rojas', is_primary: true },
      { id: 12, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=12+Rosas+2', alt: 'Detalle de las rosas', is_primary: false },
      { id: 13, src: 'https://placehold.co/600x600/f87171/ffffff?text=12+Rosas+3', alt: 'Detalle de la envoltura del ramo', is_primary: false },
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
        { id: 51, src: 'https://placehold.co/600x600/34d399/ffffff?text=Primaveral+1', alt: 'Ramo Primaveral', is_primary: true },
        { id: 52, src: 'https://placehold.co/600x600/6ee7b7/000000?text=Primaveral+2', alt: 'Detalle de lilis en el ramo', is_primary: false },
        { id: 53, src: 'https://placehold.co/600x600/a7f3d0/000000?text=Primaveral+3', alt: 'Variedad de colores del ramo', is_primary: false },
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
      { id: 41, src: 'https://placehold.co/600x600/f5f5f5/333333?text=Orquídea+1', alt: 'Orquídea Phalaenopsis Blanca', is_primary: true },
      { id: 42, src: 'https://placehold.co/600x600/e5e5e5/333333?text=Orquídea+2', alt: 'Detalle de la flor de la orquídea', is_primary: false },
      { id: 43, src: 'https://placehold.co/600x600/d4d4d4/333333?text=Orquídea+3', alt: 'Maceta de cerámica de la orquídea', is_primary: false },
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
        { id: 61, src: 'https://placehold.co/600x600/4ade80/ffffff?text=Cuna+1', alt: 'Planta Cuna de Moisés', is_primary: true },
        { id: 62, src: 'https://placehold.co/600x600/22c55e/ffffff?text=Cuna+2', alt: 'Detalle de hoja de Cuna de Moisés', is_primary: false },
        { id: 63, src: 'https://placehold.co/600x600/16a34a/ffffff?text=Cuna+3', alt: 'Flor blanca de Cuna de Moisés', is_primary: false },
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
        { id: 71, src: 'https://placehold.co/600x600/a78bfa/ffffff?text=Paquete+1', alt: 'Paquete de Celebración', is_primary: true },
        { id: 72, src: 'https://placehold.co/600x600/8b5cf6/ffffff?text=Paquete+2', alt: 'Caja de chocolates del paquete', is_primary: false },
        { id: 73, src: 'https://placehold.co/600x600/7c3aed/ffffff?text=Paquete+3', alt: 'Ramo de flores del paquete', is_primary: false },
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
        { id: 1011, src: 'https://placehold.co/600x600/a16207/ffffff?text=Oso+1', alt: 'Peluche de Oso Clásico', is_primary: true },
        { id: 1012, src: 'https://placehold.co/600x600/854d0e/ffffff?text=Oso+2', alt: 'Detalle del peluche', is_primary: false },
        { id: 1013, src: 'https://placehold.co/600x600/ca8a04/ffffff?text=Oso+3', alt: 'Textura del peluche', is_primary: false },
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
        { id: 1021, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Globo+1', alt: 'Globo Te Quiero', is_primary: true },
        { id: 1022, src: 'https://placehold.co/600x600/dc2626/ffffff?text=Globo+2', alt: 'Globo flotando', is_primary: false },
        { id: 1023, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Globo+3', alt: 'Brillo del globo', is_primary: false },
    ],
    variants: [], tags: [], occasions: [], allow_photo: false,
  },
  
  // --- Nuevos Arreglos ---
  {
    id: 301, name: 'Arreglo "Cielo de Lilis"', slug: 'arreglo-cielo-lilis', code: 'ARR-LIL-001',
    description: 'Un elegante arreglo alto con lilis blancas y follaje fino, perfecto para expresar pureza y sofisticación.',
    price: 1300, stock: 10, category: findCat(1), status: 'publicado',
    tags: [findTag(4), findTag(7)], occasions: [findOcc(4), findOcc(6)],
    image: 'https://placehold.co/400x400/e0e7ff/4f46e5?text=Cielo+Lilis',
    images: [
      { id: 3011, src: 'https://placehold.co/600x600/e0e7ff/4f46e5?text=Lilis+1', alt: 'Arreglo Cielo de Lilis', is_primary: true },
      { id: 3012, src: 'https://placehold.co/600x600/c7d2fe/4338ca?text=Lilis+2', alt: 'Detalle de lili blanca', is_primary: false },
      { id: 3013, src: 'https://placehold.co/600x600/a5b4fc/5b21b6?text=Lilis+3', alt: 'Vista lateral del arreglo de lilis', is_primary: false }
    ], has_variants: false,
  },
  {
    id: 302, name: 'Canasta "Amanecer Campestre"', slug: 'canasta-amanecer-campestre', code: 'ARR-MIX-001',
    description: 'Una canasta rústica con una mezcla de flores silvestres, margaritas y verdes variados.',
    price: 850, stock: 15, category: findCat(1), status: 'publicado',
    tags: [findTag(6)], occasions: [findOcc(1), findOcc(5)],
    image: 'https://placehold.co/400x400/fef3c7/f59e0b?text=Campestre',
    images: [
        { id: 3021, src: 'https://placehold.co/600x600/fef3c7/f59e0b?text=Canasta+1', alt: 'Canasta Amanecer Campestre', is_primary: true },
        { id: 3022, src: 'https://placehold.co/600x600/fde68a/d97706?text=Canasta+2', alt: 'Detalle de flores silvestres', is_primary: false },
        { id: 3023, src: 'https://placehold.co/600x600/fef9c3/b45309?text=Canasta+3', alt: 'Vista superior de la canasta', is_primary: false },
    ], has_variants: false,
  },
  // --- Nuevos Ramos ---
  {
    id: 401, name: 'Ramo de 50 Rosas Rojas', slug: 'ramo-50-rosas-rojas', code: 'RAM-ROS-003',
    description: 'Un statement de amor definitivo. 50 rosas rojas de la más alta calidad, artísticamente dispuestas.',
    price: 2800, stock: 5, category: findCat(8), status: 'publicado',
    tags: [findTag(1), findTag(4)], occasions: [findOcc(2), findOcc(3), findOcc(7)],
    image: 'https://placehold.co/400x400/7f1d1d/ffffff?text=50+Rosas',
    images: [
        { id: 4011, src: 'https://placehold.co/600x600/7f1d1d/ffffff?text=50+Rosas+1', alt: 'Ramo de 50 Rosas Rojas', is_primary: true },
        { id: 4012, src: 'https://placehold.co/600x600/991b1b/ffffff?text=50+Rosas+2', alt: 'Ramo grande de rosas', is_primary: false },
        { id: 4013, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=50+Rosas+3', alt: 'Envoltura de lujo para 50 rosas', is_primary: false },
    ], has_variants: false,
  },
  {
    id: 402, name: 'Bouquet "Ternura"', slug: 'bouquet-ternura', code: 'RAM-MIX-003',
    description: 'Delicado bouquet en tonos pastel, con rosas, claveles y baby\'s breath.',
    price: 720, stock: 25, category: findCat(10), status: 'publicado',
    tags: [findTag(2), findTag(5)], occasions: [findOcc(5)],
    image: 'https://placehold.co/400x400/fce7f3/db2777?text=Ternura',
    images: [
        { id: 4021, src: 'https://placehold.co/600x600/fce7f3/db2777?text=Ternura+1', alt: 'Bouquet Ternura', is_primary: true },
        { id: 4022, src: 'https://placehold.co/600x600/fbcfe8/be185d?text=Ternura+2', alt: 'Flores en tonos pastel', is_primary: false },
        { id: 4023, src: 'https://placehold.co/600x600/f9a8d4/9d174d?text=Ternura+3', alt: 'Detalle del lazo del bouquet', is_primary: false },
    ], has_variants: false,
  },
  { id: 303, name: 'Arreglo Zen de Orquídeas', slug: 'arreglo-zen-orquideas', code: 'ARR-ORQ-002', price: 1100, stock: 8, category: findCat(1), status: 'publicado', tags: [findTag(4), findTag(5)], occasions: [findOcc(4)], image: 'https://placehold.co/400x400/d8b4fe/581c87?text=Zen', images: [{id:3031,src:'https://placehold.co/600x600/d8b4fe/581c87?text=Zen1',alt:'zen1',is_primary:true},{id:3032,src:'https://placehold.co/600x600/c084fc/581c87?text=Zen2',alt:'zen2',is_primary:false},{id:3033,src:'https://placehold.co/600x600/e9d5ff/581c87?text=Zen3',alt:'zen3',is_primary:false}], has_variants: false },
  { id: 304, name: 'Centro de Mesa Rústico', slug: 'centro-mesa-rustico', code: 'ARR-MIX-002', price: 900, stock: 12, category: findCat(1), status: 'publicado', tags: [findTag(6)], occasions: [], image: 'https://placehold.co/400x400/d4c2a7/5f4420?text=Rústico', images: [{id:3041,src:'https://placehold.co/600x600/d4c2a7/5f4420?text=Rústico1',alt:'r1',is_primary:true},{id:3042,src:'https://placehold.co/600x600/bfa983/5f4420?text=Rústico2',alt:'r2',is_primary:false},{id:3043,src:'https://placehold.co/600x600/e9dfc7/5f4420?text=Rústico3',alt:'r3',is_primary:false}], has_variants: false },
  { id: 305, name: 'Arreglo "Fuego Tropical"', slug: 'arreglo-fuego-tropical', code: 'ARR-TRO-001', price: 1400, stock: 7, category: findCat(1), status: 'publicado', tags: [findTag(2), findTag(5)], occasions: [findOcc(1)], image: 'https://placehold.co/400x400/fb923c/8c2d0d?text=Tropical', images: [{id:3051,src:'https://placehold.co/600x600/fb923c/8c2d0d?text=Tropical1',alt:'t1',is_primary:true},{id:3052,src:'https://placehold.co/600x600/fdba74/8c2d0d?text=Tropical2',alt:'t2',is_primary:false},{id:3053,src:'https://placehold.co/600x600/fed7aa/8c2d0d?text=Tropical3',alt:'t3',is_primary:false}], has_variants: false },
  { id: 403, name: 'Ramo de 100 Rosas', slug: 'ramo-100-rosas', code: 'RAM-ROS-004', price: 4500, stock: 3, category: findCat(8), status: 'publicado', tags: [findTag(1), findTag(4)], occasions: [findOcc(2), findOcc(7)], image: 'https://placehold.co/400x400/be123c/ffffff?text=100+Rosas', images: [{id:4031,src:'https://placehold.co/600x600/be123c/ffffff?text=100R1',alt:'100r1',is_primary:true},{id:4032,src:'https://placehold.co/600x600/9f1239/ffffff?text=100R2',alt:'100r2',is_primary:false},{id:4033,src:'https://placehold.co/600x600/fecdd3/881337?text=100R3',alt:'100r3',is_primary:false}], has_variants: false },
  { id: 404, name: 'Bouquet Silvestre', slug: 'bouquet-silvestre', code: 'RAM-MIX-004', price: 680, stock: 22, category: findCat(10), status: 'publicado', tags: [findTag(6)], occasions: [], image: 'https://placehold.co/400x400/a3e635/1a2e05?text=Silvestre', images: [{id:4041,src:'https://placehold.co/600x600/a3e635/1a2e05?text=S1',alt:'s1',is_primary:true},{id:4042,src:'https://placehold.co/600x600/84cc16/1a2e05?text=S2',alt:'s2',is_primary:false},{id:4043,src:'https://placehold.co/600x600/bef264/1a2e05?text=S3',alt:'s3',is_primary:false}], has_variants: false },
].map(p => ({ ...p, is_deleted: false, created_at: new Date(), updated_at: new Date() } as any));

allProducts.push(
  ...[
    { id: 306, name: 'Arreglo Minimalista', slug: 'arreglo-minimalista', code: 'ARR-MIN-001', price: 950, stock: 15, category: findCat(1), status: 'publicado', tags: [findTag(5)], occasions: [], image: 'https://placehold.co/400x400/cbd5e1/020617?text=Minimal', images: [{id:3061,src:'https://placehold.co/600x600/cbd5e1/020617?text=M1',alt:'m1',is_primary:true},{id:3062,src:'https://placehold.co/600x600/e2e8f0/020617?text=M2',alt:'m2',is_primary:false},{id:3063,src:'https://placehold.co/600x600/f1f5f9/020617?text=M3',alt:'m3',is_primary:false}], has_variants: false },
    { id: 307, name: 'Arreglo de Tulipanes Rojos', slug: 'arreglo-tulipanes-rojos', code: 'ARR-TUL-001', price: 1250, stock: 9, category: findCat(1), status: 'publicado', tags: [findTag(4), findTag(7)], occasions: [findOcc(3), findOcc(7)], image: 'https://placehold.co/400x400/ef4444/ffffff?text=Tulipán', images: [{id:3071,src:'https://placehold.co/600x600/ef4444/ffffff?text=T1',alt:'t1',is_primary:true},{id:3072,src:'https://placehold.co/600x600/dc2626/ffffff?text=T2',alt:'t2',is_primary:false},{id:3073,src:'https://placehold.co/600x600/b91c1c/ffffff?text=T3',alt:'t3',is_primary:false}], has_variants: false },
    { id: 308, name: 'Caja Redonda de Rosas', slug: 'caja-redonda-rosas', code: 'ARR-ROS-006', price: 1100, stock: 11, category: findCat(6), status: 'publicado', tags: [findTag(1), findTag(5)], occasions: [findOcc(1), findOcc(2)], image: 'https://placehold.co/400x400/fda4af/4c0519?text=Caja+Redonda', images: [{id:3081,src:'https://placehold.co/600x600/fda4af/4c0519?text=CR1',alt:'cr1',is_primary:true},{id:3082,src:'https://placehold.co/600x600/fb7185/4c0519?text=CR2',alt:'cr2',is_primary:false},{id:3083,src:'https://placehold.co/600x600/fecdd3/4c0519?text=CR3',alt:'cr3',is_primary:false}], has_variants: false },
    { id: 405, name: 'Ramo de Girasoles', slug: 'ramo-girasoles', code: 'RAM-GIR-001', price: 600, stock: 30, category: findCat(2), status: 'publicado', tags: [findTag(1)], occasions: [findOcc(1)], image: 'https://placehold.co/400x400/facc15/1c1917?text=Girasol', images: [{id:4051,src:'https://placehold.co/600x600/facc15/1c1917?text=G1',alt:'g1',is_primary:true},{id:4052,src:'https://placehold.co/600x600/fde047/1c1917?text=G2',alt:'g2',is_primary:false},{id:4053,src:'https://placehold.co/600x600/fef08a/1c1917?text=G3',alt:'g3',is_primary:false}], has_variants: false },
    { id: 406, name: 'Ramo "Cielo Azul"', slug: 'ramo-cielo-azul', code: 'RAM-MIX-005', price: 780, stock: 18, category: findCat(10), status: 'publicado', tags: [findTag(2)], occasions: [findOcc(5)], image: 'https://placehold.co/400x400/93c5fd/0c4a6e?text=Cielo+Azul', images: [{id:4061,src:'https://placehold.co/600x600/93c5fd/0c4a6e?text=CA1',alt:'ca1',is_primary:true},{id:4062,src:'https://placehold.co/600x600/60a5fa/0c4a6e?text=CA2',alt:'ca2',is_primary:false},{id:4063,src:'https://placehold.co/600x600/bfdbfe/0c4a6e?text=CA3',alt:'ca3',is_primary:false}], has_variants: false },
    { id: 407, name: 'Ramo de 18 Rosas Rosas', slug: 'ramo-18-rosas-rosas', code: 'RAM-ROS-005', price: 1100, stock: 14, category: findCat(8), status: 'publicado', tags: [findTag(7)], occasions: [findOcc(1), findOcc(3)], image: 'https://placehold.co/400x400/f9a8d4/831843?text=18+Rosas', images: [{id:4071,src:'https://placehold.co/600x600/f9a8d4/831843?text=18R1',alt:'18r1',is_primary:true},{id:4072,src:'https://placehold.co/600x600/f472b6/831843?text=18R2',alt:'18r2',is_primary:false},{id:4073,src:'https://placehold.co/600x600/fbcfe8/831843?text=18R3',alt:'18r3',is_primary:false}], has_variants: false },
    { id: 501, name: 'Chocolates Ferrero Rocher T16', slug: 'chocolates-ferrero-rocher-t16', code: 'COM-CHO-001', description: 'Caja con 16 deliciosas avellanas cubiertas de chocolate.', price: 250, stock: 40, category: findCat(13), image: 'https://placehold.co/400x400/854d0e/ffffff?text=Ferrero', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5011, src: 'https://placehold.co/600x600/854d0e/ffffff?text=Ferrero1', alt: 'Ferrero Rocher T16', is_primary: true}, {id: 5012, src: 'https://placehold.co/600x600/a16207/ffffff?text=Ferrero2', alt: 'Ferrero Rocher T16', is_primary: false}, {id: 5013, src: 'https://placehold.co/600x600/ca8a04/ffffff?text=Ferrero3', alt: 'Ferrero Rocher T16', is_primary: false}] },
    { id: 502, name: 'Caja de Trufas Lindt Lindor', slug: 'trufas-lindt-lindor', code: 'COM-CHO-002', description: 'Surtido de irresistibles trufas de chocolate suizo con relleno suave.', price: 320, stock: 30, category: findCat(13), image: 'https://placehold.co/400x400/b91c1c/ffffff?text=Lindt', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5021, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Lindt1', alt: 'Trufas Lindt', is_primary: true}, {id: 5022, src: 'https://placehold.co/600x600/991b1b/ffffff?text=Lindt2', alt: 'Trufas Lindt', is_primary: false}, {id: 5023, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Lindt3', alt: 'Trufas Lindt', is_primary: false}] },
    { id: 503, name: 'Bolsa de Kisses de Hershey\'s', slug: 'hersheys-kisses', code: 'COM-CHO-003', description: 'Clásicos chocolates con leche en su icónica forma de gota.', price: 180, stock: 50, category: findCat(13), image: 'https://placehold.co/400x400/9ca3af/ffffff?text=Kisses', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5031, src: 'https://placehold.co/600x600/9ca3af/ffffff?text=Kisses1', alt: 'Kisses', is_primary: true}, {id: 5032, src: 'https://placehold.co/600x600/6b7280/ffffff?text=Kisses2', alt: 'Kisses', is_primary: false}, {id: 5033, src: 'https://placehold.co/600x600/d1d5db/ffffff?text=Kisses3', alt: 'Kisses', is_primary: false}] },
    { id: 504, name: 'M&M\'s Bowl de Chocolate', slug: 'mms-bowl', code: 'COM-CHO-004', description: 'Divertido y colorido bowl lleno de M&M\'s de chocolate con leche.', price: 220, stock: 25, category: findCat(13), image: 'https://placehold.co/400x400/f59e0b/ffffff?text=M%26Ms', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5041, src: 'https://placehold.co/600x600/f59e0b/ffffff?text=MMs1', alt: 'M&Ms', is_primary: true}, {id: 5042, src: 'https://placehold.co/600x600/d97706/ffffff?text=MMs2', alt: 'M&Ms', is_primary: false}, {id: 5043, src: 'https://placehold.co/600x600/fbbf24/ffffff?text=MMs3', alt: 'M&Ms', is_primary: false}] },
    { id: 505, name: 'Conejo de Chocolate Turín', slug: 'conejo-turin', code: 'COM-CHO-005', description: 'El clásico conejo de chocolate con leche que a todos les encanta.', price: 150, stock: 35, category: findCat(13), image: 'https://placehold.co/400x400/78350f/ffffff?text=Turín', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5051, src: 'https://placehold.co/600x600/78350f/ffffff?text=Turin1', alt: 'Conejo Turín', is_primary: true}, {id: 5052, src: 'https://placehold.co/600x600/92400e/ffffff?text=Turin2', alt: 'Conejo Turín', is_primary: false}, {id: 5053, src: 'https://placehold.co/600x600/b45309/ffffff?text=Turin3', alt: 'Conejo Turín', is_primary: false}] },
    { id: 506, name: 'Stitch de Peluche Mediano', slug: 'peluche-stitch', code: 'COM-PEL-002', description: 'Adorable peluche del personaje Stitch, ideal para fans de Lilo & Stitch.', price: 450, stock: 20, category: findCat(11), image: 'https://placehold.co/400x400/3b82f6/ffffff?text=Stitch', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5061, src: 'https://placehold.co/600x600/3b82f6/ffffff?text=Stitch1', alt: 'Stitch', is_primary: true}, {id: 5062, src: 'https://placehold.co/600x600/2563eb/ffffff?text=Stitch2', alt: 'Stitch', is_primary: false}, {id: 5063, src: 'https://placehold.co/600x600/60a5fa/ffffff?text=Stitch3', alt: 'Stitch', is_primary: false}] },
    { id: 507, name: 'Elefante de Peluche con Corazón', slug: 'peluche-elefante', code: 'COM-PEL-003', description: 'Tierno elefante de peluche sosteniendo un corazón, perfecto para regalar.', price: 400, stock: 25, category: findCat(11), image: 'https://placehold.co/400x400/a8a29e/ffffff?text=Elefante', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5071, src: 'https://placehold.co/600x600/a8a29e/ffffff?text=Elefante1', alt: 'Elefante', is_primary: true}, {id: 5072, src: 'https://placehold.co/600x600/78716c/ffffff?text=Elefante2', alt: 'Elefante', is_primary: false}, {id: 5073, src: 'https://placehold.co/600x600/d6d3d1/ffffff?text=Elefante3', alt: 'Elefante', is_primary: false}] },
    { id: 508, name: 'Dinosaurio T-Rex de Peluche', slug: 'peluche-dino', code: 'COM-PEL-004', description: 'Divertido y suave dinosaurio T-Rex de peluche para los pequeños aventureros.', price: 380, stock: 18, category: findCat(11), image: 'https://placehold.co/400x400/16a34a/ffffff?text=Dino', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5081, src: 'https://placehold.co/600x600/16a34a/ffffff?text=Dino1', alt: 'Dino', is_primary: true}, {id: 5082, src: 'https://placehold.co/600x600/15803d/ffffff?text=Dino2', alt: 'Dino', is_primary: false}, {id: 5083, src: 'https://placehold.co/600x600/4ade80/ffffff?text=Dino3', alt: 'Dino', is_primary: false}] },
    { id: 509, name: 'Gato de Peluche Siamese', slug: 'peluche-gato', code: 'COM-PEL-005', description: 'Elegante y adorable gato siamese de peluche con ojos azules.', price: 420, stock: 22, category: findCat(11), image: 'https://placehold.co/400x400/d1d5db/000000?text=Gato', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5091, src: 'https://placehold.co/600x600/d1d5db/000000?text=Gato1', alt: 'Gato', is_primary: true}, {id: 5092, src: 'https://placehold.co/600x600/9ca3af/000000?text=Gato2', alt: 'Gato', is_primary: false}, {id: 5093, src: 'https://placehold.co/600x600/e5e7eb/000000?text=Gato3', alt: 'Gato', is_primary: false}] },
    { id: 510, name: 'Globo Gigante "Feliz Cumpleaños"', slug: 'globo-feliz-cumpleanos', code: 'COM-GLO-002', description: 'Gran globo metálico con mensaje de "Feliz Cumpleaños" para una gran celebración.', price: 200, stock: 40, category: findCat(12), image: 'https://placehold.co/400x400/facc15/000000?text=Happy+Bday', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5101, src: 'https://placehold.co/600x600/facc15/000000?text=HB1', alt: 'HB', is_primary: true}, {id: 5102, src: 'https://placehold.co/600x600/fde047/000000?text=HB2', alt: 'HB', is_primary: false}, {id: 5103, src: 'https://placehold.co/600x600/fef08a/000000?text=HB3', alt: 'HB', is_primary: false}] },
    { id: 511, name: 'Globo "Feliz Aniversario"', slug: 'globo-feliz-aniversario', code: 'COM-GLO-003', description: 'Elegante globo para celebrar un aniversario especial.', price: 180, stock: 35, category: findCat(12), image: 'https://placehold.co/400x400/b91c1c/ffffff?text=Aniv', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5111, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Aniv1', alt: 'Aniv', is_primary: true}, {id: 5112, src: 'https://placehold.co/600x600/991b1b/ffffff?text=Aniv2', alt: 'Aniv', is_primary: false}, {id: 5113, src: 'https://placehold.co/600x600/ef4444/ffffff?text=Aniv3', alt: 'Aniv', is_primary: false}] },
    { id: 512, name: 'Set de Globos de Corazón', slug: 'globos-corazon', code: 'COM-GLO-004', description: 'Set de 5 globos metálicos en forma de corazón en tonos rojos y rosas.', price: 250, stock: 30, category: findCat(12), image: 'https://placehold.co/400x400/f472b6/ffffff?text=Corazones', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5121, src: 'https://placehold.co/600x600/f472b6/ffffff?text=Corazones1', alt: 'Corazones', is_primary: true}, {id: 5122, src: 'https://placehold.co/600x600/ec4899/ffffff?text=Corazones2', alt: 'Corazones', is_primary: false}, {id: 5123, src: 'https://placehold.co/600x600/f9a8d4/ffffff?text=Corazones3', alt: 'Corazones', is_primary: false}] },
    { id: 513, name: 'Globo de Personaje Infantil', slug: 'globo-personaje', code: 'COM-GLO-005', description: 'Globo de helio con forma de personaje popular (modelo puede variar).', price: 160, stock: 45, category: findCat(12), image: 'https://placehold.co/400x400/38bdf8/ffffff?text=Personaje', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5131, src: 'https://placehold.co/600x600/38bdf8/ffffff?text=Personaje1', alt: 'Personaje', is_primary: true}, {id: 5132, src: 'https://placehold.co/600x600/0ea5e9/ffffff?text=Personaje2', alt: 'Personaje', is_primary: false}, {id: 5133, src: 'https://placehold.co/600x600/7dd3fc/ffffff?text=Personaje3', alt: 'Personaje', is_primary: false}] },
    { id: 514, name: 'Vino Tinto Concha y Toro Reservado', slug: 'vino-concha-y-toro', code: 'COM-VIN-001', description: 'Vino tinto Cabernet Sauvignon, un clásico chileno para acompañar tu regalo.', price: 350, stock: 15, category: findCat(14), image: 'https://placehold.co/400x400/7f1d1d/ffffff?text=Vino+Tinto', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5141, src: 'https://placehold.co/600x600/7f1d1d/ffffff?text=Vino1', alt: 'Vino Tinto', is_primary: true}, {id: 5142, src: 'https://placehold.co/600x600/991b1b/ffffff?text=Vino2', alt: 'Vino Tinto', is_primary: false}, {id: 5143, src: 'https://placehold.co/600x600/b91c1c/ffffff?text=Vino3', alt: 'Vino Tinto', is_primary: false}] },
    { id: 515, name: 'Vino Blanco Casillero del Diablo', slug: 'vino-casillero-diablo', code: 'COM-VIN-002', description: 'Fresco y frutal vino blanco Sauvignon Blanc, ideal para una tarde soleada.', price: 320, stock: 18, category: findCat(14), image: 'https://placehold.co/400x400/fefce8/ca8a04?text=Vino+Blanco', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5151, src: 'https://placehold.co/600x600/fefce8/ca8a04?text=VinoB1', alt: 'Vino Blanco', is_primary: true}, {id: 5152, src: 'https://placehold.co/600x600/fef9c3/ca8a04?text=VinoB2', alt: 'Vino Blanco', is_primary: false}, {id: 5153, src: 'https://placehold.co/600x600/fef08a/ca8a04?text=VinoB3', alt: 'Vino Blanco', is_primary: false}] },
    { id: 516, name: 'Tequila Don Julio 70', slug: 'tequila-don-julio-70', code: 'COM-TEQ-001', description: 'Tequila Añejo Cristalino, suave y de gran calidad. Hecho en Jalisco.', price: 950, stock: 10, category: findCat(14), image: 'https://placehold.co/400x400/e0e7ff/1e3a8a?text=DJ70', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5161, src: 'https://placehold.co/600x600/e0e7ff/1e3a8a?text=DJ701', alt: 'DJ70', is_primary: true}, {id: 5162, src: 'https://placehold.co/600x600/c7d2fe/1e3a8a?text=DJ702', alt: 'DJ70', is_primary: false}, {id: 5163, src: 'https://placehold.co/600x600/bfdbfe/1e3a8a?text=DJ703', alt: 'DJ70', is_primary: false}] },
    { id: 517, name: 'Whisky Johnnie Walker Black Label', slug: 'whisky-black-label', code: 'COM-WHI-001', description: 'Un ícono del whisky escocés, perfecto para un regalo elegante.', price: 850, stock: 12, category: findCat(14), image: 'https://placehold.co/400x400/171717/f59e0b?text=Black+Label', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5171, src: 'https://placehold.co/600x600/171717/f59e0b?text=BL1', alt: 'Black Label', is_primary: true}, {id: 5172, src: 'https://placehold.co/600x600/000000/f59e0b?text=BL2', alt: 'Black Label', is_primary: false}, {id: 5173, src: 'https://placehold.co/600x600/262626/f59e0b?text=BL3', alt: 'Black Label', is_primary: false}] },
    { id: 518, name: 'Champagne Moët & Chandon Brut', slug: 'champagne-moet', code: 'COM-CHA-001', description: 'Para celebraciones verdaderamente especiales, una botella de Moët & Chandon Brut Impérial.', price: 1500, stock: 8, category: findCat(14), image: 'https://placehold.co/400x400/ca8a04/000000?text=Moët', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id: 5181, src: 'https://placehold.co/600x600/ca8a04/000000?text=Moet1', alt: 'Moet', is_primary: true}, {id: 5182, src: 'https://placehold.co/600x600/b45309/000000?text=Moet2', alt: 'Moet', is_primary: false}, {id: 5183, src: 'https://placehold.co/600x600/f59e0b/000000?text=Moet3', alt: 'Moet', is_primary: false}] },
    { id: 519, name: 'Arreglo 24 Rosas y Lilis', slug: 'arreglo-rosas-lilis', code: 'ARR-ROS-007', description: 'Combinación clásica y elegante de 24 rosas rojas y lilis blancas en jarrón de cristal.', price: 1600, stock: 10, category: findCat(6), image: 'https://placehold.co/400x400/f87171/ffffff?text=Rosas+Lilis', has_variants: false, status: 'publicado', tags: [findTag(4)], occasions: [findOcc(2), findOcc(3)], images: [{id:5191, src:'https://placehold.co/600x600/f87171/ffffff?text=RL1', alt:'rl1', is_primary: true}, {id:5192, src:'https://placehold.co/600x600/ef4444/ffffff?text=RL2', alt:'rl2', is_primary: false}, {id:5193, src:'https://placehold.co/600x600/dc2626/ffffff?text=RL3', alt:'rl3', is_primary: false}] },
    { id: 520, name: 'Cubo con Rosas Bicolor', slug: 'cubo-rosas-bicolor', code: 'ARR-ROS-008', description: 'Moderno arreglo en cubo de cristal con rosas en dos tonos complementarios.', price: 950, stock: 15, category: findCat(6), image: 'https://placehold.co/400x400/fb7185/ffffff?text=Cubo+Rosas', has_variants: false, status: 'publicado', tags: [findTag(5)], occasions: [findOcc(1)], images: [{id:5201, src:'https://placehold.co/600x600/fb7185/ffffff?text=CRB1', alt:'crb1', is_primary: true}, {id:5202, src:'https://placehold.co/600x600/f472b6/ffffff?text=CRB2', alt:'crb2', is_primary: false}, {id:5203, src:'https://placehold.co/600x600/ec4899/ffffff?text=CRB3', alt:'crb3', is_primary: false}] },
    { id: 521, name: 'Arreglo Alto de Rosas Blancas', slug: 'arreglo-rosas-blancas', code: 'ARR-ROS-009', description: 'Imponente arreglo alto de rosas blancas, ideal para eventos y condolencias.', price: 1800, stock: 7, category: findCat(6), image: 'https://placehold.co/400x400/f1f5f9/000000?text=Rosas+Blancas', has_variants: false, status: 'publicado', tags: [findTag(4)], occasions: [findOcc(6)], images: [{id:5211, src:'https://placehold.co/600x600/f1f5f9/000000?text=RB1', alt:'rb1', is_primary: true}, {id:5212, src:'https://placehold.co/600x600/e2e8f0/000000?text=RB2', alt:'rb2', is_primary: false}, {id:5213, src:'https://placehold.co/600x600/cbd5e1/000000?text=RB3', alt:'rb3', is_primary: false}] },
    { id: 522, name: 'Canasta de Rosas y Frutas', slug: 'canasta-rosas-frutas', code: 'ARR-ROS-010', description: 'Hermosa canasta que combina la belleza de las rosas con frutas frescas de temporada.', price: 1300, stock: 12, category: findCat(6), image: 'https://placehold.co/400x400/ec4899/ffffff?text=Rosas+Frutas', has_variants: false, status: 'publicado', tags: [findTag(6)], occasions: [], images: [{id:5221, src:'https://placehold.co/600x600/ec4899/ffffff?text=RF1', alt:'rf1', is_primary: true}, {id:5222, src:'https://placehold.co/600x600/db2777/ffffff?text=RF2', alt:'rf2', is_primary: false}, {id:5223, src:'https://placehold.co/600x600/be185d/ffffff?text=RF3', alt:'rf3', is_primary: false}] },
    { id: 523, name: 'Jarrón Alto con Girasoles', slug: 'jarron-girasoles', code: 'ARR-GIR-002', description: 'Espectacular jarrón alto con 10 girasoles y follaje exótico.', price: 1100, stock: 10, category: findCat(7), image: 'https://placehold.co/400x400/f59e0b/000000?text=Jarrón+Girasol', has_variants: false, status: 'publicado', tags: [findTag(4)], occasions: [], images: [{id:5231, src:'https://placehold.co/600x600/f59e0b/000000?text=JG1', alt:'jg1', is_primary: true}, {id:5232, src:'https://placehold.co/600x600/d97706/000000?text=JG2', alt:'jg2', is_primary: false}, {id:5233, src:'https://placehold.co/600x600/b45309/000000?text=JG3', alt:'jg3', is_primary: false}] },
    { id: 524, name: 'Caja con Girasoles y Gerberas', slug: 'caja-girasoles-gerberas', code: 'ARR-GIR-003', description: 'Caja de madera rústica con una alegre combinación de girasoles y gerberas de colores.', price: 850, stock: 14, category: findCat(7), image: 'https://placehold.co/400x400/fbbf24/000000?text=Girasol+Gerbera', has_variants: false, status: 'publicado', tags: [findTag(6)], occasions: [findOcc(1)], images: [{id:5241, src:'https://placehold.co/600x600/fbbf24/000000?text=GG1', alt:'gg1', is_primary: true}, {id:5242, src:'https://placehold.co/600x600/facc15/000000?text=GG2', alt:'gg2', is_primary: false}, {id:5243, src:'https://placehold.co/600x600/fde047/000000?text=GG3', alt:'gg3', is_primary: false}] },
    { id: 525, name: 'Arreglo de 3 Girasoles', slug: 'arreglo-3-girasoles', code: 'ARR-GIR-004', description: 'Un detalle sencillo pero encantador: tres girasoles en una pequeña base.', price: 450, stock: 25, category: findCat(7), image: 'https://placehold.co/400x400/fcd34d/000000?text=3+Girasoles', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id:5251, src:'https://placehold.co/600x600/fcd34d/000000?text=3G1', alt:'3g1', is_primary: true}, {id:5252, src:'https://placehold.co/600x600/fef08a/000000?text=3G2', alt:'3g2', is_primary: false}, {id:5253, src:'https://placehold.co/600x600/fef9c3/000000?text=3G3', alt:'3g3', is_primary: false}] },
    { id: 526, name: 'Girasoles y Rosas Amarillas', slug: 'arreglo-girasoles-rosas', code: 'ARR-GIR-005', description: 'Una combinación solar de girasoles y rosas amarillas para iluminar el día.', price: 980, stock: 12, category: findCat(7), image: 'https://placehold.co/400x400/fde047/000000?text=Girasol+Rosa', has_variants: false, status: 'publicado', tags: [], occasions: [], images: [{id:5261, src:'https://placehold.co/600x600/fde047/000000?text=GR1', alt:'gr1', is_primary: true}, {id:5262, src:'https://placehold.co/600x600/facc15/000000?text=GR2', alt:'gr2', is_primary: false}, {id:5263, src:'https://placehold.co/600x600/eab308/000000?text=GR3', alt:'gr3', is_primary: false}] },
    { id: 527, name: 'Ramo de 36 Rosas Rojas', slug: 'ramo-36-rosas-rojas', code: 'RAM-ROS-006', description: 'Un ramo impresionante y voluminoso de 36 rosas rojas para una gran declaración.', price: 2100, stock: 8, category: findCat(8), image: 'https://placehold.co/400x400/9f1239/ffffff?text=36+Rosas', has_variants: false, status: 'publicado', tags: [findTag(4)], occasions: [findOcc(2), findOcc(7)], images: [{id:5271, src:'https://placehold.co/600x600/9f1239/ffffff?text=36R1', alt:'36r1', is_primary: true}, {id:5272, src:'https://placehold.co/600x600/881337/ffffff?text=36R2', alt:'36r2', is_primary: false}, {id:5273, src:'https://placehold.co/600x600/be123c/ffffff?text=36R3', alt:'36r3', is_primary: false}] },
    { id: 528, name: 'Ramo de Rosas y Astromelias', slug: 'ramo-rosas-astromelias', code: 'RAM-ROS-007', description: 'Una combinación duradera y bella de rosas y astromelias en tonos complementarios.', price: 820, stock: 20, category: findCat(8), image: 'https://placehold.co/400x400/f9a8d4/831843?text=Rosa+Astro', has_variants: false, status: 'publicado', tags: [], occasions: [findOcc(1)], images: [{id:5281, src:'https://placehold.co/600x600/f9a8d4/831843?text=RA1', alt:'ra1', is_primary: true}, {id:5282, src:'https://placehold.co/600x600/f472b6/831843?text=RA2', alt:'ra2', is_primary: false}, {id:5283, src:'https://placehold.co/600x600/ec4899/831843?text=RA3', alt:'ra3', is_primary: false}] },
    { id: 529, name: 'Ramo de Tulipanes Blancos', slug: 'ramo-tulipanes-blancos', code: 'RAM-TUL-002', description: 'La pureza y elegancia de 10 tulipanes blancos.', price: 980, stock: 15, category: findCat(9), image: 'https://placehold.co/400x400/f1f5f9/000000?text=Tulipán+Blanco', has_variants: false, status: 'publicado', tags: [findTag(4)], occasions: [findOcc(6)], images: [{id:5291, src:'https://placehold.co/600x600/f1f5f9/000000?text=TB1', alt:'tb1', is_primary: true}, {id:5292, src:'https://placehold.co/600x600/e2e8f0/000000?text=TB2', alt:'tb2', is_primary: false}, {id:5293, src:'https://placehold.co/600x600/cbd5e1/000000?text=TB3', alt:'tb3', is_primary: false}] },
    { id: 530, name: 'Ramo de Tulipanes Amarillos', slug: 'ramo-tulipanes-amarillos', code: 'RAM-TUL-003', description: 'Un rayo de sol con 10 vibrantes tulipanes amarillos.', price: 900, stock: 18, category: findCat(9), image: 'https://placehold.co/400x400/fde047/000000?text=Tulipán+Amarillo', has_variants: false, status: 'publicado', tags: [], occasions: [findOcc(1)], images: [{id:5301, src:'https://placehold.co/600x600/fde047/000000?text=TA1', alt:'ta1', is_primary: true}, {id:5302, src:'https://placehold.co/600x600/facc15/000000?text=TA2', alt:'ta2', is_primary: false}, {id:5303, src:'https://placehold.co/600x600/eab308/000000?text=TA3', alt:'ta3', is_primary: false}] },
    { id: 531, name: 'Ramo de 20 Tulipanes Mixtos', slug: 'ramo-20-tulipanes-mixtos', code: 'RAM-TUL-004', description: 'Un ramo grande y colorido con 20 tulipanes de diversos colores.', price: 1800, stock: 10, category: findCat(9), image: 'https://placehold.co/400x400/a78bfa/ffffff?text=Tulipán+Mixto', has_variants: false, status: 'publicado', tags: [findTag(1)], occasions: [], images: [{id:5311, src:'https://placehold.co/600x600/a78bfa/ffffff?text=TM1', alt:'tm1', is_primary: true}, {id:5312, src:'https://placehold.co/600x600/8b5cf6/ffffff?text=TM2', alt:'tm2', is_primary: false}, {id:5313, src:'https://placehold.co/600x600/7c3aed/ffffff?text=TM3', alt:'tm3', is_primary: false}] },
    { id: 532, name: 'Ramo de Tulipanes Morados', slug: 'ramo-tulipanes-morados', code: 'RAM-TUL-005', description: 'La realeza y el misterio en 10 tulipanes morados intensos.', price: 1000, stock: 12, category: findCat(9), image: 'https://placehold.co/400x400/7e22ce/ffffff?text=Tulipán+Morado', has_variants: false, status: 'publicado', tags: [findTag(4)], occasions: [], images: [{id:5321, src:'https://placehold.co/600x600/7e22ce/ffffff?text=TMo1', alt:'tmo1', is_primary: true}, {id:5322, src:'https://placehold.co/600x600/9333ea/ffffff?text=TMo2', alt:'tmo2', is_primary: false}, {id:5323, src:'https://placehold.co/600x600/a855f7/ffffff?text=TMo3', alt:'tmo3', is_primary: false}] },
    { id: 533, name: 'Arreglo Vibrante de Gerberas', slug: 'arreglo-gerberas-vibrante', code: 'ARR-GER-001', description: 'Un arreglo lleno de vida y color con 15 gerberas de diversos tonos, presentado en una base de cristal elegante.', price: 820, stock: 20, category: findCat(1), status: 'publicado', tags: [findTag(5), findTag(7)], occasions: [findOcc(1)], image: 'https://placehold.co/400x400/f43f5e/ffffff?text=Gerberas', images: [{id:5331,src:'https://placehold.co/600x600/f43f5e/ffffff?text=Gerbera1',alt:'gerv1',is_primary:true},{id:5332,src:'https://placehold.co/600x600/e11d48/ffffff?text=Gerbera2',alt:'gerv2',is_primary:false},{id:5333,src:'https://placehold.co/600x600/be123c/ffffff?text=Gerbera3',alt:'gerv3',is_primary:false}], has_variants: false },
    { id: 534, name: 'Arreglo Fúnebre "Paz Eterna"', slug: 'arreglo-funebre-paz-eterna', code: 'ARR-FUN-001', description: 'Un sobrio y elegante arreglo con lilis blancas, rosas blancas y follaje fino para expresar condolencias.', price: 1600, stock: 15, category: findCat(1), status: 'publicado', tags: [findTag(4)], occasions: [findOcc(6)], image: 'https://placehold.co/400x400/e5e5e5/000000?text=Paz', images: [{id:5341,src:'https://placehold.co/600x600/e5e5e5/000000?text=Paz1',alt:'paz1',is_primary:true},{id:5342,src:'https://placehold.co/600x600/d4d4d4/000000?text=Paz2',alt:'paz2',is_primary:false},{id:5343,src:'https://placehold.co/600x600/fafafa/000000?text=Paz3',alt:'paz3',is_primary:false}], has_variants: false },
    { id: 535, name: 'Ramo "Sueño Violeta"', slug: 'ramo-sueno-violeta', code: 'RAM-MIX-006', description: 'Un encantador ramo en tonos lavanda y morado, con lisianthus, astromelias y toques de estatice.', price: 780, stock: 22, category: findCat(10), status: 'publicado', tags: [findTag(2), findTag(5)], occasions: [findOcc(1)], image: 'https://placehold.co/400x400/c084fc/ffffff?text=Violeta', images: [{id:5351,src:'https://placehold.co/600x600/c084fc/ffffff?text=V1',alt:'v1',is_primary:true},{id:5352,src:'https://placehold.co/600x600/a855f7/ffffff?text=V2',alt:'v2',is_primary:false},{id:5353,src:'https://placehold.co/600x600/d8b4fe/ffffff?text=V3',alt:'v3',is_primary:false}], has_variants: false },
    { id: 536, name: 'Ramo de 12 Rosas Blancas', slug: 'ramo-12-rosas-blancas', code: 'RAM-ROS-008', description: 'Un símbolo de pureza y respeto. Ramo de 12 rosas blancas de tallo largo, perfecto para mostrar aprecio y cariño.', price: 850, stock: 18, category: findCat(8), status: 'publicado', tags: [findTag(4)], occasions: [findOcc(6)], image: 'https://placehold.co/400x400/f1f5f9/000000?text=12+Blancas', images: [{id:5361,src:'https://placehold.co/600x600/f1f5f9/000000?text=12B1',alt:'12b1',is_primary:true},{id:5362,src:'https://placehold.co/600x600/e2e8f0/000000?text=12B2',alt:'12b2',is_primary:false},{id:5363,src:'https://placehold.co/600x600/cbd5e1/000000?text=12B3',alt:'12b3',is_primary:false}], has_variants: false },
  ].map(p => ({ ...p, is_deleted: false, created_at: new Date(), updated_at: new Date() } as any))
)

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
}

// TODO: This can be removed if the types are imported from definitions
export type { Address, Product, ProductCategory, ProductVariant };
