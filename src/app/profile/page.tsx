
// src/app/profile/page.tsx
'use client';

import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Eye, EyeOff, Gem, LogOut, Trash2, Ticket, Copy, Check, Camera, User as UserIcon, ShieldCheck, AlertTriangle } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { User, Coupon } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const profileSchema = z.object({
  name: z.string().min(3, 'El nombre es requerido.'),
  email: z.string().email('Correo electrónico inválido.'),
  phone: z.string()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^\d{10}$/.test(val), {
        message: 'El teléfono debe ser un número de 10 dígitos.',
    }),
  profilePic: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres.'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;

const POINTS_PER_COUPON = 3000;

const ProfileSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Skeleton className="h-[400px] w-full rounded-[2.5rem]" />
            <Skeleton className="h-[300px] w-full rounded-[2.5rem]" />
        </div>
        <div className="space-y-8">
            <Skeleton className="h-[250px] w-full rounded-[2.5rem]" />
            <Skeleton className="h-[200px] w-full rounded-[2.5rem]" />
        </div>
    </div>
)

function ProfilePageContent() {
  const { user, updateUser, deleteAccount, changePassword, loading: authLoading, logout, fetchUserData, apiFetch } = useAuth();
  const { clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '', phone: '', profilePic: '' },
  });
  
  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (user) {
        form.reset({
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            profilePic: user.profilePic || '',
        });
    }
  }, [user, form]);
  
  useEffect(() => {
    if (!authLoading && !user) {
        router.push('/login?redirect=/profile');
    }
  }, [user, authLoading, router]);

  const handleUpdateProfile = async (data: ProfileFormValues) => {
    if (!updateUser || !user) return;
    setIsSavingProfile(true);
    const result = await updateUser(data);
    if (result.success) {
        toast({ title: '¡Perfil Actualizado!', description: 'Tu información se ha guardado correctamente.', variant: 'success' });
    } else {
        toast({ title: 'Error al actualizar', description: result.message, variant: 'destructive' });
    }
    setIsSavingProfile(false);
  };

  const handleChangePassword = async (data: PasswordFormValues) => {
    if (changePassword) {
      setIsChangingPassword(true);
      const { success, message } = await changePassword(data.newPassword);
      if (success) {
        toast({ title: '¡Contraseña Cambiada!', description: 'Tu contraseña ha sido actualizada.', variant: 'success' });
        passwordForm.reset();
      } else {
        toast({ title: 'Error', description: message || 'Ocurrió un error al cambiar la contraseña.', variant: 'destructive' });
      }
      setIsChangingPassword(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        form.setValue('profilePic', base64String);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const profilePic = form.watch('profilePic');

  const handleDeleteAccount = async () => {
    if(deleteAccount) {
        setIsDeletingAccount(true);
        const { success, message } = await deleteAccount();
        if (success) {
            if(clearCart) clearCart();
            toast({ title: "Cuenta Eliminada", description: "Tu cuenta ha sido eliminada permanentemente." });
            await logout();
        } else {
            toast({ title: "Error", description: message || "Ocurrió un error inesperado.", variant: 'destructive' });
        }
        setIsDeletingAccount(false);
    }
  }

  if (authLoading || !user) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-4xl font-bold font-headline text-slate-900 dark:text-white">Mi Perfil</h1>
        <p className="text-muted-foreground">Gestiona tu información personal y preferencias.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="rounded-[2.5rem] border-none shadow-sm overflow-hidden bg-background dark:bg-zinc-900">
              <CardHeader className="p-8 pb-0">
                <div className="flex items-center gap-3 mb-6">
                    <UserIcon className="w-5 h-5 text-primary" />
                    <CardTitle className="text-xl font-bold">Información Personal</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleUpdateProfile)} className="space-y-8">
                    {/* Avatar Section */}
                    <div className="flex flex-col items-center justify-center mb-8">
                        <div className="relative group">
                            <Avatar className="h-28 w-24 bg-muted/50">
                                <AvatarImage src={profilePic || undefined} alt={user.name} className="object-cover" />
                                <AvatarFallback className="text-3xl bg-muted/50 text-slate-400">
                                    <UserIcon className="w-12 h-12" />
                                </AvatarFallback>
                            </Avatar>
                            <label 
                                htmlFor="picture" 
                                className="absolute bottom-0 -right-2 bg-primary text-white p-2 rounded-full shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-all"
                            >
                                <Camera className="w-4 h-4" />
                                <input id="picture" type="file" className="hidden" onChange={handleImageUpload} accept="image/*" disabled={isSavingProfile} />
                            </label>
                        </div>
                        <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mt-4">JPG, GIF o PNG. Máx 2MB</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem className="space-y-1.5">
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Nombre Completo</FormLabel>
                                <FormControl>
                                    <Input {...field} disabled={isSavingProfile} className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem className="space-y-1.5">
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Correo Electrónico</FormLabel>
                                <FormControl>
                                    <Input type="email" {...field} disabled={isSavingProfile} className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="phone" render={({ field }) => (
                            <FormItem className="space-y-1.5 md:col-span-2">
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Teléfono</FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="3312345678" disabled={isSavingProfile} className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                    <Button type="submit" className="w-full h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20" loading={isSavingProfile}>
                        Guardar Cambios
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

             <Card className="rounded-[2.5rem] border-none shadow-sm overflow-hidden bg-background dark:bg-zinc-900">
                <CardHeader className="p-8 pb-0">
                    <div className="flex items-center gap-3 mb-6">
                        <ShieldCheck className="w-5 h-5 text-primary" />
                        <CardTitle className="text-xl font-bold">Privacidad y Seguridad</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-8 pt-0 space-y-6">
                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-muted-foreground">Cambiar Contraseña</p>
                     <Form {...passwordForm}>
                        <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                          <FormField control={passwordForm.control} name="newPassword" render={({ field }) => (
                              <FormItem className="relative">
                                <FormControl>
                                    <div className="relative">
                                        <Input 
                                            placeholder="Nueva Contraseña"
                                            type={showNewPassword ? 'text' : 'password'} 
                                            {...field} 
                                            disabled={isChangingPassword}
                                            className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium pr-12"
                                        />
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 text-muted-foreground/50 hover:bg-transparent" onClick={() => setShowNewPassword(!showNewPassword)}>
                                            {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                          )} />
                          <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => (
                              <FormItem className="relative">
                                <FormControl>
                                    <div className="relative">
                                        <Input 
                                            placeholder="Confirmar Nueva Contraseña"
                                            type={showConfirmPassword ? 'text' : 'password'} 
                                            {...field} 
                                            disabled={isChangingPassword}
                                            className="h-14 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium pr-12"
                                        />
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 text-muted-foreground/50 hover:bg-transparent" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                          )} />
                          <Button type="submit" variant="outline" className="w-full h-14 rounded-2xl border-primary text-primary font-bold hover:bg-primary/5 transition-all" loading={isChangingPassword}>
                              Actualizar Contraseña
                          </Button>
                        </form>
                     </Form>
                  </div>
                </CardContent>
            </Card>
          </div>
          
          {/* Sidebar Column */}
          <div className="space-y-8">
            {user.role === 'customer' && (
                <Card className="rounded-[2.5rem] border-none shadow-sm overflow-hidden bg-background dark:bg-zinc-900">
                  <CardHeader className="p-8 pb-4 text-center border-b border-border/50">
                    <div className="flex items-center justify-center gap-3">
                        <Gem className="w-5 h-5 text-primary" />
                        <CardTitle className="text-base font-bold">Lealtad Florarte</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-10">
                      <div className='flex flex-col items-center justify-center text-center space-y-2'>
                        <p className='text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]'>Tu Saldo</p>
                        <p className="text-6xl font-bold text-primary font-headline py-2">{user.loyalty_points || 0}</p>
                        <p className='text-sm font-bold text-slate-700 dark:text-slate-300'>Puntos</p>
                        <p className="text-[11px] leading-relaxed text-muted-foreground mt-6 pt-6 border-t border-border/50 w-full">
                            Gana 1 punto por cada $1 gastado. Al juntar 3,000 puntos, obtienes un cupón de $200 MXN.
                        </p>
                      </div>
                  </CardContent>
                </Card>
            )}

            <Card className="rounded-[2.5rem] border border-red-100 dark:border-red-900/30 bg-red-50/30 dark:bg-red-900/5 overflow-hidden">
                <CardHeader className="p-8 pb-0">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <CardTitle className="text-xl font-bold text-red-600">Zona de Peligro</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                    <p className="text-sm text-slate-600 dark:text-red-200/70 leading-relaxed">
                        Una vez que elimines tu cuenta, no podrás recuperar tu historial de pedidos ni tus puntos de lealtad.
                    </p>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" className="w-full h-14 rounded-2xl font-bold shadow-lg shadow-red-500/20 bg-red-500 hover:bg-red-600 border-none">
                                Eliminar Mi Cuenta
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-[2.5rem] border-none shadow-2xl">
                            <AlertDialogHeader>
                                <AlertDialogTitle className="font-headline text-2xl">¿Estás absolutamente seguro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta acción no se puede deshacer. Se eliminarán permanentemente tu cuenta y tus datos de nuestros servidores.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="gap-2">
                                <AlertDialogCancel className="rounded-2xl h-12 border-none bg-muted/50 font-bold">Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteAccount} className='bg-red-500 hover:bg-red-600 rounded-2xl h-12 font-bold shadow-lg shadow-red-500/20' loading={isDeletingAccount}>
                                    Sí, eliminar cuenta
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </CardContent>
            </Card>
          </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-grow bg-secondary/30">
                <div className="container mx-auto px-4 md:px-6 py-12 max-w-6xl">
                    <ProfilePageContent />
                </div>
            </main>
            <Footer />
        </div>
    );
}
