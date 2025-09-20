// src/app/admin/dashboard/page.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, DollarSign, ShoppingCart, BarChart3, ArrowRight, Package, TrendingUp, TrendingDown, Minus, UserPlus, PackageSearch, Ticket } from 'lucide-react';
import dynamic from 'next/dynamic';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus, CategoryProductCount } from '@/lib/definitions';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Activity, DashboardStats, RecentOrder } from '@/lib/definitions';
import { getDashboardStats } from '@/lib/actions/dashboard.actions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


// Lazy load chart components to improve initial page load performance
const AreaChart = dynamic(() => import('recharts').then(mod => mod.AreaChart), { ssr: false, loading: () => <Skeleton className="h-[350px] w-full" /> });
const BarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false, loading: () => <Skeleton className="h-[350px] w-full" /> });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const Area = dynamic(() => import('recharts').then(mod => mod.Area), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const Rectangle = dynamic(() => import('recharts').then(mod => mod.Rectangle), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false });

const statusStyles: { [key in OrderStatus]: string } = {
  pendiente: 'bg-gray-500 text-gray-50',
  completado: 'bg-green-100 text-green-800 border-green-200',
  en_reparto: 'bg-blue-100 text-blue-800 border-blue-200',
  procesando: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  cancelado: 'bg-red-100 text-red-800 border-red-200',
};

const statusTranslations: { [key in OrderStatus]: string } = {
  pendiente: 'Pendiente',
  procesando: 'En Proceso',
  en_reparto: 'En Reparto',
  completado: 'Completado',
  cancelado: 'Cancelado',
};

const activityIcons: Record<Activity['type'], React.ReactNode> = {
    'new_order': <ShoppingCart className="h-4 w-4 text-blue-500" />,
    'new_user': <UserPlus className="h-4 w-4 text-green-500" />,
    'low_stock': <PackageSearch className="h-4 w-4 text-orange-500" />
};

const activityText = (activity: Activity): React.ReactNode => {
    switch (activity.type) {
        case 'new_order':
            return (
                <p>Nuevo pedido <Link href={`/admin/orders`} className="font-bold text-primary hover:underline">ORD{String(activity.entity_id).padStart(4, '0')}</Link> de {activity.details.customer_name}.</p>
            );
        case 'new_user':
             return (
                 <p>Nuevo usuario registrado: <Link href={`/admin/customers`} className="font-bold text-primary hover:underline">{activity.details.user_name}</Link>.</p>
            );
        case 'low_stock':
             return (
                 <p>Stock bajo para <Link href={`/admin/products`} className="font-bold text-primary hover:underline">{activity.details.product_name}</Link>. Restante: {activity.details.stock}.</p>
            );
        default:
            return <p>Actividad desconocida.</p>;
    }
}


const StatCardSkeleton = () => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-6 rounded-sm" />
        </CardHeader>
        <CardContent className="space-y-1">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-48" />
        </CardContent>
    </Card>
);


