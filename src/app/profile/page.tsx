
'use client';

import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Eye, EyeOff, Gem, LogOut, Trash2, Camera, User as UserIcon, ShieldCheck, AlertTriangle } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { User } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';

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

const ProfileSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Skeleton className="h-[400px] w-full rounded-[2rem]" />
            <Skeleton className="h-[300px] w-full rounded-[2rem]" />
        </div>
        <div className="space-y-8">
            <Skeleton className="h-[250px] w-full rounded-[2rem]" />
            <Skeleton className="h-[200px] w-full rounded-[2rem]" />
        </div>
    </div>
);

function ProfilePageContent() {
  const { user, updateUser, deleteAccount, changePassword, loading: authLoading, logout, apiFetch } = useAuth();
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
    return (
        <div className="container mx-auto px-4 md:px-6 py-12 max-w-4xl">
            <ProfileSkeleton />
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 max-w-4xl w-full flex-grow animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-headline text-slate-900 dark:text-white mb-2">Mi Perfil</h1>
        <p className="text-slate-500 dark:text-slate-400">Gestiona tu información personal y preferencias.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-background dark:bg-zinc-900 p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-8">
                  <UserIcon className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">Información Personal</h2>
              </div>
              
              <div className="flex flex-col items-center mb-10">
                  <div className="relative group">
                      <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-900 shadow-sm overflow-hidden relative">
                          {profilePic ? (
                              <Image src={profilePic} alt={user.name} fill className="object-cover" />
                          ) : (
                              <UserIcon className="w-12 h-12 text-slate-400" />
                          )}
                      </div>
                      <label 
                          htmlFor="picture" 
                          className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-all"
                      >
                          <Camera className="w-4 h-4" />
                          <input id="picture" type="file" className="hidden" onChange={handleImageUpload} accept="image/*" disabled={isSavingProfile} />
                      </label>
                  </div>
                  <p className="mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">JPG, GIF o PNG. Máx 2MB</p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleUpdateProfile)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem className="space-y-1.5">
                              <FormLabel className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">Nombre Completo</FormLabel>
                              <FormControl>
                                  <Input {...field} disabled={isSavingProfile} className="h-12 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" />
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                      )} />
                      <FormField control={form.control} name="email" render={({ field }) => (
                          <FormItem className="space-y-1.5">
                              <FormLabel className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">Correo Electrónico</FormLabel>
                              <FormControl>
                                  <Input type="email" {...field} disabled={isSavingProfile} className="h-12 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" />
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                      )}/>
                  </div>
                  <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem className="space-y-1.5">
                          <FormLabel className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">Teléfono</FormLabel>
                          <FormControl>
                              <Input {...field} placeholder="3312345678" disabled={isSavingProfile} className="h-12 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium" />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                  )} />
                  <Button type="submit" className="w-full h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 mt-4" loading={isSavingProfile}>
                      Guardar Cambios
                  </Button>
                </form>
              </Form>
            </section>

             <section className="bg-background dark:bg-zinc-900 p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-8">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-bold">Privacidad y Seguridad</h2>
                </div>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Cambiar Contraseña</p>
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
                                            className="h-12 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium pr-12"
                                        />
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 text-slate-400 hover:bg-primary/10 hover:text-primary" onClick={() => setShowNewPassword(!showNewPassword)}>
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
                                            className="h-12 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-medium pr-12"
                                        />
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 text-slate-400 hover:bg-primary/10 hover:text-primary" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                          )} />
                          <Button type="submit" variant="outline" className="w-full h-14 rounded-2xl border-2 border-primary text-primary font-bold hover:bg-primary/5 hover:text-primary transition-all" loading={isChangingPassword}>
                              Actualizar Contraseña
                          </Button>
                        </form>
                     </Form>
                  </div>
                </div>
            </section>
          </div>
          
          {/* Sidebar Column */}
          <div className="space-y-8">
            {user.role === 'customer' && (
                <section className="bg-background dark:bg-zinc-900 p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden relative">
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full blur-3xl"></div>
                  <div className="flex items-center gap-3 mb-8">
                      <Gem className="w-5 h-5 text-primary" />
                      <h2 className="text-lg font-bold">Lealtad Florarte</h2>
                  </div>
                  <div className='flex flex-col items-center justify-center text-center space-y-2 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700'>
                    <p className='text-[10px] font-bold text-slate-400 uppercase tracking-widest'>Tu Saldo</p>
                    <p className="text-5xl font-bold text-primary font-sans">{user.loyalty_points || 0}</p>
                    <p className='text-sm font-bold text-slate-600 dark:text-slate-300'>Puntos</p>
                  </div>
                  <p className="text-[10px] text-center text-slate-400 mt-4 leading-relaxed">
                      Gana 1 punto por cada $1 gastado. Al juntar 3,000 puntos, obtienes un cupón de $200 MXN.
                  </p>
                </section>
            )}

            <section className="bg-red-50/30 dark:bg-red-900/5 p-6 md:p-8 rounded-3xl border-2 border-red-100 dark:border-red-900/30">
                <div className="flex items-center gap-3 mb-4">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <h2 className="text-lg font-bold text-red-600 dark:text-red-400">Zona de Peligro</h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-red-200/70 mb-6 leading-relaxed">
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
            </section>
          </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-grow bg-secondary/20 flex flex-col">
                <ProfilePageContent />
            </main>
            <Footer />
        </div>
    );
}
