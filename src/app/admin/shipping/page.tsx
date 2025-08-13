
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ShippingZone } from '@/lib/definitions';
import { columns } from './columns';
import { ShippingZoneForm } from './shipping-zone-form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


export default function ShippingPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ShippingZone | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiFetch('/api/shipping');
      if (!response.ok) throw new Error('No se pudieron obtener las zonas de envío.');
      const data = await response.json();
      setZones(data);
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
    setSelectedZone(null);
    setIsFormOpen(true);
  };

  const handleEdit = (zone: ShippingZone) => {
    setSelectedZone(zone);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await apiFetch(`/api/shipping/admin/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('No se pudo eliminar la zona.');
      toast({ title: '¡Zona Eliminada!', description: 'La zona de envío ha sido eliminada.' });
      await fetchData();
    } catch (error) {
      toast({ title: 'Error al eliminar', description: error instanceof Error ? error.message : 'Ocurrió un error.', variant: 'destructive' });
    }
  };
  
  const handleSave = async (data: Omit<ShippingZone, 'id'>, id?: number) => {
    setIsSaving(true);
    const isEditing = !!id;
    const url = isEditing ? `/api/shipping/admin/${id}` : '/api/shipping/admin';
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await apiFetch(url, {
            method: method,
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'No se pudo guardar la zona.');
        }
        await fetchData();
        toast({ title: isEditing ? '¡Zona Actualizada!' : '¡Zona Creada!', description: 'La zona de envío ha sido guardada.'});
        setIsFormOpen(false);
    } catch (error) {
        toast({ title: 'Error al guardar', description: error instanceof Error ? error.message : 'Ocurrió un error.', variant: 'destructive' });
    } finally {
        setIsSaving(false);
    }
  };

  const tableColumns = useMemo(() => columns({ onEdit: handleEdit, onDelete: handleDelete }), [handleDelete]);

  const table = useReactTable({
    data: zones,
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
            <h2 className="text-3xl font-bold tracking-tight">Zonas de Envío</h2>
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Agregar Zona
            </Button>
        </div>
        <DataTableSkeleton columnCount={4} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Zonas de Envío</h2>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Agregar Zona
        </Button>
      </div>
      <ShippingZoneForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        zone={selectedZone}
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={zones} isLoading={isLoading} />
    </div>
  );
}
