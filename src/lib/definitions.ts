// src/lib/definitions.ts

/**
 * Representa la estructura de un usuario tal como se almacena en la base de datos.
 */
export type DbUser = {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  phone?: string | null;
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url?: string | null;
  loyalty_points: number;
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
};

/**
 * Representa la estructura de un usuario para ser utilizada en el frontend de la aplicación.
 * Incluye datos enriquecidos como las direcciones.
 */
export type User = {
  id: number;
  uid: string; // Corresponde a firebase_uid
  name: string;
  email: string;
  phone?: string | null;
  role: 'customer' | 'admin' | 'delivery';
  profilePic?: string | null;
  loyalty_points: number;
  addresses?: Address[];
  is_deleted?: boolean;
  created_at?: string;
};

/**
 * Data Transfer Object (DTO) para la creación de un nuevo usuario.
 */
export type CreateUserDTO = {
  firebase_uid: string;
  name: string;
  email: string;
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url?: string | null;
};

/**
 * Data Transfer Object (DTO) para la actualización de un usuario existente.
 */
export type UpdateUserDTO = {
  name?: string;
  email?: string;
  phone?: string | null;
  profilePic?: string;
};

/**
 * Define los tipos de domicilio válidos en el sistema.
 */
export type AddressType = 
  | 'casa' | 'hotel' | 'restaurante' | 'oficina' | 'hospital' 
  | 'capilla-funeral' | 'escuela-universidad' | 'banco' | 'departamento' | 'otro';

/**
 * Representa una dirección de envío o facturación.
 */
export interface Address {
  id: number;
  user_id?: number;
  alias: string;
  recipientName: string;
  phone: string;
  streetName: string;
  streetNumber: string;
  interiorNumber?: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  addressType: AddressType;
  reference_notes?: string;
  isDefault?: boolean;
}

// --- Tipos de Producto, Categoría, Ocasión y Etiqueta ---
export type ProductStatus = 'publicado' | 'oculto' | 'borrador';

/**
 * Representa una variante de un producto (ej. tamaño, color).
 */
export interface ProductVariant {
  id: number;
  product_id?: number;
  name: string;
  price: number;
  sale_price?: number | null;
  stock: number;
  code?: string | null;
  short_description?: string | null;
  specifications?: { key: string; value: string }[] | null;
  description?: string | null;
  images?: { id?: number, src: string; alt: string, is_primary: boolean }[];
}

/**
 * Representa una ocasión especial (ej. Cumpleaños, Aniversario).
 */
export interface Occasion {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  show_on_home: boolean;
}

/**
 * Representa una etiqueta para clasificar productos (ej. "Más Vendido").
 */
export interface Tag {
  id: number;
  name: string;
}

/**
 * Representa una fecha de alta demanda en la base de datos.
 */
export type DbPeakDate = {
  id: number;
  name: string;
  peak_date: string; // YYYY-MM-DD
  is_coupon_restricted: boolean;
}

/**
 * Representa una fecha de alta demanda para uso en la aplicación.
 */
export interface PeakDate {
    id: number;
    name: string;
    peak_date: Date;
    is_coupon_restricted: boolean;
}

/**
 * Representa la estructura de un producto.
 */
export interface Product {
  id: number;
  name: string;
  slug: string;
  code: string;
  description: string | null;
  short_description?: string | null;
  specifications?: { key: string; value: string }[] | null;
  price: number;
  sale_price?: number | null;
  stock: number;
  has_variants: boolean;
  status: ProductStatus;
  is_deleted?: boolean;
  category: ProductCategory;
  tags?: Tag[];
  care?: string | null;
  image: string;
  images?: {
    id?: number;
    src: string;
    alt: string;
    is_primary: boolean;
  }[];
  variants?: ProductVariant[];
  occasions?: Occasion[];
  allow_photo?: boolean;
  photo_price?: number;
  photo_image?: string | null;
  tag_visible?: string | null;
}

/**
 * Representa una fila enriquecida para las tablas de administración.
 */
export type ProductRow = Product & {
    isVariant: boolean;
    variantName?: string;
    variantId?: number;
};

/**
 * Representa la estructura de un producto tal como se almacena en la base de datos.
 */
export type DbProduct = {
  id: number;
  name: string;
  slug: string;
  sku_short: string;
  sku_long: string;
  description: string | null;
  short_description?: string | null;
  specifications?: string | null;
  price: number | null;
  sale_price: number | null;
  stock: number | null;
  has_variants: boolean;
  status: ProductStatus;
  is_deleted: boolean;
  category_id: number;
  care_instructions: string | null;
  allow_photo: boolean;
  photo_price: number | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Representa una categoría de producto.
 */
export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  prefix: string;
  description: string;
  image_url: string;
  parent_id?: number | null;
  show_on_home: boolean;
}

// --- Tipos de Carrito ---
/**
 * Representa un artículo dentro del carrito de compras.
 * Extiende la interfaz de Producto con datos específicos del carrito.
 */
