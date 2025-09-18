
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, RowSelectionState, PaginationState, SortingState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { Tag } from '@/lib/definitions';
import { columns } from './columns';
import { TagForm } from './tag-form';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';


export default function TagsPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const fetchInitiated = useRef(false);

  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
        const res = await apiFetch('/api/admin/tags');
        const data = await handleApiResponse(res, []);
        setTags(data);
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
    setSelectedTag(null);
    setIsFormOpen(true);
  };

  const handleEdit = (tag: Tag) => {
    setSelectedTag(tag);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    setIsDeletingId(id);
     try {
      const res = await apiFetch(`/api/admin/tags/${id}`, { method: 'DELETE' });
      await handleApiResponse(res);
      toast({ title: '¡Etiqueta Eliminada!', description: 'La etiqueta se ha eliminado correctamente.', variant: 'success' });
      await fetchData();
    } catch (error: any) {
      toast({ title: 'Error al eliminar', description: error.message, variant: 'destructive' });
    } finally {
      setIsDeletingId(null);
    }
  };
  
  const handleSave = async (data: Omit<Tag, 'id'>, id?: number) => {
    setIsSaving(true);
    const isEditing = !!id;
    const url = isEditing ? `/api/admin/tags/${id}` : '/api/admin/tags';
    const method = isEditing ? 'PUT' : 'POST';
    
    try {
        const res = await apiFetch(url, { 
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data) 
        });
        await handleApiResponse(res);
        toast({ title: isEditing ? '¡Etiqueta Actualizada!' : '¡Etiqueta Creada!', description: 'La etiqueta ha sido guardada.', variant: 'success'});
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
    data: tags,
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
            <h2 className="text-3xl font-bold tracking-tight">Etiquetas</h2>
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Etiqueta
            </Button>
        </div>
        <DataTableSkeleton columnCount={2} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Etiquetas</h2>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Crear Etiqueta
        </Button>
      </div>
      <TagForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        tag={selectedTag}
        isSaving={isSaving}
      />
      <DataTable table={table} columns={tableColumns} data={tags} isLoading={isLoading} />
    </div>
  );
}
