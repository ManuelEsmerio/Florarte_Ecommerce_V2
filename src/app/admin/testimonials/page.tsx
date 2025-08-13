
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, getFilteredRowModel } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { columns } from './columns';
import type { Testimonial } from '@/lib/definitions';
import type { TestimonialStatus } from './columns';

export default function TestimonialsPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiFetch('/api/testimonials/admin');
      if (!response.ok) throw new Error('No se pudieron obtener los testimonios.');
      const data = await response.json();
      setTestimonials(data);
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
  
  const handleUpdateStatus = useCallback(async (id: number, status: TestimonialStatus) => {
    try {
        const response = await apiFetch(`/api/testimonials/admin/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
        if(!response.ok) throw new Error('No se pudo actualizar el estado.');
        toast({ title: '¡Estado Actualizado!', description: `El testimonio ha sido ${status === 'approved' ? 'aprobado' : 'rechazado'}.`});
        await fetchData();
    } catch(error) {
        toast({ title: 'Error', description: error instanceof Error ? error.message : 'No se pudo actualizar', variant: 'destructive'});
    }
  }, [apiFetch, toast, fetchData]);
  
  const handleDelete = useCallback(async (id: number) => {
     try {
        const response = await apiFetch(`/api/testimonials/admin/${id}`, {
            method: 'DELETE',
        });
        if(!response.ok) throw new Error('No se pudo eliminar el testimonio.');
        toast({ title: '¡Eliminado!', description: 'El testimonio ha sido eliminado.'});
        await fetchData();
    } catch(error) {
        toast({ title: 'Error', description: error instanceof Error ? error.message : 'No se pudo eliminar', variant: 'destructive'});
    }
  }, [apiFetch, toast, fetchData]);


  const tableColumns = useMemo(() => columns({ onUpdateStatus: handleUpdateStatus, onDelete: handleDelete }), [handleUpdateStatus, handleDelete]);

  const table = useReactTable({
    data: testimonials,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Testimonios</h2>
        <DataTableSkeleton columnCount={7} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Testimonios</h2>
      </div>
      <DataTable table={table} columns={tableColumns} data={testimonials} isLoading={isLoading} />
    </div>
  );
}
