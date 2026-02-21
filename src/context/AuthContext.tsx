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

// Importación de datos mock
import { allShippingZones } from '@/lib/data/shipping-zones';
import { allUsers } from '@/lib/data/user-data';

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
  allUsers: User[]; // Agregado para el modo admin/prototipo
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
    
    // En modo prototipo, cargamos directamente desde lib/data
    setShippingZones([...allShippingZones] as any);

    if (loggedInUser) {
        // Wishlist simulada (podrías guardarla en localStorage)
        setWishlist([]);
    } else {
        setWishlist([]);
    }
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
  
  // Stubs para el resto de funciones en modo prototipo
  const getOrders = async () => [];
  const getCoupons = async () => [];
  const toggleWishlist = async () => ({ success: true });
  const changePassword = async () => ({ success: true, message: 'Actualizado' });

  const contextValue: AuthContextType = {
    user,
    loading,
    wishlist,
    shippingZones,
    allUsers: allUsers as any,
    fetchUserData,
    apiFetch,
    login,
    logout,
    register,
    changePassword,
    updateUser: async (data) => ({ success: true, message: '' }),
    deleteAccount: async () => ({ success: true, message: '' }),
    addAddress: async (addr) => ({ success: true, message: '' }),
    updateAddress: async (addr) => ({ success: true, message: '' }),
    deleteAddress: async (id) => ({ success: true, message: '' }),
    setDefaultAddress: async (id) => ({ success: true, message: '' }),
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
