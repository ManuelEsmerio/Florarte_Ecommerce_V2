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
  updateProfile,
  deleteUser,
  sendEmailVerification,
  applyActionCode
} from 'firebase/auth';
import { auth as firebaseAuth } from '@/lib/firebase';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { apiFetch } from '@/app/api/apiFetch';
import { saveToken, clearToken } from '@/utils/tokenManager';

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
  fetchUserData: (firebaseUser?: FirebaseUser | null) => Promise<User | null>;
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
  const fetchInitiated = useRef(false);

  const clearSession = useCallback(() => {
    setUser(null);
    setWishlist([]);
    clearToken();
  }, []);

  const logout = useCallback(async () => {
    await signOut(firebaseAuth);
    clearSession();
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  }, [clearSession, router, toast]);

  const fetchUserData = useCallback(async (firebaseUser: FirebaseUser | null): Promise<User | null> => {
    if (!firebaseUser) {
      clearSession();
      return null;
    }
    try {
      const idToken = await firebaseUser.getIdToken(true);
      saveToken(idToken); 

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
      clearSession();
      return null;
    }
  }, [logout, clearSession]);

  const fetchWishlistAndShipping = useCallback(async () => {
    try {
      const [wishlistRes, shippingRes] = await Promise.all([
        apiFetch("/api/wishlist"),
        apiFetch("/api/shipping"),
      ]);

      const wishlistData = await handleApiResponse(wishlistRes, { wishlist: [] });
      const shipping = await handleApiResponse(shippingRes, []);

      setWishlist(wishlistData.wishlistItems || []);
      setShippingZones(shipping);
    } catch (error: any) {
      console.error("Error fetching wishlist/shipping data:", error);
    }
  }, []);

  
  useEffect(() => {
    const unsubscribe = onIdTokenChanged(firebaseAuth, async (firebaseUser) => {
      if (fetchInitiated.current) return;
      fetchInitiated.current = true;
      
      setLoading(true);
      if (firebaseUser) {
        await Promise.all([fetchUserData(firebaseUser), fetchWishlistAndShipping()]);
      } else {
        clearSession();
        await fetchWishlistAndShipping(); // Fetch shipping zones even for guests
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchUserData, fetchWishlistAndShipping, clearSession]);


  const login = async (email: string, pass: string): Promise<AuthResult> => {
    if (!firebaseAuth) return { success: false, message: 'Firebase no inicializado.' };
    setLoading(true);
    isActionRunning.current = true;
    try {
      const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, pass);
      const idToken = await userCredential.user.getIdToken(true);
      saveToken(idToken); // Save token on successful login

      await fetchUserData(userCredential.user);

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
    if (!firebaseAuth) return { success: false, message: 'Firebase no inicializado.' };
    setLoading(true);
    isActionRunning.current = true;
    try {
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, pass);
      await updateProfile(userCredential.user, { displayName: name });
      const idToken = await userCredential.user.getIdToken();
      saveToken(idToken);

      const response = await apiFetch('/api/users/register', {
        method: 'POST', body: JSON.stringify({ idToken, name })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);

      setUser(result.data);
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
      if (!response.ok) throw new Error(result.message);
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
    if (!user) return { success: false, message: 'No autenticado.' };

    try {
      const response = await apiFetch(`/api/users/profile`, {
        method: 'PUT',
        body: JSON.stringify(updatedUserData),
      });

      const result = await handleApiResponse(response, null);
      if (!response.ok) {
        throw new Error(result?.message || 'Error al actualizar el perfil.');
      }
      
      setUser(prevUser => prevUser ? { ...prevUser, ...result } : null);
      return { success: true, message: 'Perfil actualizado con éxito', data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }, [user]);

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
      return { success: false, message: error.message || 'Error al eliminar la cuenta.' };
    }
  }, []);

  const changePassword = async (newPass: string): Promise<AuthResult> => {
    if (!firebaseAuth.currentUser) return { success: false, message: 'No autenticado.' };

    try {
      const response = await apiFetch('/api/users/change-password', {
        method: 'POST', body: JSON.stringify({ newPassword: newPass })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);

      return { success: true, message: 'Contraseña cambiada con éxito.' };
    } catch (error: any) {
      console.error("Password change error:", error);
      let message = error.message || 'Ocurrió un error al cambiar la contraseña.';
      return { success: false, message };
    }
  };

  const getOrders = useCallback(async (): Promise<Order[]> => {
    if (!user) return [];
    try {
        const response = await apiFetch('/api/orders');
        const data = await handleApiResponse(response, []);
        return data;
    } catch (error: any) {
        toast({ title: 'Error', description: 'No se pudieron cargar tus pedidos.', variant: 'destructive' });
        return [];
    }
  }, [user, toast]);

  const getCoupons = useCallback(async (): Promise<Coupon[]> => {
    if (!firebaseAuth.currentUser) return [];
    try {
      const response = await apiFetch('/api/users/coupons');
      const data = await handleApiResponse(response);
      return data;
    } catch (error: any) {
      toast({ title: 'Error', description: 'No se pudieron cargar tus cupones.', variant: 'destructive'});
      return [];
    }
  }, [toast]);

 const addAddress = useCallback(async (address: Omit<Address, 'id'>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.' };

    try {
        const response = await apiFetch('/api/users/addresses', {
            method: 'POST',
            body: JSON.stringify(address),
        });
        const updatedUser = await handleApiResponse(response);
        setUser(updatedUser);
        return { success: true, message: 'Dirección guardada', data: updatedUser };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  }, [user]);

  const updateAddress = useCallback(async (addressToUpdate: Address): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.' };

    try {
        const response = await apiFetch(`/api/users/addresses/${addressToUpdate.id}`, {
            method: 'PUT',
            body: JSON.stringify(addressToUpdate),
        });
        const updatedUser = await handleApiResponse(response);
        setUser(updatedUser);
        return { success: true, message: 'Dirección actualizada', data: updatedUser };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  }, [user]);

  const deleteAddress = useCallback(async (addressId: number): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.' };

    try {
        const response = await apiFetch(`/api/users/addresses/${addressId}`, {
            method: 'DELETE',
        });
        const updatedUser = await handleApiResponse(response);
        setUser(updatedUser);
        return { success: true, message: 'Dirección eliminada', data: updatedUser };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  }, [user]);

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
        body: JSON.stringify({ productId: productId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setWishlist(wishlist);
        toast({ title: 'Error', description: errorData.message || 'No se pudo actualizar la wishlist.', variant: 'destructive' });
        return { success: false };
      }
      return { success: true, type: isCurrentlyInWishlist ? 'removed' : 'added' };
    } catch (error) {
      setWishlist(wishlist);
      toast({ title: 'Error de Red', description: 'No se pudo conectar con el servidor.', variant: 'destructive' });
      return { success: false };
    }
  }, [user, wishlist, router, toast]);

  const contextValue: AuthContextType = {
    user,
    loading,
    wishlist,
    shippingZones,
    fetchUserData: (firebaseUser?: FirebaseUser | null) => fetchUserData(firebaseUser ?? firebaseAuth.currentUser),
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
