
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { PeakDate } from '@/lib/definitions';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

type ColumnsProps = {
  onEdit: (peakDate: PeakDate) => void;
  onDelete: (id: number) => void;
  isDeletingId: number | null;
};

export const columns = ({ onEdit, onDelete, isDeletingId }: ColumnsProps): ColumnDef<PeakDate>[] => [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
        Nombre
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: 'peak_date',
    header: 'Fecha',
    cell: ({ row }) => {
      const dateValue = row.getValue('peak_date');
      if (!dateValue || typeof dateValue !== 'string') {
        return '-';
      }
      // La fecha viene como 'YYYY-MM-DD'. Para evitar problemas de zona horaria
      // que pueden causar que se muestre el día anterior, la dividimos y
      // creamos un nuevo objeto Date con los componentes explícitos.
      const parts = dateValue.split('-');
      if (parts.length !== 3) {
        return <div className="font-mono">{dateValue}</div>;
      }
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]);
      const day = parseInt(parts[2]);

      const date = new Date(year, month - 1, day);
      
      // Verificamos si la fecha resultante es válida antes de formatear
      if (isNaN(date.getTime())) {
          return <div className="font-mono text-destructive">Fecha inválida</div>;
      }

      return format(date, 'PPP', { locale: es });
    },
  },
  {
    accessorKey: 'is_coupon_restricted',
    header: 'Cupones Restringidos',
    cell: ({ row }) => {
      const isRestricted = row.getValue('is_coupon_restricted') as boolean;
      return (
        <Badge variant={isRestricted ? 'destructive' : 'secondary'}>
          {isRestricted ? (
            <XCircle className="mr-2 h-4 w-4" />
          ) : (
            <CheckCircle className="mr-2 h-4 w-4" />
          )}
          {isRestricted ? 'Sí' : 'No'}
        </Badge>
      );
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const peakDate = row.original;
      const isDeleting = isDeletingId === peakDate.id;

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" disabled={isDeleting}>
                <span className="sr-only">Abrir menú</span>
                {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => onEdit(peakDate)}>Editar</DropdownMenuItem>
              <DropdownMenuSeparator />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem className="text-destructive focus:bg-destructive/90 focus:text-destructive-foreground" onSelect={(e) => e.preventDefault()}>
                    Eliminar
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro de que quieres eliminar esta fecha?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. La fecha pico <span className="font-medium">{peakDate.name}</span> será eliminada permanentemente.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => onDelete(peakDate.id)}>
                      Sí, eliminar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
];
