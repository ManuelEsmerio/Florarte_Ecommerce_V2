// src/lib/definitions.ts

// --- Tipos de Usuario y Dirección ---
export type DbUser = {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  password?: string;
  phone?: string | null;
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url?: string | null;
  loyalty_points: number;
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
};

export type User = {
  id: number;
  dbId: number;
  uid: string;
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

export type CreateUserDTO = {
  firebase_uid: string;
  name: string;
  email: string;
  password?: string;
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url?: string | null;
};

export type UpdateUserDTO = {
  name?: string;
  email?: string;
  phone?: string | null;
  profilePic?: string;
};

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
  addressType: 'casa' | 'hotel' | 'restaurante' | 'oficina' | 'hospital' | 'capilla-funeral' | 'escuela-universidad' | 'banco' | 'departamento' | 'otro';
  reference_notes?: string;
}

// --- Tipos de Producto, Categoría, Ocasión y Etiqueta ---
export type ProductStatus = 'publicado' | 'oculto' | 'borrador';

export interface ProductVariant {
  id: number;
  product_id?: number;
  name: string;
  price: number;
  sale_price?: number | null;
  stock: number;
  code?: string | null;
  dimensions?: string | null;
  description?: string | null;
}

export interface Occasion {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface Tag {
  id: number;
  name: string;
}

export type DbPeakDate = {
  id: number;
  name: string;
  peak_date: string; // YYYY-MM-DD
  is_coupon_restricted: boolean;
}

export interface PeakDate {
    id: number;
    name: string;
    peak_date: string; // ISO String
    is_coupon_restricted: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  code: string;
  description: string | null;
  price: number;
  sale_price?: number | null;
  stock: number;
  has_variants: boolean;
  status: ProductStatus;
  is_deleted?: boolean;
  category: ProductCategory;
  tags?: Tag[];
  care?: string | null;
  includes?: string | null;
  dimensions?: string | null;
  quantity_description?: string | null;
  color_description?: string | null;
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
  photo_image?: string;
}

export type DbProduct = {
  id: number;
  name: string;
  slug: string;
  code: string;
  description: string | null;
  price: number | null;
  sale_price: number | null;
  stock: number | null;
  has_variants: boolean;
  status: ProductStatus;
  is_deleted: boolean;
  category_id: number;
  care_instructions: string | null;
  includes_description: string | null;
  dimensions: string | null;
  quantity_description: string | null;
  color_description: string | null;
  allow_photo: boolean;
  photo_price: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  prefix: string;
  description: string;
  image_url: string;
  parent_id?: number | null;
}

// --- Tipos de Carrito ---
export interface CartItem extends Product {
  cartItemId: string; // Este será el 'id' de la tabla cart_items_stage
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
  photoPrice?: number;
  customPhotoUrl?: string;
}

export type DbCartItem = {
    id: number;
    session_id: string;
    user_id: number | null;
    product_id: number;
    variant_id: number | null;
    quantity: number;
    unit_price: number;
    custom_photo_url: string | null;
    created_at: Date;
    // Campos del JOIN con productos
    product_name: string;
    product_slug: string;
    product_code: string;
    product_image: string;
    variant_name: string | null;
    variant_price: number | null;
    variant_sale_price: number | null;
}


// --- Tipos de Cupón ---
export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export enum CouponScope {
  GLOBAL = 'global',
  SPECIFIC = 'specific_user',
}

export type CouponStatus = 'vigente' | 'vencido' | 'utilizado';

export type DbCoupon = {
    id: number;
    code: string;
    description: string;
    discount_type: DiscountType;
    discount_value: number;
    valid_from: Date;
    valid_until: Date;
    scope: CouponScope;
    max_uses: number | null;
    uses_count: number;
    user_id: number | null;
    created_at: Date;
    updated_at: Date;
}

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  valid_from: string; // ISO String
  valid_until: string; // ISO String
  status: CouponStatus;
  scope: CouponScope;
  max_uses: number | null;
  uses_count: number;
  user_id?: number | null;
  customerName?: string | null;
};


// --- Tipos de Lista de Deseos ---
export type DbWishlistItem = {
  user_id: number;
  product_id: number;
  added_at: Date;
};

export type Wishlist = {
  products: Product[];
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
  expires_at?: Date;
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
  status: 'pendiente' | 'aprobado' | 'rechazado';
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
  status: 'pendiente' | 'procesando' | 'en_reparto' | 'entregado' | 'cancelado';
}

export interface DashboardStats {
  totalSales: { current: number; change: number };
  newCustomers: { current: number; change: number };
  orders: { current: number; change: number };
  salesData: { name: string; total: number }[];
  categorySales: { name: string; sales: number }[];
  recentOrders: RecentOrder[];
  recentActivity: Activity[];
}

// --- Tipos de Pedido ---
export type OrderStatus = 'pendiente' | 'procesando' | 'en_reparto' | 'entregado' | 'cancelado';

export type OrderItem = {
    id?: number;
    order_id?: number;
    product_id: number;
    quantity: number;
    price: number; 
    name: string; 
    image: string;
};

export type Order = {
    id: number;
    user_id: number;
    customerName: string; // From JOIN with users table
    customerEmail: string; // From JOIN with users table
    address_id: number;
    coupon_id?: number | null;
    couponCode?: string | null;
    status: OrderStatus;
    subtotal: number;
    discount?: number;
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
    observations?: string; // Potentially from order notes
    date?: string; // formatted date
    delivery_driver_id?: number;
    deliveryDriverName?: string;
    delivery_notes?: string;
    delivered_at?: string;
    hasReview?: boolean;
    testimonial?: Pick<Testimonial, 'id' | 'rating' | 'comment' | 'status'> | null;
};
