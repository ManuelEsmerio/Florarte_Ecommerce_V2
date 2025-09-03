// src/context/CartContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback, useRef } from 'react';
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
  isLoading: boolean;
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

  useEffect(() => {
    // Cargar datos del localStorage al iniciar en el cliente.
    try {
      const storedCity = localStorage.getItem('shippingCity');
      if (storedCity) {
        setSelectedCity(JSON.parse(storedCity));
      }
      const storedDate = localStorage.getItem('deliveryDate');
      if (storedDate) {
        setDeliveryDate(storedDate);
      }
    } catch (error) {
      console.error("Error al cargar datos del carrito desde localStorage", error);
      localStorage.removeItem('shippingCity');
      localStorage.removeItem('deliveryDate');
    }
  }, []);

  useEffect(() => {
    if (selectedCity) {
      localStorage.setItem('shippingCity', JSON.stringify(selectedCity));
    } else {
      localStorage.removeItem('shippingCity');
    }
    if (deliveryDate) {
      localStorage.setItem('deliveryDate', deliveryDate);
    } else {
        localStorage.removeItem('deliveryDate');
    }
  }, [selectedCity, deliveryDate]);
  

  const fetchCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await handleApiResponse(await apiFetch('/api/cart'), { items: [], subtotal: 0 });
      setCart(data.items || []); // Ensure cart is always an array
      setSubtotal(data.subtotal || 0);
    } catch (error) {
      //
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !fetchInitiated.current) {
      fetchInitiated.current = true;
      fetchCart();
    }
  }, [fetchCart, authLoading]);

  const addToCart = useCallback(async (params: Omit<AddToCartParams, 'isComplement'|'parentCartItemId'>): Promise<string | null> => {
    setIsAddingToCart(true);
    let newCartItemId = null;
    try {
      const { product, quantity, photoOption, customPhotoFile } = params;
      
      const formData = new FormData();
      formData.append('productId', String(product.id));
      formData.append('variantId', product.has_variants && product.variants ? String(product.variants[0].id) : '');
      formData.append('quantity', String(quantity));
      
      if (customPhotoFile) {
        formData.append('customPhotoFile', customPhotoFile);
      }

      const res = await apiFetch('/api/cart/add', {
        method: 'POST',
        body: formData,
      });

      const result = await handleApiResponse(res);
      setCart(result.items || []);
      setSubtotal(result.subtotal || 0);
      
      newCartItemId = result.cart_item_id?.toString() || null;
      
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
  }, [toast]);

  const removeFromCart = useCallback(async (cartItemId: string) => {
    setUpdatingItemId(cartItemId);
    try {
      const result = await handleApiResponse(await apiFetch(`/api/cart/remove/${cartItemId}`, {
        method: 'DELETE',
      }));
      setCart(result.items);
      setSubtotal(result.subtotal);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
        setUpdatingItemId(null);
    }
  }, [toast]);

  const updateQuantity = useCallback(async (cartItemId: string, newQuantity: number) => {
    setUpdatingItemId(cartItemId);
    try {
      if (newQuantity < 1) {
          await removeFromCart(cartItemId);
          return;
      }
      const result = await handleApiResponse(await apiFetch(`/api/cart/update/${cartItemId}`, {
        method: 'POST',
        body: JSON.stringify({ quantity: newQuantity })
      }));
      setCart(result.items);
      setSubtotal(result.subtotal);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setUpdatingItemId(null);
    }
  }, [toast, removeFromCart]);

  const toggleComplement = useCallback(async (complement: Product, parentCartItemId?: string) => {
    const tempId = `comp-${complement.id}`;
    setUpdatingItemId(tempId);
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
            
            const res = await apiFetch('/api/cart/add', {
              method: 'POST',
              body: formData,
            });

            const result = await handleApiResponse(res);
            setCart(result.items);
            setSubtotal(result.subtotal);
            toast({ title: 'Complemento agregado', description: `${complement.name} ha sido agregado a tu pedido.`});
        }
    } catch(e: any) {
        toast({ title: 'Error', description: e.message || 'No se pudo agregar el complemento.', variant: 'destructive'});
    } finally {
        setUpdatingItemId(null);
        setIsTogglingComplement(false);
    }
  }, [cart, removeFromCart, toast]);

  const editCartItem = useCallback(async (cartItemId: string, params: AddToCartParams) => {
    await fetchCart();
  }, [fetchCart]);

  const updateShippingDetails = useCallback(async (newDeliveryDate: string) => {
    setDeliveryDate(newDeliveryDate);
  }, []);

  const getCartTotal = () => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(subtotal);
  };

  const clearCart = useCallback(() => {
    setCart([]);
    setSubtotal(0);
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
    if (!cart) return 0;
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  const value = {
    cart,
    isLoading,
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
