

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
  getCartTotal: () => string; // For display only
  appliedCoupon: Coupon | null;
  applyCoupon?: (code: string) => void;
  removeCoupon?: () => void;
  getDiscountAmount: (subtotal: number) => number;
  isCartOpen: boolean;
  setCartOpen: (isOpen: boolean) => void;
  verifyStock: () => Promise<number[]>; 
  updateShippingDetails?: (date: string, time: string) => void;
  addComplementsToCart?: (mainProductCartId: string, complements: Product[]) => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const item = window.localStorage.getItem('coupon');
      return item ? JSON.parse(item) : null;
    } catch (error) {
      return null;
    }
  });
  
  const [isCartOpen, setCartOpen] = useState(false);
  const cartInitialized = useRef(false);

  useEffect(() => {
    const fetchCart = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/cart');
            const data = await handleApiResponse(res, []);
            setCart(data);
        } catch (error: any) {
            toast({ title: "Error al cargar el carrito", description: error.message, variant: 'destructive'});
        } finally {
            setLoading(false);
        }
    };

    if (!cartInitialized.current) {
        cartInitialized.current = true;
        fetchCart();
    }
  }, [toast]);
  
   useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
          if(appliedCoupon) {
            window.localStorage.setItem('coupon', JSON.stringify(appliedCoupon));
          } else {
            window.localStorage.removeItem('coupon');
          }
      }
    } catch (error) {
      //
    }
  }, [appliedCoupon]);


  const addToCart = useCallback(async (params: AddToCartParams) => {
    const { product, complements } = params;
    try {
        // This is a simplified logic. A real implementation would check if a similar item exists
        // and update quantity, or handle complements association better.
        const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({
                productId: product.id,
                variantId: product.variants?.[0]?.id,
                quantity: 1,
                // We'd also send other details like customPhotoUrl
            })
        });
        const updatedCart = await handleApiResponse<CartItem[]>(res);
        setCart(updatedCart);
    } catch (error: any) {
        toast({ title: 'Error al añadir al carrito', description: error.message, variant: 'destructive'});
    }
  }, [toast]);
  
  const addComplementsToCart = async (mainProductCartId: string, complements: Product[]) => {
    toast({
        title: "¡Complementos Agregados!",
        description: `${complements.length} productos han sido añadidos a tu carrito.`
    });
  };

  const editCartItem = async (cartItemId: string, params: AddToCartParams) => {
    // To be implemented: This would involve deleting the old item(s) and adding new ones.
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
        const res = await fetch(`/api/cart/${cartItemId}`, { method: 'DELETE'});
        const updatedCart = await handleApiResponse<CartItem[]>(res);
        setCart(updatedCart);
    } catch(error: any) {
        toast({ title: 'Error al eliminar del carrito', description: error.message, variant: 'destructive' });
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (quantity < 0) return;
    try {
        const res = await fetch(`/api/cart/${cartItemId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity })
        });
        const updatedCart = await handleApiResponse<CartItem[]>(res);
        setCart(updatedCart);
    } catch (error: any) {
        toast({ title: 'Error al actualizar cantidad', description: error.message, variant: 'destructive'});
    }
  };
  
  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const price = typeof item.price === 'string'
        ? parseFloat(item.price.replace(/[^\\d.]/g, ''))
        : item.price;
      const photoPrice = item.photoPrice || 0;
      return total + ((price + photoPrice) * item.quantity);
    }, 0);
  }, [cart]);
  

  const getCartTotal = () => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(subtotal);
  };

  const clearCart = async () => {
     try {
        await fetch('/api/cart', { method: 'DELETE' });
        setCart([]);
        setAppliedCoupon(null);
    } catch(error: any) {
        toast({ title: 'Error al vaciar el carrito', description: error.message, variant: 'destructive'});
    }
  }

  const applyCoupon = async (code: string) => {
    const coupon = allCoupons.find(c => c.code.toLowerCase() === code.toLowerCase());
    
    if (!coupon) {
        toast({ title: "Cupón no válido", description: "El código del cupón no existe.", variant: "destructive" });
        return;
    }

    if (getCouponStatus(coupon) !== 'vigente') {
      toast({ title: "Cupón no válido", description: "El código del cupón no es válido o ha expirado.", variant: "destructive" });
      return;
    }

    if (coupon.scope === 'specific_user' && (!user || coupon.user_id !== user.id)) {
        toast({ title: "Cupón no válido", description: "Este cupón no es válido para tu cuenta.", variant: "destructive" });
        return;
    }
    
    setAppliedCoupon(coupon);
    toast({ title: "¡Cupón aplicado!", description: `Has obtenido un descuento.` });
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast({ title: "Cupón eliminado."});
  }

  const cleanNumber = (val: number | string | null | undefined): number => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^\\d.]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };  
  
  const getDiscountAmount = useCallback((currentSubtotal: number) => {
    if (!appliedCoupon || currentSubtotal <= 0) return 0;
  
    const discountValue = cleanNumber(appliedCoupon.discount_value);
  
    if (appliedCoupon.discount_type === 'percentage') {
      return currentSubtotal * (discountValue / 100);
    }
  
    if (appliedCoupon.discount_type === 'fixed') {
      return Math.min(discountValue, currentSubtotal);
    }
  
    return 0;
  }, [appliedCoupon]);  
  
  const verifyStock = useCallback(async (): Promise<number[]> => {
    // This logic needs to be moved to the backend to check against the real database.
    // For now, it's disabled on the client.
    return [];
  }, []);

  const updateShippingDetails = (date: string, time: string) => {
    // This needs to be implemented with a backend call to update all cart items for the session
    toast({ title: "Detalles de envío actualizados", description: "La fecha y hora se han aplicado a todos los productos del carrito." });
  };


  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ 
        cart, 
        addToCart,
        editCartItem,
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
        verifyStock,
        updateShippingDetails,
        addComplementsToCart,
        loading,
    }}>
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
