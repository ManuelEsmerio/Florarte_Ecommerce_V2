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
import { useProductContext } from '@/context/ProductContext';


const CategoryToolbar = ({ table }: { table: ReturnType<typeof useReactTable<ProductCategory>> }) => {
  const parentCategories = useMemo(() => {
    const allCats = (table.options.data || []) as ProductCategory[];
    return allCats.filter(c => !c.parent_id);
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
  const { categories, isLoading, fetchAppData } = useProductContext();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);
  const [updatingVisibilityId, setUpdatingVisibilityId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);

  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const sortedCategories = useMemo(() => {
    if (!categories?.length) return [];

    const groups: Record<number, ProductCategory[]> = {};
    const roots: ProductCategory[] = [];

    // 1) Agrupar por parent_id
    for (const cat of categories) {
      if (cat.parent_id) {
        if (!groups[cat.parent_id]) {
          groups[cat.parent_id] = [];
        }
        groups[cat.parent_id].push(cat);
      } else {
        roots.push(cat);
      }
    }

    // 2) Ordenar cada grupo por nombre (localeCompare con sensibilidad adecuada)
    const sortByName = (a: ProductCategory, b: ProductCategory) =>
      a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });

    roots.sort(sortByName);
    for(const key in groups) {
      groups[key].sort(sortByName);
    }
    
    // 3) Aplanar en el orden: padre -> hijas
    const out: ProductCategory[] = [];
    for (const rootCat of roots) {
      out.push(rootCat);
      const children = groups[rootCat.id] || [];
      out.push(...children);
    }

    return out;
  }, [categories]);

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
      toast({ title: '¡Categoría Eliminada!', description: 'La categoría se ha eliminado correctamente.', variant: 'success' });
      await fetchAppData();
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
      toast({ title: isEditing ? '¡Categoría Actualizada!' : '¡Categoría Creada!', description: 'La categoría ha sido guardada.', variant: 'success' });
      setIsFormOpen(false);
      await fetchAppData();
    } catch (error: any) {
      toast({ title: 'Error al guardar', description: error.message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleToggleShowOnHome = useCallback(async (category: ProductCategory) => {
    setUpdatingVisibilityId(category.id);
    const updatedData = { ...category, show_on_home: !category.show_on_home };
    
    // Convert to FormData to match the expected format on the API route
    const formData = new FormData();
    formData.append('categoryData', JSON.stringify(updatedData));

    try {
      const res = await apiFetch(`/api/admin/categories/${category.id}`, {
        method: 'PUT',
        body: formData,
      });
      await handleApiResponse(res);
      toast({
        title: 'Visibilidad Actualizada',
        description: `La categoría "${category.name}" ahora ${updatedData.show_on_home ? 'se mostrará' : 'no se mostrará'} en la página de inicio.`,
        variant: 'success'
      });
      await fetchAppData();
    } catch (error: any) {
      toast({ title: 'Error al actualizar', description: error.message, variant: 'destructive' });
    } finally {
      setUpdatingVisibilityId(null);
    }
  }, [apiFetch, fetchAppData, toast]);

  const tableColumns = useMemo(
    () => columns({ 
        onEdit: handleEdit, 
        onDelete: handleDelete, 
        onToggleShowOnHome: handleToggleShowOnHome,
        allCategories: categories, 
        isDeletingId, 
        updatingVisibilityId 
    }), 
    [handleDelete, categories, isDeletingId, handleToggleShowOnHome, updatingVisibilityId]
  );

  const table = useReactTable({
    data: sortedCategories,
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
      <DataTable table={table} columns={tableColumns} data={sortedCategories} isLoading={isLoading} toolbar={<CategoryToolbar table={table} />} />
    </div>
  );
}
