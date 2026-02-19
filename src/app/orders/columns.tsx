
// src/app/orders/columns.tsx
'use client';

import { ColumnDef } from '@tanstack/react-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Order, OrderStatus } from '@/lib/definitions';
import Link from 'next/link';
import { CheckCircle, Package, PhoneCall, Truck, ArrowUpDown, XCircle, Ban, Star, MessageSquarePlus, Clock, CreditCard, Gift, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Testimonial } from '@/lib/definitions';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { formatTimeSlotForUI } from '@/lib/utils';


const getStatusVariant = (status: OrderStatus): 'default' | 'destructive' | 'secondary' | 'success' => {
  switch (status) {
    case 'completado':
      return 'success';
    case 'en_reparto':
      return 'default';
    case 'cancelado':
      return 'destructive';
    default:
      return 'secondary';
  }
};


const statusIcons: { [key in OrderStatus]: React.ReactNode } = {
    'pendiente': <Clock className="mr-2 h-4 w-4" />,
    'completado': <CheckCircle className="mr-2 h-4 w-4" />,
    'en_reparto': <Truck className="mr-2 h-4 w-4" />,
    'procesando': <Package className="mr-2 h-4 w-4" />,
    'cancelado': <XCircle className="mr-2 h-4 w-4" />,
};

const statusTranslations: { [key in OrderStatus]: string } = {
    'pendiente': 'Pendiente',
    'procesando': 'En Proceso',
    'en_reparto': 'En Reparto',
    'completado': 'Completado',
    'cancelado': 'Cancelado',
}

const formatCurrency = (amount: number | undefined) => {
    if (amount === undefined) return 'N/A';
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
};


const ReviewForm = ({ orderId, onReviewSubmit, onCancel, existingReview }: { orderId: number, onReviewSubmit: () => void, onCancel: () => void, existingReview?: Testimonial | null }) => {
    const { toast } = useToast();
    const { apiFetch } = useAuth();
    const [rating, setRating] = useState(existingReview?.rating || 0);
    const [comment, setComment] = useState(existingReview?.comment || '');
    const [hoverRating, setHoverRating] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const isEditing = !!existingReview?.id;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            toast({ title: "Calificación requerida", description: "Por favor, selecciona de 1 a 5 estrellas.", variant: "destructive"});
            return;
        }
        if (comment.length < 10) {
            toast({ title: "Comentario muy corto", description: "Por favor, escribe un poco más sobre tu experiencia.", variant: "destructive"});
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await apiFetch('/api/testimonials', {
                method: 'POST',
                body: JSON.stringify({
                    orderId: orderId,
                    rating: rating,
                    comment: comment,
                }),
            });

            const result = await handleApiResponse(response);

            toast({ title: isEditing ? '¡Reseña Actualizada!' : '¡Reseña Enviada!', description: result.message });
            onReviewSubmit();
        } catch (error: any) {
            toast({ title: "Error al enviar reseña", description: error.message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
         <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div>
                <label className="font-semibold text-foreground">Tu calificación</label>
                <div className="flex items-center mt-2" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className="h-8 w-8 cursor-pointer transition-colors"
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => setRating(star)}
                        fill={(hoverRating >= star || rating >= star) ? '#facc15' : 'none'}
                        stroke={(hoverRating >= star || rating >= star) ? '#facc15' : 'currentColor'}
                    />
                    ))}
                </div>
            </div>
             <div>
                <label htmlFor="comment" className="font-semibold text-foreground">Tu comentario</label>
                <Textarea
                    id="comment"
                    placeholder="Cuéntanos sobre tu experiencia con el producto y nuestro servicio..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="mt-2"
                    rows={4}
                />
            </div>
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
                <Button type="submit" loading={isSubmitting}>Enviar Reseña</Button>
            </DialogFooter>
        </form>
    );
}

