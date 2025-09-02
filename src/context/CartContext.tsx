// src/context/CartContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, Coupon, Product, ProductVariant } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { apiFetch } from '@/app/api/apiFetch';
import { useAuth } from './AuthContext';
import type { SelectedCity } from '@/components/ShippingCityModal';


interface AddToCartParams {
  product: Product;
  quantity: number;
  deliveryDate?: string;
  deliveryTime?: string;
  photoOption?: 'Sin Foto' | 'Con Foto';
  customPhotoFile?: File | null;
  isComplement?: boolean;
  parentCartItemId?: string;
}

interface CartContextType {
  cart: CartItem[];
  fetchCart: () => Promise<void>;
  addToCart: (params: Omit<AddToCartParams, 'isComplement'|'parentCartItemId'>) => Promise<string | null>;
  toggleComplement: (complement: Product, parentCartItemId?: string) => Promise<void>;
  editCartItem?: (cartItemId: string, params: AddToCartParams) => void;
  updateShippingDetails?: (deliveryDate: string) => void;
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
  selectedCity: SelectedCity | null;
  setSelectedCity: React.Dispatch<React.SetStateAction<SelectedCity | null>>;
  shippingCost: number | null;
  setShippingCost: React.Dispatch<React.SetStateAction<number | null>>;
  deliveryDate: string | null;
  setDeliveryDate: React.Dispatch<React.SetStateAction<string | null>>;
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
  const [selectedCity, setSelectedCity] = useState<SelectedCity | null>(null);
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [deliveryDate, setDeliveryDate] = useState<string | null>(null);


  useEffect(() => {
    const savedCity = localStorage.getItem('shippingCity');
    if (savedCity) {
      try {
        const cityData = JSON.parse(savedCity);
        setSelectedCity(cityData);
        setShippingCost(cityData.shippingCost);
      } catch (e) {
        console.error("Failed to parse saved shipping city", e);
        localStorage.removeItem('shippingCity');
      }
    }
    const savedDate = localStorage.getItem('deliveryDate');
    if(savedDate) {
        setDeliveryDate(savedDate);
    }
  }, []);

  useEffect(() => {
    if (selectedCity) {
      localStorage.setItem('shippingCity', JSON.stringify(selectedCity));
    }
     if (deliveryDate) {
      localStorage.setItem('deliveryDate', deliveryDate);
    } else {
        localStorage.removeItem('deliveryDate');
    }
  }, [selectedCity, deliveryDate]);
  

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

  const addToCart = useCallback(async (params: Omit<AddToCartParams, 'isComplement'|'parentCartItemId'>): Promise<string | null> => {
    setIsAddingToCart(true);
    let newCartItemId = null;
    try {
      const { product, quantity, photoOption, customPhotoFile, deliveryDate: itemDeliveryDate } = params;
      
      const formData = new FormData();
      formData.append('productId', String(product.id));
      formData.append('variantId', product.has_variants && product.variants ? String(product.variants[0].id) : '');
      formData.append('quantity', String(quantity));
      
      formData.append('deliveryDate', deliveryDate || itemDeliveryDate || '');
      formData.append('deliveryTimeSlot', '9-20'); // Default full day
      
      formData.append('photoOption', photoOption || 'Sin Foto');
      formData.append('isComplement', 'false');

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
      
      toast({
        title: '¡Agregado al carrito!',
        description: `${product.name} ha sido agregado a tu carrito.`,
      });

    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsAddingToCart(false);
    }
    return newCartItemId;
  }, [fetchCart, toast, deliveryDate]);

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

  const toggleComplement = useCallback(async (complement: Product, parentCartItemId?: string) => {
    setIsTogglingComplement(true);
    try {
        const existingComplement = cart.find(item => 
            item.id === complement.id && 
            item.isComplement && 
            (parentCartItemId ? item.parentCartItemId?.toString() === parentCartItemId : true)
        );
        
        if (existingComplement) {
            await removeFromCart(existingComplement.cartItemId);
            toast({ title: 'Complemento quitado', description: `${complement.name} ha sido quitado.`});
        } else {
            const formData = new FormData();
            formData.append('productId', String(complement.id));
            formData.append('variantId', ''); 
            formData.append('quantity', '1');
            formData.append('isComplement', 'true');
            if (parentCartItemId) {
              formData.append('parentCartItemId', parentCartItemId);
            }

            const res = await apiFetch('/api/cart/add', {
              method: 'POST',
              body: formData,
            });

            await handleApiResponse(res);
            await fetchCart();
            toast({ title: 'Complemento agregado', description: `${complement.name} ha sido agregado a tu pedido.`});
        }
    } catch(e: any) {
        toast({ title: 'Error', description: e.message || 'No se pudo agregar el complemento.', variant: 'destructive'});
    } finally {
        setIsTogglingComplement(false);
    }
  }, [cart, fetchCart, removeFromCart, toast]);

  const editCartItem = useCallback(async (cartItemId: string, params: AddToCartParams) => {
    await fetchCart();
  }, [fetchCart]);

  const updateShippingDetails = useCallback(async (newDeliveryDate: string) => {
    setDeliveryDate(newDeliveryDate);
    // Aquí iría la lógica para actualizar los detalles de envío de todos los items en el backend.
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
    // This function will need to be implemented fully with DB data later.
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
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
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  const value = {
    cart,
    fetchCart,
    addToCart,
    toggleComplement,
    editCartItem,
    updateShippingDetails,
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
