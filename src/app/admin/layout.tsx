// src/app/admin/layout.tsx

'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  SidebarSubMenu,
  SidebarSubMenuContent,
  SidebarSubMenuTrigger,
} from '@/components/ui/sidebar';
import {
  Users,
  Package,
  Ticket,
  ShoppingBag,
  LayoutGrid,
  Home,
  LogOut,
  User as UserIcon,
  Settings,
  MapPin,
  LayoutList,
  MessageSquare,
  LayoutDashboard,
  CalendarHeart,
  Tags,
  CalendarClock,
  Gem,
  FileImage,
  FileUp,
  FileDown,
  LineChart,
  ChevronDown,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState, Suspense } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeCustomizer } from './ThemeCustomizer';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ProductProvider } from '@/context/ProductContext';
import { Progress } from '@/components/ui/progress';


function PageLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setProgress(0);
    setIsVisible(true);
    
    const timer = setTimeout(() => setProgress(30), 10);
    const timer2 = setTimeout(() => setProgress(70), 250);

    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
      setProgress(100);
      setTimeout(() => setIsVisible(false), 300);
    };
  }, [pathname, searchParams]);

  if (!isVisible) return null;

  return (
    <Progress 
      value={progress} 
      className="fixed top-0 left-0 right-0 h-0.5 w-full z-50 bg-transparent"
      style={{
        transition: 'width 0.2s ease-out, opacity 0.3s ease-out',
        opacity: progress < 100 ? 1 : 0
      }}
    />
  );
}


