

'use client';

import { User, columns } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';
import { CustomerForm } from './customer-form';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { 
  useReactTable, 
  getCoreRowModel, 
  getFilteredRowModel, 
  getPaginationRowModel, 
  getSortedRowModel, 
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  RowSelectionState,
  PaginationState,
} from '@tanstack/react-table';
import { DataTableToolbar } from './customer-table-toolbar';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { DataTableViewOptions } from '@/components/ui/data-table/data-table-view-options';


export default function CustomersPage() {
  const { apiFetch, user: currentUser } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingCredentialsFor, setIsSendingCredentialsFor] = useState<number | null>(null);
  
  const [sorting, setSorting] = useState<SortingState>([{ id: 'id', desc: true }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [totalRows, setTotalRows] = useState(0);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
    { id: 'is_deleted', value: 'active' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const statusFilter = columnFilters.find(f => f.id === 'is_deleted')?.value || 'active';
      const params = new URLSearchParams({
        page: (pagination.pageIndex + 1).toString(),
        limit: pagination.pageSize.toString(),
        sortBy: sorting[0]?.id || 'id',
        sortOrder: sorting[0]?.desc ? 'desc' : 'asc',
        search: searchTerm,
        status: statusFilter as string,
      });

      const response = await apiFetch(`/api/users?${params.toString()}`);
      if (!response.ok) throw new Error('No se pudieron obtener los usuarios.');
      const data = await response.json();
      setUsers(data.users);
      setTotalRows(data.total);
    } catch (error) {
      toast({
        title: 'Error al cargar usuarios',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast, pagination, sorting, searchTerm, columnFilters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300); // Debounce search requests

    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleAddUser = () => {
    setSelectedUser(null);
     setTimeout(() => {
      setIsFormOpen(true);
    }, 100);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
     setTimeout(() => {
      setIsFormOpen(true);
    }, 100);
  };

  const handleDeleteUser = async (id: number) => {
    if (!id) return;
    
    try {
      const response = await apiFetch(`/api/users/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('No se pudo eliminar al usuario.');
      toast({
        title: '¡Usuario Eliminado!',
        description: 'El usuario ha sido eliminado correctamente.',
      });
      await fetchUsers();
    } catch (error) {
      toast({
        title: 'Error al eliminar',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive'
      });
    }
  };
  
  const handleSendCredentials = async (user: User) => {
    setIsSendingCredentialsFor(user.id);
     try {
        const response = await apiFetch('/api/users/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: user.email }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        toast({
            title: '¡Enlace Enviado!',
            description: `Se ha enviado un correo para restablecer la contraseña a ${user.email}.`
        });
    } catch (error) {
        toast({
            title: 'Error al enviar credenciales',
            description: error instanceof Error ? error.message : 'No se pudo completar la solicitud.',
            variant: 'destructive'
        });
    } finally {
        setIsSendingCredentialsFor(null);
    }
  }

  const tableColumns = useMemo(() => columns({
    onEdit: handleEditUser,
    onDelete: handleDeleteUser,
    onSendCredentials: handleSendCredentials,
    isSendingCredentialsFor,
  }), [isSendingCredentialsFor]);

  const table = useReactTable({
    data: users,
    columns: tableColumns,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    state: {
      pagination,
      sorting,
      rowSelection,
      columnFilters,
      columnVisibility
    },
  });

  const handleBulkDelete = async () => {
    setIsDeleting(true);
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map(row => row.original.id);

    if (selectedRows.some(row => row.original.id === currentUser?.id)) {
       toast({
        title: 'Acción no permitida',
        description: 'No puedes eliminar tu propia cuenta en una operación en lote.',
        variant: 'destructive',
      });
      setIsDeleting(false);
      return;
    }

    if (selectedIds.length === 0) {
      setIsDeleting(false);
      return;
    }
    
    const idsToDelete = selectedIds.filter(id => id !== currentUser?.id);

    try {
      const response = await apiFetch('/api/users', {
        method: 'DELETE',
        body: JSON.stringify({ ids: idsToDelete }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'No se pudieron eliminar los usuarios seleccionados.');
      }
      toast({
        title: '¡Usuarios Eliminados!',
        description: `${result.deletedCount} usuarios han sido eliminados.`,
      });
      table.resetRowSelection();
      await fetchUsers();
    } catch (error) {
      toast({
        title: 'Error al eliminar en lote',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };


  const handleSaveUser = async (userData: Partial<User & { password?: string }>) => {
    setIsSaving(true);
    
    const isEditing = !!selectedUser;
    const url = isEditing ? `/api/users/${selectedUser.id}` : '/api/users/admin';
    const method = isEditing ? 'PUT' : 'POST';

    try {
       const response = await apiFetch(url, {
            method: method,
            body: JSON.stringify(userData),
        });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No se pudo guardar el usuario');
      }

      await fetchUsers();
      toast({
        title: isEditing ? '¡Usuario Actualizado!' : '¡Usuario Creado!',
        description: `El usuario ${userData.name} ha sido guardado.`,
      });
      setIsFormOpen(false);
      setSelectedUser(null);
    } catch (error) {
       toast({
        title: 'Error al guardar',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
        setIsSaving(false);
    }
  };
  
  if (isLoading && users.length === 0) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Usuarios</h2>
            <div className="flex items-center space-x-2">
                <Button disabled>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Usuario
                </Button>
            </div>
        </div>
        <DataTableSkeleton columnCount={5} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Usuarios</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={handleAddUser}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Crear Usuario
          </Button>
        </div>
      </div>
      <CustomerForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveUser}
        user={selectedUser}
        isSaving={isSaving}
      />
       <div className="space-y-4">
          <div className="flex items-center justify-between">
            <DataTableToolbar 
                table={table}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
            />
            <DataTableViewOptions table={table} />
          </div>
          {table.getFilteredSelectedRowModel().rows.length > 0 && (
             <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="h-8">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar ({table.getFilteredSelectedRowModel().rows.length})
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción eliminará permanentemente {table.getFilteredSelectedRowModel().rows.length} usuarios. No puedes eliminar tu propia cuenta en este proceso.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive hover:bg-destructive/90"
                      onClick={handleBulkDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Eliminando..." : "Sí, eliminar"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
          )}
          <DataTable table={table} columns={tableColumns} data={users} isLoading={isLoading} />
      </div>
    </div>
  );
}
