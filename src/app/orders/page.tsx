
// src/app/orders/page.tsx
'use client';

import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Order, OrderStatus } from '@/lib/definitions';
import { columns } from './columns';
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
import { SlidersHorizontal, Package } from 'lucide-react';
import { DataTablePagination } from '@/components/ui/data-table/data-table-pagination';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import Link from 'next/link';

export default function OrdersPage() {
  const { user, getOrders } = useAuth();
  const router = useRouter();
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  const fetchUserOrders = useMemo(() => async () => {
    if (!getOrders) return;
    setIsLoading(true);
    try {
      const data = await getOrders();
      setUserOrders(data);
    } catch (error) {
      // Error toast is handled in getOrders now
    } finally {
      setIsLoading(false);
    }
  }, [getOrders]);


  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/orders');
      return;
    }
    fetchUserOrders();
  }, [user, router, fetchUserOrders]);
  
  const tableColumns = useMemo(() => columns({ onDataChange: fetchUserOrders }), [fetchUserOrders]);
  
  const table = useReactTable({
    data: userOrders,
    columns: tableColumns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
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

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary">
        <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
          <h1 className="text-3xl font-bold font-headline mb-8">Mis Pedidos</h1>
          <Card className="rounded-[2rem] shadow-sm border-none">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Historial de Pedidos</CardTitle>
              <CardDescription>
                Aquí puedes ver todos los pedidos que has realizado. Haz clic en un pedido para ver los detalles y dejar una reseña.
                 <br/>
                 <span className="text-destructive text-sm mt-2 block">
                    Para cualquier duda o aclaración, revisa nuestras <Link href="/cancellation-policy" className="underline font-semibold">políticas de cancelación</Link>.
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                 <DataTableSkeleton columnCount={5} rowCount={5} />
              ) : userOrders.length > 0 ? (
                <>
                {/* Toolbar */}
                <div className="flex items-center justify-between">
                    <div className="flex flex-1 items-center space-x-2">
                        <Input
                            placeholder="Filtrar por ID..."
                            value={(table.getColumn("id")?.getFilterValue() as string) ?? ""}
                            onChange={(event) =>
                                table.getColumn("id")?.setFilterValue(event.target.value)
                            }
                            className="h-10 rounded-xl max-w-[200px]"
                        />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="ml-auto h-10 rounded-xl">
                              <SlidersHorizontal className="mr-2 h-4 w-4" />
                              Estado
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuLabel>Filtrar por estado</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuCheckboxItem
                                checked={!table.getColumn("status")?.getFilterValue()}
                                onCheckedChange={() => table.getColumn("status")?.setFilterValue(undefined)}
                            >
                                Ver todos
                            </DropdownMenuCheckboxItem>
                            <DropdownMenuSeparator />
                            {statusOptions.map(status => (
                              <DropdownMenuCheckboxItem
                                  key={status}
                                  className="capitalize"
                                  checked={(table.getColumn("status")?.getFilterValue() as string[] | undefined)?.includes(status)}
                                  onCheckedChange={(value) => {
                                        const currentFilter = (table.getColumn("status")?.getFilterValue() as string[] | undefined) || [];
                                      if (value) {
                                          table.getColumn("status")?.setFilterValue([...currentFilter, status]);
                                      } else {
                                          table.getColumn("status")?.setFilterValue(currentFilter.filter(s => s !== status));
                                      }
                                  }}
                                >
                                  {statusTranslations[status]}
                                </DropdownMenuCheckboxItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border overflow-hidden">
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
                      {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                          <TableRow
                            key={row.id}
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
                            No hay resultados que coincidan con tu búsqueda.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                <DataTablePagination table={table} />
                </>
              ) : (
                 <div className="text-center py-20">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-medium">No has realizado ningún pedido todavía</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Cuando lo hagas, aparecerán aquí.
                  </p>
                   <Button asChild className="mt-6 rounded-xl">
                    <Link href="/products/all">Explorar productos</Link>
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
