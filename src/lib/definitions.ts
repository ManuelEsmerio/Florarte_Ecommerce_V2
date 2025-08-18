

// Este archivo centraliza las definiciones de tipos de datos para la aplicación.

// --- Tipos de Base de Datos (DB) ---
export interface DbUser {
  id: number;
  firebase_uid: string | null;
  name: string;
  email: string;
  password: string;
  phone: string | null;
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url: string | null;
  created_at: Date;
  updated_at: Date | null;
}


// --- Tipos de Dominio de la Aplicación ---
export interface User {
  id: number;
  firebaseUid?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  role: 'customer' | 'admin' | 'delivery';
  profilePic?: string | null;
  created_at?: string; // Mantener para compatibilidad con data existente
  createdAt?: Date;
  updatedAt?: Date | null;
  addresses?: Address[];
  loyalty_points?: number;
}

export interface Address {
  id: number;
  user_id?: number;
  name: string; // e.g., "Casa", "Oficina"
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

export type ProductStatus = 'publicado' | 'oculto' | 'borrador';
export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}
export enum CouponScope {
  GLOBAL = 'global',
  SPECIFIC = 'specific',
}
export type CouponStatus = 'vigente' | 'vencido' | 'utilizado';

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  valid_from: string; // From DB
  valid_until: string; // From DB
  status: CouponStatus;
  scope: CouponScope;
  max_uses: number | null;
  uses_count: number;
  user_id?: number | null; // For specific coupons
  customerName?: string | null; // For display
};


export interface ProductVariant {
  id: number;
  product_id?: number;
  name: string;
  price: number;
  sale_price?: number | null;
  stock: number;
  code?: string | null; // SKU for the variant
  dimensions?: string | null;
  description?: string | null;
}

export interface Occasion {
  id: number;
  name: string;
  slug: string;
  description: string;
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
  category: ProductCategory;
  tags?: string[] | null;
  care?: string | null;
  includes?: string | null;
  dimensions?: string | null;
  quantity_description?: string | null;
  color_description?: string | null;
  image: string; // Primary image URL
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

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  prefix: string;
  description: string;
  image_url: string;
  parent_id?: number | null;
}

export interface CartItem {
  productId: string;
  quantity: number;
  photoOption?: 'Sin Foto' | 'Con Foto';
  photoPrice?: number;
  customPhotoUrl?: string;
}

export interface Cart {
  userId: string;
  items: CartItem[];
}

export interface WishlistItem {
  product_id: number;
}

export interface Wishlist {
  user_id: string;
  items: WishlistItem[];
}

export interface ShippingZone {
    id: number;
    postal_code: string;
    locality: string;
    shipping_cost: number;
}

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
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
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


// --- Data Transfer Objects (DTOs) ---

// Usado para crear un nuevo usuario en la base de datos.
export type CreateUserDTO = Omit<DbUser, 'id' | 'created_at' | 'updated_at' | 'password'> & {
    password?: string;
};

// Usado para actualizar un usuario. Todos los campos son opcionales.
export type UpdateUserDTO = {
    name?: string;
    email?: string;
    phone?: string | null;
    profile_pic_url?: string | null;
};
