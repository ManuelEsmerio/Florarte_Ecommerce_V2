
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, SlidersHorizontal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, getFilteredRowModel, RowSelectionState, PaginationState, SortingState, ColumnFiltersState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { columns } from './columns';
import { CategoryForm } from './category-form';
import type { ProductCategory } from '@/lib/definitions';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';


const CategoryToolbar = ({ table }: { table: ReturnType<typeof useReactTable<ProductCategory>> }) => {
    const parentCategories = useMemo(() => {
        return table.options.data.filter(c => !c.parent_id);
    }, [table.options.data]);

    const selectedParent = table.getColumn('parent_id')?.getFilterValue() as string || 'all';

    return (
        <div className="flex items-center space-x-2">
            <Input
                placeholder="Filtrar por nombre..."
                value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
                onChange={(event) =>
                    table.getColumn("name")?.setFilterValue(event.target.value)
                }
                className="h-8 w-[150px] lg:w-[250px]"
            />
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-8">
                        <SlidersHorizontal className="mr-2 h-4 w-4" />
                        Categoría Padre
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Filtrar por Padre</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                        checked={selectedParent === 'all'}
                        onCheckedChange={() => table.getColumn("parent_id")?.setFilterValue('all')}
                    >
                        Todas
                    </DropdownMenuCheckboxItem>
                     <DropdownMenuCheckboxItem
                        checked={selectedParent === 'main'}
                        onCheckedChange={() => table.getColumn("parent_id")?.setFilterValue('main')}
                    >
                        Solo Principales
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuSeparator />
                    {parentCategories.map(cat => (
                        <DropdownMenuCheckboxItem
                            key={cat.id}
                            checked={selectedParent === String(cat.id)}
                            onCheckedChange={() => table.getColumn("parent_id")?.setFilterValue(String(cat.id))}
                        >
                            Hijas de "{cat.name}"
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}


export default function CategoriesPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);

  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const fetchInitiated = useRef(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
        const res = await apiFetch('/api/admin/categories');
        const data = await handleApiResponse(res, []);
        const mainCategories = data.filter(c => !c.parent_id);
        const sortedCategories: ProductCategory[] = [];
        mainCategories.forEach(mainCat => {
            sortedCategories.push(mainCat);
            const subCategories = data.filter(c => c.parent_id === mainCat.id);
            sortedCategories.push(...subCategories);
        });
        setCategories(sortedCategories);
    } catch(err: any) {
        toast({ title: 'Error', description: err.message, variant: 'destructive'});
    }
    setIsLoading(false);
  }, [apiFetch, toast]);

  useEffect(() => {
    if (!fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchData();
    }
  }, [fetchData]);

  const handleAdd = () => {
    setSelectedCategory(null);
    setIsFormOpen(true);
  };

  const handleEdit = (category: ProductCategory) => {
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
     setIsDeletingId(id);
     try {
      const res = await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      await handleApiResponse(res);
      toast({ title: '¡Categoría Eliminada!', description: 'La categoría se ha eliminado correctamente.' });
      await fetchData();
    } catch (error: any) {
      toast({ title: 'Error al eliminar', description: error.message, variant: 'destructive' });
    } finally {
      setIsDeletingId(null);
    }
  };
  
  const handleSave = async (data: any, imageFile: File | null, id?: number) => {
    setIsSaving(true);
    
    const formData = new FormData();
    formData.append('categoryData', JSON.stringify(data));
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    const isEditing = !!id;
    const url = isEditing ? `/api/admin/categories/${id}` : '/api/admin/categories';
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const res = await apiFetch(url, { method, body: formData });
        await handleApiResponse(res);
        toast({ title: isEditing ? '¡Categoría Actualizada!' : '¡Categoría Creada!', description: 'La categoría ha sido guardada.'});
        setIsFormOpen(false);
        await fetchData();
    } catch (error: any) {
        toast({ title: 'Error al guardar', description: error.message, variant: 'destructive' });
    } finally {
        setIsSaving(false);
    }
  };

  const tableColumns = useMemo(() => columns({ onEdit: handleEdit, onDelete: handleDelete, allCategories: categories, isDeletingId }), [handleDelete, categories, isDeletingId]);

  const table = useReactTable({
    data: categories,
    columns: tableColumns,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { pagination, sorting, rowSelection, columnFilters },
  });

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold tracking-tight">Categorías</h2>
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Categoría
            </Button>
        </div>
        <DataTableSkeleton columnCount={7} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Categorías</h2>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Crear Categoría
        </Button>
      </div>
      <CategoryForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        category={selectedCategory}
        allCategories={categories}
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={categories} isLoading={isLoading} toolbar={<CategoryToolbar table={table} />} />
    </div>
  );
}
