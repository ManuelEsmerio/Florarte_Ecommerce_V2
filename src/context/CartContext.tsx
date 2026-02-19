
// src/context/CartContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback, useRef } from 'react';
import type { CartItem, Coupon, Product, ProductVariant } from '@/lib/definitions';
import { toast } from 'sonner';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useAuth } from './AuthContext';
import type { SelectedCity } from '@/components/ShippingCityModal';


interface AddToCartParams {
  product: Product;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
  customPhotoFile?: File | null;
}

interface CartContextType {
  cart: CartItem[];
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (params: AddToCartParams) => Promise<string | null>;
  toggleComplement: (complement: Product, parentCartItemId?: string) => Promise<void>;
  editCartItem?: (cartItemId: string, params: AddToCartParams) => void;
  updateShippingDetails?: (deliveryDate: string) => void;
  removeFromCart: (cartItemId: string) => void;
  removeFromCartByProductId?: (productId: number, variantId?: number) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartItemCount: number;
  subtotal: number;
  getCartTotal: () => string;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  getDiscountAmount: (subtotal: number) => number;
  getTotalWithDiscount: (subtotal: number, shippingCost: number) => number;
  isCartOpen: boolean;
  setCartOpen: (isOpen: boolean) => void;
  updatingItemId: string | null;
  isAddingToCart: boolean;
  isTogglingComplement: boolean;
  selectedCity: SelectedCity | null;
  setSelectedCity: React.Dispatch<React.SetStateAction<SelectedCity | null>>;
  shippingCost: number | null;
  setShippingCost: React.Dispatch<React.SetStateAction<number | null>>;
  deliveryDate: string | null;
  setDeliveryDate: React.Dispatch<React.SetStateAction<string | null>>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading, apiFetch } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isTogglingComplement, setIsTogglingComplement] = useState(false);
  const [selectedCity, setSelectedCity] = useState<SelectedCity | null>(null);
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [deliveryDate, setDeliveryDate] = useState<string | null>(null);
  const [subtotal, setSubtotal] = useState(0);
  const fetchInitiated = useRef(false);
  
  const fetchCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await handleApiResponse(await apiFetch('/api/cart'), { items: [], subtotal: 0, coupon: null });
      setCart(data.items || []); // Ensure cart is always an array
      setSubtotal(data.subtotal || 0);
    } catch (error) {
      //
    } finally {
        setIsLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    if (!authLoading && !fetchInitiated.current) {
      fetchInitiated.current = true;
      fetchCart();
    }
  }, [fetchCart, authLoading]);

  const addToCart = useCallback(async (params: AddToCartParams): Promise<string | null> => {
    setIsAddingToCart(true);
    let newCartItemId = null;
    try {
      const { product, quantity, customPhotoFile, deliveryDate, deliveryTime } = params;
      
      const formData = new FormData();
      formData.append('productId', String(product.id));
      if (product.has_variants && product.variants && product.variants.length > 0 && product.variants[0].id) {
        formData.append('variantId', String(product.variants[0].id));
      }
      formData.append('quantity', String(quantity));
      
      if (customPhotoFile) {
        formData.append('customPhotoFile', customPhotoFile);
      }
      if (deliveryDate) formData.append('deliveryDate', deliveryDate);
      if (deliveryTime) formData.append('deliveryTimeSlot', deliveryTime);


      const res = await apiFetch('/api/cart/add', {
        method: 'POST',
        body: formData,
      });

      const result = await handleApiResponse(res);
      newCartItemId = result.item_id?.toString() || null;
      
      toast.success('¡Agregado al carrito!', {
        description: `${product.name} ha sido agregado a tu carrito.`,
      });
      fetchCart();
    } catch (error: any) {
      toast.error('Error', { description: error.message });
    } finally {
      setIsAddingToCart(false);
    }
    return newCartItemId;
  }, [fetchCart, apiFetch]);

  const removeFromCart = useCallback(async (cartItemId: string) => {
    setUpdatingItemId(cartItemId);

    // Optimistic UI update
    const originalCart = cart;
    setCart(prevCart => prevCart.filter(item => item.cartItemId !== cartItemId));

    try {
      const res = await apiFetch(`/api/cart/remove/${cartItemId}`, {
        method: 'DELETE',
      });
      const result = await handleApiResponse(res);
      setCart(result.items || []);
      setSubtotal(result.subtotal || 0);
      setAppliedCoupon(result.coupon || null);

    } catch (error: any) {
      setCart(originalCart);
      toast.error('Error', { description: error.message });
    } finally {
        setUpdatingItemId(null);
    }
  }, [cart, apiFetch]);

   const removeFromCartByProductId = useCallback(async (productId: number, variantId?: number) => {
      try {
        await handleApiResponse(await apiFetch('/api/cart/remove', {
            method: 'POST',
            body: JSON.stringify({ productId, variantId })
        }));
        await fetchCart();
      } catch (error: any) {
        toast.error("Error", { description: `No se pudo eliminar el producto del carrito. ${error.message}` });
      }
    }, [fetchCart, apiFetch]);


  const updateQuantity = useCallback(async (cartItemId: string, newQuantity: number) => {
    setUpdatingItemId(cartItemId);
    try {
      const quantityAsNumber = parseInt(String(newQuantity), 10);
      if (quantityAsNumber < 1) {
          await removeFromCart(cartItemId);
          return;
      }
      await handleApiResponse(await apiFetch(`/api/cart/update/${cartItemId}`, {
        method: 'POST',
        body: JSON.stringify({ quantity: quantityAsNumber })
      }));
      fetchCart();
    } catch (error: any) {
      toast.error('Error', { description: error.message });
    } finally {
      setUpdatingItemId(null);
    }
  }, [removeFromCart, fetchCart, apiFetch]);

  const toggleComplement = useCallback(async (complement: Product, parentCartItemId?: string) => {
    const tempId = `comp-${complement.id}-${(complement as any).variantId || 'base'}`;
    setUpdatingItemId(tempId);
    setIsTogglingComplement(true);

    try {
        const existingComplement = cart.find(item => 
            item.id === complement.id &&
            item.variantId == (complement as any).variantId && 
            item.isComplement && 
            (parentCartItemId ? item.parentCartItemId?.toString() === parentCartItemId : true)
        );
        
        if (existingComplement) {
            await removeFromCart(existingComplement.cartItemId);
            toast.info('Complemento quitado', { description: `${complement.name} ha sido quitado.`});
        } else {
            const formData = new FormData();
            formData.append('productId', String(complement.id));
            if ((complement as any).variantId) {
                formData.append('variantId', String((complement as any).variantId));
            }
            formData.append('quantity', '1');
            formData.append('isComplement', 'true');
            if(parentCartItemId) {
              formData.append('parentCartItemId', parentCartItemId);
            }
            
            await handleApiResponse(await apiFetch('/api/cart/add', {
              method: 'POST',
              body: formData,
            }));

            await fetchCart();
            toast.success('Complemento agregado', { description: `${complement.name} ha sido agregado a tu pedido.`});
        }
    } catch(e: any) {
        toast.error('Error', { description: e.message || 'No se pudo agregar el complemento.'});
    } finally {
        setUpdatingItemId(null);
        setIsTogglingComplement(false);
    }
  }, [cart, removeFromCart, fetchCart, apiFetch]);

  const editCartItem = useCallback(async (cartItemId: string, params: AddToCartParams) => {
    await fetchCart();
  }, [fetchCart]);

  const updateShippingDetails = useCallback(async (newDeliveryDate: string) => {
    setDeliveryDate(newDeliveryDate);
  }, [setDeliveryDate]);

  const getCartTotal = () => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(subtotal);
  };

  const clearCart = useCallback(async () => {
    const originalCart = [...cart];
    setCart([]);
    setSubtotal(0);
    setAppliedCoupon(null);
    toast.info('Carrito vaciado', { description: 'Todos los productos han sido eliminados.' });

    try {
      const response = await apiFetch('/api/cart', { method: 'DELETE' });
      await handleApiResponse(response);
    } catch (error: any) {
      toast.error('Error', { description: 'No se pudo vaciar el carrito en el servidor. Reintentando...' });
      setCart(originalCart); 
    }
  }, [cart, apiFetch]);

  const applyCoupon = async (code: string): Promise<boolean> => {
    try {
        const response = await apiFetch('/api/coupons/validate', {
            method: 'POST',
            body: JSON.stringify({ 
                couponCode: code,
                deliveryDate: deliveryDate
            })
        });
        const { coupon } = await handleApiResponse(response);
        
        setAppliedCoupon(coupon);
        
        toast.success('¡Cupón aplicado!', {
            description: `Se aplicó el cupón ${coupon.code}.`
        });
        return true;
    } catch (error: any) {
        toast.error('Cupón no válido', { description: error.message });
        setAppliedCoupon(null);
        return false;
    }
  };


  const removeCoupon = async () => {
    if (!appliedCoupon) return;
    setAppliedCoupon(null);
    try {
        await apiFetch('/api/coupons/remove', { method: 'POST' });
    } catch (error: any) {
        toast.error('Error', { description: 'No se pudo quitar el cupón del servidor.' });
    }
  }

  const getDiscountAmount = (currentSubtotal: number): number => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discount_type === 'percentage') return currentSubtotal * (appliedCoupon.discount_value / 100);
    if (appliedCoupon.discount_type === 'fixed') return Math.min(currentSubtotal, appliedCoupon.discount_value);
    return 0;
  };

  const getTotalWithDiscount = (currentSubtotal: number, shippingCost: number = 0): number => {
    const discount = getDiscountAmount(currentSubtotal);
    return currentSubtotal - discount + shippingCost;
  }

  const cartItemCount = useMemo(() => {
    if (!cart) return 0;
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  const value: CartContextType = {
    cart,
    isLoading,
    fetchCart,
    addToCart,
    toggleComplement,
    editCartItem,
    updateShippingDetails,
    removeFromCart,
    removeFromCartByProductId,
    updateQuantity,
    clearCart,
    cartItemCount,
    subtotal,
    getCartTotal,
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
    selectedCity,
    setSelectedCity,
    shippingCost,
    setShippingCost,
    deliveryDate,
    setDeliveryDate,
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
