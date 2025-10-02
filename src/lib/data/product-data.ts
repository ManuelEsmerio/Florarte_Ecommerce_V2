// src/lib/data/product-data.ts

import type { Address, Product, ProductCategory, ProductVariant } from "../definitions";

// Este es el único export que se mantiene para el tipo CartItem.
// El resto de los datos ahora se obtienen de la base de datos a través de las APIs.

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
}

// TODO: This can be removed if the types are imported from definitions
export type { Address, Product, ProductCategory, ProductVariant };
