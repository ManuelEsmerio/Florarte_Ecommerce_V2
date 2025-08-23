// src/context/CartContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback, useRef } from 'react';
import type { CartItem, Coupon, Product } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { allCoupons } from '@/lib/data/coupon-data';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';
import { useAuth } from './AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';

interface AddToCartParams {
  product: Product;
  quantity: number;
  deliveryDate: string;
  deliveryTime: string;
  complements: Product[];
  photoOption?: 'Sin Foto' | 'Con Foto';
  customPhotoUrl?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (params: AddToCartParams) => void;
  editCartItem?: (cartItemId: string, params: AddToCartParams) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartItemCount: number;
  subtotal: number;
  getCartTotal: () => string;
  appliedCoupon: Coupon | null;
  applyCoupon?: (code: string) => void;
  removeCoupon?: () => void;
  getDiscountAmount: (subtotal: number) => number;
  isCartOpen: boolean;
  setCartOpen: (isOpen: boolean) => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const { user, apiFetch } = useAuth();
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const cartInitialized = useRef(false);

  // Load cart from DB on initial load or user change
  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
        const res = await apiFetch('/api/cart');
        const data = await handleApiResponse(res, []);
        setCart(data);
    } catch (error: any) {
        toast({ title: "Error al cargar el carrito", description: error.message, variant: 'destructive'});
    } finally {
        setLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    if (!cartInitialized.current) {
        cartInitialized.current = true;
        fetchCart();
    }
  }, [fetchCart]);

  const addToCart = useCallback(async (params: AddToCartParams) => {
    const { product, quantity, deliveryDate, deliveryTime } = params;
    try {
        const res = await apiFetch('/api/cart', {
            method: 'POST',
            body: JSON.stringify({
                productId: product.id,
                variantId: product.variants?.[0]?.id,
                quantity: quantity,
                deliveryDate,
                deliveryTime,
            })
        });
        const updatedCart = await handleApiResponse<CartItem[]>(res);
        setCart(updatedCart);
    } catch (error: any) {
        toast({ title: 'Error al añadir al carrito', description: error.message, variant: 'destructive'});
    }
  }, [apiFetch, toast]);
  
  const removeFromCart = useCallback(async (cartItemId: string) => {
    try {
        const res = await apiFetch(`/api/cart/${cartItemId}`, { method: 'DELETE'});
        const updatedCart = await handleApiResponse<CartItem[]>(res);
        setCart(updatedCart);
        toast({ title: 'Producto eliminado del carrito.'});
    } catch(error: any) {
        toast({ title: 'Error al eliminar del carrito', description: error.message, variant: 'destructive' });
    }
  }, [apiFetch, toast]);

  const updateQuantity = useCallback(async (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
        removeFromCart(cartItemId);
        return;
    }
    try {
        const res = await apiFetch(`/api/cart/${cartItemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity })
        });
        const updatedCart = await handleApiResponse<CartItem[]>(res);
        setCart(updatedCart);
    } catch (error: any) {
        toast({ title: 'Error al actualizar cantidad', description: error.message, variant: 'destructive'});
    }
  }, [apiFetch, removeFromCart, toast]);
  
  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const price = typeof item.price === 'string'
        ? parseFloat(item.price.replace(/[$,]/g, ''))
        : item.price;
      return total + (price * item.quantity);
    }, 0);
  }, [cart]);

  const getCartTotal = () => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(subtotal);
  };

  const clearCart = useCallback(async () => {
     try {
        await apiFetch('/api/cart', { method: 'DELETE' });
        setCart([]);
        setAppliedCoupon(null);
    } catch(error: any) {
        toast({ title: 'Error al vaciar el carrito', description: error.message, variant: 'destructive'});
    }
  }, [apiFetch, toast]);

  const applyCoupon = async (code: string) => {
    // This logic can be moved to a backend endpoint for more security
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  }
  
  const getDiscountAmount = (subtotal: number): number => {
    return 0; // Simplified
  };

  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  const value = { 
      cart, 
      addToCart,
      removeFromCart, 
      updateQuantity, 
      cartItemCount,
      subtotal,
      getCartTotal, 
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      getDiscountAmount,
      isCartOpen,
      setCartOpen,
      loading,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
