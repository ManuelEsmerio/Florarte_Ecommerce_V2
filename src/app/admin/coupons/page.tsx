
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { columns } from './columns';
import { Coupon, CouponStatus } from '@/lib/coupon-data';
import { allCoupons } from '@/lib/data/coupon-data';
import { allUsers } from '@/lib/data/user-data';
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
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';


export default function CouponsPage() {
  const { toast } = useToast();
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
  
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: 0, pageSize: 10 }),
    []
  );

  const [totalRows, setTotalRows] = useState(0);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const [filters, setFilters] = useState<{ search: string; status: string[] }>({ search: '', status: [] });

  const handleSendCoupon = useCallback(async (coupon: Coupon) => {
    setIsSendingCouponId(coupon.id);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: '¡Éxito! (Simulación)', description: `Correo de cupón enviado a ${coupon.customerName}.` });
    setIsSendingCouponId(null);
  }, [toast]);

  const handleDeleteCoupon = useCallback(async (id: number) => {
    const index = allCoupons.findIndex(c => c.id === id);
    if(index > -1) {
        allCoupons.splice(index, 1);
        toast({ title: '¡Cupón Eliminado!', description: 'El cupón ha sido eliminado correctamente.' });
        setCoupons(prev => prev.filter(c => c.id !== id));
        setTotalRows(prev => prev - 1);
    } else {
        toast({ title: 'Error', description: 'Cupón no encontrado', variant: 'destructive'});
    }
  }, [toast]);

  const tableColumns = useMemo(() => columns({
    onEdit: (coupon: Coupon) => handleEditCoupon(coupon),
    onDelete: handleDeleteCoupon,
    onSendCoupon: handleSendCoupon,
    isSendingCouponId,
  }), [handleSendCoupon, isSendingCouponId, handleDeleteCoupon]);

  const table = useReactTable({
    data: coupons,
    columns: tableColumns,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    onPaginationChange: (updater) => {
      const newState = typeof updater === 'function' ? updater(table.getState().pagination) : updater;
      table.setPagination(newState);
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    state: {
      pagination,
      sorting,
      rowSelection,
      columnVisibility,
    },
  });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const { pageIndex, pageSize } = table.getState().pagination;

    const filtered = allCoupons.map(c => ({ ...c, status: getCouponStatus(c) }))
        .filter(c => {
            const searchMatch = filters.search === '' || c.code.toLowerCase().includes(filters.search.toLowerCase()) || c.description.toLowerCase().includes(filters.search.toLowerCase());
            const statusMatch = filters.status.length === 0 || filters.status.includes(c.status);
            return searchMatch && statusMatch;
        });

    setCoupons(filtered.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize));
    setTotalRows(filtered.length);
    setIsLoading(false);
  }, [table, filters]);
  
  const fetchCustomers = useCallback(async () => {
     setCustomers(allUsers.filter((u: any) => u.role === 'customer'));
  }, []);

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
  
  const handleBulkDelete = async () => {
    setIsDeleting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map(row => row.original.id);
    
    if (selectedIds.length === 0) {
      setIsDeleting(false);
      return;
    }

    const initialLength = allCoupons.length;
    const couponsAfterDelete = allCoupons.filter(c => !selectedIds.includes(c.id));
    allCoupons.length = 0;
    allCoupons.push(...couponsAfterDelete);
    
    const deletedCount = initialLength - allCoupons.length;
    
    toast({ title: '¡Cupones Eliminados!', description: `${deletedCount} cupones han sido eliminados.` });
    table.resetRowSelection();
    await fetchData();
    setIsDeleting(false);
  };

  const handleSaveCoupon = async (couponData: any, id?: number) => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const isEditing = !!id;

    if (isEditing) {
        const index = allCoupons.findIndex(c => c.id === id);
        if(index > -1) {
            allCoupons[index] = { ...allCoupons[index], ...couponData };
        }
    } else {
        const newCoupon: Coupon = {
            id: Math.max(...allCoupons.map(c => c.id), 0) + 1,
            uses_count: 0,
            ...couponData,
            valid_from: couponData.validity.from.toISOString(),
            valid_until: couponData.validity.to.toISOString(),
        };
        allCoupons.push(newCoupon);
    }

    await fetchData();
    toast({
      title: isEditing ? '¡Cupón Actualizado!' : '¡Cupón Creado!',
      description: `El cupón ${couponData.code} ha sido guardado.`,
    });
    setIsFormOpen(false);
    setSelectedCoupon(null);
    setIsSaving(false);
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
