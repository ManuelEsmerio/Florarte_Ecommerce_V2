
// src/lib/data/product-data.ts
import type { Product, ProductCategory, ProductVariant, Tag, Occasion } from "../definitions";
import { productCategories } from './categories-data';
import { allOccasions } from './occasion-data';
import { allTags } from './tag-data';

// Helper functions to link data
const findCat = (id: number): ProductCategory => productCategories.find(c => c.id === id)!;
const findOcc = (id: number): Occasion => allOccasions.find(o => o.id === id)!;
const findTag = (id: number): Tag => allTags.find(t => t.id === id)!;

const initialProducts: Product[] = [
  // --- Arreglos Florales ---
  {
    id: 1,
    name: 'Ramo de 12 Rosas Rojas',
    slug: 'ramo-12-rosas-rojas',
    code: 'RAM-ROS-001',
    description: 'Hermoso y clásico ramo de 12 rosas rojas premium de tallo largo. Ideal para aniversarios y declaraciones románticas.',
    short_description: 'Clásico ramo de 12 rosas rojas frescas de tallo largo.',
    price: 850,
    sale_price: 799,
    stock: 20,
    has_variants: false,
    status: 'publicado',
    category: findCat(8),
    tags: [findTag(1), findTag(7), findTag(4)],
    specifications: [
        { key: 'Altura', value: '60 cm aprox.' },
        { key: 'Cantidad', value: '12 Rosas' },
        { key: 'Variedad', value: 'Rosas Freedom' }
    ],
    care: 'Cortar 2 cm de los tallos en diagonal y colocar en agua fresca cada dos días.',
    image: 'https://picsum.photos/seed/roses12-1/600/600',
    images: [
      { id: 11, src: 'https://picsum.photos/seed/roses12-1/600/600', alt: 'Ramo 12 Rosas - Principal', is_primary: true },
      { id: 12, src: 'https://picsum.photos/seed/roses12-2/600/600', alt: 'Ramo 12 Rosas - Detalle', is_primary: false },
      { id: 13, src: 'https://picsum.photos/seed/roses12-3/600/600', alt: 'Ramo 12 Rosas - Papel Decorativo', is_primary: false },
    ],
    variants: [],
    occasions: [findOcc(2), findOcc(3), findOcc(7)],
    allow_photo: false,
  },
  {
    id: 2,
    name: 'Arreglo de Girasoles "Sol Radiante"',
    slug: 'arreglo-girasoles-sol-radiante',
    code: 'ARR-GIR-001',
    description: 'Un arreglo vibrante que captura la alegría del sol. Presentado en una elegante base de cerámica artesanal.',
    short_description: 'Arreglo alegre con girasoles frescos en base de cerámica.',
    price: 750,
    sale_price: null,
    stock: 15,
    has_variants: false,
    status: 'publicado',
    category: findCat(7),
    tags: [findTag(1), findTag(5), findTag(7)],
    specifications: [
        { key: 'Altura', value: '55 cm aprox.' },
        { key: 'Flores', value: 'Girasoles premium y follaje variado.' },
        { key: 'Base', value: 'Cerámica artesanal blanca.' }
    ],
    care: 'Añadir media taza de agua fresca al oasis cada tercer día.',
    image: 'https://picsum.photos/seed/sun1/600/600',
    images: [
      { id: 21, src: 'https://picsum.photos/seed/sun1/600/600', alt: 'Arreglo de Girasoles - Vista Frontal', is_primary: true },
      { id: 22, src: 'https://picsum.photos/seed/sun2/600/600', alt: 'Arreglo de Girasoles - Detalle Flores', is_primary: false },
      { id: 23, src: 'https://picsum.photos/seed/sun3/600/600', alt: 'Arreglo de Girasoles - Contexto', is_primary: false },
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
    description: 'Impresionante caja premium en forma de corazón rellena con las rosas más frescas. La máxima expresión del romance.',
    short_description: 'Lujosa caja en forma de corazón con rosas frescas.',
    price: 1200,
    sale_price: null,
    stock: 8,
    has_variants: true,
    status: 'publicado',
    category: findCat(6),
    tags: [findTag(2), findTag(4)],
    specifications: [
        { key: 'Forma', value: 'Corazón' },
        { key: 'Cantidad', value: '24-30 Rosas' }
    ],
    care: 'Verter un poco de agua en el centro del corazón diariamente.',
    image: 'https://picsum.photos/seed/roseheart1/600/600',
    images: [
      { id: 31, src: 'https://picsum.photos/seed/roseheart1/600/600', alt: 'Caja Corazón - Vista Superior', is_primary: true },
      { id: 32, src: 'https://picsum.photos/seed/roseheart2/600/600', alt: 'Caja Corazón - Con listón', is_primary: false },
      { id: 33, src: 'https://picsum.photos/seed/roseheart3/600/600', alt: 'Caja Corazón - Detalle', is_primary: false },
    ],
    variants: [
      { 
        id: 1, 
        product_id: 3,
        name: 'Rosas Rojas', 
        price: 1200, 
        stock: 5, 
        code: 'ARR-ROS-005-R',
        images: [
          { id: 34, src: 'https://picsum.photos/seed/redheart1/600/600', alt: 'Caja Corazón Rosas Rojas', is_primary: true },
          { id: 35, src: 'https://picsum.photos/seed/redheart2/600/600', alt: 'Detalle Rosas Rojas', is_primary: false },
          { id: 36, src: 'https://picsum.photos/seed/redheart3/600/600', alt: 'Ángulo Rosas Rojas', is_primary: false },
        ]
      },
      { 
        id: 2, 
        product_id: 3,
        name: 'Rosas Rosas', 
        price: 1150, 
        stock: 3, 
        code: 'ARR-ROS-005-P',
        images: [
          { id: 37, src: 'https://picsum.photos/seed/pinkheart1/600/600', alt: 'Caja Corazón Rosas Rosas', is_primary: true },
          { id: 38, src: 'https://picsum.photos/seed/pinkheart2/600/600', alt: 'Detalle Rosas Rosas', is_primary: false },
          { id: 39, src: 'https://picsum.photos/seed/pinkheart3/600/600', alt: 'Ángulo Rosas Rosas', is_primary: false },
        ]
      },
    ],
    occasions: [findOcc(2), findOcc(3), findOcc(7)],
    allow_photo: true,
    photo_price: 60,
  },

  // --- Complementos: Peluches (ID 11) ---
  {
    id: 101,
    name: 'Oso de Peluche Miel',
    slug: 'oso-peluche-miel',
    code: 'COM-PEL-001',
    description: 'Tierno oso de peluche color miel, el compañero perfecto.',
    price: 350,
    stock: 20,
    has_variants: false,
    status: 'publicado',
    category: findCat(11),
    image: 'https://picsum.photos/seed/bear1/600/600',
    images: [{ id: 1011, src: 'https://picsum.photos/seed/bear1/600/600', alt: 'Oso Miel', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },
  {
    id: 102,
    name: 'Conejito Suave Blanco',
    slug: 'conejito-suave-blanco',
    code: 'COM-PEL-002',
    description: 'Conejito de felpa extra suave para ocasiones especiales.',
    price: 380,
    stock: 15,
    has_variants: false,
    status: 'publicado',
    category: findCat(11),
    image: 'https://picsum.photos/seed/rabbit1/600/600',
    images: [{ id: 1021, src: 'https://picsum.photos/seed/rabbit1/600/600', alt: 'Conejito Blanco', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },

  // --- Complementos: Globos (ID 12) ---
  {
    id: 201,
    name: 'Globo Metálico Corazón',
    slug: 'globo-metalico-corazon',
    code: 'COM-GLO-001',
    description: 'Globo de helio en forma de corazón rojo.',
    price: 120,
    stock: 50,
    has_variants: false,
    status: 'publicado',
    category: findCat(12),
    image: 'https://picsum.photos/seed/balloon1/600/600',
    images: [{ id: 2011, src: 'https://picsum.photos/seed/balloon1/600/600', alt: 'Globo Corazón', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },
  {
    id: 202,
    name: 'Bouquet de Globos Mixtos',
    slug: 'bouquet-globos-mixtos',
    code: 'COM-GLO-002',
    description: 'Set de 3 globos metálicos con motivos de celebración.',
    price: 280,
    stock: 25,
    has_variants: false,
    status: 'publicado',
    category: findCat(12),
    image: 'https://picsum.photos/seed/balloon2/600/600',
    images: [{ id: 2021, src: 'https://picsum.photos/seed/balloon2/600/600', alt: 'Bouquet Globos', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },

  // --- Complementos: Chocolates y Dulces (ID 13) ---
  {
    id: 301,
    name: 'Caja de Trufas Artesanales',
    slug: 'caja-trufas-artesanales',
    code: 'COM-CHO-001',
    description: 'Deliciosas trufas de chocolate belga hechas a mano.',
    price: 450,
    stock: 30,
    has_variants: false,
    status: 'publicado',
    category: findCat(13),
    image: 'https://picsum.photos/seed/choco1/600/600',
    images: [{ id: 3011, src: 'https://picsum.photos/seed/choco1/600/600', alt: 'Trufas', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },
  {
    id: 302,
    name: 'Ferrero Rocher (16 piezas)',
    slug: 'ferrero-rocher-16',
    code: 'COM-CHO-002',
    description: 'Los clásicos bombones dorados para un toque dulce.',
    price: 320,
    stock: 40,
    has_variants: false,
    status: 'publicado',
    category: findCat(13),
    image: 'https://picsum.photos/seed/choco2/600/600',
    images: [{ id: 3021, src: 'https://picsum.photos/seed/choco2/600/600', alt: 'Ferrero', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },

  // --- Complementos: Vinos y Licores (ID 14) ---
  {
    id: 401,
    name: 'Vino Tinto Reserva',
    slug: 'vino-tinto-reserva',
    code: 'COM-VIN-001',
    description: 'Botella de vino tinto premium para un brindis especial.',
    price: 650,
    stock: 10,
    has_variants: false,
    status: 'publicado',
    category: findCat(14),
    image: 'https://picsum.photos/seed/wine1/600/600',
    images: [{ id: 4011, src: 'https://picsum.photos/seed/wine1/600/600', alt: 'Vino Tinto', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },
  {
    id: 402,
    name: 'Botella de Champagne',
    slug: 'botella-champagne',
    code: 'COM-VIN-002',
    description: 'Champagne Moët & Chandon para las mejores celebraciones.',
    price: 1850,
    stock: 5,
    has_variants: false,
    status: 'publicado',
    category: findCat(14),
    image: 'https://picsum.photos/seed/wine2/600/600',
    images: [{ id: 4021, src: 'https://picsum.photos/seed/wine2/600/600', alt: 'Champagne', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },

  // --- Complementos: Cajas Decorativas (ID 15) ---
  {
    id: 501,
    name: 'Caja de Lujo Dorada',
    slug: 'caja-lujo-dorada',
    code: 'COM-CAJ-001',
    description: 'Elegante caja decorativa con acabado dorado.',
    price: 450,
    stock: 12,
    has_variants: false,
    status: 'publicado',
    category: findCat(15),
    image: 'https://picsum.photos/seed/box1/600/600',
    images: [{ id: 5011, src: 'https://picsum.photos/seed/box1/600/600', alt: 'Caja Dorada', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },
  {
    id: 502,
    name: 'Caja Premium Terciopelo',
    slug: 'caja-premium-terciopelo',
    code: 'COM-CAJ-002',
    description: 'Caja forrada en terciopelo negro, lujo absoluto.',
    price: 680,
    stock: 8,
    has_variants: false,
    status: 'publicado',
    category: findCat(15),
    image: 'https://picsum.photos/seed/box2/600/600',
    images: [{ id: 5021, src: 'https://picsum.photos/seed/box2/600/600', alt: 'Caja Terciopelo', is_primary: true }],
    variants: [],
    tags: [],
    occasions: []
  },
].map(p => ({ 
    ...p, 
    is_deleted: false, 
    created_at: new Date().toISOString(), 
    updated_at: new Date().toISOString() 
}));

const globalForProducts = global as unknown as { allProducts: Product[] };
export let allProducts = globalForProducts.allProducts || initialProducts;

if (process.env.NODE_ENV !== 'production') {
  globalForProducts.allProducts = allProducts;
}
