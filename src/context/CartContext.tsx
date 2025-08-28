// src/context/CartContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, Coupon, Product, ProductVariant } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { allCoupons } from '@/lib/data/coupon-data';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { apiFetch } from '@/app/api/apiFetch';
import { useAuth } from './AuthContext';

interface AddToCartParams {
  product: Product;
  quantity: number;
  deliveryDate: string;
  deliveryTime: string;
  complements: Product[];
  photoOption?: 'Sin Foto' | 'Con Foto';
  customPhotoUrl?: string;
  customPhotoFile?: File | null;
}

interface CartContextType {
  cart: CartItem[];
  fetchCart: () => Promise<void>;
  addToCart: (params: AddToCartParams) => Promise<void>;
  editCartItem?: (cartItemId: string, params: AddToCartParams) => void;
  updateShippingDetails?: (deliveryDate: string, deliveryTime: string) => void;
  addComplementsToCart?: (mainCartItemId: string, complements: Product[]) => void;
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
  getTotalWithDiscount: (subtotal: number, shippingCost: number) => number;
  isCartOpen: boolean;
  setCartOpen: (isOpen: boolean) => void;
  updatingItemId: string | null;
  isAddingToCart: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const data = await handleApiResponse(await apiFetch('/api/cart'), { items: [] });
      setCart(data.items);
    } catch(error) {
      //
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchCart();
    }
  }, [fetchCart, authLoading]);
  
  const addToCart = useCallback(async (params: AddToCartParams) => {
    setIsAddingToCart(true);
    try {
        const { product, quantity, deliveryDate, deliveryTime, complements, photoOption, customPhotoFile } = params;

        const formData = new FormData();
        formData.append('productId', String(product.id));
        formData.append('variantId', product.has_variants && product.variants ? String(product.variants[0].id) : '');
        formData.append('quantity', String(quantity));
        formData.append('mode', 'add');
        formData.append('deliveryDate', deliveryDate);
        formData.append('deliveryTimeSlot', deliveryTime);
        formData.append('photoOption', photoOption || 'Sin Foto');
        
        if (customPhotoFile) {
            formData.append('customPhotoFile', customPhotoFile);
        }

        // We can't send complex objects like `product` or `complements` via FormData directly in a standard way.
        // The backend should rely on IDs to get necessary info.
        // For simplicity, let's assume the API endpoint is adapted for FormData or we send JSON.
        // Given the file upload, FormData is necessary.

        const res = await fetch('/api/cart/add', {
            method: 'POST',
            body: formData,
            // Headers are not set to 'application/json' when using FormData
        });
        
        await handleApiResponse(res);
        await fetchCart();
        setCartOpen(true);
        toast({
          title: '¡Agregado al carrito!',
          description: `${product.name} ha sido agregado a tu carrito.`,
        });
    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive'});
    } finally {
        setIsAddingToCart(false);
    }
  }, [fetchCart, toast]);


  const editCartItem = useCallback(async (cartItemId: string, params: AddToCartParams) => {
    await fetchCart();
  }, [fetchCart]);

   const addComplementsToCart = useCallback(async (mainCartItemId: string, complementsToAdd: Product[]) => {
    await fetchCart();
  }, [fetchCart]);
  
  const updateShippingDetails = useCallback(async (deliveryDate: string, deliveryTime: string) => {
    await fetchCart();
  }, [fetchCart]);

  const removeFromCart = useCallback(async (cartItemId: string) => {
    const itemToRemove = cart.find(item => item.cartItemId === cartItemId);
    if(!itemToRemove) return;
    
    setUpdatingItemId(cartItemId);
    const payload = {
        productId: itemToRemove.id,
        variantId: itemToRemove.variants?.[0]?.id || null,
        customPhotoUrl: itemToRemove.customPhotoUrl || null,
        deliveryDate: null,
        deliveryTimeSlot: null
    };

    try {
        await handleApiResponse(await apiFetch('/api/cart/remove', {
            method: 'POST',
            body: JSON.stringify(payload)
        }));
        await fetchCart();
    } catch (error: any) {
         toast({ title: 'Error', description: error.message, variant: 'destructive'});
    } finally {
      setUpdatingItemId(null);
    }

  }, [cart, fetchCart, toast]);

  const updateQuantity = useCallback(async (cartItemId: string, newQuantity: number) => {
    const itemToUpdate = cart.find(item => item.cartItemId === cartItemId);
    if(!itemToUpdate || newQuantity < 0) return;

    setUpdatingItemId(cartItemId);
    
    const payload = {
        productId: itemToUpdate.id,
        variantId: itemToUpdate.variants?.[0]?.id || null,
        customPhotoUrl: itemToUpdate.customPhotoUrl || null,
        quantity: newQuantity,
        deliveryDate: null,
        deliveryTimeSlot: null
    };

    try {
        await handleApiResponse(await apiFetch('/api/cart/set-quantity', {
            method: 'POST',
            body: JSON.stringify(payload)
        }));
        await fetchCart();
    } catch (error: any) {
         toast({ title: 'Error', description: error.message, variant: 'destructive'});
    } finally {
      setUpdatingItemId(null);
    }
  }, [cart, fetchCart, toast]);
  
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

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const applyCoupon = (code: string) => {
    const coupon = allCoupons.find(c => c.code.toUpperCase() === code.toUpperCase());
    
    if (!coupon) {
        toast({ title: "Cupón no válido", description: "El código que ingresaste no existe.", variant: "destructive" });
        return;
    }
    
    const status = getCouponStatus(coupon);
    if(status !== 'vigente') {
        toast({ title: "Cupón no aplicable", description: `Este cupón está ${status}.`, variant: "destructive" });
        return;
    }

    setAppliedCoupon(coupon);
    toast({ title: "¡Cupón aplicado!", description: `Se ha aplicado el descuento: ${coupon.description}` });
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  }
  
  const getDiscountAmount = (currentSubtotal: number): number => {
    if (!appliedCoupon) return 0;

    if (appliedCoupon.discount_type === 'percentage') {
      return currentSubtotal * (appliedCoupon.discount_value / 100);
    }
    if (appliedCoupon.discount_type === 'fixed') {
      return Math.min(currentSubtotal, appliedCoupon.discount_value);
    }
    return 0;
  };
  
  const getTotalWithDiscount = (currentSubtotal: number, shippingCost: number = 0): number => {
      const discount = getDiscountAmount(currentSubtotal);
      return currentSubtotal - discount + shippingCost;
  }

  const cartItemCount = useMemo(() => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  const value = { 
      cart, 
      fetchCart,
      addToCart,
      editCartItem,
      updateShippingDetails,
      addComplementsToCart,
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
      getTotalWithDiscount,
      isCartOpen,
      setCartOpen,
      updatingItemId,
      isAddingToCart,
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
