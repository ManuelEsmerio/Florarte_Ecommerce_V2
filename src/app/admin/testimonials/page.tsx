// src/app/admin/testimonials/page.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, getFilteredRowModel } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { columns } from './columns';
import type { Testimonial } from '@/lib/definitions';
import { testimonials as allTestimonials } from '@/lib/data/testimonials-data';
import type { TestimonialStatus } from './columns';

export default function TestimonialsPage() {
  const { toast } = useToast();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setTestimonials(allTestimonials);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const handleUpdateStatus = useCallback(async (id: number, status: TestimonialStatus) => {
    const testimonialIndex = allTestimonials.findIndex(t => t.id === id);
    if (testimonialIndex > -1) {
        allTestimonials[testimonialIndex].status = status;
        toast({ title: '¡Estado Actualizado!', description: `El testimonio ha sido ${status === 'aprobado' ? 'aprobado' : 'rechazado'}.`});
        await fetchData();
    } else {
        toast({ title: 'Error', description: 'Testimonio no encontrado', variant: 'destructive'});
    }
  }, [fetchData, toast]);
  
  const handleDelete = useCallback(async (id: number) => {
     const testimonialIndex = allTestimonials.findIndex(t => t.id === id);
     if (testimonialIndex > -1) {
         allTestimonials.splice(testimonialIndex, 1);
         toast({ title: '¡Eliminado!', description: 'El testimonio ha sido eliminado.'});
         await fetchData();
     } else {
        toast({ title: 'Error', description: 'Testimonio no encontrado', variant: 'destructive'});
     }
  }, [fetchData, toast]);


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
