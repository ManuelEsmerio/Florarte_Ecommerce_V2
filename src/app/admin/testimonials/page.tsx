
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
import { useProductContext } from '@/context/ProductContext';


export default function TestimonialsPage() {
  const { toast } = useToast();
  const { testimonials, fetchAppData } = useProductContext();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(testimonials.length === 0);
  }, [testimonials]);
  
  const handleUpdateStatus = useCallback(async (id: number, status: TestimonialStatus) => {
    // This is a simulation, in a real app you would call an API endpoint.
    // const testimonialIndex = allTestimonials.findIndex(t => t.id === id);
    // if (testimonialIndex > -1) {
    //     allTestimonials[testimonialIndex].status = status;
        toast({ title: '¡Estado Actualizado! (Simulación)', description: `El testimonio ha sido ${status === 'aprobado' ? 'aprobado' : 'rechazado'}.`});
        await fetchAppData();
    // } else {
    //     toast({ title: 'Error', description: 'Testimonio no encontrado', variant: 'destructive'});
    // }
  }, [fetchAppData, toast]);
  
  const handleDelete = useCallback(async (id: number) => {
    //  const testimonialIndex = allTestimonials.findIndex(t => t.id === id);
    //  if (testimonialIndex > -1) {
    //      allTestimonials.splice(testimonialIndex, 1);
         toast({ title: '¡Eliminado! (Simulación)', description: 'El testimonio ha sido eliminado.'});
         await fetchAppData();
    //  } else {
    //     toast({ title: 'Error', description: 'Testimonio no encontrado', variant: 'destructive'});
    //  }
  }, [fetchAppData, toast]);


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
