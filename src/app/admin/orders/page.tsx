
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { columns } from './columns';
import { Order, OrderStatus } from '@/lib/order-data';
import { allOrders } from '@/lib/data/order-data';
import { allUsers } from '@/lib/data/user-data';
import type { User as DeliveryUser } from '../customers/columns';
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
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from '@/components/ui/table';
import { DataTablePagination } from '@/components/ui/data-table/data-table-pagination';
import { useToast } from '@/hooks/use-toast';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { DataTableViewOptions } from '@/components/ui/data-table/data-table-view-options';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveryDrivers, setDeliveryDrivers] = useState<DeliveryUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: 0, pageSize: 10 }),
    []
  );
  const [totalRows, setTotalRows] = useState(0);
  const [isSendingUpdateFor, setIsSendingUpdateFor] = useState<number | null>(null);
  
  const [filters, setFilters] = useState({ customerName: '', status: [] as string[] });

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const { pageIndex, pageSize } = pagination;
    const filtered = allOrders.filter(order => {
        const customerMatch = filters.customerName === '' || order.customerName.toLowerCase().includes(filters.customerName.toLowerCase());
        const statusMatch = filters.status.length === 0 || filters.status.includes(order.status);
        return customerMatch && statusMatch;
    });

    setOrders(filtered.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize));
    setTotalRows(filtered.length);
    setDeliveryDrivers(allUsers.filter(u => u.role === 'delivery'));
    
    setIsLoading(false);
  }, [pagination, filters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleUpdateStatus = useCallback(async (orderId: number, newStatus: OrderStatus, payload: { deliveryDriverId?: number, deliveryNotes?: string }) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const orderIndex = allOrders.findIndex(o => o.id === orderId);
    if(orderIndex > -1) {
        allOrders[orderIndex].status = newStatus;
        allOrders[orderIndex].delivery_driver_id = payload.deliveryDriverId;
        allOrders[orderIndex].delivery_notes = payload.deliveryNotes;
        allOrders[orderIndex].deliveryDriverName = payload.deliveryDriverId ? allUsers.find(u => u.id === payload.deliveryDriverId)?.name : undefined;
    }
    
    await fetchOrders();
    toast({
      title: '¡Estado Actualizado!',
      description: `El pedido ORD${String(orderId).padStart(4, '0')} ha sido actualizado.`,
    });
  }, [fetchOrders, toast]);

  const handleCancelOrder = useCallback(async (orderId: number) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const orderIndex = allOrders.findIndex(o => o.id === orderId);
     if(orderIndex > -1) {
        allOrders[orderIndex].status = 'cancelled';
        toast({ title: 'Pedido Cancelado', description: 'El pedido ha sido cancelado con éxito.' });
        await fetchOrders();
    } else {
        toast({ title: 'Error', description: 'No se pudo encontrar el pedido.', variant: 'destructive' });
    }
  }, [fetchOrders, toast]);

  const handleSendUpdate = useCallback(async (order: Order) => {
    setIsSendingUpdateFor(order.id);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: 'Correo enviado (Simulación)', description: `Se ha reenviado la actualización de estado a ${order.customerEmail}` });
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
    onPaginationChange: (updater) => {
      const newState = typeof updater === 'function' ? updater(pagination) : updater;
      table.setPagination(newState);
    },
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

  const statusOptions: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const statusTranslations: { [key in OrderStatus]: string } = {
    'pending': 'Pendiente',
    'processing': 'En Proceso',
    'shipped': 'En Reparto',
    'delivered': 'Entregado',
    'cancelled': 'Cancelado',
  }

  if (isLoading && orders.length === 0) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Pedidos</h2>
        </div>
        <DataTableSkeleton columnCount={5} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Pedidos</h2>
      </div>
      
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row flex-1 items-center space-y-2 md:space-y-0 md:space-x-2 w-full">
                <Input
                    placeholder="Filtrar por cliente..."
                    value={filters.customerName}
                    onChange={(event) =>
                        setFilters(prev => ({ ...prev, customerName: event.target.value }))
                    }
                    className="h-8 w-full md:w-[250px]"
                />
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-8 w-full md:w-auto">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Estado
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Filtrar por estado</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                        checked={filters.status.length === 0}
                        onCheckedChange={() => setFilters(prev => ({...prev, status: []}))}
                    >
                        Ver todos
                    </DropdownMenuCheckboxItem>
                     <DropdownMenuSeparator />
                    {statusOptions.map(status => (
                       <DropdownMenuCheckboxItem
                          key={status}
                          className="capitalize"
                          checked={filters.status.includes(status)}
                          onCheckedChange={(checked) => {
                              setFilters(prev => ({
                                  ...prev,
                                  status: checked 
                                    ? [...prev.status, status]
                                    : prev.status.filter(s => s !== status)
                              }))
                          }}
                        >
                          {statusTranslations[status]}
                        </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

            </div>
            <DataTableViewOptions table={table} />
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                  Array.from({ length: pagination.pageSize }).map((_, i) => (
                    <TableRow key={i}>
                        {table.getAllColumns().map(col => (
                            <TableCell key={col.id}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                    </TableRow>
                  ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.original.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                    No hay resultados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
         <DataTablePagination table={table} />
      </div>
    </div>
  );
}
