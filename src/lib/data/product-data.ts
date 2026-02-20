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
    description: 'Un arreglo vibrante que captura la alegría del sol en su máxima expresión. Compuesto por girasoles frescos de la Región Valles, acompañados de follaje fino de temporada y presentados en una elegante base de cerámica artesanal. Es el regalo ideal para iluminar el día de alguien especial en su cumpleaños o graduación.',
    short_description: 'Arreglo alegre con girasoles frescos en base de cerámica, perfecto para cumpleaños.',
    price: 750,
    sale_price: null,
    stock: 15,
    has_variants: false,
    status: 'publicado',
    category: findCat(7),
    tags: [findTag(1), findTag(5), findTag(7)],
    specifications: [
        { key: 'Altura', value: '55 cm aprox.' },
        { key: 'Ancho', value: '40 cm aprox.' },
        { key: 'Flores', value: 'Girasoles premium y follaje variado.' },
        { key: 'Base', value: 'Cerámica artesanal blanca.' }
    ],
    care: 'Colocar en un lugar muy iluminado pero sin recibir rayos de sol directos. Añadir media taza de agua fresca al oasis cada tercer día para mantener los girasoles hidratados.',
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
    description: 'Impresionante caja premium en forma de corazón rellena meticulosamente con las rosas más frescas y aterciopeladas de nuestro catálogo. Este arreglo es la máxima expresión del lujo y el romance, diseñado para cautivar desde el primer vistazo. Un detalle inolvidable que perdurará en el corazón de quien lo reciba.',
    short_description: 'Lujosa caja en forma de corazón con rosas frescas de invernadero.',
    price: 1200,
    sale_price: null,
    stock: 8,
    has_variants: true,
    status: 'publicado',
    category: findCat(6),
    tags: [findTag(2), findTag(4)],
    specifications: [
        { key: 'Forma', value: 'Corazón' },
        { key: 'Cantidad', value: '24-30 Rosas (según apertura)' },
        { key: 'Duración', value: '5 a 8 días con cuidados' },
        { key: 'Empaque', value: 'Caja rígida de lujo con listón' }
    ],
    care: 'Las rosas vienen en un oasis floral hidrofílico. Verter un poco de agua en el centro del corazón diariamente, evitando mojar los pétalos de las rosas.',
    image: 'https://picsum.photos/seed/roseheart1/600/600',
    images: [
      { id: 31, src: 'https://picsum.photos/seed/roseheart1/600/600', alt: 'Caja Corazón - Vista Superior', is_primary: true },
      { id: 32, src: 'https://picsum.photos/seed/roseheart2/600/600', alt: 'Caja Corazón - Con listón', is_primary: false },
      { id: 33, src: 'https://picsum.photos/seed/roseheart3/600/600', alt: 'Caja Corazón - Detalle de empaque', is_primary: false },
    ],
    variants: [
      { 
        id: 1, 
        name: 'Rosas Rojas', 
        price: 1200, 
        stock: 5, 
        code: 'ARR-ROS-005-R',
        images: [
          { id: 34, src: 'https://picsum.photos/seed/redheart1/600/600', alt: 'Caja Corazón Rosas Rojas', is_primary: true },
          { id: 35, src: 'https://picsum.photos/seed/redheart2/600/600', alt: 'Caja Corazón Rosas Rojas - Detalle', is_primary: false },
          { id: 36, src: 'https://picsum.photos/seed/redheart3/600/600', alt: 'Caja Corazón Rosas Rojas - Ángulo', is_primary: false },
        ]
      },
      { 
        id: 2, 
        name: 'Rosas Rosas', 
        price: 1150, 
        stock: 3, 
        code: 'ARR-ROS-005-P',
        images: [
          { id: 37, src: 'https://picsum.photos/seed/pinkheart1/600/600', alt: 'Caja Corazón Rosas Rosas', is_primary: true },
          { id: 38, src: 'https://picsum.photos/seed/pinkheart2/600/600', alt: 'Caja Corazón Rosas Rosas - Detalle', is_primary: false },
          { id: 39, src: 'https://picsum.photos/seed/pinkheart3/600/600', alt: 'Caja Corazón Rosas Rosas - Ángulo', is_primary: false },
        ]
      },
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
    description: 'Hermoso y clásico ramo de 12 rosas rojas premium de tallo largo. Las rosas rojas son el arreglo de flores perfecto para prometer amor eterno e incondicional. Ideal para aniversarios, declaraciones románticas o simplemente para decir "te amo" con elegancia y pasión.',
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
        { key: 'Variedad', value: 'Rosas Freedom' },
        { key: 'Presentación', value: 'Papel coreano y listón de seda' }
    ],
    care: 'Al recibir, cortar 2 cm de los tallos en diagonal y colocar en un florero con agua fresca. Cambiar el agua cada dos días y mantener alejado de corrientes de aire o sol directo.',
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

  // --- Complementos: Peluches (11) ---
  {
    id: 101,
    name: 'Peluche de Oso Clásico',
    slug: 'peluche-oso-clasico',
    code: 'COM-PEL-001',
    description: 'Un suave y tierno oso de peluche color miel con listón decorativo. El compañero perfecto para cualquier ramo, añadiendo un toque de ternura a tu regalo.',
    price: 350,
    stock: 30,
    category: findCat(11),
    image: 'https://picsum.photos/seed/bear1/600/600',
    images: [
      {id: 1011, src: 'https://picsum.photos/seed/bear1/600/600', alt: 'Oso Clásico', is_primary: true},
      {id: 1012, src: 'https://picsum.photos/seed/bear1-2/600/600', alt: 'Oso Clásico - Lado', is_primary: false},
      {id: 1013, src: 'https://picsum.photos/seed/bear1-3/600/600', alt: 'Oso Clásico - Detalle', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 102,
    name: 'Oso de Felpa Gigante',
    slug: 'peluche-oso-gigante',
    code: 'COM-PEL-002',
    description: 'Impresionante oso de peluche de 1 metro de altura. Suave al tacto y perfecto para declaraciones inolvidables.',
    price: 1200,
    stock: 10,
    category: findCat(11),
    image: 'https://picsum.photos/seed/bear2/600/600',
    images: [
      {id: 1021, src: 'https://picsum.photos/seed/bear2/600/600', alt: 'Oso Gigante', is_primary: true},
      {id: 1022, src: 'https://picsum.photos/seed/bear2-2/600/600', alt: 'Oso Gigante - Altura', is_primary: false},
      {id: 1023, src: 'https://picsum.photos/seed/bear2-3/600/600', alt: 'Oso Gigante - Abrazo', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 103,
    name: 'Conejito Suave de Orejas Largas',
    slug: 'peluche-conejito-suave',
    code: 'COM-PEL-003',
    description: 'Tierno conejito de peluche con orejas largas y textura ultra suave. Ideal para recién nacidos o detalles románticos.',
    price: 280,
    stock: 25,
    category: findCat(11),
    image: 'https://picsum.photos/seed/bunny/600/600',
    images: [
      {id: 1031, src: 'https://picsum.photos/seed/bunny/600/600', alt: 'Conejito', is_primary: true},
      {id: 1032, src: 'https://picsum.photos/seed/bunny2/600/600', alt: 'Conejito - Detalle', is_primary: false},
      {id: 1033, src: 'https://picsum.photos/seed/bunny3/600/600', alt: 'Conejito - Tamaño', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },

  // --- Complementos: Globos (12) ---
  {
    id: 201,
    name: 'Globo Metálico "Te Quiero"',
    slug: 'globo-te-quiero',
    code: 'COM-GLO-001',
    description: 'Globo metálico de 18 pulgadas inflado con helio. Diseño vibrante con la frase "Te Quiero", ideal para complementar tus flores.',
    price: 150,
    stock: 50,
    category: findCat(12),
    image: 'https://picsum.photos/seed/balloon1/600/600',
    images: [
      {id: 2011, src: 'https://picsum.photos/seed/balloon1/600/600', alt: 'Globo Te Quiero', is_primary: true},
      {id: 2012, src: 'https://picsum.photos/seed/balloon1-2/600/600', alt: 'Globo Te Quiero - Flotando', is_primary: false},
      {id: 2013, src: 'https://picsum.photos/seed/balloon1-3/600/600', alt: 'Globo Te Quiero - Detalle', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 202,
    name: 'Bouquet de Globos "Felicidades"',
    slug: 'bouquet-globos-felicidades',
    code: 'COM-GLO-002',
    description: 'Conjunto de 3 globos metálicos con mensajes de felicitación. Incluye contrapesos y listones.',
    price: 380,
    stock: 20,
    category: findCat(12),
    image: 'https://picsum.photos/seed/balloon2/600/600',
    images: [
      {id: 2021, src: 'https://picsum.photos/seed/balloon2/600/600', alt: 'Bouquet Globos', is_primary: true},
      {id: 2022, src: 'https://picsum.photos/seed/balloon2-2/600/600', alt: 'Bouquet Globos - Set', is_primary: false},
      {id: 2023, src: 'https://picsum.photos/seed/balloon2-3/600/600', alt: 'Bouquet Globos - Fiesta', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 203,
    name: 'Globo de Corazón Rojo Gigante',
    slug: 'globo-corazon-rojo-gigante',
    code: 'COM-GLO-003',
    description: 'Globo de helio en forma de corazón color rojo intenso. Tamaño XL para una sorpresa espectacular.',
    price: 250,
    stock: 30,
    category: findCat(12),
    image: 'https://picsum.photos/seed/heartballoon/600/600',
    images: [
      {id: 2031, src: 'https://picsum.photos/seed/heartballoon/600/600', alt: 'Globo Corazón', is_primary: true},
      {id: 2032, src: 'https://picsum.photos/seed/heartballoon2/600/600', alt: 'Globo Corazón - Brillo', is_primary: false},
      {id: 2033, src: 'https://picsum.photos/seed/heartballoon3/600/600', alt: 'Globo Corazón - Con ramo', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },

  // --- Complementos: Chocolates y Dulces (13) ---
  {
    id: 301,
    name: 'Caja de Bombones Ferrero Rocher',
    slug: 'chocolates-ferrero-rocher',
    code: 'COM-CHO-001',
    description: 'Clásica caja de 16 bombones Ferrero Rocher. El complemento más dulce y elegante para cualquier arreglo floral.',
    price: 320,
    stock: 40,
    category: findCat(13),
    image: 'https://picsum.photos/seed/chocolate1/600/600',
    images: [
      {id: 3011, src: 'https://picsum.photos/seed/chocolate1/600/600', alt: 'Bombones Ferrero', is_primary: true},
      {id: 3012, src: 'https://picsum.photos/seed/chocolate1-2/600/600', alt: 'Bombones Ferrero - Abierto', is_primary: false},
      {id: 3013, src: 'https://picsum.photos/seed/chocolate1-3/600/600', alt: 'Bombones Ferrero - Detalle', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 302,
    name: 'Trufas de Chocolate Artesanales',
    slug: 'chocolates-trufas-artesanales',
    code: 'COM-CHO-002',
    description: 'Caja con 12 trufas de chocolate belga elaboradas artesanalmente. Sabores variados: avellana, café y frambuesa.',
    price: 450,
    stock: 15,
    category: findCat(13),
    image: 'https://picsum.photos/seed/chocolate2/600/600',
    images: [
      {id: 3021, src: 'https://picsum.photos/seed/chocolate2/600/600', alt: 'Trufas Artesanales', is_primary: true},
      {id: 3022, src: 'https://picsum.photos/seed/chocolate2-2/600/600', alt: 'Trufas - Variedad', is_primary: false},
      {id: 3023, src: 'https://picsum.photos/seed/chocolate2-3/600/600', alt: 'Trufas - Presentación', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 303,
    name: 'Estuche de Trufas Gourmet Dark',
    slug: 'trufas-gourmet-dark',
    code: 'COM-CHO-003',
    description: 'Selección de 9 trufas de chocolate oscuro 70% cacao con rellenos exóticos como cardamomo y sal de mar.',
    price: 380,
    stock: 20,
    category: findCat(13),
    image: 'https://picsum.photos/seed/darkchoc/600/600',
    images: [
      {id: 3031, src: 'https://picsum.photos/seed/darkchoc/600/600', alt: 'Trufas Dark', is_primary: true},
      {id: 3032, src: 'https://picsum.photos/seed/darkchoc2/600/600', alt: 'Trufas Dark - Textura', is_primary: false},
      {id: 3033, src: 'https://picsum.photos/seed/darkchoc3/600/600', alt: 'Trufas Dark - Corte', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 304,
    name: 'Caja Corazón con Bombones Surtidos',
    slug: 'corazon-bombones-surtidos',
    code: 'COM-CHO-004',
    description: 'Elegante estuche en forma de corazón con una mezcla de chocolates de leche, blancos y amargos.',
    price: 290,
    stock: 35,
    category: findCat(13),
    image: 'https://picsum.photos/seed/heartchoc/600/600',
    images: [
      {id: 3041, src: 'https://picsum.photos/seed/heartchoc/600/600', alt: 'Corazón Choc', is_primary: true},
      {id: 3042, src: 'https://picsum.photos/seed/heartchoc2/600/600', alt: 'Corazón Choc - Regalo', is_primary: false},
      {id: 3043, src: 'https://picsum.photos/seed/heartchoc3/600/600', alt: 'Corazón Choc - Bombones', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },

  // --- Complementos: Vinos y Licores (14) ---
  {
    id: 401,
    name: 'Vino Tinto Reserva Valle de Guadalupe',
    slug: 'vinos-tinto-reserva',
    code: 'COM-VIN-001',
    description: 'Botella de vino tinto Cabernet Sauvignon 750ml. Perfecto para cenas románticas o celebraciones especiales.',
    price: 580,
    stock: 12,
    category: findCat(14),
    image: 'https://picsum.photos/seed/wine1/600/600',
    images: [
      {id: 4011, src: 'https://picsum.photos/seed/wine1/600/600', alt: 'Vino Tinto', is_primary: true},
      {id: 4012, src: 'https://picsum.photos/seed/wine1-2/600/600', alt: 'Vino Tinto - Etiqueta', is_primary: false},
      {id: 4013, src: 'https://picsum.photos/seed/wine1-3/600/600', alt: 'Vino Tinto - Copa', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 402,
    name: 'Botella de Champagne Moët & Chandon',
    slug: 'vinos-champagne-moet',
    code: 'COM-VIN-002',
    description: 'Champagne Moët & Chandon Impérial 750ml. El toque de lujo definitivo para los momentos más memorables.',
    price: 1850,
    stock: 5,
    category: findCat(14),
    image: 'https://picsum.photos/seed/wine2/600/600',
    images: [
      {id: 4021, src: 'https://picsum.photos/seed/wine2/600/600', alt: 'Champagne Moët', is_primary: true},
      {id: 4022, src: 'https://picsum.photos/seed/wine2-2/600/600', alt: 'Champagne Moët - Detalle', is_primary: false},
      {id: 4023, src: 'https://picsum.photos/seed/wine2-3/600/600', alt: 'Champagne Moët - Lujo', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },

  // --- Complementos: Cajas Decorativas (15) ---
  {
    id: 501,
    name: 'Caja de Lujo Dorada',
    slug: 'caja-lujo-dorada',
    code: 'COM-CAJ-001',
    description: 'Caja decorativa con acabado dorado metálico. Ideal para dar una presentación espectacular a tu arreglo.',
    price: 450,
    stock: 15,
    category: findCat(15),
    image: 'https://picsum.photos/seed/goldbox/600/600',
    images: [
      {id: 5011, src: 'https://picsum.photos/seed/goldbox/600/600', alt: 'Caja Dorada', is_primary: true},
      {id: 5012, src: 'https://picsum.photos/seed/goldbox2/600/600', alt: 'Caja Dorada - Textura', is_primary: false},
      {id: 5013, src: 'https://picsum.photos/seed/goldbox3/600/600', alt: 'Caja Dorada - Set', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 502,
    name: 'Caja Rústica de Madera',
    slug: 'caja-rustica-madera',
    code: 'COM-CAJ-002',
    description: 'Caja artesanal de madera recuperada con acabado natural. Perfecta para un estilo campestre y elegante.',
    price: 320,
    stock: 20,
    category: findCat(15),
    image: 'https://picsum.photos/seed/woodbox/600/600',
    images: [
      {id: 5021, src: 'https://picsum.photos/seed/woodbox/600/600', alt: 'Caja Madera', is_primary: true},
      {id: 5022, src: 'https://picsum.photos/seed/woodbox2/600/600', alt: 'Caja Madera - Vetas', is_primary: false},
      {id: 5023, src: 'https://picsum.photos/seed/woodbox3/600/600', alt: 'Caja Madera - Acabado', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 503,
    name: 'Caja Minimalista Blanca',
    slug: 'caja-minimalista-blanca',
    code: 'COM-CAJ-003',
    description: 'Caja rígida blanca con acabado mate. Simplicidad y elegancia pura para cualquier tipo de flores.',
    price: 280,
    stock: 25,
    category: findCat(15),
    image: 'https://picsum.photos/seed/whitebox/600/600',
    images: [
      {id: 5031, src: 'https://picsum.photos/seed/whitebox/600/600', alt: 'Caja Blanca', is_primary: true},
      {id: 5032, src: 'https://picsum.photos/seed/whitebox2/600/600', alt: 'Caja Blanca - Mate', is_primary: false},
      {id: 5033, src: 'https://picsum.photos/seed/whitebox3/600/600', alt: 'Caja Blanca - Minimal', is_primary: false},
    ],
    has_variants: false,
    status: 'publicado',
    tags: [],
    occasions: []
  },
  {
    id: 504,
    name: 'Caja Premium Terciopelo Negro',
    slug: 'caja-terciopelo-negro',
    code: 'COM-CAJ-004',
    description: 'Exclusiva caja forrada en terciopelo negro con listón de seda. La máxima expresión de sofisticación.',
    price: 650,
    stock: 10,
    category: findCat(15),
    image: 'https://picsum.photos/seed/velvetbox/600/600',
    images: [
      {id: 5041, src: 'https://picsum.photos/seed/velvetbox/600/600', alt: 'Caja Terciopelo', is_primary: true},
      {id: 5042, src: 'https://picsum.photos/seed/velvetbox2/600/600', alt: 'Caja Terciopelo - Textura', is_primary: false},
      {id: 5043, src: 'https://picsum.photos/seed/velvetbox3/600/600', alt: 'Caja Terciopelo - Listón', is_primary: false},
    ],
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
