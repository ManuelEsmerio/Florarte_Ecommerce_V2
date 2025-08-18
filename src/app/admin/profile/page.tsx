
'use client';

import { useEffect, useState } from 'react';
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
import { useForm, useForm as usePasswordForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Eye, EyeOff, Gem } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { User } from '@/lib/definitions';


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
  currentPassword: z.string().min(6, 'La contraseña actual es requerida.'),
  newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres.'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;


export default function ProfilePage() {
  const { user, updateUser, deleteAccount, changePassword } = useAuth();
  const { clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      profilePic: '',
    },
  });
  
  const passwordForm = usePasswordForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  
  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/profile');
    } else {
        form.reset({
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            profilePic: user.profilePic || '',
        });
    }
  }, [user, router, form]);
  
  if (!user) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <LoadingSpinner />
        </div>
    );
  }

  const handleUpdateProfile = async (data: ProfileFormValues) => {
    if (!updateUser || !user) return;
    setIsSavingProfile(true);
    
    // No necesitamos construir el DTO aquí, el servicio lo hará.
    // Simplemente pasamos los datos del formulario.
    const { success, message } = await updateUser(data);

    if (success) {
        toast({ title: '¡Perfil Actualizado!', description: 'Tu información se ha guardado correctamente.' });
    } else {
        toast({ title: 'Error al actualizar', description: message, variant: 'destructive' });
    }
    setIsSavingProfile(false);
  };

  const handleChangePassword = async (data: PasswordFormValues) => {
    if (changePassword) {
      setIsChangingPassword(true);
      const { success, message } = await changePassword(data.currentPassword, data.newPassword);
      if (success) {
        toast({ title: '¡Contraseña Cambiada!', description: 'Tu contraseña ha sido actualizada.' });
        passwordForm.reset();
      } else {
        toast({
          title: 'Error',
          description: message || 'La contraseña actual es incorrecta.',
          variant: 'destructive',
        });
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
            toast({
                title: "Cuenta Eliminada",
                description: "Tu cuenta ha sido eliminada permanentemente.",
            });
            router.push('/');
        } else {
            toast({
                title: "No se puede eliminar la cuenta",
                description: message || "Ocurrió un error inesperado.",
                variant: 'destructive',
            });
        }
        setIsDeletingAccount(false);
    }
  }

  return (
    <div className="flex-1 space-y-8 p-4 md:p-8 pt-6">
      <h1 className="text-3xl font-bold font-headline">Mi Perfil</h1>
      
      <div className="flex flex-col gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Información Personal</CardTitle>
              <CardDescription>Actualiza tu información personal y foto de perfil.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleUpdateProfile)} className="space-y-8">
                  <div className="flex items-center space-x-6">
                      <Avatar className="h-24 w-24">
                          <AvatarImage src={profilePic || undefined} alt={user.name} />
                          <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                          <Label htmlFor="picture">Foto de perfil</Label>
                          <Input id="picture" type="file" onChange={handleImageUpload} accept="image/*" disabled={isSavingProfile} />
                          <p className="text-xs text-muted-foreground">JPG, GIF o PNG. Tamaño máximo de 2MB.</p>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre Completo</FormLabel>
                            <FormControl>
                              <Input {...field} disabled={isSavingProfile} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Correo Electrónico</FormLabel>
                            <FormControl>
                              <Input type="email" {...field} disabled={isSavingProfile} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Teléfono</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Tu número de teléfono" disabled={isSavingProfile} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  </div>
                  <div className="flex justify-end">
                      <Button type="submit" loading={isSavingProfile}>Guardar Cambios</Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {user.role === 'customer' && (
             <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gem className="w-6 h-6 text-blue-500" />
                    Lealtad Florarte
                  </CardTitle>
                  <CardDescription>Tus puntos acumulados por tus compras.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className='flex flex-col items-center justify-center text-center p-6 bg-muted/50 rounded-lg'>
                      <p className='text-muted-foreground'>Tu Saldo</p>
                      <p className="text-5xl font-bold text-blue-500 my-2">{user.loyalty_points || 0}</p>
                      <p className='font-semibold'>Puntos</p>
                       <p className="text-xs text-muted-foreground mt-4 max-w-sm">
                          ¡Gana puntos con cada compra! Por cada **$1 peso** gastado, acumulas **1 punto**. Al juntar 3,000 puntos, obtienes un cupón de **$200 MXN** para tus futuras compras.
                       </p>
                    </div>
                </CardContent>
             </Card>
          )}

           <Card>
              <CardHeader>
                  <CardTitle>Privacidad y Seguridad</CardTitle>
                  <CardDescription>Gestiona la seguridad de tu cuenta.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div>
                  <h3 className="font-semibold text-lg mb-4">Cambiar Contraseña</h3>
                   <Form {...passwordForm}>
                      <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4 max-w-md">
                        <FormField
                            control={passwordForm.control}
                            name="currentPassword"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Contraseña Actual</FormLabel>
                                <div className="relative">
                                  <FormControl>
                                    <Input type={showCurrentPassword ? 'text' : 'password'} {...field} disabled={isChangingPassword}/>
                                  </FormControl>
                                  <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </Button>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        <FormField
                            control={passwordForm.control}
                            name="newPassword"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nueva Contraseña</FormLabel>
                                 <div className="relative">
                                    <FormControl>
                                      <Input type={showNewPassword ? 'text' : 'password'} {...field} disabled={isChangingPassword}/>
                                    </FormControl>
                                    <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary" onClick={() => setShowNewPassword(!showNewPassword)}>
                                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                  </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        <FormField
                            control={passwordForm.control}
                            name="confirmPassword"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Confirmar Nueva Contraseña</FormLabel>
                                  <div className="relative">
                                    <FormControl>
                                      <Input type={showConfirmPassword ? 'text' : 'password'} {...field} disabled={isChangingPassword}/>
                                    </FormControl>
                                    <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                  </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        <div className="flex justify-end pt-4">
                          <Button type="submit" loading={isChangingPassword}>Cambiar Contraseña</Button>
                        </div>
                      </form>
                   </Form>
                </div>
              </CardContent>
          </Card>
          <Card className="border-destructive">
                <CardHeader>
                    <CardTitle className="text-destructive">Zona de Peligro</CardTitle>
                    <CardDescription>Esta acción es permanente y no se puede deshacer.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className='flex justify-between items-center'>
                      <div>
                        <p className='font-semibold'>Eliminar tu cuenta</p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" loading={isDeletingAccount}>Eliminar Cuenta</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Esto eliminará permanentemente tu cuenta y eliminará tus datos de nuestros servidores.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteAccount} className='bg-destructive hover:bg-destructive/90' loading={isDeletingAccount}>
                              Sí, eliminar cuenta
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                </CardContent>
            </Card>
      </div>
    </div>
  );
}
