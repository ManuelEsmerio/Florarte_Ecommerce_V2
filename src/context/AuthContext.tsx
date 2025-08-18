// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Order, allOrders } from '@/lib/data/order-data';
import { Coupon } from '@/lib/coupon-data';
import { userCoupons } from '@/lib/data/user-coupon-data';
import { Product, Address, allProducts } from '@/lib/data/product-data';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ShippingZone, allShippingZones } from '@/lib/data/shipping-zones';
import { User, allUsers } from '@/lib/data/user-data';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';
import { ToastAction } from '@/components/ui/toast';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword
} from "firebase/auth";

interface AuthResult {
  success: boolean;
  message: string;
  errorCode?: string;
  data?: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  wishlist: Product[];
  shippingZones: ShippingZone[];
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
  const { toast } = useToast();
  const router = useRouter();

  const clearSession = useCallback(() => {
    setUser(null);
    setWishlist([]);
    setShippingZones([]);
  }, []);
  
  const fetchAppData = useCallback(async (currentUser: User) => {
    await new Promise(resolve => setTimeout(resolve, 150));
    setWishlist(allProducts.slice(0, 2)); 
    setShippingZones(allShippingZones);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setLoading(true);
        try {
          const response = await fetch(`/api/users/sync`, { method: 'POST' });
          if (response.ok) {
            const dbUser = await response.json();
            setUser(dbUser.data);
            await fetchAppData(dbUser.data);
          } else {
            console.error("Failed to sync user with DB");
            await signOut(auth);
            clearSession();
          }
        } catch (error) {
          console.error("Error during user sync:", error);
          await signOut(auth);
          clearSession();
        } finally {
          setLoading(false);
        }
      } else {
        clearSession();
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [clearSession, fetchAppData]);


  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
        throw new Error('Not authenticated for API fetch.');
    }
    const token = await firebaseUser.getIdToken();
    
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    
    return fetch(url, { ...options, headers });
  }, []);
  
  const login = async (email: string, pass: string): Promise<AuthResult> => {
    setLoading(true);
    try {
        await signInWithEmailAndPassword(auth, email, pass);
        // La sincronización se maneja con onAuthStateChanged
        return { success: true, message: 'Inicio de sesión exitoso.' };
    } catch (error: any) {
        return { success: false, message: 'Correo o contraseña incorrectos.', errorCode: error.code };
    } finally {
        setLoading(false);
    }
  };

  const register = async (name: string, email: string, pass: string): Promise<AuthResult> => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const token = await userCredential.user.getIdToken();

      const apiResponse = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name }),
      });

      if (!apiResponse.ok) {
        await userCredential.user.delete();
        const result = await apiResponse.json();
        throw new Error(result.message || 'Error al crear el usuario en la base de datos.');
      }
      
      const { data: newUser } = await apiResponse.json();
      setUser(newUser);
      
      return { success: true, message: 'Registro exitoso.' };
    } catch (error: any) {
      toast({
        title: 'Error en el registro',
        description: error.message,
        variant: 'destructive',
      });
      return { success: false, message: error.message, errorCode: error.code };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    await signOut(auth);
    clearSession();
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  }, [clearSession, router, toast]);
  
  const updateUser = useCallback(async (updatedUserData: Partial<User>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.'};
    
    try {
        const response = await apiFetch(`/api/users/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedUserData),
        });

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || 'Error al actualizar el perfil.');
        }

        setUser(result.data);
        return { success: true, message: 'Perfil actualizado con éxito', data: result.data };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  }, [user, apiFetch]);

  const deleteAccount = useCallback(async (): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.' };
    
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if(userIndex > -1) {
        allUsers.splice(userIndex, 1);
    }
    
    await signOut(auth);
    return { success: true, message: "Cuenta eliminada" };
  }, [user]);
  
  const changePassword = async (currentPass: string, newPass: string): Promise<AuthResult> => {
    if (!auth.currentUser || !auth.currentUser.email) return { success: false, message: 'No autenticado.' };

    try {
        const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPass);
        await reauthenticateWithCredential(auth.currentUser, credential);
        await updatePassword(auth.currentUser, newPass);

        const response = await apiFetch('/api/users/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ newPassword: newPass }),
        });

        if (!response.ok) {
            throw new Error('La contraseña se cambió en Firebase, pero falló la sincronización con la base de datos.');
        }

        return { success: true, message: 'Contraseña cambiada con éxito.'};
    } catch (error: any) {
        console.error("Password change error:", error);
        let message = 'Ocurrió un error al cambiar la contraseña.';
        if (error.code === 'auth/wrong-password') {
            message = 'La contraseña actual es incorrecta.';
        }
        return { success: false, message, errorCode: error.code };
    }
  };

  const getOrders = async (): Promise<Order[]> => {
    if (!user) return [];
    await new Promise(resolve => setTimeout(resolve, 300));
    return allOrders.filter(o => o.user_id === user.id);
  };

  const getCoupons = useCallback(async (): Promise<Coupon[]> => {
     if (!user) return [];
     await new Promise(resolve => setTimeout(resolve, 300));
     const filteredCoupons = userCoupons.filter(c => c.user_id === user.id);
     return filteredCoupons.map(c => ({...c, status: getCouponStatus(c)}));
  }, [user]);
  
  const addAddress = useCallback(async (address: Omit<Address, 'id'>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};

    try {
      const response = await apiFetch('/api/users/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(address),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message);
      }
      
      setUser(result.data);
      return { success: true, message: 'Dirección guardada', data: result.data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }, [user, apiFetch]);

  const updateAddress = useCallback(async (addressToUpdate: Address): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};
    
    try {
      const response = await apiFetch(`/api/users/addresses/${addressToUpdate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addressToUpdate),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message);
      }
      
      setUser(result.data);
      return { success: true, message: 'Dirección actualizada', data: result.data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }, [user, apiFetch]);

  const deleteAddress = useCallback(async (addressId: number): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};
    
     try {
      const response = await apiFetch(`/api/users/addresses/${addressId}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message);
      }
      
      setUser(result.data);
      return { success: true, message: 'Dirección eliminada', data: result.data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }, [user, apiFetch]);
  
  const toggleWishlist = useCallback(async (productId: number, product: Product) => {
    if (!user) {
      toast({ title: 'Inicia sesión para guardar tus favoritos', variant: 'destructive' });
      router.push('/login?redirect=/wishlist');
      return;
    }

    setWishlist(prev => {
        const isCurrentlyInWishlist = prev.some(item => item.id === productId);
        return isCurrentlyInWishlist ? prev.filter(item => item.id !== productId) : [...prev, product];
    });
  }, [user, router, toast]);

  const contextValue = { 
      user,
      loading,
      wishlist,
      shippingZones,
      apiFetch,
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
