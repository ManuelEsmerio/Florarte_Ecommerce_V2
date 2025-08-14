
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { Occasion } from '@/lib/definitions';
import { allProducts } from '@/lib/data/product-data';
import { occasions as allOccasions } from '@/lib/data/occasions-data';
import { columns } from './columns';
import { OccasionForm } from './occasion-form';


export default function OccasionsPage() {
  const { toast } = useToast();
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState<Occasion | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    setOccasions(allOccasions);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = () => {
    setSelectedOccasion(null);
    setIsFormOpen(true);
  };

  const handleEdit = (occasion: Occasion) => {
    setSelectedOccasion(occasion);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    // This is a simplified check. In a real app, you'd query the database.
    const productsWithOccasion = allProducts.filter(p => p.occasions?.some(o => o.id === id));
    if (productsWithOccasion.length > 0) {
        toast({ title: 'Error al eliminar', description: 'No se puede eliminar la ocasión porque tiene productos asociados.', variant: 'destructive' });
        return;
    }

    const occasionIndex = allOccasions.findIndex(o => o.id === id);
    if(occasionIndex > -1) {
        allOccasions.splice(occasionIndex, 1);
        toast({ title: '¡Ocasión Eliminada!', description: 'La ocasión ha sido eliminada.' });
        await fetchData();
    } else {
         toast({ title: 'Error al eliminar', description: 'Ocasión no encontrada.', variant: 'destructive' });
    }
  };
  
  const handleSave = async (data: Omit<Occasion, 'id' | 'slug'> & {slug?:string}, id?: number) => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const isEditing = !!id;
    const slug = data.slug || data.name.toLowerCase().replace(/\s+/g, '-');

    if (isEditing) {
        const index = allOccasions.findIndex(o => o.id === id);
        if(index > -1) {
            allOccasions[index] = { ...allOccasions[index], ...data, slug };
        }
    } else {
        const newOccasion: Occasion = {
            id: Math.max(...allOccasions.map(o => o.id), 0) + 1,
            ...data,
            slug,
        };
        allOccasions.push(newOccasion);
    }
      
    await fetchData();
    toast({ title: isEditing ? '¡Ocasión Actualizada!' : '¡Ocasión Creada!', description: 'La ocasión ha sido guardada.'});
    setIsFormOpen(false);
    setIsSaving(false);
  };

  const tableColumns = useMemo(() => columns({ onEdit: handleEdit, onDelete: handleDelete }), [handleDelete]);

  const table = useReactTable({
    data: occasions,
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
            <h2 className="text-3xl font-bold tracking-tight">Ocasiones Especiales</h2>
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Ocasión
            </Button>
        </div>
        <DataTableSkeleton columnCount={4} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Ocasiones Especiales</h2>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Crear Ocasión
        </Button>
      </div>
      <OccasionForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        occasion={selectedOccasion}
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={occasions} isLoading={isLoading} />
    </div>
  );
}
