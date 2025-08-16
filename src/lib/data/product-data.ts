
// src/lib/data/product-data.ts

import type { Address, Product, ProductCategory, Occasion } from "../definitions";
import { productCategories } from "./categories-data";
import { occasions } from "./occasions-data";


// This is the main source of truth for ALL products in the application now.
export const allProducts: Product[] = [
  // --- ARREGLOS ---
  {
    id: 1,
    name: 'Ramo de 12 Rosas Rojas',
    slug: 'ramo-12-rosas-rojas',
    code: 'ARR001',
    description: 'Un clásico que nunca falla. Doce rosas rojas de tallo largo, cuidadosamente seleccionadas y arregladas para expresar amor y pasión.',
    price: 850,
    sale_price: null,
    stock: 20,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'arreglos')!,
    occasions: [occasions.find(o => o.slug === 'aniversario')!, occasions.find(o => o.slug === 'amor')!],
    image: '/assets/products/ramo-rosas-rojas.webp',
    images: [
      { src: '/assets/products/ramo-rosas-rojas.webp', alt: 'Ramo clásico de 12 rosas rojas', is_primary: true },
      { src: '/assets/products/ramo-rosas-rojas-2.webp', alt: 'Vista superior del ramo de rosas', is_primary: false },
    ],
    tags: ['más vendido', 'amor', 'aniversario'],
    care: 'Mantener en agua fresca y cortar los tallos cada dos días.',
    includes: '12 rosas rojas, follaje de eucalipto, envoltura premium y listón de seda.',
    dimensions: 'Aprox. 60cm de alto x 40cm de ancho.',
    allow_photo: true,
    photo_price: 50,
    photo_image: 'https://placehold.co/100x100.png',
  },
  {
    id: 2,
    name: 'Arreglo de Girasoles "Sol de Tequila"',
    slug: 'arreglo-girasoles-sol-tequila',
    code: 'ARR002',
    description: 'Ilumina su día con la alegría de los girasoles. Un arreglo vibrante y lleno de energía positiva, perfecto para celebrar la vida.',
    price: 750,
    sale_price: null,
    stock: 15,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'arreglos')!,
    occasions: [occasions.find(o => o.slug === 'cumpleanos')!, occasions.find(o => o.slug === 'gracias')!],
    image: '/assets/products/arreglo-girasoles.webp',
    images: [
        { src: '/assets/products/arreglo-girasoles.webp', alt: 'Arreglo de girasoles en base de cerámica', is_primary: true },
    ],
    tags: ['girasoles', 'alegría', 'cumpleaños'],
    care: 'Cambiar el agua diariamente. Evitar la luz solar directa.',
    includes: '10 girasoles, solidago, y follaje variado en base de cerámica blanca.',
    dimensions: 'Aprox. 50cm de alto x 35cm de ancho.',
  },
   {
    id: 3,
    name: 'Caja de Rosas y Tulipanes',
    slug: 'caja-rosas-tulipanes',
    code: 'ARR003',
    description: 'Elegancia y sofisticación en una caja. Combinación de rosas suaves y tulipanes coloridos, presentados en una elegante caja redonda.',
    price: 1200,
    sale_price: 1050,
    stock: 10,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'arreglos')!,
    occasions: [occasions.find(o => o.slug === 'amor')!, occasions.find(o => o.slug === 'aniversario')!],
    image: '/assets/products/caja-rosas-tulipanes.webp',
    images: [
        { src: '/assets/products/caja-rosas-tulipanes.webp', alt: 'Caja redonda con rosas y tulipanes', is_primary: true },
    ],
    tags: ['lujo', 'moderno', 'declaración'],
    care: 'Las flores vienen en espuma floral. Añadir un poco de agua cada dos días.',
    includes: 'Rosas, tulipanes y claveles en caja de lujo redonda.',
    dimensions: 'Diámetro 30cm, Alto 25cm.',
    allow_photo: true,
    photo_price: 75,
    photo_image: 'https://placehold.co/100x100.png',
  },
  // --- RAMOS (Subcategoría de Arreglos) ---
  {
    id: 4,
    name: 'Ramo Buchón de Rosas',
    slug: 'ramo-buchon-rosas',
    code: 'RAM001',
    description: 'Para un impacto inolvidable. Rosas premium envueltas en un estilo "buchón" que roba todas las miradas. Elige el color y la cantidad para crear el regalo perfecto.',
    price: 0, // Price is defined in variants
    sale_price: null,
    stock: 0, // Stock is defined in variants
    has_variants: true,
    status: 'publicado',
    category: productCategories.find(c => c.slug === 'ramos')!,
    occasions: [occasions.find(o => o.slug === 'aniversario')!, occasions.find(o => o.slug === 'amor')!],
    image: '/assets/products/ramo-buchon-50.webp',
     images: [
        { src: '/assets/products/ramo-buchon-50.webp', alt: 'Ramo buchón de 50 rosas', is_primary: true },
    ],
    tags: ['buchón', 'lujo', 'impresionante'],
    care: 'Al recibir, cortar los tallos 2cm en diagonal y colocar en un jarrón grande con suficiente agua fresca. Cambiar el agua cada día y mantener alejado del sol directo.',
    includes: 'Rosas de la más alta calidad, envoltura de papel coreano de lujo, y un gran listón de seda a juego.',
    dimensions: 'Varía según la cantidad de rosas.',
    variants: [
      { id: 1, name: '50 Rosas', price: 2500, sale_price: 2300, stock: 10, code: 'RAM001-50', description: 'Un impresionante ramo con 50 rosas frescas, perfecto para una gran declaración.', dimensions: 'Aprox. 70cm de alto' },
      { id: 2, name: '100 Rosas', price: 4800, sale_price: null, stock: 5, code: 'RAM001-100', description: 'El máximo lujo. Cien rosas para expresar un amor sin límites. Un regalo que dejará sin palabras.', dimensions: 'Aprox. 80cm de alto' },
      { id: 3, name: '200 Rosas', price: 9000, sale_price: null, stock: 0, code: 'RAM001-200', description: 'La extravagancia hecha ramo. Doscientas rosas para el gesto más grandioso e inolvidable.', dimensions: 'Aprox. 90cm de alto' },
    ]
  },
  {
    id: 7,
    name: 'Ramo Buchón de 100 Tulipanes',
    slug: 'ramo-buchon-tulipanes',
    code: 'RAM002',
    description: 'Un impresionante ramo con 100 tulipanes frescos de colores variados, ideal para una declaración de amor elegante y original.',
    price: 3200,
    sale_price: 2950,
    stock: 8,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'ramos')!,
    occasions: [occasions.find(o => o.slug === 'amor')!, occasions.find(o => o.slug === 'aniversario')!],
    image: '/assets/products/ramo-buchon-tulipanes.webp',
    images: [{ src: '/assets/products/ramo-buchon-tulipanes.webp', alt: 'Ramo buchón de 100 tulipanes de colores', is_primary: true }],
    tags: ['buchón', 'lujo', 'tulipanes'],
    care: 'Mantener en agua fresca y en un lugar fresco, lejos del sol directo.',
    includes: '100 tulipanes de colores variados, envoltura de lujo y listón.',
    dimensions: 'Aprox. 65cm de alto x 55cm de ancho.',
  },
   {
    id: 10,
    name: 'Canasta de Lirios y Margaritas',
    slug: 'canasta-lirios-margaritas',
    code: 'ARR004',
    description: 'Una canasta campestre que evoca frescura y ternura. La combinación de lirios perfumados y margaritas alegres es ideal para enviar buenos deseos.',
    price: 0,
    sale_price: null,
    stock: 0,
    has_variants: true,
    status: 'publicado',
    category: productCategories.find(c => c.slug === 'arreglos')!,
    occasions: [occasions.find(o => o.slug === 'recuperate')!, occasions.find(o => o.slug === 'gracias')!],
    image: '/assets/products/canasta-flores-1.webp',
    images: [
      { src: '/assets/products/canasta-flores-1.webp', alt: 'Canasta de Lirios y Margaritas', is_primary: true },
    ],
    tags: ['canasta', 'fresco', 'delicado'],
    care: 'Las flores vienen en espuma floral. Añadir un vaso de agua fresca al centro de la espuma cada dos días.',
    includes: 'Canasta de mimbre tejida a mano, flores variadas, y tarjeta para dedicatoria.',
    dimensions: 'Varía según el tamaño seleccionado.',
    variants: [
      { id: 4, name: 'Pequeña', price: 650, sale_price: null, stock: 15, code: 'ARR004-S', description: 'Un detalle encantador. Incluye 2 varas de lirio y un generoso manojo de margaritas.', dimensions: 'Aprox. 30cm de alto' },
      { id: 5, name: 'Mediana', price: 890, sale_price: 850, stock: 10, code: 'ARR004-M', description: 'El tamaño perfecto para sorprender. Incluye 4 varas de lirio, margaritas y follaje extra.', dimensions: 'Aprox. 40cm de alto' },
      { id: 6, name: 'Grande', price: 1150, sale_price: null, stock: 8, code: 'ARR004-L', description: 'Una canasta abundante y espectacular. Con 6 varas de lirio y el doble de margaritas para un gran impacto.', dimensions: 'Aprox. 50cm de alto' },
    ]
  },
  // --- FLORES EXÓTICAS (Subcategoría de Arreglos) ---
  {
    id: 8,
    name: 'Arreglo de Orquídeas y Aves del Paraíso',
    slug: 'arreglo-orquideas-aves-paraiso',
    code: 'EXO001',
    description: 'Un diseño exótico y tropical que combina la elegancia de las orquídeas con la vibrante forma de las aves del paraíso.',
    price: 1800,
    sale_price: null,
    stock: 7,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'flores-exoticas')!,
    occasions: [occasions.find(o => o.slug === 'inauguracion')!, occasions.find(o => o.slug === 'gracias')!],
    image: '/assets/products/arreglo-exotico-1.webp',
    images: [{ src: '/assets/products/arreglo-exotico-1.webp', alt: 'Arreglo floral con orquídeas y aves del paraíso', is_primary: true }],
    tags: ['exótico', 'tropical', 'lujo'],
    care: 'Pulverizar agua sobre las hojas ocasionalmente. Mantener en un lugar iluminado sin sol directo.',
    includes: 'Orquídeas Cymbidium, Aves del Paraíso, y follajes tropicales en base de cerámica alta.',
    dimensions: 'Aprox. 80cm de alto x 50cm de ancho.',
  },
  {
    id: 9,
    name: 'Diseño Tropical con Anturios',
    slug: 'diseno-tropical-anturios',
    code: 'EXO002',
    description: 'Un arreglo moderno y minimalista con la distintiva belleza de los anturios rojos y follajes exóticos.',
    price: 1650,
    sale_price: null,
    stock: 11,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'flores-exoticas')!,
    occasions: [occasions.find(o => o.slug === 'inauguracion')!, occasions.find(o => o.slug === 'agradecimiento')!],
    image: '/assets/products/arreglo-exotico-2.webp',
    images: [{ src: '/assets/products/arreglo-exotico-2.webp', alt: 'Arreglo moderno con anturios rojos', is_primary: true }],
    tags: ['exótico', 'moderno', 'anturios'],
    care: 'Mantener la espuma floral húmeda. Limpiar las hojas con un paño húmedo.',
    includes: 'Anturios rojos, hojas de monstera, y otros follajes en base de vidrio.',
    dimensions: 'Aprox. 70cm de alto x 45cm de ancho.',
  },
  // --- PLANTAS ---
  {
    id: 5,
    name: 'Orquídea Phalaenopsis Blanca',
    slug: 'orquidea-phalaenopsis-blanca',
    code: 'PLA001',
    description: 'Un regalo elegante y duradero. La orquídea Phalaenopsis es conocida por su belleza y facilidad de cuidado relativo.',
    price: 950,
    sale_price: null,
    stock: 12,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'plantas')!,
    occasions: [occasions.find(o => o.slug === 'gracias')!, occasions.find(o => o.slug === 'inauguracion')!],
    image: '/assets/products/orquidea-blanca.webp',
     images: [
        { src: '/assets/products/orquidea-blanca.webp', alt: 'Orquídea Phalaenopsis en maceta', is_primary: true },
    ],
    tags: ['planta', 'elegante', 'duradero'],
    care: 'Regar una vez por semana, solo cuando el sustrato esté seco. No encharcar. Necesita luz indirecta.',
    includes: 'Orquídea de dos varas en maceta de cerámica.',
    dimensions: 'Aprox. 60-70cm de alto.',
  },
  // --- PAQUETES ---
  {
    id: 6,
    name: 'Paquete Cumpleaños Feliz',
    slug: 'paquete-cumpleanos-feliz',
    code: 'PAQ001',
    description: 'El kit completo para celebrar. Incluye un vibrante arreglo floral, un globo de cumpleaños y deliciosos chocolates.',
    price: 1350,
    sale_price: null,
    stock: 10,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'paquetes')!,
    occasions: [occasions.find(o => o.slug === 'cumpleanos')!],
    image: '/assets/products/paquete-cumpleanos.webp',
     images: [
        { src: '/assets/products/paquete-cumpleanos.webp', alt: 'Paquete de cumpleaños con flores y regalos', is_primary: true },
    ],
    tags: ['paquete', 'cumpleaños', 'completo'],
    includes: 'Arreglo de gerberas y rosas, globo metálico de 18", y caja de chocolates Ferrero Rocher de 8 pz.',
  },
];

