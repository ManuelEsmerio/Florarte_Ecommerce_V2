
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
  product: Product & { isComplement?: boolean };
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  complements?: Product[];
  photoOption?: 'Sin Foto' | 'Con Foto';
  customPhotoUrl?: string;
  customPhotoFile?: File | null;
  isComplement?: boolean;
  parentCartItemId?: number | null;
}

interface CartContextType {
  cart: CartItem[];
  fetchCart: () => Promise<void>;
  addToCart: (params: AddToCartParams) => Promise<string | null>;
  toggleComplement: (complement: Product, parentCartItemId: string | null) => Promise<void>;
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
  isTogglingComplement: boolean;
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
  const [isTogglingComplement, setIsTogglingComplement] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const data = await handleApiResponse(await apiFetch('/api/cart'), { items: [] });
      setCart(data.items);
    } catch (error) {
      //
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchCart();
    }
  }, [fetchCart, authLoading]);

  const addToCart = useCallback(async (params: AddToCartParams): Promise<string | null> => {
    setIsAddingToCart(true);
    let newCartItemId = null;
    try {
      const { product, quantity, deliveryDate, deliveryTime, photoOption, customPhotoFile, isComplement, parentCartItemId } = params;

      let finalParentId = parentCartItemId;
      if (isComplement && !finalParentId) {
          const lastParent = [...cart].reverse().find(item => !item.isComplement);
          if (lastParent) {
              finalParentId = Number(lastParent.cartItemId);
          } else {
              throw new Error("No se encontró un producto principal en el carrito para añadir el complemento.");
          }
      }

      const formData = new FormData();
      formData.append('productId', String(product.id));
      formData.append('variantId', product.has_variants && product.variants ? String(product.variants[0].id) : '');
      formData.append('quantity', String(quantity));
      
      if (isComplement) {
        formData.append('isComplement', 'true');
        formData.append('parentCartItemId', String(finalParentId));
      } else {
        formData.append('deliveryDate', deliveryDate || '');
        formData.append('deliveryTimeSlot', deliveryTime || '');
      }
      
      formData.append('photoOption', photoOption || 'Sin Foto');

      if (customPhotoFile) {
        formData.append('customPhotoFile', customPhotoFile);
      }

      const res = await apiFetch('/api/cart/add', {
        method: 'POST',
        body: formData,
      });

      const result = await handleApiResponse(res);
      await fetchCart();
      newCartItemId = result.itemId.toString();
      
      if (!isComplement) {
        // No abrir el sidecart, el modal se encargará
        toast({
          title: '¡Agregado al carrito!',
          description: `${product.name} ha sido agregado a tu carrito.`,
        });
      } else {
         toast({
          title: '¡Complemento agregado!',
          description: `${product.name} ha sido agregado a tu carrito.`,
        });
      }

    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsAddingToCart(false);
    }
    return newCartItemId;
  }, [cart, fetchCart, toast]);

  const removeFromCart = useCallback(async (cartItemId: string) => {
    const itemToRemove = cart.find(item => item.cartItemId === cartItemId);
    if (!itemToRemove) return;

    setUpdatingItemId(cartItemId);
    const payload = {
      productId: itemToRemove.id,
      variantId: itemToRemove.variants?.[0]?.id || null,
      customPhotoUrl: itemToRemove.customPhotoUrl || null,
    };

    try {
      await handleApiResponse(await apiFetch('/api/cart/remove', {
        method: 'POST',
        body: JSON.stringify(payload)
      }));
      await fetchCart();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setUpdatingItemId(null);
    }
  }, [cart, fetchCart, toast]);

  const updateQuantity = useCallback(async (cartItemId: string, newQuantity: number) => {
    const itemToUpdate = cart.find(item => item.cartItemId === cartItemId);
    if (!itemToUpdate || newQuantity < 0) return;

    setUpdatingItemId(cartItemId);

    const payload = {
      productId: itemToUpdate.id,
      variantId: itemToUpdate.variants?.[0]?.id || null,
      customPhotoUrl: itemToUpdate.customPhotoUrl || null,
      quantity: newQuantity,
    };

    try {
      await handleApiResponse(await apiFetch('/api/cart/set-quantity', {
        method: 'POST',
        body: JSON.stringify(payload)
      }));
      await fetchCart();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setUpdatingItemId(null);
    }
  }, [cart, fetchCart, toast]);

  const toggleComplement = useCallback(async (complement: Product, parentCartItemId: string | null) => {
    setIsTogglingComplement(true);
    
    // Si parentCartItemId es null, lo buscamos en el carrito.
    const finalParentId = parentCartItemId || [...cart].reverse().find(item => !item.isComplement)?.cartItemId || null;
    
    const existingComplement = cart.find(item => item.id === complement.id && item.parentCartItemId?.toString() === finalParentId);
    
    if (existingComplement) {
      await removeFromCart(existingComplement.cartItemId);
      toast({ title: 'Complemento quitado', description: `${complement.name} se ha quitado de tu carrito.` });
    } else {
      await addToCart({
        product: { ...complement, isComplement: true },
        quantity: 1,
        isComplement: true,
        parentCartItemId: Number(finalParentId),
      });
    }
    setIsTogglingComplement(false);
  }, [cart, addToCart, removeFromCart, toast]);

  const addComplementsToCart = useCallback(async (mainCartItemId: string, complementsToAdd: Product[]) => {
    if (!mainCartItemId) {
        toast({ title: 'Error', description: 'No se pudo asociar el complemento a un producto principal.', variant: 'destructive' });
        return;
    }

    const itemsInCart = cart.filter(item => item.parentCartItemId?.toString() === mainCartItemId).map(item => item.id);
    const complementsCurrentlyInCart = new Set(itemsInCart);

    for(const compId of complementsCurrentlyInCart) {
        if (!complementsToAdd.find(c => c.id === compId)) {
            const cartItemToRemove = cart.find(item => item.id === compId && item.parentCartItemId?.toString() === mainCartItemId);
            if(cartItemToRemove) {
                 await removeFromCart(cartItemToRemove.cartItemId);
            }
        }
    }
    
    for (const complement of complementsToAdd) {
        if (!complementsCurrentlyInCart.has(complement.id)) {
            await addToCart({
                product: { ...complement, isComplement: true },
                quantity: 1,
                parentCartItemId: Number(mainCartItemId),
                isComplement: true,
            });
        }
    }
    toast({ title: 'Complementos Actualizados', description: 'Se han actualizado los complementos en tu carrito.' });
    fetchCart();
  }, [cart, addToCart, removeFromCart, fetchCart, toast]);

  const editCartItem = useCallback(async (cartItemId: string, params: AddToCartParams) => {
    await fetchCart();
  }, [fetchCart]);

  const updateShippingDetails = useCallback(async (deliveryDate: string, deliveryTime: string) => {
    await fetchCart();
  }, [fetchCart]);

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
    if (status !== 'vigente') {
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
    toggleComplement,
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
    isTogglingComplement,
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
