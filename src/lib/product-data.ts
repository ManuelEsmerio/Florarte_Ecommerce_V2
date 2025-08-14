
import type { Address, Product, ProductCategory, ProductVariant } from "./definitions";

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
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
