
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
    description: 'Un suave y tierno oso de peluche color miel con listón decorativo. El compañero perfecto para cualquier ramo, añadiendo un toque de ternura a tu regalo.',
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
    description: 'Globo metálico de 18 pulgadas inflado con helio. Diseño vibrante con la frase "Te Quiero", ideal para complementar tus flores en momentos especiales.',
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
