
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, Coupon, Complement, Product } from '@/lib/product-data';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './AuthContext';

interface AddToCartParams {
  product: Product;
  deliveryDate: string;
  deliveryTime: string;
  complements: Product[];
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (params: AddToCartParams) => void;
  editCartItem?: (cartItemId: string, params: AddToCartParams) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (slug: string, quantity: number, cartItemId: string) => void;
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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const item = window.localStorage.getItem('cart');
      return item ? JSON.parse(item) : [];
    } catch (error) {
      return [];
    }
  });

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

  useEffect(() => {
    try {
      window.localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
      //
    }
  }, [cart]);
  
   useEffect(() => {
    try {
      if(appliedCoupon) {
        window.localStorage.setItem('coupon', JSON.stringify(appliedCoupon));
      } else {
        window.localStorage.removeItem('coupon');
      }
    } catch (error) {
      //
    }
  }, [appliedCoupon]);


  const addToCart = ({ product, deliveryDate, deliveryTime, complements }: AddToCartParams) => {
    setCart(prevCart => {
        const existingMainProduct = prevCart.find(item => 
            item.id === product.id &&
            item.deliveryDate === deliveryDate &&
            item.deliveryTime === deliveryTime &&
            item.category.slug !== 'complemento'
        );

        if (existingMainProduct) {
            return prevCart.map(item => {
                if (item.cartItemId === existingMainProduct.cartItemId) {
                    return { ...item, quantity: item.quantity + 1 };
                }
                if (item.cartItemId.endsWith(`-${existingMainProduct.cartItemId}`)) {
                     return { ...item, quantity: item.quantity + 1 };
                }
                return item;
            });

        } else {
            const newCartItems: CartItem[] = [];
            const mainProductCartId = `${product.slug}-${Date.now()}`;

            const mainProductToAdd: CartItem = {
              ...product,
              cartItemId: mainProductCartId,
              quantity: 1,
              deliveryDate: deliveryDate,
              deliveryTime: deliveryTime,
              price: product.sale_price || product.price,
            };
            newCartItems.push(mainProductToAdd);

            complements.forEach(complement => {
              const complementToAdd: CartItem = {
                ...complement,
                cartItemId: `${complement.slug}-${mainProductCartId}`,
                quantity: 1, 
                deliveryDate: deliveryDate,
                deliveryTime: deliveryTime,
                price: complement.sale_price || complement.price
              };
              newCartItems.push(complementToAdd);
            });

            return [...prevCart, ...newCartItems];
        }
    });
  };
  
  const editCartItem = (cartItemId: string, { product, deliveryDate, deliveryTime, complements }: AddToCartParams) => {
    setCart(prevCart => {
      const filteredCart = prevCart.filter(item => 
        item.cartItemId !== cartItemId && 
        !(item.cartItemId.endsWith(`-${cartItemId}`))
      );

      const newItems: CartItem[] = [];
      const mainProductToAdd: CartItem = {
        ...product,
        cartItemId: cartItemId,
        quantity: 1,
        deliveryDate: deliveryDate,
        deliveryTime: deliveryTime,
        price: product.sale_price || product.price,
      };
      newItems.push(mainProductToAdd);

      complements.forEach(complement => {
        const complementToAdd: CartItem = {
          ...complement,
          cartItemId: `${complement.slug}-${cartItemId}`,
          quantity: 1,
          deliveryDate: deliveryDate,
          deliveryTime: deliveryTime,
          price: complement.sale_price || complement.price
        };
        newItems.push(complementToAdd);
      });

      return [...filteredCart, ...newItems];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prevCart => {
      const itemToRemove = prevCart.find(item => item.cartItemId === cartItemId);
      if (itemToRemove && itemToRemove.category.slug !== 'complemento') {
        return prevCart.filter(item => item.cartItemId !== cartItemId && (!item.cartItemId || !item.cartItemId.endsWith(`-${cartItemId}`)));
      }
      return prevCart.filter(item => item.cartItemId !== cartItemId);
    });
  };

  const updateQuantity = (slug: string, quantity: number, cartItemId: string) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.cartItemId === cartItemId) {
          return { ...item, quantity };
        }
        if (item.cartItemId.endsWith(`-${cartItemId}`)) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };
  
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

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  }

  const applyCoupon = async (code: string) => {
    try {
      const response = await apiFetch('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code })
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Error al validar el cupón.');
      }
      
      setAppliedCoupon(result.coupon);
      toast({ title: "¡Cupón aplicado!", description: `Has obtenido un descuento.` });

    } catch (error) {
      toast({ title: error instanceof Error ? error.message : "Cupón no válido", variant: "destructive" });
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast({ title: "Cupón eliminado."});
  }

  const cleanNumber = (val: number | string | null | undefined): number => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const cleaned = val.replace(/[$,]/g, '');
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
    if (cart.length === 0) return [];
    try {
      const response = await apiFetch(`/api/checkout/verify-stock`, {
        method: 'POST',
        body: JSON.stringify({ items: cart.map(item => ({ id: item.id, quantity: item.quantity })) })
      });
      const data = await response.json();
      if (!response.ok) {
        return []; 
      }
      const outOfStockItems = data.outOfStockItems as {id: number, name: string}[];
      if (outOfStockItems.length > 0) {
        return outOfStockItems.map(item => item.id);
      }
      return [];
    } catch (error) {
      console.error("Stock verification failed:", error);
      return [];
    }
  }, [cart, apiFetch]);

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
