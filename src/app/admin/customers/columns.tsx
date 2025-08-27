
"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Send, Loader2, Gem, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from "@/components/ui/badge"
import React from 'react';
import type { User } from '@/lib/definitions';


type ColumnsProps = {
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
  onViewDetails: (user: User) => void;
  onSendCredentials: (user: User) => void;
  isSendingCredentialsFor: number | null;
  isDeletingId: number | null;
}

const CustomerActionsCell = ({ row, onEdit, onDelete, onViewDetails, onSendCredentials, isSendingCredentialsFor, isDeletingId }: { row: any } & Omit<ColumnsProps, 'onViewDetails'> & { onViewDetails: (user: User) => void; }) => {
    const user = row.original as User;
    const { toast } = useToast();
    const isSending = isSendingCredentialsFor === user.id;
    const isDeleting = isDeletingId === user.id;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0" disabled={isDeleting}>
                <span className="sr-only">Open menu</span>
                 {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
             <DropdownMenuItem onSelect={() => onViewDetails(user)}>
                <Eye className="mr-2 h-4 w-4" />
                Ver Detalle
            </DropdownMenuItem>
            <DropdownMenuItem 
                onSelect={() => onEdit(user)} 
                disabled={user.is_deleted}>
                Editar
            </DropdownMenuItem>
                <DropdownMenuItem
                onSelect={() => {
                navigator.clipboard.writeText(user.email);
                toast({ title: "¡Correo copiado al portapapeles!" });
                }}
            >
                Copiar Email
            </DropdownMenuItem>
                <DropdownMenuItem 
                onSelect={() => onSendCredentials(user)} 
                disabled={user.is_deleted || isSending}>
                {isSending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Send className="mr-2 h-4 w-4" />
                )}
                {isSending ? 'Enviando...' : 'Enviar Credenciales'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
                <AlertDialog>
                <AlertDialogTrigger asChild>
                    <DropdownMenuItem
                    className="text-destructive focus:bg-destructive/90 focus:text-destructive-foreground"
                    onSelect={(e) => e.preventDefault()}
                        disabled={user.is_deleted}
                    >
                    Eliminar
                    </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>
                        ¿Estás seguro de que quieres eliminar este usuario?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta acción no se puede deshacer. El usuario{' '}
                        <span className="font-medium">{user.name}</span>{' '}
                        será eliminado permanentemente.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-destructive hover:bg-destructive/90"
                        onClick={() => onDelete(user.id)}
                    >
                        Sí, eliminar
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export const columns = ({ onEdit, onDelete, onViewDetails, onSendCredentials, isSendingCredentialsFor, isDeletingId }: ColumnsProps): ColumnDef<User>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        disabled={row.original.is_deleted}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nombre
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "phone",
    header: "Teléfono",
    cell: ({ row }) => row.getValue("phone") || 'N/A'
  },
  {
    accessorKey: "loyalty_points",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Puntos
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
        const points = row.getValue("loyalty_points") as number;
        return (
            <div className="flex items-center justify-center gap-1 font-semibold">
                <Gem className="h-4 w-4 text-blue-400" />
                {points}
            </div>
        )
    }
  },
  {
    accessorKey: "role",
    header: "Rol",
     cell: ({ row }) => {
      const role = row.getValue("role") as string
      return <span className="capitalize">{role}</span>
    },
     filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
    },
  },
  {
    accessorKey: "is_deleted",
    header: "Estado",
    cell: ({ row }) => {
      const isDeleted = row.getValue("is_deleted") as boolean;
      return (
        <Badge variant={isDeleted ? "destructive" : "success"}>
          {isDeleted ? "Eliminado" : "Activo"}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
        const isDeleted = row.getValue(id) as boolean;
        if (value === 'all') return true;
        if (value === 'deleted') return isDeleted;
        return !isDeleted;
    }
  },
  {
    id: "actions",
    cell: ({ row }) => <CustomerActionsCell 
        row={row} 
        onEdit={onEdit} 
        onDelete={onDelete} 
        onViewDetails={onViewDetails}
        onSendCredentials={onSendCredentials} 
        isSendingCredentialsFor={isSendingCredentialsFor} 
        isDeletingId={isDeletingId}
    />,
  },
]
