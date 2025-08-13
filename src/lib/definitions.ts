
// Este archivo centraliza las definiciones de tipos de datos para la aplicación.

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number; // Precio al momento de la compra
}

export interface CartItem {
  productId: string;
  quantity: number;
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
