// src/lib/order-data.ts
import type { Testimonial } from './definitions';
import { allProducts } from './product-data';

export type OrderStatus = 'pendiente' | 'procesando' | 'en_reparto' | 'completado' | 'cancelado';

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
    observations?: string; // Potentially from order notes
    date?: string; // formatted date
    delivery_driver_id?: number;
    deliveryDriverName?: string;
    delivery_notes?: string;
    delivered_at?: string;
    hasReview?: boolean;
    testimonial?: Pick<Testimonial, 'id' | 'rating' | 'comment' | 'status'> | null;
};

export const allOrders: Order[] = [];
