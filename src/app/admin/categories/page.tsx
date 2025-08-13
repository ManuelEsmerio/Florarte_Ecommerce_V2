
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ProductCategory } from '@/lib/product-data';
import { columns } from './columns';
import { CategoryForm } from './category-form';

export default function CategoriesPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiFetch('/api/categories');
      if (!response.ok) throw new Error('No se pudieron obtener las categorías.');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast({
        title: 'Error al cargar datos',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    fetchData();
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
    try {
      const response = await apiFetch(`/api/categories/admin/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No se pudo eliminar la categoría.');
      }
      toast({ title: '¡Categoría Eliminada!', description: 'La categoría ha sido eliminada.' });
      await fetchData();
    } catch (error) {
      toast({ title: 'Error al eliminar', description: error instanceof Error ? error.message : 'Ocurrió un error.', variant: 'destructive' });
    }
  };
  
  const handleSave = async (data: Omit<ProductCategory, 'id' | 'slug' | 'image_url'> & { image_url?: string }, imageFile: File | null, id?: number) => {
    setIsSaving(true);
    let imageUrl = data.image_url || selectedCategory?.image_url;

    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('categoryName', data.name);
        
        const uploadResponse = await apiFetch('/api/categories/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadResult.message || 'Error al subir la imagen.');
        }
        imageUrl = uploadResult.url;
      }
      
      if (!imageUrl) {
        throw new Error('La imagen de la categoría es requerida.');
      }

      const isEditing = !!id;
      const url = isEditing ? `/api/categories/admin/${id}` : '/api/categories/admin';
      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        name: data.name,
        prefix: data.prefix,
        description: data.description,
        is_primary: data.is_primary || false, // Ensure boolean value
        image_url: imageUrl,
      };

      const response = await apiFetch(url, {
          method: method,
          body: JSON.stringify(payload),
      });

      if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'No se pudo guardar la categoría.');
      }
      
      await fetchData();
      toast({ title: isEditing ? '¡Categoría Actualizada!' : '¡Categoría Creada!', description: 'La categoría ha sido guardada.'});
      setIsFormOpen(false);
      
    } catch (error) {
        toast({ title: 'Error al guardar', description: error instanceof Error ? error.message : 'Ocurrió un error.', variant: 'destructive' });
    } finally {
        setIsSaving(false);
    }
  };

  const tableColumns = useMemo(() => columns({ onEdit: handleEdit, onDelete: handleDelete }), [handleDelete]);

  const table = useReactTable({
    data: categories,
    columns: tableColumns,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { pagination, sorting, rowSelection },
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
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={categories} isLoading={isLoading} />
    </div>
  );
}
