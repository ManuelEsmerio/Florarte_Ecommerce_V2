
// src/app/admin/customers/columns.tsx
"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import type { User } from '@/lib/definitions';
import { CustomerActionsCell } from "@/components/admin/customers/CustomerActionsCell";
import { cn } from "@/lib/utils";

export type ColumnsProps = {
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
  onViewDetails: (user: User) => void;
  onSendCredentials: (user: User) => void;
  isSendingCredentialsFor: number | null;
  isDeletingId: number | null;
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
          className="text-primary font-bold hover:bg-transparent"
        >
          Usuario
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
        const user = row.original;
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        return (
            <div className="flex items-center gap-3">
                <div className="size-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs border border-primary/10">
                    {initials}
                </div>
                <span className="font-bold text-foreground">{user.name}</span>
            </div>
        )
    }
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <span className="text-muted-foreground font-medium">{row.getValue("email")}</span>
  },
  {
    accessorKey: "loyalty_points",
    header: ({ column }) => (
      <div className="text-center">
        <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent font-bold text-primary"
        >
            Puntos
            <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => {
        const points = row.getValue("loyalty_points") as number;
        return (
            <div className="flex items-center justify-center">
                <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-black tracking-tight shadow-sm">
                    {points.toLocaleString()} pts
                </span>
            </div>
        )
    }
  },
  {
    accessorKey: "role",
    header: "Rol",
     cell: ({ row }) => {
      const role = row.getValue("role") as string
      if (role === 'admin') {
          return (
            <span className="flex items-center gap-1.5 text-primary text-xs font-bold uppercase tracking-widest">
                <Star className="w-3.5 h-3.5 fill-primary" /> Premium
            </span>
          )
      }
      return <span className="capitalize font-medium text-muted-foreground">{role}</span>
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
        <div className="flex items-center gap-2">
            <span className={cn(
                "size-2 rounded-full",
                isDeleted ? "bg-slate-400" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
            )} />
            <span className={cn(
                "text-sm font-bold",
                isDeleted ? "text-slate-400" : "text-emerald-500"
            )}>
                {isDeleted ? "Inactivo" : "Activo"}
            </span>
        </div>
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
    header: () => <div className="text-right pr-4">Acciones</div>,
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
