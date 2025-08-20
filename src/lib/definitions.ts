// src/lib/definitions.ts
// En src/lib/definitions.ts

// Este tipo debe coincidir con las columnas de tu tabla 'users'
export type DbUser = {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  password?: string; // Es opcional porque Firebase lo maneja
  phone?: string | null;
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url?: string | null;
  loyalty_points: number;
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
};

// Este es el objeto de usuario que usará tu aplicación
export type User = {
  id: number; // User ID from your database
  dbId: number; // Same as id, for consistency with other parts of the app
  uid: string; // Firebase UID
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

// Este DTO (Data Transfer Object) se usa para crear un nuevo usuario
export type CreateUserDTO = {
  firebase_uid: string;
  name: string;
  email: string;
  password?: string; // Marcado como opcional
  role: 'customer' | 'admin' | 'delivery';
  profile_pic_url?: string | null;
};

// DTO para actualizar un usuario
export type UpdateUserDTO = {
  name?: string;
  email?: string;
  phone?: string | null;
  profilePic?: string; // The frontend will send a base64 string or a URL
};

export interface Address {
  id: number;
  user_id?: number;
  alias: string; // e.g., "Casa", "Oficina"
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

export interface Tag {
  id: number;
  name: string;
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

export type DbProduct = {
  id: number;
  name: string;
  slug: string;
  code: string;
  description: string | null;
  price: number | null; // Nulable si tiene variantes
  sale_price: number | null;
  stock: number | null; // Nulable si tiene variantes
  has_variants: boolean;
  status: ProductStatus;
  is_deleted: boolean;
  category_id: number; // Clave foránea en lugar del objeto `category`
  care_instructions: string | null; // Mapeado desde `care`
  includes_description: string | null; // Mapeado desde `includes`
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

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
  photoPrice?: number;
  customPhotoUrl?: string;
}

export interface Cart {
  userId: string;
  items: CartItem[];
}

// --- Definiciones para la Lista de Deseos (Wishlist) ---

// Representa una fila de la tabla `wishlist`
export type DbWishlistItem = {
  user_id: number;
  product_id: number;
  added_at: Date;
};

// La wishlist en la aplicación es una lista de productos completos, no solo IDs.
// Reutilizamos el tipo `Product` que ya debes tener definido.
export type Wishlist = {
  products: Product[];
};

// Representa una fila de la tabla `shipping_zones`
export type DbShippingZone = {
  id: number;
  postal_code: string;
  locality: string;
  shipping_cost: number;
};

// El objeto `ShippingZone` limpio que usará tu aplicación
export type ShippingZone = {
  id: number;
  postalCode: string;
  locality: string;
  shippingCost: number;
};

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
