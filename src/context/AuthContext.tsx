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
import { User } from '@/lib/definitions';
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
  deleteUser,
  sendEmailVerification,
  applyActionCode
} from 'firebase/auth';
import { auth as firebaseAuth } from '@/lib/firebase'; 
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useAppData } from '@/hooks/use-wishlist-shipping';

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
  fetchWishlistShipping: () => Promise<any>;
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
  login: (email: string, pass: string) => Promise<AuthResult>;
  logout: () => void;
  register: (name: string, email: string, pass: string) => Promise<AuthResult>;
  sendVerificationEmail: () => Promise<AuthResult>;
  handleVerifyEmail: (actionCode: string) => Promise<AuthResult>;
  updateUser: (user: Partial<User>) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
  changePassword: (newPass: string) => Promise<AuthResult>;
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
  
  const logout = useCallback(async () => {
    await signOut(firebaseAuth);
    clearSession();
    wishlistLoaded.current = false;
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  }, [clearSession, router, toast]);

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const currentUser = firebaseAuth.currentUser;
    const headers = new Headers(options.headers);
  
    if (currentUser) {
      const idToken = await currentUser.getIdToken();
      headers.set('Authorization', `Bearer ${idToken}`);
    }
  
    // Si el body es FormData, NO establecemos Content-Type.
    // El navegador lo hará automáticamente con el boundary correcto.
    if (!(options.body instanceof FormData)) {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
    }
    
    options.headers = headers;
    return fetch(url, options);
  }, []);
  
  const fetchUserData = useCallback(async (forceRefresh = false): Promise<User | null> => {
    if (!firebaseAuth.currentUser) return null;

    try {
      if (forceRefresh) {
        await firebaseAuth.currentUser.getIdToken(true);
      }
      
      const response = await apiFetch(`/api/users/profile`);
      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 401 || response.status === 404) {
          await logout();
        }
        throw new Error(errorData.message || 'Error al obtener los datos del usuario.');
      }
      const result = await response.json();
      setUser(result.data);
      return result.data;
    } catch (error: any) {
      console.error("Error fetching user data from DB:", error.message);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return null;
    }
  }, [apiFetch, logout, toast]);


  const { fetchWishlistShipping } = useAppData({
    setWishlist,
    setShippingZones,
  });
  
    useEffect(() => {
      if (!firebaseAuth || listenerInitialized.current) return;
      listenerInitialized.current = true;

      const unsubscribe = onIdTokenChanged(firebaseAuth, async (firebaseUser) => {
        if (isActionRunning.current) return;

        if (firebaseUser) {
              setLoading(true);
              const appUser = await fetchUserData();
              if (appUser) {
                  if (!wishlistLoaded.current) {
                    wishlistLoaded.current = true;
                    await fetchWishlistShipping();
                  }
              } else {
                  clearSession();
              }
              setLoading(false);
          } else {
              clearSession();
              setLoading(false);
              wishlistLoaded.current = false;
          }
      });
      return () => unsubscribe();
    }, [clearSession, fetchWishlistShipping, fetchUserData]);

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
      if (!response.ok) {
          // Si el backend nos dice que el email no está verificado, lo manejamos.
          if (result.errorCode === 'EMAIL_NOT_VERIFIED') {
              router.push(`/verify-email?email=${encodeURIComponent(email)}`);
              return { success: false, message: result.message, errorCode: result.errorCode };
          }
          throw new Error(result.message);
      }
      
      setUser(result.data);
      if (!wishlistLoaded.current) {
        wishlistLoaded.current = true;
        await fetchWishlistShipping();
      }
      return { success: true, message: 'Inicio de sesión exitoso.' };
    } catch (error: any) {
        let message = 'Ocurrió un error inesperado.';
        if (error.code === 'auth/user-disabled') {
            message = 'Esta cuenta ha sido deshabilitada. Por favor, crea una nueva cuenta o contacta a soporte.';
        } else if (error.code === 'auth/invalid-credential') {
            message = 'Correo y/o contraseña incorrectos. Por favor, intenta nuevamente.';
        } else {
            message = error.message;
        }
        
        toast({ title: 'Error de Autenticación', description: message, variant: 'destructive' });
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
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken, name })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setUser(result.data);
      
      // Enviar correo de verificación después del registro
      await sendVerificationEmail();

      router.push(`/verify-email?email=${encodeURIComponent(email)}`);

      return { success: true, message: 'Registro exitoso. Revisa tu correo para verificar tu cuenta.' };
    } catch (error: any) {
      const message = error.code === 'auth/email-already-in-use' ? 'El correo ya está registrado.' : error.message;
      toast({ title: 'Error de Registro', description: message, variant: 'destructive' });
      return { success: false, message, errorCode: error.code };
    } finally {
      setLoading(false);
      isActionRunning.current = false;
    }
  };

  const sendVerificationEmail = async (): Promise<AuthResult> => {
    try {
        const response = await apiFetch('/api/auth/send-verification-email', { method: 'POST' });
        const result = await handleApiResponse(response, { success: false, message: '' });
        if(!response.ok) throw new Error(result.message);
        return { success: true, message: result.message };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  }
  
  const handleVerifyEmail = async (actionCode: string): Promise<AuthResult> => {
    try {
        await applyActionCode(firebaseAuth, actionCode);
        return { success: true, message: '¡Correo verificado con éxito!' };
    } catch (error: any) {
        const message = error.code === 'auth/invalid-action-code'
            ? 'El enlace de verificación no es válido o ha expirado. Por favor, solicita uno nuevo.'
            : 'Ocurrió un error al verificar el correo.';
        return { success: false, message, errorCode: error.code };
    }
  };
  
  const updateUser = useCallback(async (updatedUserData: Partial<User>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.'};
    
    try {
        const response = await apiFetch(`/api/users/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedUserData),
        });

        const result = await handleApiResponse(response, null);
        if (!response.ok) {
            throw new Error(result?.message || 'Error al actualizar el perfil.');
        }

        setUser(result);
        return { success: true, message: 'Perfil actualizado con éxito', data: result };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  }, [user, apiFetch]);

  const deleteAccount = useCallback(async (): Promise<AuthResult> => {
    if (!firebaseAuth.currentUser) return { success: false, message: 'No autenticado.' };
    
    try {
        const response = await apiFetch(`/api/users/profile`, {
            method: 'DELETE'
        });
        
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Error en el servidor al eliminar cuenta.');
        }
        
        return { success: true, message: "Cuenta eliminada" };

    } catch (error: any) {
        console.error("Delete account error:", error);
        return { success: false, message: error.message || 'Error al eliminar la cuenta.'};
    }
  }, [apiFetch]);
  
  const changePassword = async (newPass: string): Promise<AuthResult> => {
    if (!firebaseAuth.currentUser) return { success: false, message: 'No autenticado.' };

    try {
      const response = await apiFetch('/api/users/change-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ newPassword: newPass })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      
      return { success: true, message: 'Contraseña cambiada con éxito.'};
    } catch (error: any) {
      console.error("Password change error:", error);
      let message = error.message || 'Ocurrió un error al cambiar la contraseña.';
      return { success: false, message };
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
      const payload = {
          address_name: address.address_name,
          recipientName: address.recipientName,
          phone: address.phone,
          streetName: address.streetName,
          streetNumber: address.streetNumber,
          interiorNumber: address.interiorNumber,
          neighborhood: address.neighborhood,
          city: address.city,
          state: address.state,
          country: null,
          postalCode: address.postalCode,
          latitude: null,
          longitude: null,
          addressType: address.addressType,
          reference_notes: address.reference_notes
      };

      const response = await apiFetch('/api/users/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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
      const payload = {
        ...addressToUpdate,
        country: null,
        latitude: null,
        longitude: null,
      };

      const response = await apiFetch(`/api/users/addresses/${addressToUpdate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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
  
    setWishlist(prev => 
      isCurrentlyInWishlist
        ? prev.filter(item => item.id !== productId)
        : [...prev, product]
    );
  
    try {
      const response = await apiFetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: productId }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        setWishlist(wishlist);
        toast({ title: 'Error', description: errorData.message || 'No se pudo actualizar la wishlist.', variant: 'destructive'});
        return { success: false };
      }
      return { success: true, type: isCurrentlyInWishlist ? 'removed' : 'added' };
    } catch (error) {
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
      fetchUserData,
      fetchWishlistShipping,
      apiFetch,
      login, 
      logout, 
      register,
      sendVerificationEmail,
      handleVerifyEmail,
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
      {loading && !user ? (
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
