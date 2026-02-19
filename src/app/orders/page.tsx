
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
      <main className="flex-grow flex flex-col bg-secondary/40">
        <div className="container-fluid mx-auto px-4 sm:px-6 py-6 md:py-12 flex-grow">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-2xl md:text-3xl font-bold font-headline mb-6">Mis Pedidos</h1>
            <Card className="rounded-[1.5rem] md:rounded-[2rem] shadow-sm border-none overflow-hidden bg-background">
              <CardHeader className="px-4 py-6 md:p-6">
                <CardTitle className="font-headline text-xl md:text-2xl">Historial de Pedidos</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Haz clic en un pedido para ver los detalles. Revisa nuestras <Link href="/cancellation-policy" className="underline font-semibold text-primary">políticas de cancelación</Link> para devoluciones.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 md:p-6 space-y-4">
                {isLoading ? (
                  <div className="p-4"><DataTableSkeleton columnCount={4} rowCount={5} /></div>
                ) : userOrders.length > 0 ? (
                  <>
                  {/* Toolbar */}
                  <div className="px-4 md:px-0 flex items-center justify-between gap-2">
                      <div className="flex flex-1 items-center space-x-2">
                          <Input
                              placeholder="Buscar ID..."
                              value={(table.getColumn("id")?.getFilterValue() as string) ?? ""}
                              onChange={(event) =>
                                  table.getColumn("id")?.setFilterValue(event.target.value)
                              }
                              className="h-10 rounded-xl max-w-[140px] md:max-w-[200px]"
                          />
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" className="h-10 rounded-xl px-3">
                                <SlidersHorizontal className="mr-2 h-4 w-4" />
                                <span className="hidden sm:inline">Estado</span>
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
                  <div className="border-y md:border md:rounded-xl overflow-x-auto bg-background">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        {table.getHeaderGroups().map((headerGroup) => (
                          <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                              return (
                                <TableHead key={header.id} className="text-[10px] md:text-xs font-bold uppercase tracking-wider">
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
                              className="hover:bg-primary/5 transition-colors"
                            >
                              {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id} className="py-4 md:py-4 px-2 md:px-4 text-xs md:text-sm">
                                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                              Sin resultados.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="px-4 py-4">
                    <DataTablePagination table={table} />
                  </div>
                  </>
                ) : (
                  <div className="text-center py-20 px-4">
                    <Package className="mx-auto h-12 w-12 text-muted-foreground/30" />
                    <h3 className="mt-4 text-lg font-bold font-headline">No has realizado pedidos aún</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Tus compras aparecerán aquí para que puedas darles seguimiento.
                    </p>
                    <Button asChild className="mt-8 rounded-2xl h-12 px-8">
                      <Link href="/products/all">Explorar productos</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
