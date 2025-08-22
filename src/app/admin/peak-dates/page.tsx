
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { PeakDate } from '@/lib/definitions';
import { columns } from './columns';
import { PeakDateForm } from './peak-date-form';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';


export default function PeakDatesPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [peakDates, setPeakDates] = useState<PeakDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPeakDate, setSelectedPeakDate] = useState<PeakDate | null>(null);

  const [sorting, setSorting] = useState<SortingState>([{ id: 'start_date', desc: true }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  
  const fetchInitiated = useRef(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
        const res = await apiFetch('/api/admin/peak-dates');
        const data = await handleApiResponse(res, []);
        setPeakDates(data);
    } catch(err: any) {
        toast({ title: 'Error', description: err.message, variant: 'destructive'});
    } finally {
        setIsLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    if (!fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchData();
    }
  }, [fetchData]);

  const handleAdd = () => {
    setSelectedPeakDate(null);
    setIsFormOpen(true);
  };

  const handleEdit = (peakDate: PeakDate) => {
    setSelectedPeakDate(peakDate);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    setIsDeletingId(id);
     try {
      const res = await apiFetch(`/api/admin/peak-dates/${id}`, { method: 'DELETE' });
      await handleApiResponse(res);
      toast({ title: '¡Fecha Pico Eliminada!', description: 'El registro se ha eliminado correctamente.' });
      await fetchData();
    } catch (error: any) {
      toast({ title: 'Error al eliminar', description: error.message, variant: 'destructive' });
    } finally {
      setIsDeletingId(null);
    }
  };
  
  const handleSave = async (data: Omit<PeakDate, 'id'>, id?: number) => {
    setIsSaving(true);
    const isEditing = !!id;
    const url = isEditing ? `/api/admin/peak-dates/${id}` : '/api/admin/peak-dates';
    const method = isEditing ? 'PUT' : 'POST';
    
    try {
        const res = await apiFetch(url, { 
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data) 
        });
        await handleApiResponse(res);
        toast({ title: isEditing ? '¡Fecha Pico Actualizada!' : '¡Fecha Pico Creada!', description: 'El registro ha sido guardado.'});
        setIsFormOpen(false);
        await fetchData();
    } catch (error: any) {
        toast({ title: 'Error al guardar', description: error.message, variant: 'destructive' });
    } finally {
        setIsSaving(false);
    }
  };

  const tableColumns = useMemo(() => columns({ onEdit: handleEdit, onDelete: handleDelete, isDeletingId }), [isDeletingId]);

  const table = useReactTable({
    data: peakDates,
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
            <h2 className="text-3xl font-bold tracking-tight">Fechas Pico</h2>
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Agregar Fecha Pico
            </Button>
        </div>
        <DataTableSkeleton columnCount={5} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Fechas Pico</h2>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Agregar Fecha Pico
        </Button>
      </div>
      <PeakDateForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        peakDate={selectedPeakDate}
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={peakDates} isLoading={isLoading} />
    </div>
  );
}
