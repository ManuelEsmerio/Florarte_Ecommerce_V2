'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User } from '@/lib/definitions';
import React from 'react';
import { CustomerActionsCell } from '@/components/admin/customers/CustomerActionsCell';

export type ColumnsProps = {
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
  onViewDetails: (user: User) => void;
  onSendCredentials: (user: User) => void;
  isSendingCredentialsFor: number | null;
  isDeletingId: number | null;
};

export const columns = ({
  onEdit,
  onDelete,
  onViewDetails,
  onSendCredentials,
  isSendingCredentialsFor,
  isDeletingId,
}: ColumnsProps): ColumnDef<User>[] => [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Nombre
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="font-medium">{row.getValue('name')}</div>,
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'role',
    header: 'Rol',
    cell: ({ row }) => {
      const role = row.getValue('role') as string;
      return <Badge variant="secondary" className="capitalize">{role}</Badge>;
    },
    filterFn: (row, id, value) => {
        if (!value || value.length === 0) return true;
        return value.includes(row.getValue(id));
    }
  },
  {
    accessorKey: 'loyalty_points',
    header: 'Puntos',
    cell: ({ row }) => <div className="text-center font-mono">{row.getValue('loyalty_points')}</div>,
  },
  {
    accessorKey: 'is_deleted',
    header: 'Estado',
    cell: ({ row }) => {
      const isDeleted = row.getValue('is_deleted') as boolean;
      return (
        <Badge variant={isDeleted ? 'destructive' : 'success'}>
          {isDeleted ? 'Inactivo' : 'Activo'}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
        if (value === 'all') return true;
        const isDeleted = row.getValue(id) as boolean;
        return value === 'deleted' ? isDeleted : !isDeleted;
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <CustomerActionsCell
        row={row}
        onEdit={onEdit}
        onDelete={onDelete}
        onViewDetails={onViewDetails}
        onSendCredentials={onSendCredentials}
        isSendingCredentialsFor={isSendingCredentialsFor}
        isDeletingId={isDeletingId}
      />
    ),
  },
];