export interface CartItem extends Product {
  cartItemId: string; 
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
  customPhotoUrl?: string;
  isComplement?: boolean;
  parentCartItemId?: number | null;
}

// --- Tipos de Cupón ---
export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export enum CouponScope {
  GLOBAL = 'global',
  USERS = 'users',
  CATEGORIES = 'categories',
  PRODUCTS = 'products',
}

export type CouponStatus = 'vigente' | 'vencido' | 'utilizado';

/**
 * Representa la estructura de un cupón en la base de datos.
 */
export type DbCoupon = {
    id: number;
    code: string;
    description: string;
    discount_type: DiscountType;
    discount_value: number;
    valid_from: Date;
    valid_until: Date | null;
    scope: CouponScope;
    max_uses: number | null;
    uses_count: number;
    created_at: Date;
    updated_at: Date;
}

/**
 * Representa un cupón de descuento para uso en la aplicación.
 */
export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  valid_from: string; // ISO String
  valid_until: string | null; // ISO String
  status: CouponStatus;
  scope: CouponScope;
  max_uses: number | null;
  uses_count: number;
  customerName?: string | null;
  details?: {
    users?: { id: number; name: string; }[];
    products?: { id: number; name: string; }[];
    categories?: { id: number; name: string; }[];
  }
};


// --- Tipos de Lista de Deseos ---
export type DbWishlistItem = {
  user_id: number;
  product_id: number;
  created_at: Date;
};

// --- Tipos de Zona de Envío ---
export type DbShippingZone = {
  id: number;
  postal_code: string;
  locality: string;
  shipping_cost: number;
};

export type ShippingZone = {
  id: number;
  postalCode: string;
  locality: string;
  shippingCost: number;
};

// --- Tipos de Lealtad ---
export type LoyaltyTransactionType = 'ganado' | 'redimido';
export type DbLoyaltyHistory = {
  id: number;
  user_id: number;
  order_id?: number;
  points: number;
  transaction_type: LoyaltyTransactionType;
  notes?: string;
  created_at: Date;
}

export type LoyaltyHistory = {
    id: number;
    userName: string;
    userEmail: string;
    orderId?: number;
    points: number;
    transactionType: string;
    createdAt: string;
}

// --- Tipos de Dashboard y Actividad ---
export interface Testimonial {
  id: number;
  userId: number;
  userName: string;
  userProfilePic?: string;
  orderId?: number;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Activity {
  type: 'new_order' | 'new_user' | 'low_stock';
  timestamp: string;
  entity_id: number;
  details: any;
}

export interface RecentOrder {
  id: number;
  customer_name: string;
  total: number;
  status: OrderStatus;
}

export type CategoryProductCount = {
    name: string;
    productCount: number;
    isSubcategory: boolean;
};

export interface DashboardStats {
  totalSales: { current: number; change: number };
  newCustomers: { current: number; change: number };
  orders: { current: number; change: number };
  usedCoupons: { current: number; change: number };
  salesData: { name: string; total: number }[];
  categoryProductCounts: CategoryProductCount[];
  recentOrders: RecentOrder[];
  recentActivity: Activity[];
}

// --- Tipos de Pedido ---
export type OrderStatus = 'pendiente' | 'procesando' | 'en_reparto' | 'completado' | 'cancelado';

export type OrderItem = {
    id?: number;
    order_id?: number;
    product_id: number;
    variant_id?: number | null;
    product_name: string; 
    variant_name?: string | null;
    quantity: number;
    price: number; 
    image: string;
    customPhotoUrl?: string;
};

export type Order = {
    id: number;
    user_id: number;
    customerName: string;
    customerEmail: string;
    customerPhone?: string | null;
    address_id: number;
    recipientName?: string;
    recipientPhone?: string;
    coupon_id?: number | null;
    status: OrderStatus;
    subtotal: number;
    coupon_discount?: number;
    shipping_cost?: number;
    total: number;
    delivery_date: string;
    delivery_time_slot: string;
    dedication?: string;
    is_anonymous?: boolean;
    signature?: string;
    created_at: string;
    updated_at: string;
    items?: OrderItem[];
    shippingAddress?: string; // Constructed from addresses table
    couponCode?: string;
    delivery_driver_id?: number;
    deliveryDriverName?: string;
    delivery_notes?: string;
    delivered_at?: string;
    hasReview?: boolean;
    testimonial?: Pick<Testimonial, 'id' | 'rating' | 'comment' | 'status'> | null;
};

/**
 * Representa la estructura de un anuncio/banner en la base de datos y en la aplicación.
 */
export interface Announcement {
  id: number;
  title: string;
  description?: string | null;
  button_text?: string | null;
  button_link?: string | null;
  image_url: string;
  image_mobile_url?: string | null;
  is_active: boolean;
  start_at?: string | null; // ISO String
  end_at?: string | null; // ISO String
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}
