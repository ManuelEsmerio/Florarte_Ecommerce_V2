
'use client';

import { User, columns } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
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
} from '@tanstack/react-table';
import { DataTableToolbar } from './customer-table-toolbar';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DataTableViewOptions } from '@/components/ui/data-table/data-table-view-options';


export default function CustomersPage() {
  const { user: currentUser, apiFetch } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingCredentialsFor, setIsSendingCredentialsFor] = useState<number | null>(null);
  
  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
    { id: 'is_deleted', value: 'active' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const fetchInitiated = useRef(false);

  useEffect(() => {
    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const statusFilter = columnFilters.find(f => f.id === 'is_deleted')?.value || 'active';
            const response = await apiFetch(`/api/admin/users?status=${statusFilter}&search=${searchTerm}`);
            if (!response.ok) throw new Error('Failed to fetch users');
            const data = await response.json();
            
            setUsers(data.data);

        } catch (error) {
            toast({ title: "Error", description: "No se pudieron cargar los usuarios.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };
    if (!fetchInitiated.current) {
        fetchInitiated.current = true;
        fetchUsers();
    }
  }, [apiFetch, toast, columnFilters, searchTerm]);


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
    try {
        const response = await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message);
        }
        toast({ title: '¡Usuario Eliminado!', description: 'El usuario ha sido eliminado correctamente.' });
        
        // Refetch users after deletion
        const statusFilter = columnFilters.find(f => f.id === 'is_deleted')?.value || 'active';
        const refetchResponse = await apiFetch(`/api/admin/users?status=${statusFilter}&search=${searchTerm}`);
        const data = await refetchResponse.json();
        setUsers(data.data);
    } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'No se pudo eliminar el usuario.', variant: 'destructive'});
    }
  };
  
  const handleSendCredentials = async (user: User) => {
    setIsSendingCredentialsFor(user.id);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
        title: '¡Enlace Enviado! (Simulación)',
        description: `Se ha enviado un correo para restablecer la contraseña a ${user.email}.`
    });
    setIsSendingCredentialsFor(null);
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
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    state: {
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
    
    if (selectedIds.length === 0) {
      setIsDeleting(false);
      return;
    }

    try {
      const response = await apiFetch(`/api/admin/users`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIds: selectedIds }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      toast({ title: '¡Usuarios Eliminados!', description: result.message });
      table.resetRowSelection();
      
      // Refetch users
      const statusFilter = columnFilters.find(f => f.id === 'is_deleted')?.value || 'active';
      const refetchResponse = await apiFetch(`/api/admin/users?status=${statusFilter}&search=${searchTerm}`);
      const data = await refetchResponse.json();
      setUsers(data.data);

    } catch (error: any) {
      toast({ title: 'Error en la eliminación masiva', description: error.message, variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };


  const handleSaveUser = async (userData: Partial<User & { password?: string }>) => {
    setIsSaving(true);
    
    const isEditing = !!selectedUser;
    const url = isEditing ? `/api/admin/users/${selectedUser.id}` : '/api/admin/users';
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await apiFetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        toast({
          title: isEditing ? '¡Usuario Actualizado!' : '¡Usuario Creado!',
          description: `El usuario ${userData.name} ha sido guardado.`,
        });
        
        setIsFormOpen(false);
        setSelectedUser(null);
        
        // Refetch users
        const statusFilter = columnFilters.find(f => f.id === 'is_deleted')?.value || 'active';
        const refetchResponse = await apiFetch(`/api/admin/users?status=${statusFilter}&search=${searchTerm}`);
        const data = await refetchResponse.json();
        setUsers(data.data);

    } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'No se pudo guardar el usuario.', variant: 'destructive'});
    } finally {
        setIsSaving(false);
    }
  };
  
  if (isLoading) {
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
