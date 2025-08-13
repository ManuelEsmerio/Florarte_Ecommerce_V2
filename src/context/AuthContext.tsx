
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Order } from '@/lib/order-data';
import { Coupon } from '@/lib/coupon-data';
import { Product, Address } from '@/lib/product-data';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { ShippingZone } from '@/lib/definitions';


interface User {
  id: number;
  dbId: number;
  name: string;
  email: string;
  role: 'customer' | 'admin' | 'delivery';
  phone?: string;
  profilePic?: string;
  addresses?: Address[];
}

interface AuthResult {
  success: boolean;
  message: string;
  errorCode?: string;
  data?: any;
}

const USE_FAKE_AUTH = process.env.NEXT_PUBLIC_USE_FAKE_AUTH === 'true';
const FAKE_AUTH_KEY = 'fake_auth_user';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  wishlist: Product[];
  shippingZones: ShippingZone[];
  login: (email: string, pass: string) => Promise<AuthResult>;
  logout: () => void;
  register: (name: string, email: string, pass: string) => Promise<AuthResult>;
  updateUser: (user: Partial<User>) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
  changePassword: (currentPass: string, newPass: string) => Promise<AuthResult>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<AuthResult>;
  updateAddress: (address: Address) => Promise<AuthResult>;
  deleteAddress: (addressId: number) => Promise<AuthResult>;
  getOrders: () => Promise<Order[]>;
  getCoupons: () => Promise<Coupon[]>;
  toggleWishlist: (productId: number, product: Product) => Promise<void>;
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
  const { toast } = useToast();
  const router = useRouter();

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}): Promise<Response> => {
    const headers = new Headers(options.headers);

    if (USE_FAKE_AUTH) {
        const fakeUserJson = localStorage.getItem(FAKE_AUTH_KEY);
        if (fakeUserJson) {
            headers.set('X-Fake-Auth-User', fakeUserJson);
        }
    }

    if (!(options.body instanceof FormData)) {
        if (!headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json');
        }
    }

    options.headers = headers;
    
    return fetch(url, options);
  }, []);
  
  const fetchAppData = useCallback(async () => {
    try {
        const [wishlistRes, shippingRes] = await Promise.all([
            apiFetch('/api/wishlist'),
            apiFetch('/api/shipping')
        ]);
        
        if (wishlistRes.ok) {
            const data = await wishlistRes.json();
            setWishlist(data.wishlistItems || []);
        }

        if (shippingRes.ok) {
            const data = await shippingRes.json();
            setShippingZones(data || []);
        }

    } catch (error) {
        console.error("Failed to fetch app data:", error);
    }
  }, [apiFetch]);

  const clearSession = useCallback(() => {
    setUser(null);
    setWishlist([]);
    setShippingZones([]);
    if (USE_FAKE_AUTH) {
      localStorage.removeItem(FAKE_AUTH_KEY);
    }
  }, []);
  
  useEffect(() => {
    const syncUser = async () => {
        setLoading(true);
        if (USE_FAKE_AUTH) {
            const fakeUserJson = localStorage.getItem(FAKE_AUTH_KEY);
            if (fakeUserJson) {
                try {
                    const response = await apiFetch('/api/users/me');
                    if (response.ok) {
                        const freshUser = await response.json();
                        setUser(freshUser);
                        localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(freshUser));
                        await fetchAppData();
                    } else {
                        clearSession();
                    }
                } catch (e) {
                    console.error("Error syncing user, clearing session.", e);
                    clearSession();
                }
            }
        }
        setLoading(false);
    };

    syncUser();
  }, [apiFetch, clearSession, fetchAppData]);

  const login = async (email: string, pass: string): Promise<AuthResult> => {
      try {
        const response = await fetch('/api/dev-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: pass }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Error en el inicio de sesión local.');
        }

        // Role validation
        if (data.role === 'delivery') {
            return { success: false, message: 'No tienes permisos para iniciar sesión en esta plataforma.' };
        }

        setUser(data);
        localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(data));
        await fetchAppData();
        return { success: true, message: 'Inicio de sesión local exitoso.', data };
      } catch (error: any) {
        return { success: false, message: error.message };
      }
  }

  const register = async (name: string, email: string, pass: string): Promise<AuthResult> => {
        try {
            const response = await fetch('/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password: pass }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Error en el registro local.');
            }
            return await login(email, pass);
        } catch (error: any) {
            return { success: false, message: error.message, errorCode: 'fake-register-failed' };
        }
  };
  
  const logout = useCallback(async () => {
    clearSession();
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  }, [clearSession, router, toast]);
  
  const updateUser = useCallback(async (updatedUserData: Partial<User>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.'};
    
    try {
      const response = await apiFetch(`/api/users/${user.dbId}`, {
        method: 'PUT',
        body: JSON.stringify(updatedUserData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error al actualizar el perfil');

      if (USE_FAKE_AUTH) {
        localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(data));
      }
      setUser(data);
      return { success: true, message: 'Perfil actualizado.', data };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
      toast({ title: 'Error al actualizar', description: message, variant: 'destructive'});
      return { success: false, message };
    }
  }, [user, toast, apiFetch]);

  const deleteAccount = useCallback(async (): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.' };
    
    try {
      const response = await apiFetch(`/api/users/${user.dbId}`, { method: 'DELETE' });
      if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "No se pudo eliminar el usuario del sistema.");
      }

      clearSession();
      toast({ title: "Cuenta eliminada" });
      router.push('/');
      return { success: true, message: "Cuenta eliminada" };
    } catch(error: any) {
        const message = error.message;
        toast({ title: 'Error al eliminar', description: message, variant: 'destructive' });
        return { success: false, message };
    }
  }, [user, toast, router, clearSession, apiFetch]);
  
  const changePassword = async (currentPass: string, newPass: string): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.' };

    try {
        const response = await apiFetch('/api/users/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        toast({ title: 'Contraseña cambiada' });
        return { success: true, message: 'Contraseña cambiada con éxito.'};
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Error al cambiar contraseña';
        toast({ title: 'Error', description: message, variant: 'destructive' });
        return { success: false, message };
    }
  };

  const getOrders = async (): Promise<Order[]> => {
    try {
      const response = await apiFetch('/api/orders');
      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();
      return data.orders || [];
    } catch (error) {
      toast({ title: 'Error al cargar pedidos', description: error instanceof Error ? error.message : 'Error desconocido', variant: 'destructive' });
      return [];
    }
  };

  const getCoupons = useCallback(async (): Promise<Coupon[]> => {
     try {
      const response = await apiFetch('/api/coupons');
      if (!response.ok) throw new Error('Failed to fetch coupons');
      return await response.json();
    } catch (error) {
      toast({ title: 'Error al cargar cupones', description: error instanceof Error ? error.message : 'Error desconocido', variant: 'destructive' });
      return [];
    }
  }, [apiFetch, toast]);
  
  const addAddress = useCallback(async (address: Omit<Address, 'id'>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};

    try {
      const response = await apiFetch(`/api/users/${user.dbId}/addresses`, {
        method: 'POST',
        body: JSON.stringify(address),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error al agregar dirección.');
      
      setUser(data);
      if (USE_FAKE_AUTH) localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(data));
      return { success: true, message: "Dirección agregada.", data };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error en el servidor.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
      return { success: false, message };
    }
  }, [user, toast, apiFetch]);

  const updateAddress = useCallback(async (addressToUpdate: Address): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};

    try {
      const response = await apiFetch(`/api/users/${user.dbId}/addresses`, {
        method: 'PUT',
        body: JSON.stringify(addressToUpdate),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error al actualizar dirección.');

      setUser(data);
       if (USE_FAKE_AUTH) localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(data));
      return { success: true, message: 'Dirección actualizada.', data };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error en el servidor.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
      return { success: false, message };
    }
  }, [user, toast, apiFetch]);

  const deleteAddress = useCallback(async (addressId: number): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};
    
    try {
      const response = await apiFetch(`/api/users/${user.dbId}/addresses`, {
        method: 'DELETE',
        body: JSON.stringify({ addressId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error al eliminar dirección.');

      setUser(data);
       if (USE_FAKE_AUTH) localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(data));
      return { success: true, message: 'Dirección eliminada.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error en el servidor.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
      return { success: false, message };
    }
  }, [user, toast, apiFetch]);
  
  const toggleWishlist = useCallback(async (productId: number, product: Product) => {
    if (!user) {
      toast({ title: 'Inicia sesión para guardar tus favoritos', variant: 'destructive' });
      router.push('/login?redirect=/wishlist');
      return;
    }

    const previousWishlist = [...wishlist];
    const isCurrentlyInWishlist = previousWishlist.some(item => item.id === productId);

    setWishlist(prev => 
      isCurrentlyInWishlist 
        ? prev.filter(item => item.id !== productId) 
        : [...prev, product]
    );

    try {
      const response = await apiFetch('/api/wishlist', {
        method: isCurrentlyInWishlist ? 'DELETE' : 'POST',
        body: JSON.stringify({ productId }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Error al actualizar la lista de deseos');
      }
    } catch (error) {
      setWishlist(previousWishlist);
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'No se pudo actualizar la lista', variant: 'destructive' });
    }
  }, [user, wishlist, router, toast, apiFetch]);

  const contextValue = { 
      user,
      loading,
      wishlist,
      shippingZones,
      login, 
      logout, 
      register,
      updateUser,
      deleteAccount,
      changePassword,
      addAddress, 
      updateAddress, 
      deleteAddress,
      getOrders,
      getCoupons,
      toggleWishlist,
      apiFetch,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {loading ? (
        <div className="flex h-screen w-full items-center justify-center">
            <LoadingSpinner />
        </div>
      ) : (
        children
      )}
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