export const recommendedProducts = allProducts.filter(p => p.tags?.includes('más vendido') || p.id % 2 === 0).slice(0, 4);

export const allComplements: Product[] = [
  {
    id: 101,
    name: 'Globo "Feliz Cumpleaños"',
    slug: 'globo-feliz-cumpleanos',
    code: 'GLO001',
    description: 'Globo metálico de 18 pulgadas con helio.',
    price: 150,
    stock: 50,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'globos')!,
    image: '/assets/complements/globo-cumpleanos.webp',
  },
  {
    id: 102,
    name: 'Caja de Chocolates Ferrero Rocher (16 pz)',
    slug: 'chocolates-ferrero-16',
    code: 'CHO001',
    description: 'Clásicos chocolates Ferrero Rocher en presentación de 16 piezas.',
    price: 250,
    stock: 30,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'chocolates')!,
    image: '/assets/complements/chocolates-ferrero.webp',
  },
  {
    id: 103,
    name: 'Oso de Peluche Clásico',
    slug: 'oso-peluche-clasico',
    code: 'PEL001',
    description: 'Tierno oso de peluche color café, 30cm de alto.',
    price: 350,
    stock: 25,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'peluches')!,
    image: '/assets/complements/oso-peluche.webp',
  },
  {
    id: 104,
    name: 'Pastel de Chocolate Individual',
    slug: 'pastel-chocolate-individual',
    code: 'PAS001',
    description: 'Deliciosa rebanada de pastel de chocolate para endulzar el momento.',
    price: 180,
    stock: 15,
    status: 'publicado',
    has_variants: false,
    category: productCategories.find(c => c.slug === 'pastel')!,
    image: '/assets/complements/pastel-chocolate.webp',
  },
];

export const allComplementCategories: ProductCategory[] = productCategories.filter(
  c => c.parent_id === productCategories.find(pcat => pcat.slug === 'paquetes')?.id && c.slug !== 'complemento'
);

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
  photoPrice?: number;
}

export interface Complement {
  id: number;
  name: string;
  price: number;
  image: string;
  description?: string;
}

// TODO: This can be removed if the types are imported from definitions
export type { Address, Product, ProductCategory, ProductVariant };
