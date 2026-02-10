
// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Order } from '@/lib/definitions';
import { Coupon } from '@/lib/coupon-data';
import { Product, Address } from '@/lib/definitions';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ShippingZone } from '@/lib/definitions';
import { User } from '@/lib/definitions';
import { ToastAction } from '@/components/ui/toast';
import Link from 'next/link';
import { handleApiResponse } from '@/utils/handleApiResponse';
import * as authService from '../features/auth/auth.service';
import type { LoginCredentials, RegisterData } from '../features/auth/auth.types';
import { apiFetch } from '@/lib/apiFetch';


interface AuthResult {
  success: boolean;
  message: string;
  errorCode?: string;
  data?: any;
}

interface ToggleWishlistResult {
  success: boolean;
  type?: 'added' | 'removed';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  wishlist: Product[];
  shippingZones: ShippingZone[];
  fetchUserData: () => Promise<User | null>;
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
  login: (credentials: LoginCredentials) => Promise<AuthResult>;
  logout: () => void;
  register: (data: RegisterData) => Promise<AuthResult>;
  updateUser: (user: Partial<User>) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<AuthResult>;
  updateAddress: (address: Address) => Promise<AuthResult>;
  deleteAddress: (addressId: number) => Promise<AuthResult>;
  getOrders: () => Promise<Order[]>;
  getCoupons: () => Promise<Coupon[]>;
  toggleWishlist: (productId: number, product: Product) => Promise<ToggleWishlistResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
  const { toast } = useToast();
  const router = useRouter();

  const fetchUserData = useCallback(async (): Promise<User | null> => {
    const loggedInUser = authService.getCurrentUser();
    if (loggedInUser) {
      setUser(loggedInUser);
      // Simular la carga de wishlist y shipping zones
      // En una app real, esto haría llamadas a la API
      try {
        const [wishlistRes, shippingRes] = await Promise.all([
          apiFetch("/api/wishlist"),
          apiFetch("/api/shipping"),
        ]);
        const wishlistData = await handleApiResponse(wishlistRes, { wishlistItems: [] });
        const shipping = await handleApiResponse(shippingRes, []);
        setWishlist(wishlistData.wishlistItems || []);
        setShippingZones(shipping);
      } catch (error) {
        console.error("Error fetching initial user data", error);
      }
      return loggedInUser;
    } else {
      setUser(null);
      setWishlist([]);
      // Aún cargar zonas de envío para invitados
      try {
        const shippingRes = await apiFetch("/api/shipping");
        const shipping = await handleApiResponse(shippingRes, []);
        setShippingZones(shipping);
      } catch(e) {}
    }
    return null;
  }, []);

  useEffect(() => {
    const initializeSession = async () => {
      setLoading(true);
      await fetchUserData();
      setLoading(false);
    };
    initializeSession();
  }, [fetchUserData]);

  const login = async (credentials: LoginCredentials): Promise<AuthResult> => {
    setLoading(true);
    try {
      const loggedInUser = authService.login(credentials);
      setUser(loggedInUser);
      await fetchUserData();
      return { success: true, message: 'Inicio de sesión exitoso.' };
    } catch (error: any) {
      toast({ title: 'Error de Autenticación', description: error.message, variant: 'destructive' });
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<AuthResult> => {
    setLoading(true);
    try {
      const newUser = authService.register(data);
      setUser(newUser);
      await fetchUserData();
      return { success: true, message: 'Registro exitoso.' };
    } catch (error: any) {
      toast({ title: 'Error de Registro', description: error.message, variant: 'destructive' });
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setWishlist([]);
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  };
  
    const getOrders = useCallback(async (): Promise<Order[]> => {
    try {
        const response = await apiFetch('/api/orders');
        const data = await handleApiResponse(response, []);
        return data;
    } catch (error: any) {
        toast({ title: 'Error', description: 'No se pudieron cargar tus pedidos.', variant: 'destructive' });
        return [];
    }
  }, [toast]);

  const getCoupons = useCallback(async (): Promise<Coupon[]> => {
    try {
      const response = await apiFetch('/api/users/coupons');
      const data = await handleApiResponse(response);
      return data;
    } catch (error: any) {
      toast({ title: 'Error', description: 'No se pudieron cargar tus cupones.', variant: 'destructive'});
      return [];
    }
  }, [toast]);

  const toggleWishlist = useCallback(async (productId: number, product: Product): Promise<ToggleWishlistResult> => {
    if (!user) {
      toast({ title: 'Inicia sesión para guardar tus favoritos', variant: 'destructive', action: <ToastAction altText="Login" asChild><Link href="/login?redirect=/wishlist">Login</Link></ToastAction> });
      return { success: false };
    }

    const isCurrentlyInWishlist = wishlist.some(item => item.id === productId);
    const newWishlist = isCurrentlyInWishlist
      ? wishlist.filter(item => item.id !== productId)
      : [...wishlist, product];
    
    setWishlist(newWishlist);
    authService.updateWishlist(user.id, newWishlist.map(p => p.id));
    
    return { success: true, type: isCurrentlyInWishlist ? 'removed' : 'added' };
  }, [user, wishlist, toast]);

  const contextValue: AuthContextType = {
    user,
    loading,
    wishlist,
    shippingZones,
    fetchUserData,
    apiFetch,
    login,
    logout,
    register,
    updateUser: async () => ({ success: false, message: 'No implementado en modo demo' }),
    deleteAccount: async () => ({ success: false, message: 'No implementado en modo demo' }),
    addAddress: async () => ({ success: false, message: 'No implementado en modo demo' }),
    updateAddress: async () => ({ success: false, message: 'No implementado en modo demo' }),
    deleteAddress: async () => ({ success: false, message: 'No implementado en modo demo' }),
    getOrders,
    getCoupons,
    toggleWishlist,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
