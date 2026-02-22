
// src/components/admin/customers/CustomerActionsCell.tsx
'use client';

import { MoreVertical, Loader2, Send, Eye, Edit2, Key, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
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
import type { User } from '@/lib/definitions';
import type { ColumnsProps } from '@/app/admin/customers/columns';
import { cn } from '@/lib/utils';

export const CustomerActionsCell = ({
  row,
  onEdit,
  onDelete,
  onViewDetails,
  onSendCredentials,
  isSendingCredentialsFor,
  isDeletingId,
}: { row: any } & ColumnsProps) => {
  const user = row.original as User;
  const { toast } = useToast();
  const isSending = isSendingCredentialsFor === user.id;
  const isDeleting = isDeletingId === user.id;

  const MenuItem = ({ icon: Icon, label, onClick, variant = 'default', disabled = false }: any) => (
    <DropdownMenuItem
      onSelect={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      disabled={disabled}
      className={cn(
        "menu-item-hover w-full px-4 py-3 flex items-center gap-3 transition-all relative cursor-pointer group/item rounded-none",
        variant === 'destructive' ? "hover:bg-destructive/10" : "hover:bg-white/5"
      )}
    >
      <div className={cn(
          "indicator absolute left-0 w-1 h-0 opacity-0 rounded-r-full transition-all duration-300",
          variant === 'destructive' ? "bg-destructive" : "bg-primary"
      )} />
      <Icon className={cn(
          "w-4 h-4 transition-colors",
          variant === 'destructive' ? "text-destructive/60 group-hover/item:text-destructive" : "text-slate-400 group-hover/item:text-primary"
      )} />
      <span className={cn(
          "text-sm font-medium transition-colors",
          variant === 'destructive' ? "text-destructive/80 group-hover/item:text-destructive" : "text-slate-300 group-hover/item:text-white"
      )}>
        {label}
      </span>
    </DropdownMenuItem>
  );

  return (
    <div className="text-right relative">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 rounded-xl bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all shadow-sm" 
            disabled={isDeleting}
          >
            <span className="sr-only">Abrir menú</span>
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MoreVertical className="h-5 w-5" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="end" 
          className="w-64 glass-menu rounded-2xl overflow-hidden py-2 border-none shadow-2xl animate-in fade-in zoom-in duration-200 origin-top-right p-0"
        >
          <MenuItem 
            icon={Eye} 
            label="Ver Detalles" 
            onClick={() => onViewDetails(user)} 
          />
          <MenuItem 
            icon={Edit2} 
            label="Editar Registro" 
            onClick={() => onEdit(user)} 
            disabled={user.is_deleted} 
          />
          <MenuItem 
            icon={Key} 
            label={isSending ? "Enviando..." : "Restablecer Acceso"} 
            onClick={() => onSendCredentials(user)} 
            disabled={user.is_deleted || isSending}
          />
          
          <div className="my-1 border-t border-primary/10 mx-4" />
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <div className="w-full">
                <MenuItem 
                  icon={Trash2} 
                  label="Eliminar Usuario" 
                  variant="destructive"
                  disabled={user.is_deleted} 
                />
              </div>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[2.5rem] border-none shadow-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-headline text-2xl">
                  ¿Confirmar eliminación?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  Esta acción desactivará permanentemente a <span className="font-bold text-foreground">{user.name}</span>. No podrá volver a iniciar sesión.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="rounded-2xl h-12 border-none bg-muted font-bold">Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90 rounded-2xl h-12 font-bold shadow-lg shadow-destructive/20 text-white"
                  onClick={() => onDelete(user.id)}
                >
                  Sí, eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
