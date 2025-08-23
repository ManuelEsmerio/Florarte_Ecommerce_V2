// src/context/CartContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, Coupon, Product, ProductVariant } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { allCoupons } from '@/lib/data/coupon-data';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';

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
  updateShippingDetails?: (deliveryDate: string, deliveryTime: string) => void;
  addComplementsToCart?: (mainCartItemId: string, complements: Product[]) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number, slug?: string) => void;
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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const item = typeof window !== 'undefined' ? window.localStorage.getItem('cart') : null;
      return item ? JSON.parse(item) : [];
    } catch (error) {
      return [];
    }
  });
  
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  

  useEffect(() => {
    try {
        window.localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
        console.error("Error saving cart to localStorage", error);
    }
  }, [cart]);

  const addToCart = useCallback((params: AddToCartParams) => {
    const { product, quantity, deliveryDate, deliveryTime, complements, photoOption, customPhotoUrl } = params;

    const generateUniqueId = (slug: string) => `${slug}-${new Date().getTime()}`;

    setCart(prev => {
        const mainProductCartId = generateUniqueId(product.slug);
        const newMainProduct: CartItem = {
            ...product,
            cartItemId: mainProductCartId,
            quantity,
            deliveryDate,
            deliveryTime,
            photoOption,
            customPhotoUrl,
        };

        const newComplements: CartItem[] = complements.map(comp => ({
            ...comp,
            cartItemId: `complement-${generateUniqueId(comp.slug)}-${mainProductCartId}`,
            quantity: 1, // Complements are always quantity 1
            deliveryDate,
            deliveryTime,
        }));

        return [...prev, newMainProduct, ...newComplements];
    });
  }, []);

  const editCartItem = useCallback((cartItemId: string, params: AddToCartParams) => {
    const { product, quantity, deliveryDate, deliveryTime, complements, photoOption, customPhotoUrl } = params;
      
    setCart(prev => {
      const otherItems = prev.filter(item => 
        item.cartItemId !== cartItemId && !item.cartItemId.endsWith(`-${cartItemId}`)
      );
      
      const updatedMainProduct: CartItem = {
        ...product,
        cartItemId: cartItemId,
        quantity,
        deliveryDate,
        deliveryTime,
        photoOption,
        customPhotoUrl,
      };

      const updatedComplements: CartItem[] = complements.map(comp => ({
        ...comp,
        cartItemId: `complement-${comp.slug}-${Date.now()}-${cartItemId}`,
        quantity: 1,
        deliveryDate,
        deliveryTime,
      }));

      return [...otherItems, updatedMainProduct, ...updatedComplements];
    });
  }, []);

   const addComplementsToCart = useCallback((mainCartItemId: string, complementsToAdd: Product[]) => {
    setCart(prev => {
        const mainProduct = prev.find(item => item.cartItemId === mainCartItemId);
        if (!mainProduct) return prev;

        const existingComplementIds = new Set(prev.filter(item => item.cartItemId.startsWith('complement-')).map(item => item.id));
        
        // Remove all old complements associated with this main product
        const cartWithoutOldComplements = prev.filter(item => 
            !item.cartItemId.startsWith('complement-') || !item.cartItemId.endsWith(`-${mainCartItemId}`)
        );

        const newComplements: CartItem[] = complementsToAdd.map(comp => ({
            ...comp,
            cartItemId: `complement-${comp.slug}-${Date.now()}-${mainCartItemId}`,
            quantity: 1,
            deliveryDate: mainProduct.deliveryDate,
            deliveryTime: mainProduct.deliveryTime,
        }));
        
        return [...cartWithoutOldComplements, ...newComplements];
    });
    toast({ title: 'Complementos actualizados', description: 'Se han añadido los nuevos complementos a tu carrito.'});
  }, [toast]);
  
  const updateShippingDetails = useCallback((deliveryDate: string, deliveryTime: string) => {
    setCart(prev => prev.map(item => ({...item, deliveryDate, deliveryTime })));
    toast({ title: 'Fecha de entrega actualizada', description: 'La nueva fecha y hora se ha aplicado a todo tu carrito.'});
  }, [toast]);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart(prev => {
        // If it's a main product, remove it and its complements
        if (!cartItemId.startsWith('complement-')) {
            return prev.filter(item => item.cartItemId !== cartItemId && !item.cartItemId.endsWith(`-${cartItemId}`));
        }
        // If it's a complement, just remove it
        return prev.filter(item => item.cartItemId !== cartItemId);
    });
  }, []);

  const updateQuantity = useCallback((slug: string, newQuantity: number, cartItemId?: string) => {
    setCart(prev => {
      if (newQuantity < 1) {
        return prev.filter(item => item.cartItemId !== cartItemId);
      }
      return prev.map(item => 
        item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
      );
    });
  }, []);
  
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
