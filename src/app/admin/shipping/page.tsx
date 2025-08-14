
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ShippingZone } from '@/lib/definitions';
import { allShippingZones } from '@/lib/data/shipping-zones';
import { columns } from './columns';
import { ShippingZoneForm } from './shipping-zone-form';


export default function ShippingPage() {
  const { toast } = useToast();
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ShippingZone | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setZones(allShippingZones);
    setIsLoading(false);
  }, []);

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
    const zoneIndex = allShippingZones.findIndex(z => z.id === id);
    if (zoneIndex > -1) {
        allShippingZones.splice(zoneIndex, 1);
        toast({ title: '¡Zona Eliminada!', description: 'La zona de envío ha sido eliminada.' });
        await fetchData();
    } else {
        toast({ title: 'Error', description: 'Zona no encontrada', variant: 'destructive'});
    }
  };
  
  const handleSave = async (data: Omit<ShippingZone, 'id'>, id?: number) => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    const isEditing = !!id;

    if (isEditing) {
        const index = allShippingZones.findIndex(z => z.id === id);
        if(index > -1) {
            allShippingZones[index] = { ...allShippingZones[index], ...data };
        }
    } else {
        const newZone: ShippingZone = {
            id: Math.max(...allShippingZones.map(z => z.id), 0) + 1,
            ...data,
        };
        allShippingZones.push(newZone);
    }
    
    await fetchData();
    toast({ title: isEditing ? '¡Zona Actualizada!' : '¡Zona Creada!', description: 'La zona de envío ha sido guardada.'});
    setIsFormOpen(false);
    setIsSaving(false);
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
