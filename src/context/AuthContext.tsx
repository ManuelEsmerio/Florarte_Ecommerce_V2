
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
import { Link } from 'lucide-react';


interface AuthResult {
  success: boolean;
  message: string;
  errorCode?: string;
  data?: any;
}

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
    localStorage.removeItem(FAKE_AUTH_KEY);
  }, []);

  const fetchAppData = useCallback(async (currentUser: User) => {
    // Simulate fetching wishlist and shipping zones
    await new Promise(resolve => setTimeout(resolve, 150));
    setWishlist(allProducts.slice(0, 2)); // Mock wishlist
    setShippingZones(allShippingZones);
  }, []);
  
  useEffect(() => {
    const syncUser = async () => {
        setLoading(true);
        const fakeUserJson = localStorage.getItem(FAKE_AUTH_KEY);
        if (fakeUserJson) {
            try {
                const storedUser = JSON.parse(fakeUserJson);
                const freshUser = allUsers.find(u => u.id === storedUser.id);
                if (freshUser) {
                  setUser(freshUser);
                  await fetchAppData(freshUser);
                } else {
                  clearSession();
                }
            } catch (e) {
                console.error("Error syncing user, clearing session.", e);
                clearSession();
            }
        }
        setLoading(false);
    };

    syncUser();
  }, [clearSession, fetchAppData]);

  const login = async (email: string, pass: string): Promise<AuthResult> => {
    try{

      const apiResponse = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass }),
      });

      const result = await apiResponse.json();
      if (!apiResponse.ok) {
        throw new Error(result.message || 'Error al iniciar sesión en la base de datos.');
      }

      const newUser = result.data; 
      if (newUser) {
        setUser(newUser); // <-- ¡ESTA ES LA LÍNEA QUE FALTA!
      }
      return { success: true, message: 'Inicio de sesión exitoso.' };

    } catch (error: any) {
      // Este catch ahora maneja tanto errores de tu API como de Firebase.
      toast({
        title: 'Error en el inicio de sesión',
        description: error.message,
        variant: 'destructive'
      });
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  }

  const register = async (name: string, email: string, pass: string): Promise<AuthResult> => {
    setLoading(true);
    try {
      // 1. Primero, creamos el usuario en tu base de datos a través de tu API.
      const apiResponse = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass }),
      });

      const result = await apiResponse.json();
      if (!apiResponse.ok) {
        throw new Error(result.message || 'Error al crear el usuario en la base de datos.');
      }

      const newUser = result.data; 
      if (newUser) {
        setUser(newUser); // <-- ¡ESTA ES LA LÍNEA QUE FALTA!
      }
      return { success: true, message: 'Registro exitoso.' };

    } catch (error: any) {
      // Este catch ahora maneja tanto errores de tu API como de Firebase.
      toast({
        title: 'Error en el registro',
        description: error.message,
        variant: 'destructive',
        action: error.message.includes('ya existe') ? (
            <ToastAction altText="Iniciar Sesión" asChild>
                <Link href="/login">Iniciar Sesión</Link>
            </ToastAction>
        ) : undefined,
      });
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };
  
  const logout = useCallback(async () => {
    clearSession();
    router.push('/login');
    toast({ title: 'Has cerrado sesión' });
  }, [clearSession, router, toast]);
  
  const updateUser = useCallback(async (updatedUserData: Partial<User>): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.'};
    
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if(userIndex === -1) return { success: false, message: 'Usuario no encontrado.'};

    const updatedUser = { ...allUsers[userIndex], ...updatedUserData };
    allUsers[userIndex] = updatedUser;
    
    setUser(updatedUser);
    localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(updatedUser));
    return { success: true, message: 'Perfil actualizado.', data: updatedUser };
  }, [user]);

  const deleteAccount = useCallback(async (): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.' };
    
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if(userIndex > -1) {
        allUsers.splice(userIndex, 1);
    }
    
    clearSession();
    return { success: true, message: "Cuenta eliminada" };
  }, [user, clearSession]);
  
  const changePassword = async (currentPass: string, newPass: string): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado.' };
    
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    const currentUser = allUsers[userIndex];
    
    if(currentUser.password !== currentPass) {
        return { success: false, message: "La contraseña actual es incorrecta." };
    }
    
    allUsers[userIndex].password = newPass;
    setUser(allUsers[userIndex]);
    localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(allUsers[userIndex]));

    return { success: true, message: 'Contraseña cambiada con éxito.'};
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

    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if (userIndex === -1) return { success: false, message: 'Usuario no encontrado' };

    const newAddress: Address = {
        id: Math.floor(Math.random() * 10000),
        ...address
    };
    
    if(!allUsers[userIndex].addresses) allUsers[userIndex].addresses = [];
    allUsers[userIndex].addresses!.push(newAddress);
    
    setUser(allUsers[userIndex]);
    localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(allUsers[userIndex]));

    return { success: true, message: "Dirección agregada.", data: allUsers[userIndex] };
  }, [user]);

  const updateAddress = useCallback(async (addressToUpdate: Address): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};
    
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if (userIndex === -1) return { success: false, message: 'Usuario no encontrado' };

    const addressIndex = allUsers[userIndex].addresses?.findIndex(a => a.id === addressToUpdate.id);
    if(addressIndex === -1 || addressIndex === undefined) return { success: false, message: 'Dirección no encontrada' };

    allUsers[userIndex].addresses![addressIndex] = addressToUpdate;

    setUser(allUsers[userIndex]);
    localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(allUsers[userIndex]));

    return { success: true, message: 'Dirección actualizada.', data: allUsers[userIndex] };
  }, [user]);

  const deleteAddress = useCallback(async (addressId: number): Promise<AuthResult> => {
    if (!user) return { success: false, message: 'No autenticado. Inicia sesión.'};
    
    const userIndex = allUsers.findIndex(u => u.id === user.id);
    if (userIndex === -1) return { success: false, message: 'Usuario no encontrado' };

    allUsers[userIndex].addresses = allUsers[userIndex].addresses?.filter(a => a.id !== addressId);
    
    setUser(allUsers[userIndex]);
    localStorage.setItem(FAKE_AUTH_KEY, JSON.stringify(allUsers[userIndex]));

    return { success: true, message: 'Dirección eliminada.' };
  }, [user]);
  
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
