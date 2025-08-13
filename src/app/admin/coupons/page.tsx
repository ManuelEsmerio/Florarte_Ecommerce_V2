

'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { columns } from './columns';
import { Coupon, CouponStatus } from '@/lib/coupon-data';
import { CouponForm } from './coupon-form';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { SlidersHorizontal, PlusCircle, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DataTablePagination } from '@/components/ui/data-table/data-table-pagination';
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
  RowSelectionState,
  PaginationState,
} from '@tanstack/react-table';
import { useAuth } from '@/context/AuthContext';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { DataTableViewOptions } from '@/components/ui/data-table/data-table-view-options';
import type { User } from '@/lib/definitions';


export default function CouponsPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [isSendingCouponId, setIsSendingCouponId] = useState<number | null>(null);

  const [sorting, setSorting] = useState<SortingState>([{ id: 'id', desc: true }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [totalRows, setTotalRows] = useState(0);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const [filters, setFilters] = useState<{ search: string; status: string[] }>({ search: '', status: [] });

  const handleSendCoupon = useCallback(async (coupon: Coupon) => {
    setIsSendingCouponId(coupon.id);
    try {
        const response = await apiFetch('/api/coupons/send', {
            method: 'POST',
            body: JSON.stringify({ couponId: coupon.id, customerId: coupon.user_id }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        toast({ title: '¡Éxito!', description: result.message });
    } catch (error) {
        toast({ title: 'Error al enviar correo', description: error instanceof Error ? error.message : 'No se pudo enviar el correo de notificación.', variant: 'destructive'});
    } finally {
        setIsSendingCouponId(null);
    }
  }, [apiFetch, toast]);


   const tableColumns = useMemo(() => columns({
    onEdit: handleEditCoupon,
    onDelete: handleDeleteCoupon,
    onSendCoupon: handleSendCoupon,
    isSendingCouponId,
  }), [handleSendCoupon, isSendingCouponId]);


   const table = useReactTable({
    data: coupons,
    columns: tableColumns,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    state: {
      pagination,
      sorting,
      rowSelection,
      columnVisibility,
    },
  });


  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: (pagination.pageIndex + 1).toString(),
        limit: pagination.pageSize.toString(),
        sortBy: sorting[0]?.id || 'id',
        sortOrder: sorting[0]?.desc ? 'desc' : 'asc',
        search: filters.search,
      });
      filters.status.forEach(s => params.append('status', s));

      const couponsRes = await apiFetch(`/api/coupons/admin?${params.toString()}`);
      
      if (!couponsRes.ok) {
        throw new Error('No se pudieron obtener los cupones del servidor.');
      }
      
      const couponsData = await couponsRes.json();

      setCoupons(couponsData.coupons);
      setTotalRows(couponsData.total);

    } catch (error) {
      toast({
        title: 'Error al cargar cupones',
        description: error instanceof Error ? error.message : 'No se pudieron obtener los datos.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast, pagination, sorting, filters]);
  
  const fetchCustomers = useCallback(async () => {
     try {
       const usersRes = await apiFetch('/api/users');
       if (!usersRes.ok) throw new Error('Failed to fetch customers');
       const usersData = await usersRes.json();
       setCustomers(usersData.users.filter((u: any) => u.role === 'customer'));
     } catch (error) {
        toast({
            title: 'Error al cargar clientes',
            description: 'No se pudieron obtener los clientes para asignar cupones.',
            variant: 'destructive'
        })
     }
  }, [apiFetch, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleAddCoupon = () => {
    setSelectedCoupon(null);
    setTimeout(() => {
      setIsFormOpen(true);
    }, 100);
  };

  function handleEditCoupon(coupon: Coupon) {
    setSelectedCoupon(coupon);
    setTimeout(() => {
      setIsFormOpen(true);
    }, 100);
  }

  async function handleDeleteCoupon(id: number) {
    try {
      const response = await apiFetch(`/api/coupons/admin/${id}`, { 
        method: 'DELETE',
      });
      if(!response.ok) throw new Error('No se pudo eliminar el cupón.');
      toast({
        title: '¡Cupón Eliminado!',
        description: 'El cupón ha sido eliminado correctamente.',
      });
      await fetchData();
    } catch (error) {
      toast({
        title: 'Error al eliminar',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive'
      });
    }
  }
  
  const handleBulkDelete = async () => {
    setIsDeleting(true);
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map(row => row.original.id);
    
    if (selectedIds.length === 0) {
      setIsDeleting(false);
      return;
    }

    try {
      const response = await apiFetch('/api/coupons/admin', {
        method: 'DELETE',
        body: JSON.stringify({ ids: selectedIds }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'No se pudieron eliminar los cupones seleccionados.');
      }
      toast({
        title: '¡Cupones Eliminados!',
        description: `${result.deletedCount} cupones han sido eliminados.`,
      });
      table.resetRowSelection();
      await fetchData();
    } catch (error) {
      toast({
        title: 'Error al eliminar en lote',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveCoupon = async (couponData: any, id?: number) => {
    setIsSaving(true);
    const isEditing = !!id;
    const url = isEditing ? `/api/coupons/admin/${id}` : '/api/coupons/admin';
    const method = isEditing ? 'PUT' : 'POST';

    const { validity, noExpiry, ...restOfData } = couponData;

    const finalData = {
        ...restOfData,
        valid_from: validity.from,
        valid_until: validity.to,
    };

    try {
      const response = await apiFetch(url, {
        method: method,
        body: JSON.stringify(finalData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No se pudo guardar el cupón');
      }

      const savedCoupon = await response.json();

      await fetchData();
      toast({
        title: isEditing ? '¡Cupón Actualizado!' : '¡Cupón Creado!',
        description: `El cupón ${couponData.code} ha sido guardado.`,
      });
      setIsFormOpen(false);
      setSelectedCoupon(null);
      
      // Send email if a new coupon is created for a specific user
      if (!isEditing && savedCoupon.scope === 'specific' && savedCoupon.user_id) {
          handleSendCoupon(savedCoupon);
      }

    } catch (error) {
       toast({
        title: 'Error al guardar',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
        setIsSaving(false);
    }
  };

  const statusOptions: CouponStatus[] = ['vigente', 'vencido', 'utilizado'];
  const statusTranslations: { [key in CouponStatus]: string } = {
    'vigente': 'Vigente',
    'vencido': 'Vencido',
    'utilizado': 'Utilizado',
  }

  if(isLoading && coupons.length === 0) {
    return (
       <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0">
            <h2 className="text-3xl font-bold tracking-tight">Cupones</h2>
            <div className="flex items-center space-x-2">
                <Button disabled>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Cupón
                </Button>
            </div>
        </div>
        <DataTableSkeleton columnCount={9} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Cupones</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={handleAddCoupon}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Crear Cupón
          </Button>
        </div>
      </div>
      <CouponForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveCoupon}
        coupon={selectedCoupon}
        isSaving={isSaving}
        customers={customers}
      />
      
       <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row flex-1 items-center space-y-2 md:space-y-0 md:space-x-2 w-full">
                <Input
                    placeholder="Filtrar por código, descripción..."
                    value={filters.search}
                    onChange={(event) =>
                        setFilters(prev => ({...prev, search: event.target.value }))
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
                 {table.getFilteredSelectedRowModel().rows.length > 0 && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="h-8">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar ({table.getFilteredSelectedRowModel().rows.length})
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acción eliminará permanentemente {table.getFilteredSelectedRowModel().rows.length} cupones.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleBulkDelete}
                            disabled={isDeleting}
                          >
                            {isDeleting ? "Eliminando..." : "Sí, eliminar"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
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
                      {tableColumns.map((col, j) => (
                          <TableCell key={`${i}-${j}`}><Skeleton className="h-5 w-full" /></TableCell>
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
