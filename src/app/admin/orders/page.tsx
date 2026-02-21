
// src/app/admin/orders/page.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { columns } from './columns';
import { Order, OrderStatus } from '@/lib/definitions';
import type { User as DeliveryUser } from '@/lib/definitions';
import { 
  useReactTable, 
  getCoreRowModel, 
  getFilteredRowModel, 
  getPaginationRowModel, 
  getSortedRowModel, 
  flexRender,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  PaginationState,
} from '@tanstack/react-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuCheckboxItem, 
  DropdownMenuContent, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { SlidersHorizontal } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useToast } from '@/hooks/use-toast';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { useDebounce } from '@/hooks/use-debounce';

export default function OrdersPage() {
  const { apiFetch } = useAuth();
  const { toast } = useToast();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveryDrivers, setDeliveryDrivers] = useState<DeliveryUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [sorting, setSorting] = useState<SortingState>([{ id: 'id', desc: true }]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [totalRows, setTotalRows] = useState(0);
  const [isSendingUpdateFor, setIsSendingUpdateFor] = useState<number | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('search', debouncedSearchTerm);
      params.append('status', statusFilter.join(','));
      params.append('page', (pagination.pageIndex + 1).toString());
      params.append('limit', pagination.pageSize.toString());
      
      const res = await apiFetch(`/api/admin/orders?${params.toString()}`);
      const data = await handleApiResponse(res, { orders: [], total: 0 });
      setOrders(data.orders);
      setTotalRows(data.total);

    } catch (error: any) {
      toast({ title: 'Error al cargar pedidos', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast, debouncedSearchTerm, statusFilter, pagination]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);


  const fetchDeliveryDrivers = useCallback(async () => {
    try {
        const res = await apiFetch(`/api/admin/users?roles=delivery`);
        const data = await handleApiResponse(res, { data: [] });
        setDeliveryDrivers(data.data);
    } catch(err: any) {
        toast({ title: 'Error al cargar repartidores', description: err.message, variant: 'destructive'});
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    fetchDeliveryDrivers();
  }, [fetchDeliveryDrivers]);

  const handleUpdateStatus = useCallback(async (orderId: number, newStatus: OrderStatus, payload: { deliveryDriverId?: number, deliveryNotes?: string }) => {
    try {
      const response = await apiFetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, ...payload }),
      });
      await handleApiResponse(response);
      toast({
        title: '¡Estado Actualizado!',
        description: `El pedido ORD${String(orderId).padStart(4, '0')} ha sido actualizado.`,
        variant: 'success'
      });
      fetchData(); 
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  }, [fetchData, toast, apiFetch]);

  const handleCancelOrder = useCallback(async (orderId: number) => {
    try {
        await handleUpdateStatus(orderId, 'cancelado', {});
        toast({ title: 'Pedido Cancelado', description: 'El pedido ha sido cancelado con éxito.', variant: 'success' });
    } catch (error) {
    }
  }, [handleUpdateStatus, toast]);

  const handleSendUpdate = useCallback(async (order: Order) => {
    setIsSendingUpdateFor(order.id);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: 'Correo enviado (Simulación)', description: `Se ha reenviado la actualización de estado a ${order.customerEmail}`, variant: 'success' });
    setIsSendingUpdateFor(null);
  }, [toast]);
  
  const tableColumns = useMemo(() => columns({ 
    onUpdateStatus: handleUpdateStatus, 
    onCancelOrder: handleCancelOrder, 
    deliveryDrivers,
    onSendUpdate: handleSendUpdate,
    isSendingUpdateFor,
  }), [handleUpdateStatus, handleCancelOrder, deliveryDrivers, handleSendUpdate, isSendingUpdateFor]);


  const table = useReactTable({
    data: orders,
    columns: tableColumns,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    state: {
      pagination,
      sorting,
      columnVisibility,
    },
  });

  const statusOptions: OrderStatus[] = ['pendiente', 'procesando', 'en_reparto', 'completado', 'cancelado'];
  const statusTranslations: { [key in OrderStatus]: string } = {
    'pendiente': 'Pendiente',
    'procesando': 'En Proceso',
    'en_reparto': 'En Reparto',
    'completado': 'Completado',
    'cancelado': 'Cancelado',
  }

  if (isLoading && orders.length === 0) {
    return (
      <div className="flex-1 space-y-8 p-6 md:p-10 pt-6">
        <h2 className="text-4xl font-bold font-headline tracking-tight text-slate-900 dark:text-white">Pedidos</h2>
        <DataTableSkeleton columnCount={7} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-8 p-6 md:p-10 pt-6">
      <h2 className="text-4xl font-bold font-headline tracking-tight text-slate-900 dark:text-white">Pedidos</h2>
      
      <DataTable 
        table={table} 
        columns={tableColumns} 
        data={orders} 
        isLoading={isLoading}
        toolbar={
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row flex-1 items-center space-y-2 md:space-y-0 md:space-x-2 w-full">
                <Input
                    placeholder="Filtrar por ID, cliente, email..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="h-10 rounded-xl w-full md:w-[300px] border-none bg-background shadow-sm"
                />
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-10 w-full md:w-auto px-4 bg-background border-none shadow-sm text-muted-foreground hover:text-primary hover:bg-primary/5 active:bg-primary/10 transition-all flex items-center gap-2 font-bold rounded-xl">
                      <SlidersHorizontal className="h-4 w-4" />
                      Estado
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="rounded-2xl p-2 border-none shadow-2xl">
                    <DropdownMenuLabel className="text-[10px] uppercase tracking-widest font-bold px-3 py-2">Filtrar por estado</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-muted/50" />
                    <DropdownMenuCheckboxItem
                        checked={statusFilter.length === 0}
                        onCheckedChange={() => setStatusFilter([])}
                        className="rounded-xl my-1"
                    >
                        Ver todos
                    </DropdownMenuCheckboxItem>
                     <DropdownMenuSeparator className="bg-muted/50" />
                    {statusOptions.map(status => (
                       <DropdownMenuCheckboxItem
                          key={status}
                          className="capitalize rounded-xl my-1"
                          checked={statusFilter.includes(status)}
                          onCheckedChange={(checked) => {
                              setStatusFilter(prev => 
                                checked 
                                    ? [...prev, status]
                                    : prev.filter(s => s !== status)
                              )
                          }}
                        >
                          {statusTranslations[status]}
                        </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
          </div>
        }
      />
    </div>
  );
}
