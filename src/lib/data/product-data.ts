
// src/lib/data/product-data.ts
import type { Product, ProductCategory, Tag, Occasion } from "../definitions";
import { productCategories } from './categories-data';
import { allOccasions } from './occasion-data';
import { allTags } from './tag-data';

// Helper functions to link data
const findCat = (id: number): ProductCategory => productCategories.find(c => c.id === id)!;
const findOcc = (id: number): Occasion => allOccasions.find(o => o.id === id)!;
const findTag = (id: number): Tag => allTags.find(t => t.id === id)!;

export const initialProducts: Product[] = [
  // --- 1. PRODUCTO CON VARIANTES: ARREGLO (ID 1) ---
  {
    id: 1,
    name: "Arreglo 'Jardín de Ensueño'",
    slug: 'arreglo-jardin-ensueno',
    code: 'ARR-VAR-001',
    description: 'Un espectacular diseño floral que crece contigo. Disponible en tres tamaños para adaptarse perfectamente a tu espacio y presupuesto.',
    short_description: 'Arreglo floral mixto disponible en varios tamaños.',
    price: 850,
    stock: 15,
    has_variants: true,
    status: 'publicado',
    category: findCat(1),
    tags: [findTag(2), findTag(4)],
    image: 'https://picsum.photos/seed/jardin-main/600/600',
    images: [
      { id: 1001, src: 'https://picsum.photos/seed/jardin-1/600/600', alt: 'Arreglo Jardín Vista 1', is_primary: true },
      { id: 1002, src: 'https://picsum.photos/seed/jardin-2/600/600', alt: 'Arreglo Jardín Vista 2', is_primary: false },
      { id: 1003, src: 'https://picsum.photos/seed/jardin-3/600/600', alt: 'Arreglo Jardín Vista 3', is_primary: false },
    ],
    variants: [
      {
        id: 101, name: 'Chico (12 flores)', price: 850, stock: 5, code: 'ARR-VAR-001-CH',
        images: [
          { id: 1011, src: 'https://picsum.photos/seed/jardin-ch-1/600/600', alt: 'Chico 1', is_primary: true },
          { id: 1012, src: 'https://picsum.photos/seed/jardin-ch-2/600/600', alt: 'Chico 2', is_primary: false },
          { id: 1013, src: 'https://picsum.photos/seed/jardin-ch-3/600/600', alt: 'Chico 3', is_primary: false },
        ]
      },
      {
        id: 102, name: 'Mediano (24 flores)', price: 1450, stock: 8, code: 'ARR-VAR-001-MD',
        images: [
          { id: 1021, src: 'https://picsum.photos/seed/jardin-md-1/600/600', alt: 'Mediano 1', is_primary: true },
          { id: 1022, src: 'https://picsum.photos/seed/jardin-md-2/600/600', alt: 'Mediano 2', is_primary: false },
          { id: 1023, src: 'https://picsum.photos/seed/jardin-md-3/600/600', alt: 'Mediano 3', is_primary: false },
        ]
      },
      {
        id: 103, name: 'Grande (48 flores)', price: 2600, stock: 3, code: 'ARR-VAR-001-GD',
        images: [
          { id: 1031, src: 'https://picsum.photos/seed/jardin-gd-1/600/600', alt: 'Grande 1', is_primary: true },
          { id: 1032, src: 'https://picsum.photos/seed/jardin-gd-2/600/600', alt: 'Grande 2', is_primary: false },
          { id: 1033, src: 'https://picsum.photos/seed/jardin-gd-3/600/600', alt: 'Grande 3', is_primary: false },
        ]
      }
    ],
    occasions: [findOcc(1), findOcc(2)],
    allow_photo: true, photo_price: 45
  },

  // --- 2. PRODUCTO CON VARIANTES: RAMO (ID 6) ---
  {
    id: 6,
    name: 'Ramo de Rosas "Pasión"',
    slug: 'ramo-rosas-pasion',
    code: 'RAM-VAR-006',
    description: 'Nuestras mejores rosas seleccionadas a mano. Elige la cantidad de rosas que mejor exprese tus sentimientos.',
    short_description: 'Ramo de rosas premium con opciones de cantidad.',
    price: 650,
    stock: 30,
    has_variants: true,
    status: 'publicado',
    category: findCat(2),
    tags: [findTag(1), findTag(3)],
    image: 'https://picsum.photos/seed/pasion-main/600/600',
    images: [
      { id: 6001, src: 'https://picsum.photos/seed/pasion-1/600/600', alt: 'Ramo Pasión 1', is_primary: true },
      { id: 6002, src: 'https://picsum.photos/seed/pasion-2/600/600', alt: 'Ramo Pasión 2', is_primary: false },
      { id: 6003, src: 'https://picsum.photos/seed/pasion-3/600/600', alt: 'Ramo Pasión 3', is_primary: false },
    ],
    variants: [
      {
        id: 601, name: '12 Rosas', price: 650, stock: 15, code: 'RAM-VAR-006-12',
        images: [
          { id: 6011, src: 'https://picsum.photos/seed/rosas-12-1/600/600', alt: '12 Rosas 1', is_primary: true },
          { id: 6012, src: 'https://picsum.photos/seed/rosas-12-2/600/600', alt: '12 Rosas 2', is_primary: false },
          { id: 6013, src: 'https://picsum.photos/seed/rosas-12-3/600/600', alt: '12 Rosas 3', is_primary: false },
        ]
      },
      {
        id: 602, name: '24 Rosas', price: 1150, stock: 10, code: 'RAM-VAR-006-24',
        images: [
          { id: 6021, src: 'https://picsum.photos/seed/rosas-24-1/600/600', alt: '24 Rosas 1', is_primary: true },
          { id: 6022, src: 'https://picsum.photos/seed/rosas-24-2/600/600', alt: '24 Rosas 2', is_primary: false },
          { id: 6023, src: 'https://picsum.photos/seed/rosas-24-3/600/600', alt: '24 Rosas 3', is_primary: false },
        ]
      },
      {
        id: 603, name: '50 Rosas', price: 2100, stock: 5, code: 'RAM-VAR-006-50',
        images: [
          { id: 6031, src: 'https://picsum.photos/seed/rosas-50-1/600/600', alt: '50 Rosas 1', is_primary: true },
          { id: 6032, src: 'https://picsum.photos/seed/rosas-50-2/600/600', alt: '50 Rosas 2', is_primary: false },
          { id: 6033, src: 'https://picsum.photos/seed/rosas-50-3/600/600', alt: '50 Rosas 3', is_primary: false },
        ]
      }
    ],
    occasions: [findOcc(3), findOcc(7)],
    allow_photo: false
  },

  // --- 3. PRODUCTO CON VARIANTES: ORQUÍDEA (ID 11) ---
  {
    id: 11,
    name: 'Orquídea Real Phalaenopsis',
    slug: 'orquidea-real-varas',
    code: 'PLA-VAR-011',
    description: 'La reina de las plantas de interior. Nuestra orquídea real se entrega en maceta de cerámica premium.',
    short_description: 'Orquídea premium con opciones de varas.',
    price: 750,
    stock: 20,
    has_variants: true,
    status: 'publicado',
    category: findCat(3),
    tags: [findTag(4), findTag(7)],
    image: 'https://picsum.photos/seed/orq-real-main/600/600',
    images: [
      { id: 11001, src: 'https://picsum.photos/seed/orq-real-1/600/600', alt: 'Orquídea 1', is_primary: true },
      { id: 11002, src: 'https://picsum.photos/seed/orq-real-2/600/600', alt: 'Orquídea 2', is_primary: false },
      { id: 11003, src: 'https://picsum.photos/seed/orq-real-3/600/600', alt: 'Orquídea 3', is_primary: false },
    ],
    variants: [
      {
        id: 1101, name: '1 Vara Floral', price: 750, stock: 10, code: 'PLA-VAR-011-1V',
        images: [
          { id: 11011, src: 'https://picsum.photos/seed/orq-1v-1/600/600', alt: '1 vara 1', is_primary: true },
          { id: 11012, src: 'https://picsum.photos/seed/orq-1v-2/600/600', alt: '1 vara 2', is_primary: false },
          { id: 11013, src: 'https://picsum.photos/seed/orq-1v-3/600/600', alt: '1 vara 3', is_primary: false },
        ]
      },
      {
        id: 1102, name: '2 Varas Florales', price: 1200, stock: 7, code: 'PLA-VAR-011-2V',
        images: [
          { id: 11021, src: 'https://picsum.photos/seed/orq-2v-1/600/600', alt: '2 varas 1', is_primary: true },
          { id: 11022, src: 'https://picsum.photos/seed/orq-2v-2/600/600', alt: '2 varas 2', is_primary: false },
          { id: 11023, src: 'https://picsum.photos/seed/orq-2v-3/600/600', alt: '2 varas 3', is_primary: false },
        ]
      }
    ],
    occasions: [findOcc(2), findOcc(5)],
    allow_photo: false
  },

  // --- 4. PRODUCTO CON VARIANTES: PAQUETE (ID 16) ---
  {
    id: 16,
    name: 'Paquete "Sorpresa Perfecta"',
    slug: 'paquete-sorpresa-perfecta',
    code: 'PAQ-VAR-016',
    description: 'Haz que su día sea inolvidable. Elige el nivel de sorpresa.',
    short_description: 'Paquete escalable con flores y más.',
    price: 950,
    stock: 12,
    has_variants: true,
    status: 'publicado',
    category: findCat(4),
    tags: [findTag(1), findTag(5)],
    image: 'https://picsum.photos/seed/paq-main/600/600',
    images: [
      { id: 16001, src: 'https://picsum.photos/seed/paq-1/600/600', alt: 'Paquete 1', is_primary: true },
      { id: 16002, src: 'https://picsum.photos/seed/paq-2/600/600', alt: 'Paquete 2', is_primary: false },
      { id: 16003, src: 'https://picsum.photos/seed/paq-3/600/600', alt: 'Paquete 3', is_primary: false },
    ],
    variants: [
      {
        id: 1601, name: 'Básico (Flores + Globo)', price: 950, stock: 10, code: 'PAQ-VAR-016-BA',
        images: [
          { id: 16011, src: 'https://picsum.photos/seed/paq-ba-1/600/600', alt: 'Básico 1', is_primary: true },
          { id: 16012, src: 'https://picsum.photos/seed/paq-ba-2/600/600', alt: 'Básico 2', is_primary: false },
          { id: 16013, src: 'https://picsum.photos/seed/paq-ba-3/600/600', alt: 'Básico 3', is_primary: false },
        ]
      },
      {
        id: 1602, name: 'Plus (Flores + Globo + Choc)', price: 1350, stock: 8, code: 'PAQ-VAR-016-PL',
        images: [
          { id: 16021, src: 'https://picsum.photos/seed/paq-pl-1/600/600', alt: 'Plus 1', is_primary: true },
          { id: 16022, src: 'https://picsum.photos/seed/paq-pl-2/600/600', alt: 'Plus 2', is_primary: false },
          { id: 16023, src: 'https://picsum.photos/seed/paq-pl-3/600/600', alt: 'Plus 3', is_primary: false },
        ]
      }
    ],
    occasions: [findOcc(1)],
    allow_photo: false
  },

  // --- 5. PRODUCTO CON VARIANTES: OSO (ID 21) ---
  {
    id: 21,
    name: 'Oso de Felpa Abrazable',
    slug: 'oso-felpa-abrazable',
    code: 'COM-VAR-021',
    description: 'El compañero perfecto para cualquier regalo.',
    short_description: 'Peluche de oso suave en 3 tamaños.',
    price: 350,
    stock: 40,
    has_variants: true,
    status: 'publicado',
    category: findCat(11),
    tags: [findTag(1)],
    image: 'https://picsum.photos/seed/bear-var-main/600/600',
    images: [
      { id: 21001, src: 'https://picsum.photos/seed/bear-var-1/600/600', alt: 'Oso 1', is_primary: true },
      { id: 21002, src: 'https://picsum.photos/seed/bear-var-2/600/600', alt: 'Oso 2', is_primary: false },
      { id: 21003, src: 'https://picsum.photos/seed/bear-var-3/600/600', alt: 'Oso 3', is_primary: false },
    ],
    variants: [
      {
        id: 2101, name: 'Pequeño (30cm)', price: 350, stock: 20, code: 'COM-VAR-021-30',
        images: [
          { id: 21011, src: 'https://picsum.photos/seed/bear-30-1/600/600', alt: 'Pequeño 1', is_primary: true },
          { id: 21012, src: 'https://picsum.photos/seed/bear-30-2/600/600', alt: 'Pequeño 2', is_primary: false },
          { id: 21013, src: 'https://picsum.photos/seed/bear-30-3/600/600', alt: 'Pequeño 3', is_primary: false },
        ]
      },
      {
        id: 2102, name: 'Mediano (60cm)', price: 750, stock: 15, code: 'COM-VAR-021-60',
        images: [
          { id: 21021, src: 'https://picsum.photos/seed/bear-60-1/600/600', alt: 'Mediano 1', is_primary: true },
          { id: 21022, src: 'https://picsum.photos/seed/bear-60-2/600/600', alt: 'Mediano 2', is_primary: false },
          { id: 21023, src: 'https://picsum.photos/seed/bear-60-3/600/600', alt: 'Mediano 3', is_primary: false },
        ]
      }
    ],
    occasions: [findOcc(1)],
    allow_photo: false
  },

  // --- ARREGLOS FLORALES (4 más) ---
  {
    id: 2, name: 'Caja Corazón de Girasoles', slug: 'caja-corazon-girasoles', code: 'ARR-GIR-002',
    description: 'Caja en forma de corazón con girasoles frescos.', price: 850, stock: 15, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(2)],
    image: 'https://picsum.photos/seed/gir1/600/600',
    images: [
      { id: 104, src: 'https://picsum.photos/seed/gir1/600/600', alt: 'Girasoles 1', is_primary: true },
      { id: 105, src: 'https://picsum.photos/seed/gir2/600/600', alt: 'Girasoles 2', is_primary: false },
      { id: 106, src: 'https://picsum.photos/seed/gir3/600/600', alt: 'Girasoles 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: true, photo_price: 50
  },
  {
    id: 3, name: 'Arreglo Exótico Tropical', slug: 'arreglo-exotico-tropical', code: 'ARR-TRO-003',
    description: 'Aves del paraíso y anturios únicos.', price: 1200, stock: 8, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/tro1/600/600',
    images: [
      { id: 107, src: 'https://picsum.photos/seed/tro1/600/600', alt: 'Tropical 1', is_primary: true },
      { id: 108, src: 'https://picsum.photos/seed/tro2/600/600', alt: 'Tropical 2', is_primary: false },
      { id: 109, src: 'https://picsum.photos/seed/tro3/600/600', alt: 'Tropical 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(5)], allow_photo: false
  },
  {
    id: 4, name: 'Canasta Silvestre', slug: 'canasta-silvestre', code: 'ARR-CAM-004',
    description: 'Flores mixtas de temporada rústicas.', price: 750, stock: 20, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(6)],
    image: 'https://picsum.photos/seed/cam1/600/600',
    images: [
      { id: 110, src: 'https://picsum.photos/seed/cam1/600/600', alt: 'Silvestre 1', is_primary: true },
      { id: 111, src: 'https://picsum.photos/seed/cam2/600/600', alt: 'Silvestre 2', is_primary: false },
      { id: 112, src: 'https://picsum.photos/seed/cam3/600/600', alt: 'Silvestre 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 5, name: 'Arreglo Zen de Lirios', slug: 'arreglo-zen-lirios', code: 'ARR-ZEN-005',
    description: 'Lirios blancos sobre base de piedra.', price: 950, stock: 12, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(4)],
    image: 'https://picsum.photos/seed/zen1/600/600',
    images: [
      { id: 113, src: 'https://picsum.photos/seed/zen1/600/600', alt: 'Zen 1', is_primary: true },
      { id: 114, src: 'https://picsum.photos/seed/zen2/600/600', alt: 'Zen 2', is_primary: false },
      { id: 115, src: 'https://picsum.photos/seed/zen3/600/600', alt: 'Zen 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(6)], allow_photo: false
  },

  // --- RAMOS (4 más) ---
  {
    id: 7, name: 'Ramo Tulipanes Arcoíris', slug: 'ramo-tulipanes-arcoiris', code: 'RAM-TUL-007',
    description: 'Vibrantes tulipanes de colores.', price: 980, stock: 15, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(2)],
    image: 'https://picsum.photos/seed/tulip1/600/600',
    images: [
      { id: 204, src: 'https://picsum.photos/seed/tulip1/600/600', alt: 'Tulipán 1', is_primary: true },
      { id: 205, src: 'https://picsum.photos/seed/tulip2/600/600', alt: 'Tulipán 2', is_primary: false },
      { id: 206, src: 'https://picsum.photos/seed/tulip3/600/600', alt: 'Tulipán 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(3)], allow_photo: false
  },
  {
    id: 8, name: 'Bouquet de Peonías', slug: 'bouquet-peonias', code: 'RAM-PEO-008',
    description: 'Tonos pastel románticos.', price: 1350, stock: 5, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(4)],
    image: 'https://picsum.photos/seed/peo1/600/600',
    images: [
      { id: 207, src: 'https://picsum.photos/seed/peo1/600/600', alt: 'Peonía 1', is_primary: true },
      { id: 208, src: 'https://picsum.photos/seed/peo2/600/600', alt: 'Peonía 2', is_primary: false },
      { id: 209, src: 'https://picsum.photos/seed/peo3/600/600', alt: 'Peonía 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(2)], allow_photo: false
  },
  {
    id: 9, name: 'Girasoles y Margaritas', slug: 'girasoles-margaritas', code: 'RAM-GIR-009',
    description: 'Atado fresco y alegre.', price: 650, stock: 30, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(6)],
    image: 'https://picsum.photos/seed/girmar1/600/600',
    images: [
      { id: 210, src: 'https://picsum.photos/seed/girmar1/600/600', alt: 'Girasol 1', is_primary: true },
      { id: 211, src: 'https://picsum.photos/seed/girmar2/600/600', alt: 'Girasol 2', is_primary: false },
      { id: 212, src: 'https://picsum.photos/seed/girmar3/600/600', alt: 'Girasol 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 10, name: 'Gerberas Multicolor', slug: 'gerberas-multicolor', code: 'RAM-GER-010',
    description: 'Color para un día brillante.', price: 580, stock: 20, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/ger1/600/600',
    images: [
      { id: 213, src: 'https://picsum.photos/seed/ger1/600/600', alt: 'Gerbera 1', is_primary: true },
      { id: 214, src: 'https://picsum.photos/seed/ger2/600/600', alt: 'Gerbera 2', is_primary: false },
      { id: 215, src: 'https://picsum.photos/seed/ger3/600/600', alt: 'Gerbera 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: false
  },

  // --- PLANTAS (4 más) ---
  {
    id: 12, name: 'Planta de Anturio', slug: 'planta-anturio', code: 'PLA-ANT-012',
    description: 'Hojas rojas brillantes.', price: 650, stock: 15, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(7)],
    image: 'https://picsum.photos/seed/ant1/600/600',
    images: [
      { id: 304, src: 'https://picsum.photos/seed/ant1/600/600', alt: 'Anturio 1', is_primary: true },
      { id: 305, src: 'https://picsum.photos/seed/ant2/600/600', alt: 'Anturio 2', is_primary: false },
      { id: 306, src: 'https://picsum.photos/seed/ant3/600/600', alt: 'Anturio 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(5)], allow_photo: false
  },
  {
    id: 13, name: 'Jardín de Suculentas', slug: 'jardin-suculentas', code: 'PLA-SUC-013',
    description: 'Mini jardín artesanal.', price: 480, stock: 25, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/suc1/600/600',
    images: [
      { id: 307, src: 'https://picsum.photos/seed/suc1/600/600', alt: 'Suculenta 1', is_primary: true },
      { id: 308, src: 'https://picsum.photos/seed/suc2/600/600', alt: 'Suculenta 2', is_primary: false },
      { id: 309, src: 'https://picsum.photos/seed/suc3/600/600', alt: 'Suculenta 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 14, name: 'Palo de Brasil', slug: 'palo-brasil', code: 'PLA-BRA-014',
    description: 'Planta de interior resistente.', price: 720, stock: 10, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/bra1/600/600',
    images: [
      { id: 310, src: 'https://picsum.photos/seed/bra1/600/600', alt: 'Brasil 1', is_primary: true },
      { id: 311, src: 'https://picsum.photos/seed/bra2/600/600', alt: 'Brasil 2', is_primary: false },
      { id: 312, src: 'https://picsum.photos/seed/bra3/600/600', alt: 'Brasil 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(4)], allow_photo: false
  },
  {
    id: 15, name: 'Cuna de Moisés', slug: 'cuna-moises', code: 'PLA-ESP-015',
    description: 'Planta purificadora elegante.', price: 550, stock: 18, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(7)],
    image: 'https://picsum.photos/seed/esp1/600/600',
    images: [
      { id: 313, src: 'https://picsum.photos/seed/esp1/600/600', alt: 'Espatifilo 1', is_primary: true },
      { id: 314, src: 'https://picsum.photos/seed/esp2/600/600', alt: 'Espatifilo 2', is_primary: false },
      { id: 315, src: 'https://picsum.photos/seed/esp3/600/600', alt: 'Espatifilo 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(6)], allow_photo: false
  },

  // --- PAQUETES (4 más) ---
  {
    id: 17, name: 'Girasoles y Bombones', slug: 'girasoles-bombones', code: 'PAQ-CEL-017',
    description: 'Girasoles con chocolates belgas.', price: 1100, stock: 12, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(7)],
    image: 'https://picsum.photos/seed/pcel1/600/600',
    images: [
      { id: 404, src: 'https://picsum.photos/seed/pcel1/600/600', alt: 'Girasol Choc 1', is_primary: true },
      { id: 405, src: 'https://picsum.photos/seed/pcel2/600/600', alt: 'Girasol Choc 2', is_primary: false },
      { id: 406, src: 'https://picsum.photos/seed/pcel3/600/600', alt: 'Girasol Choc 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 18, name: 'Tulipanes y Vino', slug: 'tulipanes-vino', code: 'PAQ-BRI-018',
    description: 'Sofisticado set de regalo.', price: 1680, stock: 8, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(4)],
    image: 'https://picsum.photos/seed/pbri1/600/600',
    images: [
      { id: 407, src: 'https://picsum.photos/seed/pbri1/600/600', alt: 'Vino 1', is_primary: true },
      { id: 408, src: 'https://picsum.photos/seed/pbri2/600/600', alt: 'Vino 2', is_primary: false },
      { id: 409, src: 'https://picsum.photos/seed/pbri3/600/600', alt: 'Vino 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(2)], allow_photo: false
  },
  {
    id: 19, name: 'Arreglo y Globos', slug: 'arreglo-globos', code: 'PAQ-GLO-019',
    description: 'Arreglo mixto con globos helio.', price: 950, stock: 15, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/pglo1/600/600',
    images: [
      { id: 410, src: 'https://picsum.photos/seed/pglo1/600/600', alt: 'Globo 1', is_primary: true },
      { id: 411, src: 'https://picsum.photos/seed/pglo2/600/600', alt: 'Globo 2', is_primary: false },
      { id: 412, src: 'https://picsum.photos/seed/pglo3/600/600', alt: 'Globo 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 20, name: 'Kit Bienvenida Bebé', slug: 'kit-bienvenida-bebe', code: 'PAQ-NAC-020',
    description: 'Flores, peluche y globos.', price: 1400, stock: 6, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(2)],
    image: 'https://picsum.photos/seed/pnac1/600/600',
    images: [
      { id: 413, src: 'https://picsum.photos/seed/pnac1/600/600', alt: 'Bebé 1', is_primary: true },
      { id: 414, src: 'https://picsum.photos/seed/pnac2/600/600', alt: 'Bebé 2', is_primary: false },
      { id: 415, src: 'https://picsum.photos/seed/pnac3/600/600', alt: 'Bebé 3', is_primary: false },
    ],
    variants: [], occasions: [findOcc(5)], allow_photo: false
  },

  // --- PELUCHES (4 más) ---
  {
    id: 22, name: 'Panda con Corazón', slug: 'panda-corazon', code: 'COM-PEL-022',
    description: 'Suave panda de peluche.', price: 450, stock: 20, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/panda1/600/600',
    images: [
      { id: 1104, src: 'https://picsum.photos/seed/panda1/600/600', alt: 'Panda 1', is_primary: true },
      { id: 1105, src: 'https://picsum.photos/seed/panda2/600/600', alt: 'Panda 2', is_primary: false },
      { id: 1106, src: 'https://picsum.photos/seed/panda3/600/600', alt: 'Panda 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 23, name: 'Conejito Blanco', slug: 'conejito-blanco', code: 'COM-PEL-023',
    description: 'Conejo de felpa extra suave.', price: 380, stock: 15, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/rabbit1/600/600',
    images: [
      { id: 1107, src: 'https://picsum.photos/seed/rabbit1/600/600', alt: 'Conejo 1', is_primary: true },
      { id: 1108, src: 'https://picsum.photos/seed/rabbit2/600/600', alt: 'Conejo 2', is_primary: false },
      { id: 1109, src: 'https://picsum.photos/seed/rabbit3/600/600', alt: 'Conejo 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 24, name: 'Unicornio Mágico', slug: 'unicornio-magico', code: 'COM-PEL-024',
    description: 'Colores y brillo.', price: 550, stock: 12, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/uni1/600/600',
    images: [
      { id: 1110, src: 'https://picsum.photos/seed/uni1/600/600', alt: 'Uni 1', is_primary: true },
      { id: 1111, src: 'https://picsum.photos/seed/uni2/600/600', alt: 'Uni 2', is_primary: false },
      { id: 1112, src: 'https://picsum.photos/seed/uni3/600/600', alt: 'Uni 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 25, name: 'León Valiente', slug: 'leon-valiente', code: 'COM-PEL-025',
    description: 'Melena esponjosa.', price: 420, stock: 8, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/lion1/600/600',
    images: [
      { id: 1113, src: 'https://picsum.photos/seed/lion1/600/600', alt: 'León 1', is_primary: true },
      { id: 1114, src: 'https://picsum.photos/seed/lion2/600/600', alt: 'León 2', is_primary: false },
      { id: 1115, src: 'https://picsum.photos/seed/lion3/600/600', alt: 'León 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },

  // --- GLOBOS (5) ---
  {
    id: 26, name: 'Bouquet Cumpleaños', slug: 'bouquet-cumple', code: 'COM-GLO-026',
    description: '5 globos helio.', price: 350, stock: 50, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/ball1/600/600',
    images: [
      { id: 1201, src: 'https://picsum.photos/seed/ball1/600/600', alt: 'Globo 1', is_primary: true },
      { id: 1202, src: 'https://picsum.photos/seed/ball2/600/600', alt: 'Globo 2', is_primary: false },
      { id: 1203, src: 'https://picsum.photos/seed/ball3/600/600', alt: 'Globo 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 27, name: 'Número Gigante', slug: 'numero-gigante', code: 'COM-GLO-027',
    description: '1 metro de altura.', price: 280, stock: 100, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/num1/600/600',
    images: [
      { id: 1204, src: 'https://picsum.photos/seed/num1/600/600', alt: 'Num 1', is_primary: true },
      { id: 1205, src: 'https://picsum.photos/seed/num2/600/600', alt: 'Num 2', is_primary: false },
      { id: 1206, src: 'https://picsum.photos/seed/num3/600/600', alt: 'Num 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 28, name: 'Globo I Love You', slug: 'globo-love', code: 'COM-GLO-028',
    description: 'Corazón metálico.', price: 150, stock: 60, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/love1/600/600',
    images: [
      { id: 1207, src: 'https://picsum.photos/seed/love1/600/600', alt: 'Love 1', is_primary: true },
      { id: 1208, src: 'https://picsum.photos/seed/love2/600/600', alt: 'Love 2', is_primary: false },
      { id: 1209, src: 'https://picsum.photos/seed/love3/600/600', alt: 'Love 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 29, name: 'Estrellas Doradas', slug: 'estrellas-doradas', code: 'COM-GLO-029',
    description: 'Set de 3 estrellas.', price: 220, stock: 45, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/star1/600/600',
    images: [
      { id: 1210, src: 'https://picsum.photos/seed/star1/600/600', alt: 'Star 1', is_primary: true },
      { id: 1211, src: 'https://picsum.photos/seed/star2/600/600', alt: 'Star 2', is_primary: false },
      { id: 1212, src: 'https://picsum.photos/seed/star3/600/600', alt: 'Star 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 30, name: 'Globo Personaje', slug: 'globo-personaje-tv', code: 'COM-GLO-030',
    description: 'Personaje animado.', price: 180, stock: 30, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/char1/600/600',
    images: [
      { id: 1213, src: 'https://picsum.photos/seed/char1/600/600', alt: 'Char 1', is_primary: true },
      { id: 1214, src: 'https://picsum.photos/seed/char2/600/600', alt: 'Char 2', is_primary: false },
      { id: 1215, src: 'https://picsum.photos/seed/char3/600/600', alt: 'Char 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },

  // --- CHOCOLATES (5) ---
  {
    id: 31, name: 'Trufas de Licor', slug: 'trufas-licor', code: 'COM-CHOC-031',
    description: 'Artesanales.', price: 580, stock: 20, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/trufa1/600/600',
    images: [
      { id: 1301, src: 'https://picsum.photos/seed/trufa1/600/600', alt: 'Trufa 1', is_primary: true },
      { id: 1302, src: 'https://picsum.photos/seed/trufa2/600/600', alt: 'Trufa 2', is_primary: false },
      { id: 1303, src: 'https://picsum.photos/seed/trufa3/600/600', alt: 'Trufa 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 32, name: 'Bombones Suizos', slug: 'bombones-suizos', code: 'COM-CHOC-032',
    description: 'Chocolate con leche.', price: 420, stock: 35, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/choc1/600/600',
    images: [
      { id: 1304, src: 'https://picsum.photos/seed/choc1/600/600', alt: 'Choc 1', is_primary: true },
      { id: 1305, src: 'https://picsum.photos/seed/choc2/600/600', alt: 'Choc 2', is_primary: false },
      { id: 1306, src: 'https://picsum.photos/seed/choc3/600/600', alt: 'Choc 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 33, name: 'Barra Artesanal', slug: 'barra-artesanal', code: 'COM-CHOC-033',
    description: '70% cacao.', price: 180, stock: 50, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/bar1/600/600',
    images: [
      { id: 1307, src: 'https://picsum.photos/seed/bar1/600/600', alt: 'Barra 1', is_primary: true },
      { id: 1308, src: 'https://picsum.photos/seed/bar2/600/600', alt: 'Barra 2', is_primary: false },
      { id: 1309, src: 'https://picsum.photos/seed/bar3/600/600', alt: 'Barra 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 34, name: 'Macarrones Franceses', slug: 'macarrones-franceses', code: 'COM-CHOC-034',
    description: 'Set de 8.', price: 390, stock: 12, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/mac1/600/600',
    images: [
      { id: 1310, src: 'https://picsum.photos/seed/mac1/600/600', alt: 'Mac 1', is_primary: true },
      { id: 1311, src: 'https://picsum.photos/seed/mac2/600/600', alt: 'Mac 2', is_primary: false },
      { id: 1312, src: 'https://picsum.photos/seed/mac3/600/600', alt: 'Mac 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 35, name: 'Dulces Mexicanos', slug: 'dulces-mexicanos', code: 'COM-CHOC-035',
    description: 'Tradicionales.', price: 480, stock: 15, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/mex1/600/600',
    images: [
      { id: 1313, src: 'https://picsum.photos/seed/mex1/600/600', alt: 'Mex 1', is_primary: true },
      { id: 1314, src: 'https://picsum.photos/seed/mex2/600/600', alt: 'Mex 2', is_primary: false },
      { id: 1315, src: 'https://picsum.photos/seed/mex3/600/600', alt: 'Mex 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },

  // --- VINOS (5) ---
  {
    id: 36, name: 'Tequila Reposado', slug: 'tequila-reposado', code: 'COM-VIN-036',
    description: 'Reserva especial.', price: 1100, stock: 10, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/teq1/600/600',
    images: [
      { id: 1401, src: 'https://picsum.photos/seed/teq1/600/600', alt: 'Teq 1', is_primary: true },
      { id: 1402, src: 'https://picsum.photos/seed/teq2/600/600', alt: 'Teq 2', is_primary: false },
      { id: 1403, src: 'https://picsum.photos/seed/teq3/600/600', alt: 'Teq 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 37, name: 'Mezcal Joven', slug: 'mezcal-joven', code: 'COM-VIN-037',
    description: 'Artesanal.', price: 950, stock: 8, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/mez1/600/600',
    images: [
      { id: 1404, src: 'https://picsum.photos/seed/mez1/600/600', alt: 'Mez 1', is_primary: true },
      { id: 1405, src: 'https://picsum.photos/seed/mez2/600/600', alt: 'Mez 2', is_primary: false },
      { id: 1406, src: 'https://picsum.photos/seed/mez3/600/600', alt: 'Mez 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 38, name: 'Vino Rosado', slug: 'vino-rosado', code: 'COM-VIN-038',
    description: 'Espumoso.', price: 680, stock: 15, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/ros1/600/600',
    images: [
      { id: 1407, src: 'https://picsum.photos/seed/ros1/600/600', alt: 'Ros 1', is_primary: true },
      { id: 1408, src: 'https://picsum.photos/seed/ros2/600/600', alt: 'Ros 2', is_primary: false },
      { id: 1409, src: 'https://picsum.photos/seed/ros3/600/600', alt: 'Ros 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 39, name: 'Champagne Brut', slug: 'champagne-brut', code: 'COM-VIN-039',
    description: 'Premium.', price: 1850, stock: 5, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/cha1/600/600',
    images: [
      { id: 1410, src: 'https://picsum.photos/seed/cha1/600/600', alt: 'Cha 1', is_primary: true },
      { id: 1411, src: 'https://picsum.photos/seed/cha2/600/600', alt: 'Cha 2', is_primary: false },
      { id: 1412, src: 'https://picsum.photos/seed/cha3/600/600', alt: 'Cha 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 40, name: 'Vino Tinto', slug: 'vino-tinto', code: 'COM-VIN-040',
    description: 'Reserva.', price: 540, stock: 25, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/tin1/600/600',
    images: [
      { id: 1413, src: 'https://picsum.photos/seed/tin1/600/600', alt: 'Tin 1', is_primary: true },
      { id: 1414, src: 'https://picsum.photos/seed/tin2/600/600', alt: 'Tin 2', is_primary: false },
      { id: 1415, src: 'https://picsum.photos/seed/tin3/600/600', alt: 'Tin 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },

  // --- CAJAS (5) ---
  {
    id: 41, name: 'Caja Terciopelo', slug: 'caja-terciopelo', code: 'COM-CAJA-041',
    description: 'Rosa pastel.', price: 450, stock: 20, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/crosa1/600/600',
    images: [
      { id: 1501, src: 'https://picsum.photos/seed/crosa1/600/600', alt: 'Caja 1', is_primary: true },
      { id: 1502, src: 'https://picsum.photos/seed/crosa2/600/600', alt: 'Caja 2', is_primary: false },
      { id: 1503, src: 'https://picsum.photos/seed/crosa3/600/600', alt: 'Caja 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 42, name: 'Caja Madera', slug: 'caja-madera', code: 'COM-CAJA-042',
    description: 'Rústica.', price: 320, stock: 30, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/cmad1/600/600',
    images: [
      { id: 1504, src: 'https://picsum.photos/seed/cmad1/600/600', alt: 'Madera 1', is_primary: true },
      { id: 1505, src: 'https://picsum.photos/seed/cmad2/600/600', alt: 'Madera 2', is_primary: false },
      { id: 1506, src: 'https://picsum.photos/seed/cmad3/600/600', alt: 'Madera 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 43, name: 'Caja Dorada', slug: 'caja-dorada', code: 'COM-CAJA-043',
    description: 'Lujo espejo.', price: 550, stock: 10, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/cgold1/600/600',
    images: [
      { id: 1507, src: 'https://picsum.photos/seed/cgold1/600/600', alt: 'Gold 1', is_primary: true },
      { id: 1508, src: 'https://picsum.photos/seed/cgold2/600/600', alt: 'Gold 2', is_primary: false },
      { id: 1509, src: 'https://picsum.photos/seed/cgold3/600/600', alt: 'Gold 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 44, name: 'Caja Hexagonal', slug: 'caja-hexagonal', code: 'COM-CAJA-044',
    description: 'Negro mate.', price: 380, stock: 15, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/chex1/600/600',
    images: [
      { id: 1510, src: 'https://picsum.photos/seed/chex1/600/600', alt: 'Hex 1', is_primary: true },
      { id: 1511, src: 'https://picsum.photos/seed/chex2/600/600', alt: 'Hex 2', is_primary: false },
      { id: 1512, src: 'https://picsum.photos/seed/chex3/600/600', alt: 'Hex 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  },
  {
    id: 45, name: 'Caja Vintage', slug: 'caja-vintage', code: 'COM-CAJA-045',
    description: 'Estilo europeo.', price: 520, stock: 12, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/cvin1/600/600',
    images: [
      { id: 1513, src: 'https://picsum.photos/seed/cvin1/600/600', alt: 'Vin 1', is_primary: true },
      { id: 1514, src: 'https://picsum.photos/seed/cvin2/600/600', alt: 'Vin 2', is_primary: false },
      { id: 1515, src: 'https://picsum.photos/seed/cvin3/600/600', alt: 'Vin 3', is_primary: false },
    ],
    variants: [], occasions: [], allow_photo: false
  }
].map(p => ({ 
    ...p, 
    is_deleted: false, 
    created_at: new Date().toISOString(), 
    updated_at: new Date().toISOString() 
}));

const globalForProducts = global as unknown as { allProducts: Product[] };
export const allProducts = globalForProducts.allProducts || initialProducts;

if (process.env.NODE_ENV !== 'production') {
  globalForProducts.allProducts = allProducts;
}