export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryChartFilter, setCategoryChartFilter] = useState<'main' | 'sub'>('main');
  const { apiFetch } = useAuth();

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
        const data = await getDashboardStats();
        setStats(data);
    } catch(error) {
        console.error("Failed to fetch dashboard stats", error);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col space-y-1">
              <span className="text-[0.70rem] uppercase text-muted-foreground">
                Mes
              </span>
              <span className="font-bold text-muted-foreground">{label}</span>
            </div>
            <div className="flex flex-col space-y-1">
              <span className="text-[0.70rem] uppercase text-muted-foreground">
                Ingresos
              </span>
              <span className="font-bold text-foreground">
                {formatCurrency(payload[0].value)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN'
    }).format(value);
  }
  
  const formatPercentage = (change: number | null | undefined) => {
    if (change === null || change === undefined) return "N/A";
    if (change === Infinity) return "+∞%";
    const sign = change > 0 ? "+" : "";
    return `${sign}${change.toFixed(1)}%`;
  }
  
  const getChangeIcon = (change: number) => {
    if (change === Infinity || change > 0) return <TrendingUp className="h-4 w-4 text-emerald-500" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  }
  
  const getChangeColor = (change: number) => {
    if (change === Infinity || change > 0) return "text-emerald-500";
    if (change < 0) return "text-red-500";
    return "text-muted-foreground";
  }
  
  const filteredCategoryData = useMemo(() => {
    if (!stats?.categoryProductCounts) return [];
    return stats.categoryProductCounts.filter(cat => {
      return categoryChartFilter === 'main' ? !cat.isSubcategory : cat.isSubcategory;
    });
  }, [stats?.categoryProductCounts, categoryChartFilter]);
  

  const statCards = [
      { 
        title: "Ventas Totales", 
        value: stats ? formatCurrency(stats.totalSales.current) : '',
        change: stats ? formatPercentage(stats.totalSales.change) : '',
        icon: DollarSign,
        changeValue: stats?.totalSales.change
      },
      { 
        title: "Nuevos Clientes", 
        value: stats ? `+${stats.newCustomers.current}` : '',
        change: stats ? formatPercentage(stats.newCustomers.change) : '',
        icon: Users,
        changeValue: stats?.newCustomers.change
      },
      { 
        title: "Pedidos", 
        value: stats ? `+${stats.orders.current}` : '',
        change: stats ? formatPercentage(stats.orders.change) : '',
        icon: ShoppingCart,
        changeValue: stats?.orders.change
      },
      { 
        title: "Cupones Utilizados", 
        value: stats ? formatCurrency(stats.usedCoupons.current) : '', 
        change: stats ? formatPercentage(stats.usedCoupons.change) : '', 
        icon: Ticket,
        changeValue: stats?.usedCoupons.change,
      }
  ]

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight animate-fade-in-up">Dashboard</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
             {isLoading ? (
                Array.from({length: 4}).map((_, index) => <StatCardSkeleton key={index}/>)
            ) : (
                statCards.map((item, index) => (
                    <Card 
                        key={item.title} 
                        className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-fade-in-up"
                        style={{ animationDelay: `${index * 150}ms` }}
                    >
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                            <item.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl md:text-3xl font-bold">{item.value}</div>
                            <p className={cn("text-xs flex items-center gap-1", getChangeColor(item.changeValue || 0))}>
                                {getChangeIcon(item.changeValue || 0)}
                                <span>{item.change}</span>
                                <span className="text-muted-foreground">desde el mes pasado</span>
                            </p>
                        </CardContent>
                    </Card>
                ))
            )}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                <CardHeader>
                    <CardTitle>Ingresos Recientes</CardTitle>
                    <CardDescription>Ingresos de los últimos 6 meses.</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <ResponsiveContainer width="100%" height={350}>
                        {isLoading || !stats?.salesData ? (
                            <Skeleton className="w-full h-full" />
                        ) : (
                            <AreaChart data={stats.salesData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}K`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        )}
                    </ResponsiveContainer>
                </CardContent>
            </Card>
             <Card className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '750ms' }}>
                <CardHeader>
                    <CardTitle>Actividad Reciente</CardTitle>
                    <CardDescription>Últimos eventos en la tienda.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     {isLoading || !stats?.recentActivity ? (
                        <div className="space-y-4">
                            {Array.from({length: 5}).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                        </div>
                    ) : (
                        stats.recentActivity.length > 0 ? (
                           stats.recentActivity.map((activity, index) => (
                               <div key={index} className="flex items-center gap-4 text-sm">
                                   <div className="p-2 bg-muted rounded-full">
                                       {activityIcons[activity.type]}
                                   </div>
                                   <div className="flex-1">
                                       {activityText(activity)}
                                       <p className="text-xs text-muted-foreground">
                                           {formatDistanceToNow(parseISO(activity.timestamp), { addSuffix: true, locale: es })}
                                       </p>
                                   </div>
                               </div>
                           ))
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-8">No hay actividad reciente.</p>
                        )
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
            <Card className="animate-fade-in-up" style={{ animationDelay: '900ms' }}>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Productos por Categoría</CardTitle>
                            <CardDescription>Distribución de productos en el catálogo.</CardDescription>
                        </div>
                        <Select value={categoryChartFilter} onValueChange={(value) => setCategoryChartFilter(value as 'main' | 'sub')}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filtrar vista" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="main">Principales</SelectItem>
                                <SelectItem value="sub">Subcategorías</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                     <ResponsiveContainer width="100%" height={350}>
                        {isLoading ? (
                            <Skeleton className="w-full h-full" />
                        ) : (
                            <BarChart data={filteredCategoryData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} interval={0} angle={-30} textAnchor="end" height={80} />
                                <YAxis allowDecimals={false} />
                                <Tooltip cursor={{ fill: 'hsl(var(--primary) / 0.1)' }} />
                                <Legend />
                                <Bar dataKey="productCount" name="Productos" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            
            <div className="animate-fade-in-up" style={{ animationDelay: '1050ms' }}>
              <Card>
                <CardHeader>
                    <div className='flex justify-between items-center'>
                        <div>
                            <CardTitle>Pedidos Recientes</CardTitle>
                            <CardDescription>Los últimos 5 pedidos procesados.</CardDescription>
                        </div>
                        <Button asChild>
                           <Link href="/admin/orders">
                                Ver todos
                                <ArrowRight className="ml-2 h-4 w-4" />
                           </Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead className="uppercase text-muted-foreground">Cliente</TableHead>
                            <TableHead className="uppercase text-muted-foreground">Estado</TableHead>
                            <TableHead className="text-right uppercase text-muted-foreground">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading || !stats?.recentOrders ? (
                                Array.from({length: 5}).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <Skeleton className="h-5 w-32"/>
                                                <Skeleton className="h-4 w-40"/>
                                            </div>
                                        </TableCell>
                                        <TableCell><Skeleton className="h-6 w-24"/></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto"/></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                stats.recentOrders.map((order, index) => (
                                <TableRow key={order.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms`}}>
                                    <TableCell>
                                    <div className="font-medium">{order.customer_name}</div>
                                    <div className="text-sm text-muted-foreground">ORD{String(order.id).padStart(4, '0')}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`capitalize ${statusStyles[order.status]}`}>{statusTranslations[order.status]}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">{formatCurrency(order.total)}</TableCell>
                                </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
              </Card>
            </div>
        </div>
    </div>
  );
}
