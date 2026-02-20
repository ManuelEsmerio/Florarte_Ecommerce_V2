// src/lib/data/product-data.ts
import type { Product, ProductCategory, Tag, Occasion } from "../definitions";
import { productCategories } from './categories-data';
import { allOccasions } from './occasion-data';
import { allTags } from './tag-data';

// Helper functions to link data
const findCat = (id: number): ProductCategory => productCategories.find(c => c.id === id)!;
const findOcc = (id: number): Occasion => allOccasions.find(o => o.id === id)!;
const findTag = (id: number): Tag => allTags.find(t => t.id === id)!;

const CARE_FLOWERS = 'Las flores vienen en un oasis floral hidrofílico. Verter un poco de agua en el centro diariamente, evitando mojar los pétalos directamente.';
const CARE_PLANTS = 'Colocar en un lugar con luz indirecta. Regar solo cuando la tierra esté seca al tacto. Evitar corrientes de aire frío.';

export const initialProducts: Product[] = [
  // --- ARREGLOS FLORALES (5) ---
  {
    id: 1, name: "Arreglo 'Jardín de Ensueño'", slug: 'arreglo-jardin-ensueno', code: 'ARR-VAR-001',
    description: 'Un espectacular diseño floral que crece contigo. Disponible en tres tamaños para adaptarse perfectamente a tu espacio y presupuesto.',
    short_description: 'Arreglo floral mixto disponible en varios tamaños.',
    price: 850, stock: 15, has_variants: true, status: 'publicado', category: findCat(1), tags: [findTag(2), findTag(4)],
    image: 'https://picsum.photos/seed/jardin-main/600/600',
    specifications: [
        { key: 'Forma', value: 'Circular Premium' },
        { key: 'Flores', value: 'Rosas, Lilies y Follaje' },
        { key: 'Base', value: 'Cerámica Artesanal' },
        { key: 'Duración', value: '5 a 7 días' }
    ],
    care: CARE_FLOWERS,
    variants: [
      { id: 101, name: 'Chico (12 flores)', price: 850, stock: 5, code: 'ARR-VAR-001-CH', images: [{ src: 'https://picsum.photos/seed/jardin-ch-1/600/600', alt: 'Chico 1', is_primary: true }, { src: 'https://picsum.photos/seed/jardin-ch-2/600/600', alt: 'Chico 2', is_primary: false }, { src: 'https://picsum.photos/seed/jardin-ch-3/600/600', alt: 'Chico 3', is_primary: false }] },
      { id: 102, name: 'Mediano (24 flores)', price: 1450, stock: 8, code: 'ARR-VAR-001-MD', images: [{ src: 'https://picsum.photos/seed/jardin-md-1/600/600', alt: 'Mediano 1', is_primary: true }, { src: 'https://picsum.photos/seed/jardin-md-2/600/600', alt: 'Mediano 2', is_primary: false }, { src: 'https://picsum.photos/seed/jardin-md-3/600/600', alt: 'Mediano 3', is_primary: false }] },
      { id: 103, name: 'Grande (48 flores)', price: 2600, stock: 3, code: 'ARR-VAR-001-GD', images: [{ src: 'https://picsum.photos/seed/jardin-gd-1/600/600', alt: 'Grande 1', is_primary: true }, { src: 'https://picsum.photos/seed/jardin-gd-2/600/600', alt: 'Grande 2', is_primary: false }, { src: 'https://picsum.photos/seed/jardin-gd-3/600/600', alt: 'Grande 3', is_primary: false }] }
    ],
    occasions: [findOcc(1), findOcc(2)], allow_photo: true, photo_price: 45
  },
  {
    id: 2, name: 'Caja Corazón de Girasoles', slug: 'caja-corazon-girasoles', code: 'ARR-GIR-002',
    description: 'Caja en forma de corazón con girasoles frescos y vibrantes.',
    short_description: 'Caja corazón con girasoles.', price: 850, stock: 15, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(2)],
    image: 'https://picsum.photos/seed/gir1/600/600',
    specifications: [
        { key: 'Forma', value: 'Corazón de Lujo' },
        { key: 'Cantidad', value: '8-10 Girasoles' },
        { key: 'Empaque', value: 'Caja rígida negra con listón' },
        { key: 'Tamaño', value: '30cm x 30cm' }
    ],
    care: 'Los girasoles requieren agua abundante. Verter 1/2 taza de agua en la base diariamente sin mojar los pétalos.',
    images: [{ src: 'https://picsum.photos/seed/gir1/600/600', alt: 'Girasoles 1', is_primary: true }, { src: 'https://picsum.photos/seed/gir2/600/600', alt: 'Girasoles 2', is_primary: false }, { src: 'https://picsum.photos/seed/gir3/600/600', alt: 'Girasoles 3', is_primary: false }],
    occasions: [findOcc(1), findOcc(3)], allow_photo: true, photo_price: 50
  },
  {
    id: 3, name: 'Arreglo Exótico Tropical', slug: 'arreglo-exotico-tropical', code: 'ARR-TRO-003',
    description: 'Aves del paraíso y anturios únicos para un toque selvático y elegante.',
    price: 1200, stock: 8, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/tro1/600/600',
    specifications: [
        { key: 'Estilo', value: 'Arquitectónico Tropical' },
        { key: 'Flores', value: 'Heliconias y Ginger' },
        { key: 'Altura', value: '70cm aprox.' }
    ],
    care: 'Estas flores aman la humedad. Pulverizar agua sobre el follaje una vez al día.',
    images: [{ src: 'https://picsum.photos/seed/tro1/600/600', alt: 'Tropical 1', is_primary: true }, { src: 'https://picsum.photos/seed/tro2/600/600', alt: 'Tropical 2', is_primary: false }, { src: 'https://picsum.photos/seed/tro3/600/600', alt: 'Tropical 3', is_primary: false }],
    occasions: [findOcc(5)], allow_photo: false
  },
  {
    id: 4, name: 'Canasta Silvestre de Campo', slug: 'canasta-silvestre', code: 'ARR-CAM-004',
    description: 'Flores mixtas de temporada con un estilo rústico y natural de campo.',
    price: 750, stock: 20, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(6)],
    image: 'https://picsum.photos/seed/cam1/600/600',
    specifications: [
        { key: 'Base', value: 'Canasta de Mimbre' },
        { key: 'Variedad', value: 'Flores de temporada mixtas' },
        { key: 'Look', value: 'Orgánico / Despeinado' }
    ],
    care: CARE_FLOWERS,
    images: [{ src: 'https://picsum.photos/seed/cam1/600/600', alt: 'Silvestre 1', is_primary: true }, { src: 'https://picsum.photos/seed/cam2/600/600', alt: 'Silvestre 2', is_primary: false }, { src: 'https://picsum.photos/seed/cam3/600/600', alt: 'Silvestre 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 5, name: 'Arreglo Zen de Lirios Blancos', slug: 'arreglo-zen-lirios', code: 'ARR-ZEN-005',
    description: 'Lirios blancos sobre base de piedra para un ambiente de paz y armonía.',
    price: 950, stock: 12, has_variants: false, status: 'publicado', category: findCat(1), tags: [findTag(4)],
    image: 'https://picsum.photos/seed/zen1/600/600',
    specifications: [
        { key: 'Aroma', value: 'Intenso y dulce' },
        { key: 'Color', value: 'Blanco Puro' },
        { key: 'Base', value: 'Vidrio con piedras de río' }
    ],
    care: 'Retirar los pistilos de los lirios conforme abran para evitar manchas y prolongar su vida.',
    images: [{ src: 'https://picsum.photos/seed/zen1/600/600', alt: 'Zen 1', is_primary: true }, { src: 'https://picsum.photos/seed/zen2/600/600', alt: 'Zen 2', is_primary: false }, { src: 'https://picsum.photos/seed/zen3/600/600', alt: 'Zen 3', is_primary: false }],
    occasions: [findOcc(6)], allow_photo: false
  },

  // --- RAMOS (5) ---
  {
    id: 6, name: 'Ramo de Rosas "Pasión"', slug: 'ramo-rosas-pasion', code: 'RAM-VAR-006',
    description: 'Nuestras mejores rosas seleccionadas a mano para expresar amor verdadero.',
    price: 650, stock: 30, has_variants: true, status: 'publicado', category: findCat(2), tags: [findTag(1), findTag(3)],
    image: 'https://picsum.photos/seed/pasion-main/600/600',
    specifications: [{ key: 'Tipo', value: 'Rosas de Exportación' }, { key: 'Duración', value: '6 a 9 días' }],
    care: 'Cortar los tallos 2cm en diagonal y cambiar el agua cada 2 días.',
    variants: [
      { id: 601, name: '12 Rosas', price: 650, stock: 15, code: 'RAM-VAR-006-12', images: [{ src: 'https://picsum.photos/seed/rosas-12-1/600/600', alt: '12 Rosas 1', is_primary: true }, { src: 'https://picsum.photos/seed/rosas-12-2/600/600', alt: '12 Rosas 2', is_primary: false }, { src: 'https://picsum.photos/seed/rosas-12-3/600/600', alt: '12 Rosas 3', is_primary: false }] },
      { id: 602, name: '24 Rosas', price: 1150, stock: 10, code: 'RAM-VAR-006-24', images: [{ src: 'https://picsum.photos/seed/rosas-24-1/600/600', alt: '24 Rosas 1', is_primary: true }, { src: 'https://picsum.photos/seed/rosas-24-2/600/600', alt: '24 Rosas 2', is_primary: false }, { src: 'https://picsum.photos/seed/rosas-24-3/600/600', alt: '24 Rosas 3', is_primary: false }] },
      { id: 603, name: '50 Rosas', price: 2100, stock: 5, code: 'RAM-VAR-006-50', images: [{ src: 'https://picsum.photos/seed/rosas-50-1/600/600', alt: '50 Rosas 1', is_primary: true }, { src: 'https://picsum.photos/seed/rosas-50-2/600/600', alt: '50 Rosas 2', is_primary: false }, { src: 'https://picsum.photos/seed/rosas-50-3/600/600', alt: '50 Rosas 3', is_primary: false }] }
    ],
    occasions: [findOcc(3), findOcc(7)], allow_photo: false
  },
  {
    id: 7, name: 'Ramo Tulipanes Arcoíris', slug: 'ramo-tulipanes-arcoiris', code: 'RAM-TUL-007',
    description: 'Vibrantes tulipanes de colores que alegran cualquier espacio.',
    price: 980, stock: 15, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(2)],
    image: 'https://picsum.photos/seed/tulip1/600/600',
    specifications: [{ key: 'Origen', value: 'Holandés' }, { key: 'Temporada', value: 'Invierno - Primavera' }],
    care: 'Los tulipanes siguen creciendo en el agua. Usar agua muy fría (incluso con hielos).',
    images: [{ src: 'https://picsum.photos/seed/tulip1/600/600', alt: 'Tulipán 1', is_primary: true }, { src: 'https://picsum.photos/seed/tulip2/600/600', alt: 'Tulipán 2', is_primary: false }, { src: 'https://picsum.photos/seed/tulip3/600/600', alt: 'Tulipán 3', is_primary: false }],
    occasions: [findOcc(3)], allow_photo: false
  },
  {
    id: 8, name: 'Bouquet de Peonías Rosa', slug: 'bouquet-peonias', code: 'RAM-PEO-008',
    description: 'Tonos pastel románticos en un bouquet de peonías frescas de importación.',
    price: 1350, stock: 5, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(4)],
    image: 'https://picsum.photos/seed/peo1/600/600',
    specifications: [{ key: 'Tipo', value: 'Peonía Sarah Bernhardt' }, { key: 'Aroma', value: 'Suave Floral' }],
    care: 'Si vienen cerradas, colocar en agua tibia para ayudar a la apertura.',
    images: [{ src: 'https://picsum.photos/seed/peo1/600/600', alt: 'Peonía 1', is_primary: true }, { src: 'https://picsum.photos/seed/peo2/600/600', alt: 'Peonía 2', is_primary: false }, { src: 'https://picsum.photos/seed/peo3/600/600', alt: 'Peonía 3', is_primary: false }],
    occasions: [findOcc(2)], allow_photo: false
  },
  {
    id: 9, name: 'Ramo Girasoles y Margaritas', slug: 'girasoles-margaritas', code: 'RAM-GIR-009',
    description: 'Atado fresco y alegre, ideal para desear un buen día.',
    price: 650, stock: 30, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(6)],
    image: 'https://picsum.photos/seed/girmar1/600/600',
    specifications: [{ key: 'Vibras', value: 'Alegre / Campestre' }, { key: 'Flores', value: 'Girasoles y Margaritas Blancas' }],
    care: CARE_FLOWERS,
    images: [{ src: 'https://picsum.photos/seed/girmar1/600/600', alt: 'Girasol 1', is_primary: true }, { src: 'https://picsum.photos/seed/girmar2/600/600', alt: 'Girasol 2', is_primary: false }, { src: 'https://picsum.photos/seed/girmar3/600/600', alt: 'Girasol 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 10, name: 'Gerberas Multicolor', slug: 'gerberas-multicolor', code: 'RAM-GER-010',
    description: 'Explosión de color para un día brillante y lleno de energía.',
    price: 580, stock: 20, has_variants: false, status: 'publicado', category: findCat(2), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/ger1/600/600',
    specifications: [{ key: 'Colores', value: 'Varios (según disponibilidad)' }, { key: 'Estilo', value: 'Atado Moderno' }],
    care: 'Las gerberas tienen tallos huecos; no usar demasiada agua en el florero (máximo 10cm).',
    images: [{ src: 'https://picsum.photos/seed/ger1/600/600', alt: 'Gerbera 1', is_primary: true }, { src: 'https://picsum.photos/seed/ger2/600/600', alt: 'Gerbera 2', is_primary: false }, { src: 'https://picsum.photos/seed/ger3/600/600', alt: 'Gerbera 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },

  // --- PLANTAS (5) ---
  {
    id: 11, name: 'Orquídea Real Phalaenopsis', slug: 'orquidea-real-varas', code: 'PLA-VAR-011',
    description: 'La reina de las plantas de interior en maceta de cerámica premium.',
    price: 750, stock: 20, has_variants: true, status: 'publicado', category: findCat(3), tags: [findTag(4), findTag(7)],
    image: 'https://picsum.photos/seed/orq-real-main/600/600',
    specifications: [{ key: 'Tipo', value: 'Phalaenopsis Premium' }, { key: 'Maceta', value: 'Cerámica Blanca' }],
    care: 'Regar con 3 cubos de hielo una vez por semana. No mojar las hojas.',
    variants: [
      { id: 1101, name: '1 Vara Floral', price: 750, stock: 10, code: 'PLA-VAR-011-1V', images: [{ src: 'https://picsum.photos/seed/orq-1v-1/600/600', alt: '1 vara 1', is_primary: true }, { src: 'https://picsum.photos/seed/orq-1v-2/600/600', alt: '1 vara 2', is_primary: false }, { src: 'https://picsum.photos/seed/orq-1v-3/600/600', alt: '1 vara 3', is_primary: false }] },
      { id: 1102, name: '2 Varas Florales', price: 1200, stock: 7, code: 'PLA-VAR-011-2V', images: [{ src: 'https://picsum.photos/seed/orq-2v-1/600/600', alt: '2 varas 1', is_primary: true }, { src: 'https://picsum.photos/seed/orq-2v-2/600/600', alt: '2 varas 2', is_primary: false }, { src: 'https://picsum.photos/seed/orq-2v-3/600/600', alt: '2 varas 3', is_primary: false }] }
    ],
    occasions: [findOcc(2), findOcc(5)], allow_photo: false
  },
  {
    id: 12, name: 'Planta de Anturio Rojo', slug: 'planta-anturio', code: 'PLA-ANT-012',
    description: 'Elegancia duradera con hojas rojas en forma de corazón.',
    price: 650, stock: 15, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(7)],
    image: 'https://picsum.photos/seed/ant1/600/600',
    specifications: [{ key: 'Significado', value: 'Hospitalidad y Amor' }, { key: 'Altura', value: '45cm aprox.' }],
    care: CARE_PLANTS,
    images: [{ src: 'https://picsum.photos/seed/ant1/600/600', alt: 'Anturio 1', is_primary: true }, { src: 'https://picsum.photos/seed/ant2/600/600', alt: 'Anturio 2', is_primary: false }, { src: 'https://picsum.photos/seed/ant3/600/600', alt: 'Anturio 3', is_primary: false }],
    occasions: [findOcc(5)], allow_photo: false
  },
  {
    id: 13, name: 'Jardín de Suculentas', slug: 'jardin-suculentas', code: 'PLA-SUC-013',
    description: 'Mini jardín artesanal con variedad de suculentas en base de barro.',
    price: 480, stock: 25, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/suc1/600/600',
    specifications: [{ key: 'Mantenimiento', value: 'Bajo' }, { key: 'Variedades', value: 'Echeveria, Sedum y Crassula' }],
    care: 'Regar cada 15 días directamente en la tierra. Requieren mucha luz.',
    images: [{ src: 'https://picsum.photos/seed/suc1/600/600', alt: 'Suculenta 1', is_primary: true }, { src: 'https://picsum.photos/seed/suc2/600/600', alt: 'Suculenta 2', is_primary: false }, { src: 'https://picsum.photos/seed/suc3/600/600', alt: 'Suculenta 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 14, name: 'Palo de Brasil Premium', slug: 'palo-brasil', code: 'PLA-BRA-014',
    description: 'Planta de interior resistente y elegante para purificar el aire.',
    price: 720, stock: 10, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/bra1/600/600',
    specifications: [{ key: 'Ambiente', value: 'Oficina / Sala' }, { key: 'Beneficio', value: 'Purificador de aire' }],
    care: 'Limpiar las hojas con un paño húmedo cada mes para mantener el brillo.',
    images: [{ src: 'https://picsum.photos/seed/bra1/600/600', alt: 'Brasil 1', is_primary: true }, { src: 'https://picsum.photos/seed/bra2/600/600', alt: 'Brasil 2', is_primary: false }, { src: 'https://picsum.photos/seed/bra3/600/600', alt: 'Brasil 3', is_primary: false }],
    occasions: [findOcc(4)], allow_photo: false
  },
  {
    id: 15, name: 'Cuna de Moisés', slug: 'cuna-moises', code: 'PLA-ESP-015',
    description: 'Planta purificadora elegante con hermosas espatas blancas.',
    price: 550, stock: 18, has_variants: false, status: 'publicado', category: findCat(3), tags: [findTag(7)],
    image: 'https://picsum.photos/seed/esp1/600/600',
    specifications: [{ key: 'Luz', value: 'Sombra parcial' }, { key: 'Altura', value: '50cm aprox.' }],
    care: 'La planta "avisa" cuando quiere agua bajando sus hojas. Regar inmediatamente.',
    images: [{ src: 'https://picsum.photos/seed/esp1/600/600', alt: 'Espatifilo 1', is_primary: true }, { src: 'https://picsum.photos/seed/esp2/600/600', alt: 'Espatifilo 2', is_primary: false }, { src: 'https://picsum.photos/seed/esp3/600/600', alt: 'Espatifilo 3', is_primary: false }],
    occasions: [findOcc(6)], allow_photo: false
  },

  // --- PAQUETES (5) ---
  {
    id: 16, name: 'Paquete "Celebración Total"', slug: 'paquete-sorpresa-perfecta', code: 'PAQ-VAR-016',
    description: 'Haz que su día sea inolvidable con este paquete escalable que incluye flores y más.',
    price: 950, stock: 12, has_variants: true, status: 'publicado', category: findCat(4), tags: [findTag(1), findTag(5)],
    image: 'https://picsum.photos/seed/paq-main/600/600',
    specifications: [{ key: 'Nivel', value: 'Escalable' }, { key: 'Incluye', value: 'Arreglo Floral Mixto' }],
    care: CARE_FLOWERS,
    variants: [
      { id: 1601, name: 'Básico (Flores + Globo)', price: 950, stock: 10, code: 'PAQ-VAR-016-BA', images: [{ src: 'https://picsum.photos/seed/paq-ba-1/600/600', alt: 'Básico 1', is_primary: true }, { src: 'https://picsum.photos/seed/paq-ba-2/600/600', alt: 'Básico 2', is_primary: false }, { src: 'https://picsum.photos/seed/paq-ba-3/600/600', alt: 'Básico 3', is_primary: false }] },
      { id: 1602, name: 'Plus (Flores + Globo + Choc)', price: 1350, stock: 8, code: 'PAQ-VAR-016-PL', images: [{ src: 'https://picsum.photos/seed/paq-pl-1/600/600', alt: 'Plus 1', is_primary: true }, { src: 'https://picsum.photos/seed/paq-pl-2/600/600', alt: 'Plus 2', is_primary: false }, { src: 'https://picsum.photos/seed/paq-pl-3/600/600', alt: 'Plus 3', is_primary: false }] }
    ],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 17, name: 'Girasoles y Bombones', slug: 'girasoles-bombones', code: 'PAQ-CEL-017',
    description: 'Arreglo de girasoles acompañado de una caja de chocolates belgas.',
    price: 1100, stock: 12, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(7)],
    image: 'https://picsum.photos/seed/pcel1/600/600',
    specifications: [{ key: 'Chocolates', value: 'Caja de 8 pzas' }, { key: 'Flores', value: '6 Girasoles Premium' }],
    care: CARE_FLOWERS,
    images: [{ src: 'https://picsum.photos/seed/pcel1/600/600', alt: 'Girasol Choc 1', is_primary: true }, { src: 'https://picsum.photos/seed/pcel2/600/600', alt: 'Girasol Choc 2', is_primary: false }, { src: 'https://picsum.photos/seed/pcel3/600/600', alt: 'Girasol Choc 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 18, name: 'Tulipanes y Vino Tinto', slug: 'tulipanes-vino', code: 'PAQ-BRI-018',
    description: 'Sofisticado set de regalo con tulipanes y botella de vino tinto reserva.',
    price: 1680, stock: 8, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(4)],
    image: 'https://picsum.photos/seed/pbri1/600/600',
    specifications: [{ key: 'Vino', value: '750ml Cab. Sauvignon' }, { key: 'Tulipanes', value: '10 pzas' }],
    care: 'Mantener los tulipanes en lugar fresco y oscuro para que duren más.',
    images: [{ src: 'https://picsum.photos/seed/pbri1/600/600', alt: 'Vino 1', is_primary: true }, { src: 'https://picsum.photos/seed/pbri2/600/600', alt: 'Vino 2', is_primary: false }, { src: 'https://picsum.photos/seed/pbri3/600/600', alt: 'Vino 3', is_primary: false }],
    occasions: [findOcc(2)], allow_photo: false
  },
  {
    id: 19, name: 'Arreglo Mixto y Globos', slug: 'arreglo-globos', code: 'PAQ-GLO-019',
    description: 'Arreglo de flores mixtas con un set de 3 globos de helio temáticos.',
    price: 950, stock: 15, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(5)],
    image: 'https://picsum.photos/seed/pglo1/600/600',
    specifications: [{ key: 'Globos', value: '3 pzas helio' }, { key: 'Arreglo', value: 'Mediano Mixto' }],
    care: CARE_FLOWERS,
    images: [{ src: 'https://picsum.photos/seed/pglo1/600/600', alt: 'Globo 1', is_primary: true }, { src: 'https://picsum.photos/seed/pglo2/600/600', alt: 'Globo 2', is_primary: false }, { src: 'https://picsum.photos/seed/pglo3/600/600', alt: 'Globo 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 20, name: 'Kit Bienvenida Bebé', slug: 'kit-bienvenida-bebe', code: 'PAQ-NAC-020',
    description: 'Hermosas flores blancas, peluche pequeño y globo de bienvenida.',
    price: 1400, stock: 6, has_variants: false, status: 'publicado', category: findCat(4), tags: [findTag(2)],
    image: 'https://picsum.photos/seed/pnac1/600/600',
    specifications: [{ key: 'Peluche', value: 'Oso 20cm' }, { key: 'Globo', value: 'It\'s a Boy/Girl' }],
    care: CARE_FLOWERS,
    images: [{ src: 'https://picsum.photos/seed/pnac1/600/600', alt: 'Bebé 1', is_primary: true }, { src: 'https://picsum.photos/seed/pnac2/600/600', alt: 'Bebé 2', is_primary: false }, { src: 'https://picsum.photos/seed/pnac3/600/600', alt: 'Bebé 3', is_primary: false }],
    occasions: [findOcc(5)], allow_photo: false
  },

  // --- PELUCHES (5) ---
  {
    id: 21, name: 'Oso de Felpa Abrazable', slug: 'oso-felpa-abrazable', code: 'COM-VAR-021',
    description: 'El compañero perfecto para cualquier regalo, suave y tierno.',
    price: 350, stock: 40, has_variants: true, status: 'publicado', category: findCat(11), tags: [findTag(1)],
    image: 'https://picsum.photos/seed/bear-var-main/600/600',
    specifications: [{ key: 'Material', value: 'Felpa Extra Suave' }, { key: 'Color', value: 'Café Miel' }],
    care: 'Lavar en seco únicamente para mantener la suavidad de la felpa.',
    variants: [
      { id: 2101, name: 'Pequeño (30cm)', price: 350, stock: 20, code: 'COM-VAR-021-30', images: [{ src: 'https://picsum.photos/seed/bear-30-1/600/600', alt: 'Pequeño 1', is_primary: true }, { src: 'https://picsum.photos/seed/bear-30-2/600/600', alt: 'Pequeño 2', is_primary: false }, { src: 'https://picsum.photos/seed/bear-30-3/600/600', alt: 'Pequeño 3', is_primary: false }] },
      { id: 2102, name: 'Mediano (60cm)', price: 750, stock: 15, code: 'COM-VAR-021-60', images: [{ src: 'https://picsum.photos/seed/bear-60-1/600/600', alt: 'Mediano 1', is_primary: true }, { src: 'https://picsum.photos/seed/bear-60-2/600/600', alt: 'Mediano 2', is_primary: false }, { src: 'https://picsum.photos/seed/bear-60-3/600/600', alt: 'Mediano 3', is_primary: false }] }
    ],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 22, name: 'Panda Gigante con Corazón', slug: 'panda-corazon', code: 'COM-PEL-022',
    description: 'Suave panda de peluche con un corazón rojo bordado.',
    price: 450, stock: 20, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/panda1/600/600',
    specifications: [{ key: 'Tamaño', value: '45cm' }, { key: 'Detalle', value: 'Corazón de Terciopelo' }],
    care: 'Mantener alejado de mascotas para evitar daños en la felpa.',
    images: [{ src: 'https://picsum.photos/seed/panda1/600/600', alt: 'Panda 1', is_primary: true }, { src: 'https://picsum.photos/seed/panda2/600/600', alt: 'Panda 2', is_primary: false }, { src: 'https://picsum.photos/seed/panda3/600/600', alt: 'Panda 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 23, name: 'Conejito Blanco Suave', slug: 'conejito-blanco', code: 'COM-PEL-023',
    description: 'Conejo de felpa extra suave, ideal para recién nacidos.',
    price: 380, stock: 15, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/rabbit1/600/600',
    specifications: [{ key: 'Hipoalergénico', value: 'Sí' }, { key: 'Seguridad', value: 'Ojos bordados' }],
    care: 'Puede lavarse a mano con detergente suave y secar a la sombra.',
    images: [{ src: 'https://picsum.photos/seed/rabbit1/600/600', alt: 'Conejo 1', is_primary: true }, { src: 'https://picsum.photos/seed/rabbit2/600/600', alt: 'Conejo 2', is_primary: false }, { src: 'https://picsum.photos/seed/rabbit3/600/600', alt: 'Conejo 3', is_primary: false }],
    occasions: [findOcc(5)], allow_photo: false
  },
  {
    id: 24, name: 'Unicornio Mágico Brillante', slug: 'unicornio-magico', code: 'COM-PEL-024',
    description: 'Colores pastel y detalles brillantes en el cuerno y alas.',
    price: 550, stock: 12, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/uni1/600/600',
    specifications: [{ key: 'Acabado', value: 'Brillante / Holográfico' }, { key: 'Colores', value: 'Arcoíris Pastel' }],
    care: 'No usar cloro. Limpiar con esponja húmeda.',
    images: [{ src: 'https://picsum.photos/seed/uni1/600/600', alt: 'Uni 1', is_primary: true }, { src: 'https://picsum.photos/seed/uni2/600/600', alt: 'Uni 2', is_primary: false }, { src: 'https://picsum.photos/seed/uni3/600/600', alt: 'Uni 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 25, name: 'León Valiente de Melena', slug: 'leon-valiente', code: 'COM-PEL-025',
    description: 'Melena esponjosa y expresión amigable para el pequeño rey de la casa.',
    price: 420, stock: 8, has_variants: false, status: 'publicado', category: findCat(11), tags: [],
    image: 'https://picsum.photos/seed/lion1/600/600',
    specifications: [{ key: 'Colección', value: 'Safari' }, { key: 'Tamaño', value: '35cm' }],
    care: 'Peinar la melena periódicamente para evitar enredos.',
    images: [{ src: 'https://picsum.photos/seed/lion1/600/600', alt: 'León 1', is_primary: true }, { src: 'https://picsum.photos/seed/lion2/600/600', alt: 'León 2', is_primary: false }, { src: 'https://picsum.photos/seed/lion3/600/600', alt: 'León 3', is_primary: false }],
    occasions: [], allow_photo: false
  },

  // --- GLOBOS (5) ---
  {
    id: 26, name: 'Bouquet Cumpleaños Pro', slug: 'bouquet-cumple', code: 'COM-GLO-026',
    description: 'Set de 5 globos con helio: 1 principal y 4 coordinados.',
    price: 350, stock: 50, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/ball1/600/600',
    specifications: [{ key: 'Gas', value: 'Helio certificado' }, { key: 'Vuelo', value: '3 a 5 días' }],
    care: 'Evitar cambios bruscos de temperatura para prevenir que el globo se desinfle o explote.',
    images: [{ src: 'https://picsum.photos/seed/ball1/600/600', alt: 'Globo 1', is_primary: true }, { src: 'https://picsum.photos/seed/ball2/600/600', alt: 'Globo 2', is_primary: false }, { src: 'https://picsum.photos/seed/ball3/600/600', alt: 'Globo 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 27, name: 'Número Gigante (1m)', slug: 'numero-gigante', code: 'COM-GLO-027',
    description: 'Globo metálico de 1 metro de altura con número a elegir.',
    price: 280, stock: 100, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/num1/600/600',
    specifications: [{ key: 'Altura', value: '100cm' }, { key: 'Color', value: 'Dorado / Plata' }],
    care: 'No exponer al sol directo por largos periodos.',
    images: [{ src: 'https://picsum.photos/seed/num1/600/600', alt: 'Num 1', is_primary: true }, { src: 'https://picsum.photos/seed/num2/600/600', alt: 'Num 2', is_primary: false }, { src: 'https://picsum.photos/seed/num3/600/600', alt: 'Num 3', is_primary: false }],
    occasions: [findOcc(1)], allow_photo: false
  },
  {
    id: 28, name: 'Globo Corazón "I Love You"', slug: 'globo-love', code: 'COM-GLO-028',
    description: 'Corazón metálico rojo con mensaje romántico.',
    price: 150, stock: 60, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/love1/600/600',
    specifications: [{ key: 'Tamaño', value: '18 pulgadas' }, { key: 'Acabado', value: 'Metálico' }],
    care: 'Mantener en interiores para maximizar el tiempo de vuelo.',
    images: [{ src: 'https://picsum.photos/seed/love1/600/600', alt: 'Love 1', is_primary: true }, { src: 'https://picsum.photos/seed/love2/600/600', alt: 'Love 2', is_primary: false }, { src: 'https://picsum.photos/seed/love3/600/600', alt: 'Love 3', is_primary: false }],
    occasions: [findOcc(3), findOcc(7)], allow_photo: false
  },
  {
    id: 29, name: 'Set Estrellas Doradas', slug: 'estrellas-doradas', code: 'COM-GLO-029',
    description: 'Set de 3 estrellas metálicas doradas con helio.',
    price: 220, stock: 45, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/star1/600/600',
    specifications: [{ key: 'Cantidad', value: '3 piezas' }, { key: 'Efecto', value: 'Espejo' }],
    care: 'No soltar al aire libre (cuidemos el medio ambiente).',
    images: [{ src: 'https://picsum.photos/seed/star1/600/600', alt: 'Star 1', is_primary: true }, { src: 'https://picsum.photos/seed/star2/600/600', alt: 'Star 2', is_primary: false }, { src: 'https://picsum.photos/seed/star3/600/600', alt: 'Star 3', is_primary: false }],
    occasions: [findOcc(2), findOcc(4)], allow_photo: false
  },
  {
    id: 30, name: 'Globo Personaje Animado', slug: 'globo-personaje-tv', code: 'COM-GLO-030',
    description: 'Globo con forma de personaje animado popular.',
    price: 180, stock: 30, has_variants: false, status: 'publicado', category: findCat(12), tags: [],
    image: 'https://picsum.photos/seed/char1/600/600',
    specifications: [{ key: 'Forma', value: 'Contorno de personaje' }, { key: 'Válvula', value: 'Autosellante' }],
    care: 'Se puede rellenar con aire si pierde helio después de unos días.',
    images: [{ src: 'https://picsum.photos/seed/char1/600/600', alt: 'Char 1', is_primary: true }, { src: 'https://picsum.photos/seed/char2/600/600', alt: 'Char 2', is_primary: false }, { src: 'https://picsum.photos/seed/char3/600/600', alt: 'Char 3', is_primary: false }],
    occasions: [findOcc(1), findOcc(5)], allow_photo: false
  },

  // --- CHOCOLATES (5) ---
  {
    id: 31, name: 'Trufas de Licor Artesanales', slug: 'trufas-licor', code: 'COM-CHOC-031',
    description: 'Trufas elaboradas a mano con rellenos de tequila y mezcal.',
    price: 580, stock: 20, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/trufa1/600/600',
    specifications: [{ key: 'Contenido', value: '12 trufas mixtas' }, { key: 'Cacao', value: '70% Mexicano' }],
    care: 'Mantener en un lugar fresco y seco (18-20°C). No refrigerar.',
    images: [{ src: 'https://picsum.photos/seed/trufa1/600/600', alt: 'Trufa 1', is_primary: true }, { src: 'https://picsum.photos/seed/trufa2/600/600', alt: 'Trufa 2', is_primary: false }, { src: 'https://picsum.photos/seed/trufa3/600/600', alt: 'Trufa 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 32, name: 'Bombones Suizos Premium', slug: 'bombones-suizos', code: 'COM-CHOC-032',
    description: 'Caja de regalo con selección de bombones de chocolate con leche.',
    price: 420, stock: 35, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/choc1/600/600',
    specifications: [{ key: 'Peso', value: '250g' }, { key: 'Origen', value: 'Suiza' }],
    care: 'Consumir antes de la fecha indicada en el empaque.',
    images: [{ src: 'https://picsum.photos/seed/choc1/600/600', alt: 'Choc 1', is_primary: true }, { src: 'https://picsum.photos/seed/choc2/600/600', alt: 'Choc 2', is_primary: false }, { src: 'https://picsum.photos/seed/choc3/600/600', alt: 'Choc 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 33, name: 'Barra de Chocolate 70% Cacao', slug: 'barra-artesanal', code: 'COM-CHOC-033',
    description: 'Barra de chocolate oscuro artesanal con granos de sal de mar.',
    price: 180, stock: 50, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/bar1/600/600',
    specifications: [{ key: 'Dieta', value: 'Vegano / Sin Gluten' }, { key: 'Notas', value: 'Frutos rojos y nuez' }],
    care: 'Evitar la exposición directa al sol.',
    images: [{ src: 'https://picsum.photos/seed/bar1/600/600', alt: 'Barra 1', is_primary: true }, { src: 'https://picsum.photos/seed/bar2/600/600', alt: 'Barra 2', is_primary: false }, { src: 'https://picsum.photos/seed/bar3/600/600', alt: 'Barra 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 34, name: 'Set de Macarrones Franceses', slug: 'macarrones-franceses', code: 'COM-CHOC-034',
    description: 'Set de 8 macarrones de sabores clásicos: pistache, frambuesa y vainilla.',
    price: 390, stock: 12, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/mac1/600/600',
    specifications: [{ key: 'Unidades', value: '8 piezas' }, { key: 'Presentación', value: 'Caja con listón' }],
    care: 'Consumir el mismo día para máxima frescura o refrigerar máximo 2 días.',
    images: [{ src: 'https://picsum.photos/seed/mac1/600/600', alt: 'Mac 1', is_primary: true }, { src: 'https://picsum.photos/seed/mac2/600/600', alt: 'Mac 2', is_primary: false }, { src: 'https://picsum.photos/seed/mac3/600/600', alt: 'Mac 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 35, name: 'Dulces Típicos Regionales', slug: 'dulces-mexicanos', code: 'COM-CHOC-035',
    description: 'Selección premium de dulces tradicionales de la región.',
    price: 480, stock: 15, has_variants: false, status: 'publicado', category: findCat(13), tags: [],
    image: 'https://picsum.photos/seed/mex1/600/600',
    specifications: [{ key: 'Tipo', value: 'Artesanal Regional' }, { key: 'Variedad', value: 'Cajeta, Cocadas y más' }],
    care: 'Mantener el empaque cerrado para conservar la textura.',
    images: [{ src: 'https://picsum.photos/seed/mex1/600/600', alt: 'Mex 1', is_primary: true }, { src: 'https://picsum.photos/seed/mex2/600/600', alt: 'Mex 2', is_primary: false }, { src: 'https://picsum.photos/seed/mex3/600/600', alt: 'Mex 3', is_primary: false }],
    occasions: [], allow_photo: false
  },

  // --- VINOS (5) ---
  {
    id: 36, name: 'Tequila Reposado Reserva', slug: 'tequila-reposado', code: 'COM-VIN-036',
    description: 'Botella de Tequila Reposado 100% Agave, reserva especial de la casa.',
    price: 1100, stock: 10, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/teq1/600/600',
    specifications: [{ key: 'Volumen', value: '750ml' }, { key: 'Alcohol', value: '38%' }],
    care: 'Mantener en posición vertical en un lugar fresco.',
    images: [{ src: 'https://picsum.photos/seed/teq1/600/600', alt: 'Teq 1', is_primary: true }, { src: 'https://picsum.photos/seed/teq2/600/600', alt: 'Teq 2', is_primary: false }, { src: 'https://picsum.photos/seed/teq3/600/600', alt: 'Teq 3', is_primary: false }],
    occasions: [findOcc(2)], allow_photo: false
  },
  {
    id: 37, name: 'Mezcal Artesanal Joven', slug: 'mezcal-joven', code: 'COM-VIN-037',
    description: 'Mezcal ahumado tradicional de pequeños productores.',
    price: 950, stock: 8, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/mez1/600/600',
    specifications: [{ key: 'Agave', value: 'Espadín' }, { key: 'Notas', value: 'Cítricas y Ahumadas' }],
    care: 'No requiere refrigeración una vez abierto.',
    images: [{ src: 'https://picsum.photos/seed/mez1/600/600', alt: 'Mez 1', is_primary: true }, { src: 'https://picsum.photos/seed/mez2/600/600', alt: 'Mez 2', is_primary: false }, { src: 'https://picsum.photos/seed/mez3/600/600', alt: 'Mez 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 38, name: 'Vino Rosado Espumoso', slug: 'vino-rosado', code: 'COM-VIN-038',
    description: 'Vino rosado ligero y refrescante con burbuja fina.',
    price: 680, stock: 15, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/ros1/600/600',
    specifications: [{ key: 'Uva', value: 'Grenache / Syrah' }, { key: 'Maridaje', value: 'Postres y Frutas' }],
    care: 'Servir frío entre 6 y 8°C.',
    images: [{ src: 'https://picsum.photos/seed/ros1/600/600', alt: 'Ros 1', is_primary: true }, { src: 'https://picsum.photos/seed/ros2/600/600', alt: 'Ros 2', is_primary: false }, { src: 'https://picsum.photos/seed/ros3/600/600', alt: 'Ros 3', is_primary: false }],
    occasions: [findOcc(3), findOcc(7)], allow_photo: false
  },
  {
    id: 39, name: 'Champagne Moët Brut', slug: 'champagne-brut', code: 'COM-VIN-039',
    description: 'Botella de Champagne premium para las celebraciones más exclusivas.',
    price: 1850, stock: 5, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/cha1/600/600',
    specifications: [{ key: 'Región', value: 'Épernay, Francia' }, { key: 'Cuerpo', value: 'Medio' }],
    care: 'Enfriar gradualmente en cubeta con hielo y agua.',
    images: [{ src: 'https://picsum.photos/seed/cha1/600/600', alt: 'Cha 1', is_primary: true }, { src: 'https://picsum.photos/seed/cha2/600/600', alt: 'Cha 2', is_primary: false }, { src: 'https://picsum.photos/seed/cha3/600/600', alt: 'Cha 3', is_primary: false }],
    occasions: [findOcc(2), findOcc(1)], allow_photo: false
  },
  {
    id: 40, name: 'Vino Tinto Reserva', slug: 'vino-tinto', code: 'COM-VIN-040',
    description: 'Vino tinto con 12 meses de barrica, elegante y balanceado.',
    price: 540, stock: 25, has_variants: false, status: 'publicado', category: findCat(14), tags: [],
    image: 'https://picsum.photos/seed/tin1/600/600',
    specifications: [{ key: 'Barrica', value: 'Roble Americano' }, { key: 'Región', value: 'Valle de Guadalupe' }],
    care: 'Dejar oxigenar 15 minutos antes de servir.',
    images: [{ src: 'https://picsum.photos/seed/tin1/600/600', alt: 'Tin 1', is_primary: true }, { src: 'https://picsum.photos/seed/tin2/600/600', alt: 'Tin 2', is_primary: false }, { src: 'https://picsum.photos/seed/tin3/600/600', alt: 'Tin 3', is_primary: false }],
    occasions: [], allow_photo: false
  },

  // --- CAJAS (5) ---
  {
    id: 41, name: 'Caja Terciopelo Rosa', slug: 'caja-terciopelo', code: 'COM-CAJA-041',
    description: 'Caja de presentación con acabado en terciopelo rosa pastel.',
    price: 450, stock: 20, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/crosa1/600/600',
    specifications: [{ key: 'Acabado', value: 'Soft Touch' }, { key: 'Forma', value: 'Cilíndrica' }],
    care: 'Limpiar polvo con rodillo quitapelusa.',
    images: [{ src: 'https://picsum.photos/seed/crosa1/600/600', alt: 'Caja 1', is_primary: true }, { src: 'https://picsum.photos/seed/crosa2/600/600', alt: 'Caja 2', is_primary: false }, { src: 'https://picsum.photos/seed/crosa3/600/600', alt: 'Caja 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 42, name: 'Caja de Madera Rústica', slug: 'caja-madera', code: 'COM-CAJA-042',
    description: 'Caja artesanal de madera natural para un estilo vintage.',
    price: 320, stock: 30, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/cmad1/600/600',
    specifications: [{ key: 'Material', value: 'Pino Tratado' }, { key: 'Estilo', value: 'Decapé' }],
    care: 'Evitar la humedad excesiva sobre la madera.',
    images: [{ src: 'https://picsum.photos/seed/cmad1/600/600', alt: 'Madera 1', is_primary: true }, { src: 'https://picsum.photos/seed/cmad2/600/600', alt: 'Madera 2', is_primary: false }, { src: 'https://picsum.photos/seed/cmad3/600/600', alt: 'Madera 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 43, name: 'Caja Dorada de Lujo', slug: 'caja-dorada', code: 'COM-CAJA-043',
    description: 'Caja metálica dorada con efecto espejo para máxima elegancia.',
    price: 550, stock: 10, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/cgold1/600/600',
    specifications: [{ key: 'Brillo', value: 'Efecto Espejo' }, { key: 'Uso', value: 'Arreglos Premium' }],
    care: 'Limpiar huellas con paño de microfibra seco.',
    images: [{ src: 'https://picsum.photos/seed/cgold1/600/600', alt: 'Gold 1', is_primary: true }, { src: 'https://picsum.photos/seed/cgold2/600/600', alt: 'Gold 2', is_primary: false }, { src: 'https://picsum.photos/seed/cgold3/600/600', alt: 'Gold 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 44, name: 'Caja Hexagonal Negra', slug: 'caja-hexagonal', code: 'COM-CAJA-044',
    description: 'Diseño geométrico moderno en color negro mate.',
    price: 380, stock: 15, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/chex1/600/600',
    specifications: [{ key: 'Forma', value: 'Hexagonal' }, { key: 'Material', value: 'Cartón Rígido' }],
    care: 'No mojar el exterior para evitar deformaciones.',
    images: [{ src: 'https://picsum.photos/seed/chex1/600/600', alt: 'Hex 1', is_primary: true }, { src: 'https://picsum.photos/seed/chex2/600/600', alt: 'Hex 2', is_primary: false }, { src: 'https://picsum.photos/seed/chex3/600/600', alt: 'Hex 3', is_primary: false }],
    occasions: [], allow_photo: false
  },
  {
    id: 45, name: 'Caja Vintage Estilo Maleta', slug: 'caja-vintage', code: 'COM-CAJA-045',
    description: 'Caja decorativa con forma de maleta antigua, estilo europeo.',
    price: 520, stock: 12, has_variants: false, status: 'publicado', category: findCat(15), tags: [],
    image: 'https://picsum.photos/seed/cvin1/600/600',
    specifications: [{ key: 'Estilo', value: 'Viajero Antiguo' }, { key: 'Herrajes', value: 'Bronce Envejecido' }],
    care: 'Limpiar herrajes con paño seco para evitar oxidación.',
    images: [{ src: 'https://picsum.photos/seed/cvin1/600/600', alt: 'Vin 1', is_primary: true }, { src: 'https://picsum.photos/seed/cvin2/600/600', alt: 'Vin 2', is_primary: false }, { src: 'https://picsum.photos/seed/cvin3/600/600', alt: 'Vin 3', is_primary: false }],
    occasions: [], allow_photo: false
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
