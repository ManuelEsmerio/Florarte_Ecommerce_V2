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
} from '@tanstack/react-table';
import { DataTableToolbar } from './customer-table-toolbar';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { CustomerDetailModal } from './customer-detail-modal';

// Importación directa para el modo prototipo
import { allUsers } from '@/lib/data/user-data';

export default function CustomersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);
  const [isSendingCredentialsFor, setIsSendingCredentialsFor] = useState<number | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
    { id: 'is_deleted', value: 'active' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');

  // En el prototipo, cargamos los datos una sola vez
  const loadUsers = useCallback(() => {
      setIsLoading(true);
      // Simulamos un pequeño delay para mantener la sensación de carga
      setTimeout(() => {
          setUsers([...allUsers] as any);
          setIsLoading(false);
      }, 300);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);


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

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setIsDetailModalOpen(true);
  };

  const handleDeleteUser = async (id: number) => {
    setIsDeletingId(id);
    // Simulación de borrado en memoria
    setTimeout(() => {
        const userIndex = allUsers.findIndex(u => u.id === id);
        if (userIndex > -1) {
            (allUsers[userIndex] as any).is_deleted = true;
            toast({ title: '¡Usuario Eliminado!', description: 'El usuario ha sido eliminado correctamente del sistema local.', variant: 'success' });
            loadUsers();
        }
        setIsDeletingId(null);
    }, 500);
  };
  
  const handleSendCredentials = async (user: User) => {
    setIsSendingCredentialsFor(user.id);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
        title: '¡Enlace Enviado!',
        description: `Se ha enviado un correo para restablecer la contraseña a ${user.email}.`,
        variant: 'success'
    });
    setIsSendingCredentialsFor(null);
  }

  const tableColumns = useMemo(() => columns({
    onEdit: handleEditUser,
    onDelete: handleDeleteUser,
    onViewDetails: handleViewDetails,
    onSendCredentials: handleSendCredentials,
    isSendingCredentialsFor,
    isDeletingId,
  }), [isSendingCredentialsFor, isDeletingId, handleEditUser, handleDeleteUser]);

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
    enableRowSelection: (row) => !row.original.is_deleted,
    state: {
      sorting,
      rowSelection,
      columnFilters,
      columnVisibility,
      globalFilter: searchTerm,
    },
    onGlobalFilterChange: setSearchTerm,
  });

  const handleBulkDelete = async () => {
    setIsDeleting(true);
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map(row => row.original.id);
    
    setTimeout(() => {
        selectedIds.forEach(id => {
            const index = allUsers.findIndex(u => u.id === id);
            if(index > -1) (allUsers[index] as any).is_deleted = true;
        });
        toast({ title: '¡Usuarios Eliminados!', description: 'Los usuarios seleccionados han sido marcados como eliminados.', variant: 'success' });
        table.resetRowSelection();
        loadUsers();
        setIsDeleting(false);
    }, 800);
  };


  const handleSaveUser = async (userData: any) => {
    setIsSaving(true);
    setTimeout(() => {
        const isEditing = !!selectedUser;
        if (isEditing) {
            const index = allUsers.findIndex(u => u.id === selectedUser.id);
            if (index > -1) allUsers[index] = { ...allUsers[index], ...userData };
        } else {
            const newId = Math.max(...allUsers.map(u => u.id)) + 1;
            allUsers.push({ ...userData, id: newId, is_deleted: false, created_at: new Date().toISOString() });
        }

        toast({
          title: isEditing ? '¡Usuario Actualizado!' : '¡Usuario Creado!',
          variant: 'success'
        });
        
        setIsFormOpen(false);
        setSelectedUser(null);
        loadUsers();
        setIsSaving(false);
    }, 600);
  };
  
  if (isLoading && users.length === 0) {
    return (
      <div className="flex-1 space-y-8 p-6 md:p-10 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-4xl font-bold font-headline tracking-tight text-slate-900 dark:text-white">Usuarios</h2>
            <div className="flex items-center space-x-2">
                <Button disabled className="rounded-2xl h-11 px-6 font-bold shadow-lg shadow-primary/20"><PlusCircle className="mr-2 h-4 w-4" />Crear Usuario</Button>
            </div>
        </div>
        <DataTableSkeleton columnCount={5} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-8 p-6 md:p-10 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-4 md:space-y-0">
        <h2 className="text-4xl font-bold font-headline tracking-tight text-slate-900 dark:text-white">Usuarios</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={handleAddUser} className="rounded-2xl h-11 px-6 font-bold shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white transition-all transform hover:-translate-y-1">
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
      {selectedUser && (
        <CustomerDetailModal
            isOpen={isDetailModalOpen}
            onOpenChange={setIsDetailModalOpen}
            user={selectedUser}
        />
      )}
      
      <DataTable 
        table={table} 
        columns={tableColumns} 
        data={users} 
        isLoading={isLoading} 
        toolbar={
          <div className="flex items-center justify-between">
            <DataTableToolbar 
                table={table}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
            />
            {table.getFilteredSelectedRowModel().rows.length > 0 && (
              <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="h-8 rounded-xl px-4 font-bold shadow-lg shadow-destructive/10 bg-destructive hover:bg-destructive/90 transition-all transform hover:-translate-y-0.5 ml-2">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Eliminar ({table.getFilteredSelectedRowModel().rows.length})
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-[2.5rem] border-none shadow-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-headline text-2xl">¿Estás seguro?</AlertDialogTitle>
                      <AlertDialogDescription className="text-sm leading-relaxed">
                        Esta acción eliminará de la vista a {table.getFilteredSelectedRowModel().rows.length} usuarios.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2">
                      <AlertDialogCancel className="rounded-2xl h-12 border-none bg-muted font-bold text-foreground">Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive hover:bg-destructive/90 rounded-2xl h-12 font-bold shadow-lg shadow-destructive/20"
                        onClick={handleBulkDelete}
                        disabled={isDeleting}
                      >
                        {isDeleting ? "Eliminando..." : "Sí, eliminar"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
            )}
          </div>
        }
      />
    </div>
  );
}