function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, router, isClient]);

  if (!isClient || !user || user.role !== 'admin') {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  const menuItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { href: '/admin/orders', label: 'Pedidos', icon: ShoppingBag },
    { href: '/admin/products', label: 'Productos', icon: Package },
    { href: '/admin/customers', label: 'Usuarios', icon: Users },
    { href: '/admin/coupons', label: 'Cupones', icon: Ticket },
    { href: '/admin/testimonials', label: 'Testimonios', icon: MessageSquare },
    { href: '/admin/shipping', label: 'Zonas de Envío', icon: MapPin },
    { href: '/admin/categories', label: 'Categorías', icon: LayoutList },
    { href: '/admin/occasions', label: 'Ocasiones', icon: CalendarHeart },
    { href: '/admin/tags', label: 'Etiquetas', icon: Tags },
    { href: '/admin/peak-dates', label: 'Fechas Pico', icon: CalendarClock },
    { href: '/admin/loyalty', label: 'Historial de Puntos', icon: Gem },
    { href: '/admin/ads', label: 'Anuncios', icon: FileImage },
  ];
  
  const advancedMenuItems = [
      { 
        label: 'Avanzado', 
        icon: Settings, 
        subItems: [
            { href: '/admin/import', label: 'Importar', icon: FileUp },
            { href: '/admin/export', label: 'Exportar', icon: FileDown },
            { href: '/admin/reports', label: 'Reportes', icon: LineChart },
        ]
      },
  ]

  const allAdminLinks = [{ href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }];
  
  const adminLinks = allAdminLinks.filter(link => link.href !== pathname);

  return (
      <SidebarProvider>
          <div className='flex min-h-screen bg-background text-foreground'>
            <Sidebar>
              <SidebarHeader>
                 <div className="flex flex-col items-center p-4 text-center transition-all duration-300 group-data-[state=collapsed]:p-2 group-data-[state=collapsed]:-space-y-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Avatar className="mb-2 h-16 w-16 cursor-pointer transition-all duration-300 group-data-[state=collapsed]:h-10 group-data-[state=collapsed]:w-10 group-data-[state=collapsed]:mb-0">
                        <AvatarImage src={user.profilePic} />
                        <AvatarFallback>
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>
                        Hola, {user.name.split(' ')[0]}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {adminLinks.map((link) => (
                        <DropdownMenuItem key={link.href} asChild>
                          <Link href={link.href}>
                            <link.icon className="mr-2 h-4 w-4" />
                            <span>{link.label}</span>
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuItem
                        onClick={logout}
                        className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Cerrar Sesión</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                   <div className="transition-opacity duration-200 group-data-[state=collapsed]:h-0 group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:invisible">
                    <span className="text-base font-semibold">{user.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </div>
                </div>
                <SidebarSeparator />
              </SidebarHeader>
              <SidebarContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        isActive={pathname === item.href}
                        asChild
                        tooltip={item.label}
                        className="h-12 justify-start group-data-[state=collapsed]:justify-center"
                      >
                        <Link href={item.href} className="link-underline">
                          <item.icon className="h-5 w-5" />
                          <span className="text-base group-data-[state=collapsed]:hidden">{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                   <SidebarSeparator />
                   {advancedMenuItems.map((item) => 
                     <SidebarSubMenu key={item.label} >
                        <SidebarSubMenuTrigger className="h-12 justify-start group-data-[state=collapsed]:justify-center" tooltip={item.label}>
                            <item.icon className="h-5 w-5" />
                            <span className="text-base group-data-[state=collapsed]:hidden">{item.label}</span>
                            <ChevronDown className="ml-auto h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=collapsed]:hidden group-data-[state=open]:rotate-180" />
                        </SidebarSubMenuTrigger>
                        <SidebarSubMenuContent>
                            {item.subItems.map(subItem => (
                                <SidebarMenuItem key={subItem.href}>
                                     <SidebarMenuButton isActive={pathname === subItem.href} asChild className="h-10">
                                        <Link href={subItem.href}>
                                            <subItem.icon className="mr-2 h-4 w-4" />
                                            {subItem.label}
                                        </Link>
                                     </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarSubMenuContent>
                    </SidebarSubMenu>
                   )}
                </SidebarMenu>
              </SidebarContent>
              <SidebarFooter>
                <SidebarSeparator />
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Ver Tienda"
                      className="h-12 justify-start group-data-[state=collapsed]:justify-center"
                    >
                      <Link href="/" className="link-underline">
                        <Home />
                        <span className="group-data-[state=collapsed]:hidden">Ver Tienda</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={logout}
                      tooltip="Cerrar Sesión"
                      className="h-12 justify-start bg-destructive/90 text-destructive-foreground hover:bg-destructive hover:text-secondary group-data-[state=collapsed]:justify-center"
                    >
                      <LogOut />
                      <span className="group-data-[state=collapsed]:hidden">Cerrar Sesión</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarFooter>
            </Sidebar>
            <div className="flex w-full flex-col">
              <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                <SidebarTrigger className="sm:hidden" />
                <div className="hidden items-center gap-2 md:flex">
                  <SidebarTrigger />
                  <h1 className="font-headline text-xl font-bold">
                    Florarte Admin
                  </h1>
                </div>

                <div className="ml-auto flex items-center gap-2 md:gap-4">
                  <ThemeCustomizer />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="relative">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.profilePic} />
                          <AvatarFallback>
                            {user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>
                        Hola, {user.name.split(' ')[0]}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {adminLinks.map(link => (
                         <DropdownMenuItem key={link.href} asChild>
                            <Link href={link.href}>
                            <link.icon className="mr-2 h-4 w-4" />
                            <span>{link.label}</span>
                            </Link>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuItem
                        onClick={logout}
                        className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Cerrar Sesión</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </header>
              <main className="flex-1 overflow-auto bg-background">{children}</main>
            </div>
          </div>
      </SidebarProvider>
  );
}

const AdminLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  useEffect(() => {
    // This logic ensures the color theme class is applied from localStorage on mount.
    const savedTheme = localStorage.getItem('admin-color-theme') || 'theme-default';
    document.body.className.split(' ').forEach(c => {
      if(c.startsWith('theme-')) {
        document.body.classList.remove(c);
      }
    });
    document.body.classList.add(savedTheme);
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="admin-ui-theme"
    >
      <ProductProvider>
          <Suspense fallback={null}>
              <PageLoader />
          </Suspense>
          <AdminLayoutContent>{children}</AdminLayoutContent>
      </ProductProvider>
    </ThemeProvider>
  );
}

export default AdminLayout;
