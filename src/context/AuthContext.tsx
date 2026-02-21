// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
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
    
    try {
        const shippingRes = await apiFetch("/api/shipping");
        const shipping = await handleApiResponse(shippingRes, []);
        setShippingZones(shipping);

        if (loggedInUser) {
            const wishlistRes = await apiFetch("/api/wishlist");
            const wishlistData = await handleApiResponse(wishlistRes, { wishlistItems: [] });
            setWishlist(wishlistData.wishlistItems || []);
        } else {
            setWishlist([]);
        }
    } catch (error) {
        console.error("Error fetching initial user data", error);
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
      toast({ 
        title: 'Inicia sesión', 
        description: 'Debes tener una cuenta para guardar favoritos.', 
        variant: 'info', 
        action: <ToastAction altText="Login" asChild><Link href="/login?redirect=/wishlist">Login</Link></ToastAction> 
      });
      return { success: false };
    }
    
    const isCurrentlyInWishlist = wishlist.some(item => item.id === productId);
    const newWishlist = isCurrentlyInWishlist
      ? wishlist.filter(item => item.id !== productId)
      : [...wishlist, product];
    
    setWishlist(newWishlist);
    
    return { success: true, type: isCurrentlyInWishlist ? 'removed' : 'added' };
  }, [user, wishlist, toast]);

  const changePassword = async (newPassword: string): Promise<AuthResult> => {
    try {
        const res = await apiFetch('/api/users/change-password', {
            method: 'POST',
            body: JSON.stringify({ newPassword })
        });
        return await handleApiResponse(res);
    } catch (error: any) {
        return { success: false, message: error.message };
    }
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
        try {
            const res = await apiFetch('/api/users/profile', {
                method: 'PUT',
                body: JSON.stringify(data)
            });
            const updatedUser = await handleApiResponse(res);
            setUser(updatedUser);
            if (typeof window !== 'undefined') {
                localStorage.setItem('florarte_user_session', JSON.stringify(updatedUser));
            }
            return { success: true, message: 'Perfil actualizado.' };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    },
    deleteAccount: async () => {
        try {
            await apiFetch('/api/users/profile', { method: 'DELETE' });
            logout();
            return { success: true, message: 'Cuenta eliminada.'};
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    },
    addAddress: async (address) => {
        try {
            const res = await apiFetch('/api/users/addresses', { method: 'POST', body: JSON.stringify(address) });
            const updatedUser = await handleApiResponse(res);
            setUser(updatedUser);
            return { success: true, message: 'Dirección agregada.', data: updatedUser };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    },
    updateAddress: async (address) => {
        try {
            const res = await apiFetch(`/api/users/addresses/${address.id}`, { method: 'PUT', body: JSON.stringify(address) });
            const updatedUser = await handleApiResponse(res);
            setUser(updatedUser);
            return { success: true, message: 'Dirección actualizada.', data: updatedUser };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    },
    deleteAddress: async (addressId) => {
        try {
            const res = await apiFetch(`/api/users/addresses/${addressId}`, { method: 'DELETE' });
            const updatedUser = await handleApiResponse(res);
            setUser(updatedUser);
            return { success: true, message: 'Dirección eliminada.', data: updatedUser };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    },
    setDefaultAddress: async (addressId) => {
        try {
            const res = await apiFetch(`/api/users/addresses/${addressId}`, { method: 'PUT', body: JSON.stringify({ isDefault: true }) });
            const updatedUser = await handleApiResponse(res);
            setUser(updatedUser);
            return { success: true, message: 'Dirección predeterminada actualizada.' };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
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
