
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
import { allUsers } from '@/lib/data/user-data';


export default function CustomersPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingCredentialsFor, setIsSendingCredentialsFor] = useState<number | null>(null);
  
  const [sorting, setSorting] = useState<SortingState>([{ id: 'id', desc: true }]);
  
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: 0, pageSize: 10 }),
    []
  );

  const [totalRows, setTotalRows] = useState(0);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
    { id: 'is_deleted', value: 'active' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const statusFilter = columnFilters.find(f => f.id === 'is_deleted')?.value || 'active';
    const { pageIndex, pageSize } = pagination;
    
    const filtered = allUsers.filter(u => {
        const statusMatch = statusFilter === 'all' || (statusFilter === 'active' && !u.is_deleted) || (statusFilter === 'deleted' && u.is_deleted);
        const searchMatch = searchTerm === '' || u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
        return statusMatch && searchMatch;
    });

    setUsers(filtered.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize));
    setTotalRows(filtered.length);

    setIsLoading(false);
  }, [pagination, searchTerm, columnFilters]);

  useEffect(() => {
    fetchUsers();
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
    const userIndex = allUsers.findIndex(u => u.id === id);
    if (userIndex > -1) {
        allUsers[userIndex].is_deleted = true;
        toast({ title: '¡Usuario Eliminado!', description: 'El usuario ha sido eliminado correctamente.' });
        await fetchUsers();
    } else {
        toast({ title: 'Error', description: 'Usuario no encontrado', variant: 'destructive'});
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
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    onPaginationChange: (updater) => {
      const newState = typeof updater === 'function' ? updater(table.getState().pagination) : updater;
      table.setPagination(newState);
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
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
    await new Promise(resolve => setTimeout(resolve, 1000));
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map(row => row.original.id);
    
    let deletedCount = 0;
    selectedIds.forEach(id => {
        if (id === currentUser?.id) return;
        const index = allUsers.findIndex(u => u.id === id);
        if (index > -1) {
            allUsers[index].is_deleted = true;
            deletedCount++;
        }
    });

    toast({ title: '¡Usuarios Eliminados!', description: `${deletedCount} usuarios han sido eliminados.` });
    table.resetRowSelection();
    await fetchUsers();
    setIsDeleting(false);
  };


  const handleSaveUser = async (userData: Partial<User & { password?: string }>) => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const isEditing = !!selectedUser;

    if (isEditing) {
        const index = allUsers.findIndex(u => u.id === selectedUser.id);
        if (index > -1) {
            allUsers[index] = { ...allUsers[index], ...userData };
        }
    } else {
        const newUser: User = {
            id: Math.max(...allUsers.map(u => u.id)) + 1,
            name: userData.name!,
            email: userData.email!,
            password: userData.password!,
            role: userData.role || 'customer',
        };
        allUsers.push(newUser);
    }
    
    await fetchUsers();
    toast({
      title: isEditing ? '¡Usuario Actualizado!' : '¡Usuario Creado!',
      description: `El usuario ${userData.name} ha sido guardado.`,
    });
    setIsFormOpen(false);
    setSelectedUser(null);
    setIsSaving(false);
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
