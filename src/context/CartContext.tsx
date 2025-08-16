

"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, Coupon, Complement, Product, User } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { allCoupons } from '@/lib/data/coupon-data';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';
import { allProducts } from '@/lib/data/product-data';
import { useAuth } from './AuthContext';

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
  updateShippingDetails?: (date: string, time: string) => void;
  addComplementsToCart?: (mainProductCartId: string, complements: Product[]) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const { user } = useAuth();
  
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


  const addToCart = ({ product, deliveryDate, deliveryTime, complements, photoOption, customPhotoUrl }: AddToCartParams) => {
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
              photoOption: photoOption,
              customPhotoUrl: customPhotoUrl,
              photoPrice: photoOption === 'Con Foto' ? product.photo_price : 0,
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
  
  const addComplementsToCart = (mainProductCartId: string, complements: Product[]) => {
    setCart(prevCart => {
        const mainProduct = prevCart.find(item => item.cartItemId === mainProductCartId);
        if (!mainProduct) return prevCart;

        const existingComplements = new Set(prevCart.filter(item => item.cartItemId.endsWith(`-${mainProductCartId}`)).map(item => item.id));

        const newComplementsToAdd = complements.filter(c => !existingComplements.has(c.id));
        
        const newCartItems = newComplementsToAdd.map(complement => ({
            ...complement,
            cartItemId: `${complement.slug}-${mainProductCartId}`,
            quantity: 1,
            deliveryDate: mainProduct.deliveryDate,
            deliveryTime: mainProduct.deliveryTime,
            price: complement.sale_price || complement.price
        }));

        return [...prevCart, ...newCartItems];
    });
    toast({
        title: "¡Complementos Agregados!",
        description: `${complements.length} productos han sido añadidos a tu carrito.`
    });
  };

  const editCartItem = (cartItemId: string, { product, deliveryDate, deliveryTime, complements, photoOption, customPhotoUrl }: AddToCartParams) => {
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
        photoOption: photoOption,
        customPhotoUrl: customPhotoUrl,
        photoPrice: photoOption === 'Con Foto' ? product.photo_price : 0,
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
        ? parseFloat(item.price.replace(/[^\\d.]/g, ''))
        : item.price;
      const photoPrice = item.photoPrice || 0;
      return total + ((price + photoPrice) * item.quantity);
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
    const coupon = allCoupons.find(c => c.code.toLowerCase() === code.toLowerCase());
    
    if (!coupon) {
        toast({ title: "Cupón no válido", description: "El código del cupón no existe.", variant: "destructive" });
        return;
    }

    if (getCouponStatus(coupon) !== 'vigente') {
      toast({ title: "Cupón no válido", description: "El código del cupón no es válido o ha expirado.", variant: "destructive" });
      return;
    }

    if (coupon.scope === 'specific' && (!user || coupon.user_id !== user.id)) {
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
    if (cart.length === 0) return [];
    
    const outOfStockItems: number[] = [];
    cart.forEach(item => {
        const product = allProducts.find(p => p.id === item.id);
        if(!product || product.stock < item.quantity) {
            outOfStockItems.push(item.id);
        }
    })
    return outOfStockItems;
  }, [cart]);

  const updateShippingDetails = (date: string, time: string) => {
    setCart(prevCart => 
        prevCart.map(item => ({
            ...item,
            deliveryDate: date,
            deliveryTime: time,
        }))
    );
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
