// src/lib/data/product-data.ts

import type { Address, Product, ProductCategory, Occasion, ProductVariant } from "../definitions";
import { productCategories } from "./categories-data";
import { occasions } from "./occasions-data";


// This is the main source of truth for ALL products in the application now.
export const allProducts: Product[] = [];

export const allComplements: Product[] = [];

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

// TODO: This can be removed if the types are imported from definitions
export type { Address, Product, ProductCategory, ProductVariant };