const DialogCell = ({ row, trigger, onDataChange }: { row: Order, trigger: React.ReactNode, onDataChange: () => void }) => {
    const { toast } = useToast();
    const { apiFetch } = useAuth();
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancellationInfo, setCancellationInfo] = useState<{canCancel: boolean, message: string}>({canCancel: false, message: ''});
    const [view, setView] = useState<'details' | 'review'>('details');

     const fetchCancellationInfo = useCallback(async () => {
        try {
            const res = await apiFetch(`/api/orders/${row.id}/cancellation-info`);
            const data = await handleApiResponse(res);
            setCancellationInfo(data);
        } catch (error: any) {
            console.error("Failed to fetch cancellation info:", error.message);
        }
    }, [apiFetch, row.id]);

    const handleCancelOrder = async () => {
        setIsCancelling(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        toast({ title: 'Pedido Cancelado', description: 'Tu pedido ha sido cancelado exitosamente (simulación).' });
        onDataChange();
        setIsCancelling(false);
    };
    
    const onReviewSubmit = () => {
        setView('details');
        onDataChange();
    }
    
    return (
        <Dialog onOpenChange={(open) => {
            if (open) fetchCancellationInfo();
            else setTimeout(() => setView('details'), 300); // Delay view reset
        }}>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className='font-headline text-2xl'>
                        {view === 'review' ? (row.testimonial ? 'Editar Reseña' : 'Califica tu Pedido') : `Detalles del Pedido: ORD${String(row.id).padStart(4, '0')}`}
                    </DialogTitle>
                </DialogHeader>
                <div className="max-h-[70vh] overflow-y-auto pr-2">
                    {view === 'review' ? (
                        <ReviewForm orderId={row.id} onReviewSubmit={onReviewSubmit} onCancel={() => setView('details')} existingReview={row.testimonial} />
                    ) : (
                        <>
                        <div className="space-y-4 py-4">
                            <Tabs defaultValue="products" className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="products">Productos</TabsTrigger>
                                    <TabsTrigger value="shipping">Envío y Pago</TabsTrigger>
                                </TabsList>
                                <TabsContent value="products">
                                    <div className='space-y-4 mt-4'>
                                        <div>
                                            <h4 className="font-semibold mb-2">Artículos</h4>
                                            <ul className='space-y-2'>
                                                {row.items?.map((item, index) => (
                                                    <li key={index} className='flex items-center justify-between'>
                                                        <div className='flex items-center gap-4'>
                                                            <Image src={item.image || '/placehold.webp'} alt={item.product_name || 'Producto'} width={50} height={50} className='rounded-md' />
                                                            <div>
                                                                <p className='font-medium'>{item.product_name}</p>
                                                                <p className='text-sm text-muted-foreground'>Cantidad: {item.quantity}</p>
                                                            </div>
                                                        </div>
                                                        <p className='font-medium'>{formatCurrency(item.price * item.quantity)}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h4 className="font-semibold mb-2">Dedicatoria</h4>
                                            <p className="text-sm text-muted-foreground italic">"{row.dedication || 'No se incluyó dedicatoria.'}"</p>
                                            <p className="text-sm text-muted-foreground mt-1">Firma: <strong>{row.is_anonymous ? 'Anónimo' : (row.signature || 'No especificada')}</strong></p>
                                        </div>
                                    </div>
                                </TabsContent>
                                <TabsContent value="shipping">
                                    <div className='space-y-4 mt-4'>
                                        <div>
                                            <h4 className="font-semibold">Información de Entrega</h4>
                                            <div className='text-sm text-muted-foreground mt-2'>
                                                <p><strong>Fecha:</strong> {new Date(row.delivery_date).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                                <p><strong>Horario:</strong> {formatTimeSlotForUI(row.delivery_time_slot)}</p>
                                                <p><strong>Dirección:</strong> {row.shippingAddress}</p>
                                                <div className="flex items-center">
                                                    <strong>Estado:</strong>
                                                    <Badge variant={getStatusVariant(row.status)} className="ml-2 capitalize">
                                                        {statusIcons[row.status]}
                                                        {statusTranslations[row.status]}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h4 className="font-semibold">Resumen de Pago</h4>
                                            <div className="space-y-1 text-sm mt-2">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Subtotal:</span>
                                                    <span>{formatCurrency(row.subtotal)}</span>
                                                </div>
                                                {row.coupon_discount ? (
                                                    <div className="flex justify-between text-green-600">
                                                        <span className="text-muted-foreground">Descuento ({row.couponCode}):</span>
                                                        <span>-{formatCurrency(row.coupon_discount)}</span>
                                                    </div>
                                                ): null}
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Envío:</span>
                                                    <span>{formatCurrency(row.shipping_cost)}</span>
                                                </div>
                                                <Separator className="my-2"/>
                                                <div className="flex justify-between font-bold text-base">
                                                    <span>Total:</span>
                                                    <span>{formatCurrency(row.total)}</span>
                                                </div>
                                                <div className="flex justify-between text-xs text-muted-foreground">
                                                    <span className='flex items-center gap-1'><CreditCard className='w-3 h-3'/>Método de pago:</span>
                                                    <span>Tarjeta de crédito (simulado)</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>
                        <DialogFooter className="sm:justify-between gap-2 flex-col sm:flex-row">
                            <div className='flex gap-2'>
                                {row.status === 'completado' && !row.testimonial && (
                                    <Button variant="outline" onClick={() => setView('review')}>
                                        <Star className="mr-2 h-4 w-4" />
                                        Dejar una Reseña
                                    </Button>
                                )}
                                {row.testimonial?.status === 'pending' && (
                                     <Button variant="outline" onClick={() => setView('review')}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Editar Reseña
                                    </Button>
                                )}
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                    <Button variant="destructive" disabled={!cancellationInfo.canCancel}>
                                            <Ban className="mr-2 h-4 w-4" />
                                            Cancelar Pedido
                                    </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                {cancellationInfo.message}
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Volver</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleCancelOrder} className="bg-destructive hover:bg-destructive/90" loading={isCancelling}>
                                                Sí, cancelar pedido
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                            
                            <Button variant="secondary" asChild>
                                <Link href="/customer-service">
                                    <PhoneCall className="mr-2 h-4 w-4" />
                                    Contactar a Soporte
                                </Link>
                            </Button>
                        </DialogFooter>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
};

const testimonialStatusStyles: { [key in Testimonial['status']]: string } = {
  approved: 'border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400',
  rejected: 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400',
  pending: 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400',
};
const testimonialStatusIcons: { [key in Testimonial['status']]: React.ReactNode } = {
  approved: <CheckCircle className="mr-1.5 h-3 w-3" />,
  rejected: <XCircle className="mr-1.5 h-3 w-3" />,
  pending: <Clock className="mr-1.5 h-3 w-3" />,
};

const testimonialStatusTranslations: { [key in Testimonial['status']]: string } = {
    'approved': 'Aprobada',
    'rejected': 'Rechazada',
    'pending': 'Pendiente',
}

export const columns = ({ onDataChange }: { onDataChange: () => void }): ColumnDef<Order>[] => [
  {
    accessorKey: 'id',
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="px-0 hover:bg-transparent"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        ID
        <ArrowUpDown className="ml-1 h-3 w-3" />
      </Button>
    ),
    cell: ({ row }) => {
       const trigger = <div className="font-bold cursor-pointer text-primary">#{String(row.original.id).padStart(4, '0')}</div>;
       return <DialogCell row={row.original} trigger={trigger} onDataChange={onDataChange} />;
    }
  },
  {
    accessorKey: 'delivery_date',
    header: 'Entrega',
     cell: ({ row }) => {
        const date = new Date(row.original.delivery_date);
        const trigger = <div className="cursor-pointer font-medium">{date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}</div>;
        return <DialogCell row={row.original} trigger={trigger} onDataChange={onDataChange} />;
     }
  },
  {
    accessorKey: 'total',
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => {
      const amount = parseFloat(String(row.getValue('total')));
      const formatted = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
      const trigger = <div className="text-right font-bold cursor-pointer">{formatted}</div>;
      return <DialogCell row={row.original} trigger={trigger} onDataChange={onDataChange} />;
    },
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as OrderStatus;
      const trigger = (
        <Badge
            variant={getStatusVariant(status)}
            className="capitalize text-[10px] px-2 py-0 h-5"
        >
            <span className="hidden sm:inline-block mr-1">{statusIcons[status]}</span>
            {statusTranslations[status]}
        </Badge>
      );
       const cellContent = <div className="cursor-pointer">{trigger}</div>;
       return <DialogCell row={row.original} trigger={cellContent} onDataChange={onDataChange} />;
    },
     filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    id: 'review',
    header: () => <div className="text-center hidden md:block">Reseña</div>,
    cell: ({ row }) => {
      const order = row.original;
      if (order.status !== 'completado') {
          return null;
      }

      const reviewButton = order.testimonial?.status === 'pending' ? (
          <Button variant="outline" size="sm" className="h-7 text-[10px] px-2">
            <Edit className="mr-1 h-3 w-3" />
            Editar
          </Button>
      ) : (
          <Button variant="outline" size="sm" className="h-7 text-[10px] px-2">
            <Star className="mr-1 h-3 w-3" />
            Calificar
          </Button>
      );

      if (order.testimonial) {
        if(order.testimonial.status === 'pending') {
            return <div className="hidden md:block"><DialogCell row={order} trigger={reviewButton} onDataChange={onDataChange} /></div>;
        }
        const status = order.testimonial.status;
        const trigger = (
            <Badge variant="outline" className={`capitalize font-medium text-[9px] h-5 ${testimonialStatusStyles[status]}`}>
                {testimonialStatusTranslations[status]}
            </Badge>
        );
        return <div className="hidden md:block text-center"><DialogCell row={order} trigger={<div className="cursor-pointer">{trigger}</div>} onDataChange={onDataChange} /></div>;
      }
      
      return <div className="hidden md:block text-center"><DialogCell row={order} trigger={reviewButton} onDataChange={onDataChange} /></div>;
    }
  },
];
