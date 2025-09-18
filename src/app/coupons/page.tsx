
'use client';

import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Ticket, Copy, Check, SlidersHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Coupon, CouponStatus } from '@/lib/coupon-data';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';


const statusStyles: { [key in CouponStatus]: string } = {
  vigente: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
  vencido: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
  utilizado: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700',
};

const CouponSkeleton = () => (
  <div className="relative bg-card p-6 rounded-lg shadow-md border border-border flex flex-col justify-between">
    <div className="flex items-start justify-between">
      <div className="space-y-2 w-full">
         <div className="flex items-center gap-2">
           <Skeleton className="h-8 w-1/2" />
         </div>
         <Skeleton className="h-4 w-3/4" />
      </div>
      <Skeleton className="h-10 w-10 rounded-full" />
    </div>
    <div className="mt-4 pt-4 border-t border-dashed">
      <div className="flex justify-between items-center text-sm">
         <Skeleton className="h-4 w-1/2" />
         <Skeleton className="h-6 w-16" />
      </div>
    </div>
  </div>
);


export default function CouponsPage() {
  const { user, getCoupons } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<CouponStatus | 'todos'>('todos');

  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/coupons');
      return;
    }

    const fetchCoupons = async () => {
      if (!getCoupons) return;
      setIsLoading(true);
      try {
        const data = await getCoupons();
        setCoupons(data);
      } catch (error) {
        // Error toast is handled in getCoupons
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCoupons();

  }, [user, getCoupons, router, toast]);

  const filteredCoupons = useMemo(() => {
    return coupons
      .filter(coupon => {
        const searchTermMatch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                coupon.description.toLowerCase().includes(searchTerm.toLowerCase());
        const statusMatch = selectedStatus === 'todos' || coupon.status === selectedStatus;
        return searchTermMatch && statusMatch;
      })
      .sort((a, b) => new Date(a.valid_until).getTime() - new Date(b.valid_until).getTime());
  }, [coupons, searchTerm, selectedStatus]);
  
  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast({
      title: '¡Copiado!',
      description: 'El código del cupón se ha copiado al portapapeles.',
      variant: 'success'
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const statusOptions: (CouponStatus | 'todos')[] = ['todos', 'vigente', 'vencido', 'utilizado'];
  const statusTranslations: { [key in CouponStatus | 'todos']: string } = {
    'todos': 'Todos',
    'vigente': 'Vigente',
    'vencido': 'Vencido',
    'utilizado': 'Utilizado',
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-12">
        <div className="container mx-auto px-4 md:px-6">
          <h1 className="text-3xl font-bold font-headline mb-8">Mis Recompensas</h1>
          <Card>
            <CardHeader>
              <CardTitle>Cupones y Recompensas</CardTitle>
              <CardDescription>Aquí puedes ver todos tus cupones de descuento y recompensas de lealtad. ¡Aprovéchalos antes de que venzan!</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Input
                    placeholder="Buscar por código o descripción..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Estado: {statusTranslations[selectedStatus]}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Filtrar por estado</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {statusOptions.map(status => (
                      <DropdownMenuCheckboxItem
                        key={status}
                        checked={selectedStatus === status}
                        onCheckedChange={() => setSelectedStatus(status)}
                      >
                        {statusTranslations[status]}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => <CouponSkeleton key={i} />)}
                </div>
              ) : filteredCoupons.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCoupons.map((coupon) => {
                    const isCopied = copiedCode === coupon.code;
                    return (
                        <div 
                            key={coupon.id} 
                            className={cn(
                                "relative bg-card p-6 rounded-lg shadow-md border border-border flex flex-col justify-between transition-all duration-300 hover:shadow-primary/20 hover:border-primary/50 cursor-pointer group",
                                isCopied && "border-green-500 shadow-green-500/20"
                            )}
                            onClick={() => handleCopyCoupon(coupon.code)}
                        >
                        <div className="flex items-start justify-between">
                            <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <h3 className="text-2xl font-bold text-primary font-mono">{coupon.code}</h3>
                                {isCopied ? (
                                    <Check className="h-5 w-5 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:scale-110" />
                                )}
                            </div>
                            <p className="text-muted-foreground">{coupon.description}</p>
                            </div>
                            <Ticket className="w-10 h-10 text-primary/50" />
                        </div>
                        <div className="mt-4 pt-4 border-t border-dashed">
                            <div className="flex justify-between items-center text-sm">
                            <p className='text-muted-foreground'>
                                Vence: {format(new Date(coupon.valid_until), 'PPP', { locale: es })}
                            </p>
                                <Badge variant="outline" className={cn("capitalize", statusStyles[coupon.status])}>
                                {statusTranslations[coupon.status]}
                                </Badge>
                            </div>
                        </div>
                        {isCopied && (
                             <div className="absolute inset-0 bg-green-500/10 rounded-lg flex items-center justify-center pointer-events-none">
                                <p className="font-bold text-green-600 text-lg">¡Copiado!</p>
                            </div>
                        )}
                        </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Ticket className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-medium">No tienes cupones que coincidan con tu búsqueda</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Prueba a cambiar los filtros o mantente atento a nuestras promociones.
                  </p>
                   <Button asChild className="mt-6">
                    <Link href="/products/all">Ver productos</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
