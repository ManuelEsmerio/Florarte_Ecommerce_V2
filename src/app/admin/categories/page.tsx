
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { allProducts } from '@/lib/data/product-data';
import { productCategories } from '@/lib/data/categories-data';
import { columns } from './columns';
import { CategoryForm } from './category-form';
import type { ProductCategory } from '@/lib/definitions';

export default function CategoriesPage() {
  const { toast } = useToast();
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
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    // Sort categories to show main categories first, then subcategories indented
    const mainCategories = productCategories.filter(c => !c.parent_id);
    const sortedCategories: ProductCategory[] = [];
    mainCategories.forEach(mainCat => {
        sortedCategories.push(mainCat);
        const subCategories = productCategories.filter(c => c.parent_id === mainCat.id);
        sortedCategories.push(...subCategories);
    });
    setCategories(sortedCategories);
    setIsLoading(false);
  }, []);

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
    const productsInCategory = allProducts.filter(p => p.category.id === id);
    if (productsInCategory.length > 0) {
        toast({ title: 'Error al eliminar', description: 'No se puede eliminar la categoría porque tiene productos asociados.', variant: 'destructive' });
        return;
    }
    const subcategories = productCategories.filter(c => c.parent_id === id);
    if(subcategories.length > 0) {
        toast({ title: 'Error al eliminar', description: 'No se puede eliminar la categoría porque tiene subcategorías asociadas.', variant: 'destructive' });
        return;
    }

    const categoryIndex = productCategories.findIndex(c => c.id === id);
    if(categoryIndex > -1) {
        productCategories.splice(categoryIndex, 1);
        toast({ title: '¡Categoría Eliminada!', description: 'La categoría ha sido eliminada.' });
        await fetchData();
    } else {
         toast({ title: 'Error al eliminar', description: 'Categoría no encontrada.', variant: 'destructive' });
    }
  };
  
  const handleSave = async (data: Omit<ProductCategory, 'id' | 'slug' | 'image_url'> & { image_url?: string }, imageFile: File | null, id?: number) => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let imageUrl = data.image_url || selectedCategory?.image_url || 'https://placehold.co/400x300.png';
    if(imageFile) {
        imageUrl = URL.createObjectURL(imageFile);
    }
    
    if (!imageUrl) {
      toast({ title: 'Error', description: 'La imagen es requerida', variant: 'destructive' });
      setIsSaving(false);
      return;
    }

    const isEditing = !!id;
    const slug = data.name.toLowerCase().replace(/\s+/g, '-');

    if (isEditing) {
        const index = productCategories.findIndex(c => c.id === id);
        if(index > -1) {
            productCategories[index] = { ...productCategories[index], ...data, slug, image_url: imageUrl };
        }
    } else {
        const newCategory: ProductCategory = {
            id: Math.max(...productCategories.map(c => c.id)) + 1,
            ...data,
            slug,
            image_url: imageUrl,
        };
        productCategories.push(newCategory);
    }
      
    await fetchData();
    toast({ title: isEditing ? '¡Categoría Actualizada!' : '¡Categoría Creada!', description: 'La categoría ha sido guardada.'});
    setIsFormOpen(false);
    setIsSaving(false);
  };

  const tableColumns = useMemo(() => columns({ onEdit: handleEdit, onDelete: handleDelete, allCategories: productCategories }), [handleDelete]);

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
        allCategories={productCategories}
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={categories} isLoading={isLoading} />
    </div>
  );
}
