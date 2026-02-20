// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Order, Product, Address, ShippingZone, Coupon, User } from '@/lib/definitions';
import { ToastAction } from '@/components/ui/toast';
import Link from 'next/link';
import { handleApiResponse } from '@/utils/handleApiResponse';
import * as authService from '@/services/auth.service';
import type { LoginCredentials, RegisterData } from '@/lib/definitions';
import { apiFetch as baseApiFetch } from '@/lib/apiFetch';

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
  fetchUserData: () => Promise<void>;
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
  login: (credentials: LoginCredentials) => Promise<AuthResult>;
  logout: () => void;
  register: (data: RegisterData) => Promise<AuthResult>;
  updateUser: (user: Partial<User>) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<AuthResult>;
  updateAddress: (address: Address) => Promise<AuthResult>;
  deleteAddress: (addressId: number) => Promise<AuthResult>;
  setDefaultAddress: (addressId: number) => Promise<AuthResult>;
  getOrders: () => Promise<Order[]>;
  getCoupons: () => Promise<Coupon[]>;
  toggleWishlist: (productId: number, product: Product) => Promise<ToggleWishlistResult>;
  changePassword: (newPassword: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
  const { toast } = useToast();
  const router = useRouter();

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const headers = { ...options.headers };
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      (headers as Record<string, string>)['X-Demo-User-Id'] = String(currentUser.id);
    }
    return baseApiFetch(url, { ...options, headers });
  }, []);

  const fetchUserData = useCallback(async (): Promise<void> => {
    const loggedInUser = authService.getCurrentUser();
    setUser(loggedInUser);
    if (loggedInUser) {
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
    } else {
      setWishlist([]);
      try {
        const shippingRes = await apiFetch("/api/shipping");
        const shipping = await handleApiResponse(shippingRes, []);
        setShippingZones(shipping);
      } catch(e) {}
    }
  }, [apiFetch]);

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
      await fetchUserData();
      return { success: true, message: 'Inicio de sesión exitoso.' };
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<AuthResult> => {
    setLoading(true);
    try {
      const newUser = authService.register(data);
      await fetchUserData();
      return { success: true, message: 'Registro exitoso.' };
    } catch (error: any) {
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
        return await handleApiResponse(response, []);
    } catch (error: any) {
        toast({ title: 'Error', description: 'No se pudieron cargar tus pedidos.', variant: 'destructive' });
        return [];
    }
  }, [apiFetch, toast]);

  const getCoupons = useCallback(async (): Promise<Coupon[]> => {
    try {
      const response = await apiFetch('/api/users/coupons');
      return await handleApiResponse(response, []);
    } catch (error: any) {
      toast({ title: 'Error', description: 'No se pudieron cargar tus cupones.', variant: 'destructive'});
      return [];
    }
  }, [apiFetch, toast]);

  const toggleWishlist = useCallback(async (productId: number, product: Product): Promise<ToggleWishlistResult> => {
    if (!user) {
      toast({ title: 'Inicia sesión para guardar tus favoritos', variant: 'destructive', action: <ToastAction altText="Login" asChild><Link href="/login?redirect=/wishlist">Login</Link></ToastAction> });
      return { success: false };
    }
    // Lógica simulada de wishlist
    const isCurrentlyInWishlist = wishlist.some(item => item.id === productId);
    const newWishlist = isCurrentlyInWishlist
      ? wishlist.filter(item => item.id !== productId)
      : [...wishlist, product];
    
    setWishlist(newWishlist);
    
    return { success: true, type: isCurrentlyInWishlist ? 'removed' : 'added' };
  }, [user, wishlist, toast]);

  const changePassword = async (newPassword: string): Promise<AuthResult> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true, message: 'Contraseña actualizada (simulado)' };
  };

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
    changePassword,
    updateUser: async (data) => {
        if (user) {
            const updatedUser = { ...user, ...data };
            setUser(updatedUser);
            localStorage.setItem('florarte_user_session', JSON.stringify(updatedUser));
            return { success: true, message: 'Perfil actualizado (simulado)' };
        }
        return { success: false, message: 'Usuario no autenticado' };
    },
    deleteAccount: async () => { logout(); return { success: true, message: 'Eliminado (simulado)'}; },
    addAddress: async (address) => {
        if (user) {
            const newAddress = { ...address, id: Date.now() };
            const updatedUser = { ...user, addresses: [...(user.addresses || []), newAddress] };
            setUser(updatedUser);
            localStorage.setItem('florarte_user_session', JSON.stringify(updatedUser));
            return { success: true, message: 'Dirección agregada (simulada)', data: updatedUser };
        }
        return { success: false, message: 'Usuario no autenticado' };
    },
    updateAddress: async (address) => {
        if (user && user.addresses) {
            const updatedAddresses = user.addresses.map(a => a.id === address.id ? address : a);
            const updatedUser = { ...user, addresses: updatedAddresses };
            setUser(updatedUser);
            localStorage.setItem('florarte_user_session', JSON.stringify(updatedUser));
            return { success: true, message: 'Dirección actualizada (simulada)', data: updatedUser };
        }
        return { success: false, message: 'Usuario no autenticado' };
    },
    deleteAddress: async (addressId) => {
        if (user && user.addresses) {
            const updatedAddresses = user.addresses.filter(a => a.id !== addressId);
            const updatedUser = { ...user, addresses: updatedAddresses };
            setUser(updatedUser);
            localStorage.setItem('florarte_user_session', JSON.stringify(updatedUser));
            return { success: true, message: 'Dirección eliminada (simulada)', data: updatedUser };
        }
        return { success: false, message: 'Usuario no autenticado' };
    },
    setDefaultAddress: async (addressId) => {
        if (user && user.addresses) {
            const updatedAddresses = user.addresses.map(a => ({
                ...a,
                isDefault: a.id === addressId
            }));
            const updatedUser = { ...user, addresses: updatedAddresses };
            setUser(updatedUser);
            localStorage.setItem('florarte_user_session', JSON.stringify(updatedUser));
            return { success: true, message: 'Dirección predeterminada actualizada (simulada)' };
        }
        return { success: false, message: 'Usuario no autenticado' };
    },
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
