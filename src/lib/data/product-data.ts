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
  // --- PRODUCTOS EXISTENTES ---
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
    category: findCat(2), // Ramo Floral
    tags: [findTag(1), findTag(4)],
    care: 'Al recibir, corta los tallos en diagonal y colócalos en agua fresca. Cambia el agua cada dos días.',
    image: 'images/products/1/main.webp',
    images: [
      { id: 1, src: 'images/products/1/main.webp', alt: 'Ramo de 12 Rosas Rojas', is_primary: true },
      { id: 2, src: 'images/products/1/secondary.webp', alt: 'Detalle de las rosas', is_primary: false },
    ],
    variants: [],
    occasions: [findOcc(2), findOcc(3)],
    allow_photo: true,
    photo_price: 50,
  },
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
    category: findCat(1), // Arreglo Floral
    tags: [findTag(1), findTag(5)],
    care: 'Mantener en un lugar iluminado sin sol directo. Añadir agua cada dos días para mantener el oasis húmedo.',
    image: 'images/products/2/main.webp',
    images: [
      { id: 3, src: 'images/products/2/main.webp', alt: 'Arreglo de Girasoles Sol Radiante', is_primary: true }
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
    description: 'Impresionante caja en forma de corazón rellena de rosas frescas. Un regalo de lujo para una ocasión inolvidable.',
    short_description: 'Lujosa caja en forma de corazón con rosas frescas, el detalle perfecto para aniversarios.',
    price: 1200,
    sale_price: null,
    stock: 8,
    has_variants: true,
    status: 'publicado',
    category: findCat(1), // Arreglo Floral
    tags: [findTag(2), findTag(4)],
    care: 'Las rosas vienen en un oasis floral. Mantener hidratado añadiendo un poco de agua al centro cada dos días.',
    image: 'images/products/3/main.webp',
    images: [
      { id: 4, src: 'images/products/3/main.webp', alt: 'Caja de Lujo Corazón de Rosas Rojas', is_primary: true }
    ],
    variants: [
      { id: 1, product_id: 3, name: 'Rosas Rojas', price: 1200, stock: 5, code: 'ARR-ROS-005-R' },
      { id: 2, product_id: 3, name: 'Rosas Rosas', price: 1150, stock: 3, code: 'ARR-ROS-005-P' },
    ],
    occasions: [findOcc(2), findOcc(3)],
    allow_photo: false,
  },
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
    category: findCat(3),
    tags: [findTag(4)],
    care: 'Regar una vez por semana con poca agua. Evitar encharcamientos y luz solar directa.',
    image: 'images/products/4/main.webp',
    images: [{ id: 5, src: 'images/products/4/main.webp', alt: 'Orquídea Phalaenopsis Blanca', is_primary: true }],
    variants: [],
    occasions: [],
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
    category: findCat(2), // Ramos Florales
    image: 'images/products/5/main.webp',
    images: [],
    variants: [],
    tags: [],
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
    images: [],
    variants: [],
    tags: [],
    occasions: [],
    allow_photo: false,
  },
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
    category: findCat(4),
    image: 'images/products/7/main.webp',
    images: [],
    variants: [],
    tags: [findTag(1)],
    occasions: [findOcc(1), findOcc(2)],
    allow_photo: false,
  },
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
    category: findCat(5), // Complementos
    image: 'images/products/101/main.webp',
    images: [],
    variants: [],
    tags: [],
    occasions: [],
    allow_photo: false,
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
    category: findCat(5), // Complementos
    image: 'images/products/102/main.webp',
    images: [],
    variants: [],
    tags: [],
    occasions: [],
    allow_photo: false,
  },
  // --- NUEVOS PRODUCTOS ---
  // Ramos Florales (11)
  {
    id: 201, name: 'Ramo de Tulipanes', slug: 'ramo-tulipanes', code: 'RAM-TUL-001',
    description: 'Elegante ramo de tulipanes frescos, un símbolo de amor perfecto. Envuelto en papel coreano de lujo.',
    price: 950, stock: 25, category: findCat(2), tags: [findTag(4)], image: 'https://placehold.co/400x400/f472b6/ffffff?text=Tulipanes',
    has_variants: true, status: 'publicado', occasions: [findOcc(2), findOcc(3)],
    variants: [
        { id: 2011, name: '10 Rojos', price: 950, stock: 15, code: 'RAM-TUL-001-R' },
        { id: 2012, name: '10 Rosas', price: 900, stock: 10, code: 'RAM-TUL-001-P' },
    ]
  },
  {
    id: 202, name: 'Ramo de Gerberas Multicolor', slug: 'ramo-gerberas-multicolor', code: 'RAM-GER-001',
    description: 'Un estallido de color y alegría con 15 gerberas de diversos tonos.',
    price: 650, stock: 30, category: findCat(2), tags: [findTag(5)], image: 'https://placehold.co/400x400/fbbf24/ffffff?text=Gerberas',
    has_variants: false, status: 'publicado', occasions: [findOcc(1)]
  },
  {
    id: 203, name: 'Bouquet de Lisianthus', slug: 'bouquet-lisianthus', code: 'RAM-LIS-001',
    description: 'Delicado y sofisticado bouquet de lisianthus, perfecto para una ocasión elegante.',
    price: 800, stock: 20, category: findCat(2), tags: [findTag(4)], image: 'https://placehold.co/400x400/a78bfa/ffffff?text=Lisianthus',
    has_variants: false, status: 'publicado', occasions: [findOcc(4)]
  },
  {
    id: 204, name: 'Ramo de 24 Rosas', slug: 'ramo-24-rosas', code: 'RAM-ROS-002',
    description: 'Un gran gesto de amor. Ramo de 24 rosas de tallo largo.',
    price: 1500, stock: 10, category: findCat(2), tags: [findTag(4)], image: 'https://placehold.co/400x400/dc2626/ffffff?text=24+Rosas',
    has_variants: true, status: 'publicado', occasions: [findOcc(2), findOcc(3)],
    variants: [
        { id: 2041, name: 'Rojas', price: 1500, stock: 5, code: 'RAM-ROS-002-R' },
        { id: 2042, name: 'Rosas', price: 1450, stock: 5, code: 'RAM-ROS-002-P' },
    ]
  },
  {
    id: 205, name: 'Ramo Mixto "Jardín Secreto"', slug: 'ramo-jardin-secreto', code: 'RAM-MIX-003',
    description: 'Una composición artística de flores silvestres y de temporada.',
    price: 1100, stock: 15, category: findCat(2), tags: [findTag(6)], image: 'https://placehold.co/400x400/22c55e/ffffff?text=Mixto',
    has_variants: false, status: 'publicado', occasions: [findOcc(1)]
  },
  {
    id: 206, name: 'Bouquet de Astromelias', slug: 'bouquet-astromelias', code: 'RAM-AST-001',
    description: 'Colorido y duradero bouquet de astromelias frescas.',
    price: 600, stock: 40, category: findCat(2), tags: [], image: 'https://placehold.co/400x400/f97316/ffffff?text=Astromelias',
    has_variants: false, status: 'publicado', occasions: []
  },
  {
    id: 207, name: 'Ramo de Claveles', slug: 'ramo-claveles', code: 'RAM-CLA-001',
    description: 'Un ramo clásico y económico de claveles frescos y fragantes.',
    price: 450, stock: 50, category: findCat(2), tags: [], image: 'https://placehold.co/400x400/ec4899/ffffff?text=Claveles',
    has_variants: false, status: 'publicado', occasions: []
  },
  {
    id: 208, name: 'Ramo de Girasoles y Rosas', slug: 'ramo-girasoles-rosas', code: 'RAM-MIX-004',
    description: 'La combinación perfecta de la alegría de los girasoles y el romance de las rosas.',
    price: 890, stock: 20, category: findCat(2), tags: [findTag(1)], image: 'https://placehold.co/400x400/f59e0b/ffffff?text=Gira-Rosa',
    has_variants: false, status: 'publicado', occasions: [findOcc(1), findOcc(3)]
  },
  {
    id: 209, name: 'Ramo de Nube (Gypsophila)', slug: 'ramo-nube', code: 'RAM-GYP-001',
    description: 'Un delicado y voluminoso ramo de gypsophila, también conocida como "nube" o "baby\'s breath".',
    price: 550, stock: 30, category: findCat(2), tags: [findTag(5)], image: 'https://placehold.co/400x400/e5e7eb/4b5563?text=Nube',
    has_variants: false, status: 'publicado', occasions: []
  },
  {
    id: 210, name: 'Ramo Azul "Cielo"', slug: 'ramo-cielo-azul', code: 'RAM-BLU-001',
    description: 'Un exótico ramo con flores en tonos azules y blancos, como hortensias y delphinium.',
    price: 1300, stock: 10, category: findCat(2), tags: [findTag(2)], image: 'https://placehold.co/400x400/3b82f6/ffffff?text=Azul',
    has_variants: false, status: 'publicado', occasions: [findOcc(5)]
  },
  {
    id: 211, name: 'Ramo Funerario de Condolencias', slug: 'ramo-funerario-condolencias', code: 'RAM-FUN-001',
    description: 'Un sobrio y elegante ramo de lilis y rosas blancas para expresar condolencias.',
    price: 1000, stock: 20, category: findCat(2), tags: [], image: 'https://placehold.co/400x400/9ca3af/ffffff?text=Condolencias',
    has_variants: false, status: 'publicado', occasions: [findOcc(6)]
  },
  // Plantas (10)
  { id: 301, name: 'Suculenta Echeveria', slug: 'suculenta-echeveria', code: 'PLA-SUC-001', description: 'Pequeña y hermosa suculenta en maceta de cerámica.', price: 250, stock: 50, category: findCat(3), tags: [findTag(5)], image: 'https://placehold.co/400x400/84cc16/ffffff?text=Suculenta', has_variants: false, status: 'publicado'},
  { id: 302, name: 'Helecho Nido de Ave', slug: 'helecho-nido-ave', code: 'PLA-HEL-001', description: 'Frondoso helecho con hojas onduladas, ideal para interiores.', price: 450, stock: 20, category: findCat(3), tags: [], image: 'https://placehold.co/400x400/16a34a/ffffff?text=Helecho', has_variants: false, status: 'publicado'},
  { id: 303, name: 'Sansevieria (Lengua de suegra)', slug: 'sansevieria', code: 'PLA-SAN-001', description: 'Planta de interior ultra resistente, purificadora de aire.', price: 550, stock: 30, category: findCat(3), tags: [], image: 'https://placehold.co/400x400/166534/ffffff?text=Sansevieria', has_variants: false, status: 'publicado'},
  { id: 304, name: 'Ficus Lyrata (Pandurata)', slug: 'ficus-lyrata', code: 'PLA-FIC-001', description: 'Impresionante planta de interior con grandes hojas verdes.', price: 1200, stock: 10, category: findCat(3), tags: [findTag(2), findTag(5)], image: 'https://placehold.co/400x400/15803d/ffffff?text=Ficus', has_variants: false, status: 'publicado'},
  { id: 305, name: 'Pothos Dorado (Teléfono)', slug: 'pothos-dorado', code: 'PLA-POT-001', description: 'Planta colgante muy fácil de cuidar, ideal para principiantes.', price: 350, stock: 40, category: findCat(3), tags: [], image: 'https://placehold.co/400x400/ca8a04/ffffff?text=Pothos', has_variants: false, status: 'publicado'},
  { id: 306, name: 'Monstera Deliciosa (Costilla de Adán)', slug: 'monstera-deliciosa', code: 'PLA-MON-001', description: 'Icónica planta tropical con hojas perforadas.', price: 850, stock: 15, category: findCat(3), tags: [findTag(5)], image: 'https://placehold.co/400x400/4d7c0f/ffffff?text=Monstera', has_variants: false, status: 'publicado'},
  { id: 307, name: 'Zamioculca (Planta ZZ)', slug: 'zamioculca', code: 'PLA-ZZ-001', description: 'Planta casi indestructible con hojas brillantes y oscuras.', price: 720, stock: 25, category: findCat(3), tags: [], image: 'https://placehold.co/400x400/14532d/ffffff?text=Planta+ZZ', has_variants: false, status: 'publicado'},
  { id: 308, name: 'Calathea Ornata', slug: 'calathea-ornata', code: 'PLA-CAL-001', description: 'Planta con hojas rayadas en tonos rosas y verdes.', price: 650, stock: 18, category: findCat(3), tags: [], image: 'https://placehold.co/400x400/be185d/ffffff?text=Calathea', has_variants: false, status: 'publicado'},
  { id: 309, name: 'Anturio Rojo', slug: 'anturio-rojo', code: 'PLA-ANT-001', description: 'Planta con flores rojas brillantes en forma de corazón.', price: 580, stock: 22, category: findCat(3), tags: [], image: 'https://placehold.co/400x400/b91c1c/ffffff?text=Anturio', has_variants: false, status: 'publicado'},
  { id: 310, name: 'Bonsái de Ficus', slug: 'bonsai-ficus', code: 'PLA-BON-001', description: 'Un árbol en miniatura para cultivar la paciencia y la belleza.', price: 1500, stock: 8, category: findCat(3), tags: [findTag(4)], image: 'https://placehold.co/400x400/5a211c/ffffff?text=Bonsai', has_variants: false, status: 'publicado'},
  // Paquetes (11)
  { id: 401, name: 'Paquete Romance Total', slug: 'paquete-romance-total', code: 'PAQ-ROM-001', description: 'Ramo de 24 rosas, vino tinto y chocolates Ferrero.', price: 2100, stock: 10, category: findCat(4), tags: [findTag(4)], image: 'https://placehold.co/400x400/9f1239/ffffff?text=Romance', has_variants: false, status: 'publicado', occasions: [findOcc(2), findOcc(3)]},
  { id: 402, name: 'Paquete Cumpleaños Feliz', slug: 'paquete-cumpleanos-feliz', code: 'PAQ-CUM-001', description: 'Arreglo de girasoles, pastel individual y globo de cumpleaños.', price: 1300, stock: 15, category: findCat(4), tags: [findTag(1)], image: 'https://placehold.co/400x400/f59e0b/ffffff?text=Cumple', has_variants: false, status: 'publicado', occasions: [findOcc(1)]},
  { id: 403, name: 'Paquete de Aniversario de Lujo', slug: 'paquete-aniversario-lujo', code: 'PAQ-ANI-001', description: 'Caja de rosas en forma de corazón y una botella de Moët & Chandon.', price: 3500, stock: 5, category: findCat(4), tags: [findTag(2), findTag(4)], image: 'https://placehold.co/400x400/d4af37/000000?text=Lujo', has_variants: false, status: 'publicado', occasions: [findOcc(2)]},
  { id: 404, name: 'Paquete para Mamá', slug: 'paquete-para-mama', code: 'PAQ-MAM-001', description: 'Orquídea Phalaenopsis y un set de tés gourmet.', price: 1400, stock: 12, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/fbcfe8/9d174d?text=Mamá', has_variants: false, status: 'publicado', occasions: [findOcc(1)]},
  { id: 405, name: 'Paquete Bienvenida Bebé', slug: 'paquete-bienvenida-bebe', code: 'PAQ-BEB-001', description: 'Arreglo floral en tonos pastel y un tierno peluche de oso.', price: 1250, stock: 20, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/a5f3fc/0891b2?text=Bebé', has_variants: false, status: 'publicado', occasions: [findOcc(5)]},
  { id: 406, name: 'Paquete de Graduación', slug: 'paquete-graduacion', code: 'PAQ-GRA-001', description: 'Elegante ramo y un globo de "Felicidades Graduado".', price: 990, stock: 25, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/1e40af/ffffff?text=Graduación', has_variants: false, status: 'publicado', occasions: [findOcc(4)]},
  { id: 407, name: 'Paquete "Sólo porque sí"', slug: 'paquete-solo-porque-si', code: 'PAQ-DET-001', description: 'Un detalle encantador: un ramo pequeño y una caja de chocolates.', price: 750, stock: 30, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/fda4af/4c0519?text=Detalle', has_variants: false, status: 'publicado', occasions: [findOcc(3)]},
  { id: 408, name: 'Paquete Alíviate Pronto', slug: 'paquete-aliviate-pronto', code: 'PAQ-ALI-001', description: 'Una planta purificadora de aire y una canasta de frutas frescas.', price: 900, stock: 18, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/86efac/14532d?text=Alíviate', has_variants: false, status: 'publicado', occasions: []},
  { id: 409, name: 'Paquete Ejecutivo', slug: 'paquete-ejecutivo', code: 'PAQ-EJE-001', description: 'Elegante suculenta para escritorio y una bolsa de café de especialidad.', price: 850, stock: 15, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/4b5563/ffffff?text=Ejecutivo', has_variants: false, status: 'publicado', occasions: []},
  { id: 410, name: 'Paquete Condolencias', slug: 'paquete-condolencias', code: 'PAQ-CON-001', description: 'Arreglo de lilis blancas y una vela aromática de lavanda.', price: 1350, stock: 10, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/d1d5db/4b5563?text=Condolencias', has_variants: false, status: 'publicado', occasions: [findOcc(6)]},
  { id: 411, name: 'Paquete Amistad Eterna', slug: 'paquete-amistad-eterna', code: 'PAQ-AMI-001', description: 'Dos plantas pequeñas (suculentas o cactus) en macetas a juego.', price: 650, stock: 25, category: findCat(4), tags: [], image: 'https://placehold.co/400x400/fde047/854d0e?text=Amistad', has_variants: false, status: 'publicado', occasions: []},
  // Complementos (10)
  { id: 501, name: 'Caja de Chocolates Ferrero Rocher 16 pzas', slug: 'chocolates-ferrero-16', code: 'COM-DUL-001', description: 'Clásicos chocolates de avellana.', price: 250, stock: 50, category: findCat(5), image: 'https://placehold.co/400x400/b45309/ffffff?text=Choco', has_variants: false, status: 'publicado' },
  { id: 502, name: 'Peluche de Jirafa', slug: 'peluche-jirafa', code: 'COM-PEL-002', description: 'Suave jirafa de peluche de 30cm.', price: 450, stock: 20, category: findCat(5), image: 'https://placehold.co/400x400/facc15/ffffff?text=Jirafa', has_variants: false, status: 'publicado' },
  { id: 503, name: 'Globo "Feliz Cumpleaños"', slug: 'globo-feliz-cumpleanos', code: 'COM-GLO-002', description: 'Globo metálico de 18 pulgadas con diseño festivo.', price: 150, stock: 100, category: findCat(5), image: 'https://placehold.co/400x400/60a5fa/ffffff?text=Cumple', has_variants: false, status: 'publicado' },
  { id: 504, name: 'Vino Tinto Merlot 750ml', slug: 'vino-tinto-merlot', code: 'COM-VIN-001', description: 'Botella de vino tinto Merlot de reserva.', price: 480, stock: 15, category: findCat(5), image: 'https://placehold.co/400x400/7f1d1d/ffffff?text=Vino', has_variants: false, status: 'publicado' },
  { id: 505, name: 'Peluche de Elefante', slug: 'peluche-elefante', code: 'COM-PEL-003', description: 'Tierno elefante de peluche gris.', price: 400, stock: 25, category: findCat(5), image: 'https://placehold.co/400x400/9ca3af/ffffff?text=Elefante', has_variants: false, status: 'publicado' },
  { id: 506, name: 'Globo "Felicidades Graduado"', slug: 'globo-graduado', code: 'COM-GLO-003', description: 'Globo metálico con birrete de graduación.', price: 180, stock: 40, category: findCat(5), image: 'https://placehold.co/400x400/1e40af/ffffff?text=Grad', has_variants: false, status: 'publicado' },
  { id: 507, name: 'Caja de Macarons', slug: 'caja-macarons', code: 'COM-DUL-002', description: 'Caja con 6 macarons de sabores surtidos.', price: 280, stock: 30, category: findCat(5), image: 'https://placehold.co/400x400/f9a8d4/ffffff?text=Macarons', has_variants: false, status: 'publicado' },
  { id: 508, name: 'Tequila Reposado Miniatura', slug: 'tequila-reposado-miniatura', code: 'COM-VIN-002', description: 'Botella miniatura (50ml) de Tequila Reposado artesanal.', price: 200, stock: 60, category: findCat(5), image: 'https://placehold.co/400x400/fcd34d/000000?text=Tequila', has_variants: false, status: 'publicado' },
  { id: 509, name: 'Peluche de Dinosaurio', slug: 'peluche-dinosaurio', code: 'COM-PEL-004', description: 'Divertido T-Rex de peluche.', price: 380, stock: 22, category: findCat(5), image: 'https://placehold.co/400x400/16a34a/ffffff?text=Dino', has_variants: false, status: 'publicado' },
  { id: 510, name: 'Globo de Corazón Rojo', slug: 'globo-corazon-rojo', code: 'COM-GLO-004', description: 'Globo metálico en forma de corazón rojo brillante.', price: 120, stock: 80, category: findCat(5), image: 'https://placehold.co/400x400/ef4444/ffffff?text=Corazón', has_variants: false, status: 'publicado' },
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
