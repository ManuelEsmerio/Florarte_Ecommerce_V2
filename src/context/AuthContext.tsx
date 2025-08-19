// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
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
import { 
  getAuth,
  onIdTokenChanged, 
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword as firebaseUpdatePassword,
  deleteUser
} from 'firebase/auth';
import { auth as firebaseAuth } from '@/lib/firebase'; 
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useAppData } from '@/hooks/use-wishlist-shipping';
import { saveToken } from '@/utils/tokenManager';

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
  const isActionRunning = useRef(false);
  const listenerInitialized = useRef(false);
  const wishlistLoaded = useRef(false);

  const clearSession = useCallback(() => {
    setUser(null);
    setWishlist([]);
    setShippingZones([]);
  }, []);

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    if (firebaseAuth.currentUser) {
        const idToken = await firebaseAuth.currentUser.getIdToken();
        const headers = new Headers(options.headers);
        headers.set('Authorization', `Bearer ${idToken}`);
        options.headers = headers;
    }
    return fetch(url, options);
  }, []);

  const { fetchWishlistShipping } = useAppData({
    setWishlist,
    setShippingZones,
  });
  
    // --- useEffect con onIdTokenChanged: Ahora solo para sesiones persistentes ---
    useEffect(() => {
      if (!firebaseAuth || listenerInitialized.current) return;
      listenerInitialized.current = true;

      const unsubscribe = onIdTokenChanged(firebaseAuth, async (firebaseUser) => {
        // Si el guardia está activo (porque un login/register está en curso), no hacemos nada.
        if (isActionRunning.current) {
          return;
        }

        if (firebaseUser && !user) { // Solo actúa si hay sesión de Firebase pero no en el estado de React
              setLoading(true);
              try {
                  const idToken = await firebaseUser.getIdToken(true);
                  const response = await fetch('/api/users/login', { // Usa la ruta de LOGIN para re-validar
                      method: 'POST', body: JSON.stringify({ idToken })
                  });
                  if (response.ok) {
                      const result = await response.json();
                      setUser(result.data);
                      
                      // 🔥 Solo llamamos fetchWishlistShipping si no se ha cargado aún
                      if (!wishlistLoaded.current) {
                        wishlistLoaded.current = true;
                        await fetchWishlistShipping();
                      }
                  } else { await signOut(firebaseAuth); }
              } catch (error) { await signOut(firebaseAuth); }
              finally { setLoading(false); }
          } else if (!firebaseUser) {
              setUser(null);
              setLoading(false);
              wishlistLoaded.current = false; // reset si se cierra sesión
          }
      });
      return () => unsubscribe();
    }, [user, clearSession, fetchWishlistShipping]);

   // --- login y register ahora son los orquestadores principales ---
   const login = async (email: string, pass: string): Promise<AuthResult> => {
    if (!firebaseAuth) return { success: false, message: 'Firebase no inicializado.'};
    setLoading(true);
    isActionRunning.current = true;
    try {
      const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, pass);
      const idToken = await userCredential.user.getIdToken();

      const response = await fetch('/api/users/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setUser(result.data);
      
      // 🔥 Solo llamamos fetchWishlistShipping si no se ha cargado aún
      if (!wishlistLoaded.current) {
        wishlistLoaded.current = true;
        await fetchWishlistShipping();
      }
      return { success: true, message: 'Inicio de sesión exitoso.' };
    } catch (error: any) {
      const message = error.code === 'auth/invalid-credential' ? 'Credenciales incorrectas.' : error.message;
      toast({ title: 'Error de Login', description: message, variant: 'destructive' });
      return { success: false, message, errorCode: error.code };
    } finally {
      setLoading(false);
      isActionRunning.current = false;
    }
  };
  
  const register = async (name: string, email: string, pass: string): Promise<AuthResult> => {
    if (!firebaseAuth) return { success: false, message: 'Firebase no inicializado.'};
    setLoading(true);
    isActionRunning.current = true;
    try {
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, pass);
      await updateProfile(userCredential.user, { displayName: name });
      const idToken = await userCredential.user.getIdToken();
      const response = await fetch('/api/users/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setUser(result.data);
      
      // 🔥 Solo llamamos fetchWishlistShipping si no se ha cargado aún
      if (!wishlistLoaded.current) {
        wishlistLoaded.current = true;
        await fetchWishlistShipping();
      }
      return { success: true, message: 'Registro exitoso.' };
    } catch (error: any) {
      const message = error.code === 'auth/email-already-in-use' ? 'El correo ya está registrado.' : error.message;
      toast({ title: 'Error de Registro', description: message, variant: 'destructive' });
      return { success: false, message, errorCode: error.code };
    } finally {
      setLoading(false);
      isActionRunning.current = false;
    }
  };

  const logout = useCallback(async () => {
    await signOut(firebaseAuth);
    clearSession();
    wishlistLoaded.current = false; // Reset the flag on logout
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  }, [clearSession, router, toast]);
  
  const updateUser = useCallback(async (updatedUserData: Partial<User>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.'};
    
    try {
        const response = await apiFetch(`/api/users/${user.dbId}`, {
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
    if (!firebaseAuth.currentUser) return { success: false, message: 'No autenticado.' };
    
    try {
        const response = await apiFetch(`/api/users/${user?.dbId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Error en el servidor al eliminar cuenta.');
        }
        
        await deleteUser(firebaseAuth.currentUser);
        await logout();
        return { success: true, message: "Cuenta eliminada" };

    } catch (error: any) {
        console.error("Delete account error:", error);
        return { success: false, message: error.message || 'Error al eliminar la cuenta.'};
    }
  }, [user, apiFetch, logout]);
  
  const changePassword = async (currentPass: string, newPass: string): Promise<AuthResult> => {
    if (!firebaseAuth.currentUser || !firebaseAuth.currentUser.email) return { success: false, message: 'No autenticado.' };

    try {
        const credential = EmailAuthProvider.credential(firebaseAuth.currentUser.email, currentPass);
        await reauthenticateWithCredential(firebaseAuth.currentUser, credential);
        await firebaseUpdatePassword(firebaseAuth.currentUser, newPass);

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
  
  const toggleWishlist = useCallback(async (productId: number, product: Product): Promise<ToggleWishlistResult> => {
    if (!user) {
      toast({ title: 'Inicia sesión para guardar tus favoritos', variant: 'destructive', action: <ToastAction altText="Login" onClick={() => router.push('/login?redirect=/wishlist')}>Login</ToastAction> });
      return { success: false };
    }
  
    const isCurrentlyInWishlist = wishlist.some(item => item.id === productId);
  
    // Optimistic UI update
    setWishlist(prev => 
      isCurrentlyInWishlist
        ? prev.filter(item => item.id !== productId)
        : [...prev, product]
    );
  
    try {
      const response = await apiFetch('/api/wishlist', {
        method: isCurrentlyInWishlist ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: productId }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        // Revert optimistic UI update on failure
        setWishlist(wishlist);
        toast({ title: 'Error', description: errorData.message || 'No se pudo actualizar la wishlist.', variant: 'destructive'});
        return { success: false };
      }
      return { success: true, type: isCurrentlyInWishlist ? 'removed' : 'added' };
    } catch (error) {
      // Revert optimistic UI update on failure
      setWishlist(wishlist);
      toast({ title: 'Error de Red', description: 'No se pudo conectar con el servidor.', variant: 'destructive'});
      return { success: false };
    }
  }, [user, wishlist, apiFetch, router, toast]);

  const contextValue: AuthContextType = { 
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
