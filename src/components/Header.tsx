
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu, User, LogOut, LayoutDashboard, Search, Heart, Ticket, UserCircle, ShoppingBag, Gem, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { Isotype } from './icons/Isotype';
import { usePathname, useSearchParams } from 'next/navigation';
import { SearchDialog } from './SearchDialog';
import { ThemeToggle } from './ThemeToggle';
import { LoadingSpinner } from './LoadingSpinner';
import dynamic from 'next/dynamic';

const ShoppingCartButton = dynamic(() => import('./ShoppingCartButton'), {
  ssr: false,
  loading: () => (
    <Button variant="ghost" size="icon" disabled>
      <ShoppingBag className="h-5 w-5" />
    </Button>
  ),
});


const Header = () => {
  const { user, logout, wishlist, loading } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsClient(true);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);

  }, []);

  const navLinks = [
    { href: '/products/all', label: 'Ver Todo' },
    { href: '/categories/arreglos-florales', label: 'Arreglos' },
    { href: '/categories/ramos-florales', label: 'Ramos' },
    { href: '/categories/plantas', label: 'Plantas' },
    { href: '/categories/paquetes', label: 'Paquetes' },
    { href: '/products/all?view=secondary', label: 'Complementos' }
    // { href: '/products/all?view=secondary', label: 'Complementos' }
  ];

  const userLinks = [
    { href: '/profile', label: 'Mi Perfil', icon: UserCircle },
    { href: '/orders', label: 'Mis Pedidos', icon: ShoppingBag },
    { href: '/coupons', label: 'Mis Cupones', icon: Ticket },
    { href: '/wishlist', label: 'Mi Wishlist', icon: Heart },
  ];

  const adminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  const isLinkActive = (href: string) => {
    const [hrefPath, hrefQuery] = href.split('?');
    const viewParam = searchParams.get('view');

    // Check for exact match for all pages except '/products/all'
    if (hrefPath !== '/products/all') {
      return pathname.startsWith(hrefPath);
    }

    // Logic for '/products/all' and '/products/all?view=secondary'
    if (hrefQuery?.includes('complementos')) {
      // "Complementos" link is active only if path is /products/all AND view=complementos
      return pathname === hrefPath && viewParam === 'complementos';
    } else {
      // "Ver Todo" link is active only if path is /products/all and there's NO view param
      return pathname === hrefPath && !viewParam;
    }
  };

  const handleMobileLinkClick = () => {
    setIsSheetOpen(false);
  }

  const renderUserAuth = () => {
    if (loading) {
      return <div className="w-24 h-10 flex items-center justify-center"><LoadingSpinner size={20} className='p-0' /></div>
    }

    if (user && user.name) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
             <Button variant="default" className="flex gap-2 relative overflow-hidden group">
              <User className="h-5 w-5" />
              <span className="font-semibold text-base">¡Hola, {user.name.split(' ')[0]}!</span>
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-destructive scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
            {user.role === 'customer' && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled className="!opacity-100 !cursor-default focus:bg-transparent">
                  <Gem className="mr-2 h-4 w-4 text-blue-500" />
                  <span>{user.loyalty_points || 0} Puntos</span>
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            {(user.role === 'admin' ? adminLinks : userLinks).map(link => (
              <DropdownMenuItem key={link.href} asChild>
                <Link href={link.href}>
                  <link.icon className="mr-2 h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive-foreground focus:bg-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Cuenta">
            <User className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              <span>Iniciar sesión</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/register">
              <UserPlus className="mr-2 h-4 w-4" />
              <span>Crear cuenta</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <header className={cn(
      "sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm transition-all duration-300",
      isScrolled ? 'border-b border-border shadow-sm' : 'border-b border-transparent'
    )}>
      <div className="mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="text-primary"
          aria-label="Ir a la página de inicio"
        >
          <Isotype className="h-12 w-auto" />
        </Link>
        <nav className="hidden items-center space-x-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "link-underline text-sm font-medium transition-colors hover:text-primary",
                isLinkActive(link.href) ? 'text-primary' : 'text-foreground/80'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center space-x-2 md:flex">
          {isClient && (
            <>
              <SearchDialog />
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                asChild
                className="relative group"
              >
                <Link href="/wishlist" aria-label="Wishlist">
                  <Heart className={cn("h-5 w-5 transition-colors group-hover:text-accent-foreground", wishlist.length > 0 && "fill-primary text-primary")} />
                  {wishlist.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground animate-in fade-in zoom-in">
                      {wishlist.length}
                    </span>
                  )}
                </Link>
              </Button>
              {renderUserAuth()}
            </>
          )}
          <ShoppingCartButton />
        </div>
        <div className="md:hidden flex items-center gap-2">
          <SearchDialog />
          <ThemeToggle />
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open Menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col p-0">
              <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
              <div className="flex-grow overflow-y-auto p-6 space-y-6">
                <Link
                  href="/"
                  className="text-primary"
                  onClick={handleMobileLinkClick}
                  aria-label="Ir a la página de inicio"
                >
                  <Isotype className="h-16 w-auto" />
                </Link>

                {isClient && user && user.name && (
                  <nav className="flex flex-col space-y-4 border-b pb-6">
                    <p className="font-semibold text-muted-foreground">Hola, {user.name.split(' ')[0]}</p>
                    {user.role === 'customer' && (
                      <div className="flex items-center gap-3 text-lg font-medium text-foreground/80">
                        <Gem className="w-5 h-5 text-blue-500" />
                        <span>{user.loyalty_points || 0} Puntos</span>
                      </div>
                    )}
                    {(user.role === 'admin' ? adminLinks : userLinks).map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={handleMobileLinkClick}
                        className="link-underline text-lg font-medium text-foreground/80 transition-colors hover:text-primary flex items-center gap-3"
                      >
                        <link.icon className="w-5 h-5" />
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                )}


                <nav className="flex flex-col space-y-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={handleMobileLinkClick}
                      className={cn(
                        "text-lg font-medium transition-colors hover:text-primary",
                        isLinkActive(link.href) ? 'text-primary font-bold' : 'text-foreground/80'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
              <div className="flex items-center justify-between border-t p-4">
                {isClient && user ? (
                  <Button onClick={() => { logout(); handleMobileLinkClick(); }} variant="ghost" size="icon" className="text-destructive" aria-label="Cerrar Sesión">
                    <LogOut className="h-6 w-6" />
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <Link href="/login" onClick={handleMobileLinkClick}>
                      <LogOut className="mr-2 h-5 w-5" />
                      Iniciar Sesión
                    </Link>
                  </Button>
                )}
                <div className='flex items-center gap-2'>
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                    className="relative group"
                  >
                    <Link href="/wishlist" onClick={handleMobileLinkClick} aria-label="Wishlist">
                      <Heart className={cn("h-5 w-5 transition-colors group-hover:text-accent-foreground", wishlist.length > 0 && "fill-primary text-primary")} />
                      {wishlist.length > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground animate-in fade-in zoom-in">
                          {wishlist.length}
                        </span>
                      )}
                    </Link>
                  </Button>
                  <ShoppingCartButton />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
