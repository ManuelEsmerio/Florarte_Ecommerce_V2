// src/app/admin/orders/columns.tsx
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown, Download, Send, User, Truck as DeliveryTruckIcon, Calendar as CalendarIcon, MessageSquare, AlertTriangle, PenSquare, Loader2, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
  DialogDescription,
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
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Order, OrderStatus } from '@/lib/definitions';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { GlobalIcon } from '@/components/icons/global-icon';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { User as DeliveryUser } from '@/lib/definitions';
import { getCancellationInfo } from '@/lib/business-logic/order-logic';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { formatTimeSlotForUI } from '@/lib/utils';
import { Isotype } from '@/components/icons/Isotype';
import { Alegreya_Sans } from 'next/font/google';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

const getStatusVariant = (status: OrderStatus): 'default' | 'destructive' | 'secondary' | 'success' => {
  switch (status) {
    case 'entregado':
      return 'success';
    case 'en_reparto':
      return 'default';
    case 'cancelado':
      return 'destructive';
    default:
      return 'secondary';
  }
};

const statusTranslations: { [key in OrderStatus]: string } = {
  pendiente: 'Pendiente',
  procesando: 'En Proceso',
  en_reparto: 'En Reparto',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

const availableTransitions: { [key in OrderStatus]?: OrderStatus[] } = {
  pendiente: ['procesando', 'cancelado'],
  procesando: ['en_reparto', 'cancelado'],
  en_reparto: ['entregado'],
};


const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return 'N/A';
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
}


type OrderColumnsProps = {
  onUpdateStatus: (orderId: number, status: OrderStatus, payload: { deliveryDriverId?: number, deliveryNotes?: string }) => Promise<void>;
  onCancelOrder: (orderId: number) => Promise<void>;
  onSendUpdate: (order: Order) => void;
  isSendingUpdateFor: number | null;
  deliveryDrivers: DeliveryUser[];
};

const OrderDetailsDialog = ({ orderId, trigger }: { orderId: number, trigger: React.ReactNode }) => {
    const { apiFetch } = useAuth();
    const { toast } = useToast();
    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

    const fetchOrderDetails = async () => {
        setIsLoading(true);
        try {
            const res = await apiFetch(`/api/admin/orders/${orderId}`);
            const data = await handleApiResponse(res);
            setOrder(data);
        } catch (error: any) {
            toast({ title: "Error", description: `No se pudieron cargar los detalles: ${error.message}`, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }
    

    const handleDownloadPdf = async () => {
        if (!order) return;
        setIsDownloadingPdf(true);
        try {
            const doc = new jsPDF();
            
            // --- Pre-fetch all images ---
            const imagePromises = (order.items || []).map(async (item) => {
                if (!item.image) return { id: item.product_id, data: '', format: 'UNKNOWN' };
                try {
                    const response = await fetch(item.image, {
                        crossOrigin: 'anonymous'
                    });
                    const blob = await response.blob();
                    const reader = new FileReader();
                    return new Promise<{ id: number; data: string; format: string }>((resolve, reject) => {
                        reader.onloadend = () => {
                            const dataUrl = reader.result as string;
                            const format = (blob.type.split('/')[1] || 'jpeg').toUpperCase();
                            resolve({ id: item.product_id, data: dataUrl, format });
                        };
                        reader.onerror = reject;
                        reader.readAsDataURL(blob);
                    });
                } catch (e) {
                    console.error(`Failed to fetch image for product ${item.product_id}:`, e);
                    return { id: item.product_id, data: '', format: 'UNKNOWN' };
                }
            });

            const imageResults = await Promise.all(imagePromises);
            const imageMap = new Map(imageResults.map(res => [res.id, res]));

            // --- Header ---
            doc.setFontSize(22).setFont('helvetica', 'bold').text(`Pedido ORD${String(order.id).padStart(4, '0')}`, 196, 22, { align: 'right' });
            doc.setFontSize(10).setFont('helvetica', 'normal').text(`Fecha: ${format(new Date(order.created_at), 'PPP', { locale: es })}`, 196, 28, { align: 'right' });
            
            doc.setLineWidth(0.5);
            doc.line(14, 40, 196, 40);

            let currentY = 50;

            // --- Customer and Shipping info ---
            doc.setFontSize(12).setFont('helvetica', 'bold').text("CLIENTE", 14, currentY);
            doc.setFontSize(12).setFont('helvetica', 'bold').text("ENVIAR A", 110, currentY);
            doc.setLineWidth(0.2);
            doc.line(14, currentY + 2, 50, currentY + 2);
            doc.line(110, currentY + 2, 145, currentY + 2);

            currentY += 8;
            doc.setFontSize(10).setFont('helvetica', 'normal');
            doc.text(`${order.customerName}`, 14, currentY);
            currentY += 6;
            doc.text(`${order.customerEmail}`, 14, currentY);
             if(order.customerPhone) {
                currentY += 6;
                doc.text(`Tel: ${order.customerPhone}`, 14, currentY);
            }
            
            const shippingAddressLines = doc.splitTextToSize(order.shippingAddress || '', 86);
            doc.text(shippingAddressLines, 110, currentY - (order.customerPhone ? 12: 6));
            
            currentY += shippingAddressLines.length > 1 ? (shippingAddressLines.length - 1) * 6 : 6;
            currentY += 10;
            
            // --- Delivery Details ---
            doc.setFontSize(12).setFont('helvetica', 'bold').text("DETALLES DE ENTREGA", 14, currentY);
            doc.line(14, currentY + 2, 70, currentY + 2);
            currentY += 8;
            
            doc.setFontSize(10).setFont('helvetica', 'bold').text("Fecha y Hora:", 14, currentY);
            doc.setFont('helvetica', 'normal').text(`${format(new Date(order.delivery_date), 'PPP', { locale: es })} a las ${formatTimeSlotForUI(order.delivery_time_slot)}`, 45, currentY);
            currentY += 6;

            doc.setFont('helvetica', 'bold').text("Firma:", 14, currentY);
            doc.setFont('helvetica', 'normal').text(order.is_anonymous ? 'Anónimo' : (order.signature || 'N/A'), 45, currentY);
            currentY += 6;

            doc.setFont('helvetica', 'bold').text("Dedicatoria:", 14, currentY);
            currentY += 6;
            const dedicationLines = doc.splitTextToSize(order.dedication || 'N/A', 182);
            doc.setFont('helvetica', 'normal').text(dedicationLines, 14, currentY);
            currentY += dedicationLines.length * 6 + 4;
            
            // --- Items Table ---
            const tableBody = (order.items || []).map(item => [
                item.name,
                item.quantity,
                formatCurrency(item.price),
                formatCurrency(item.price * item.quantity),
                item.product_id
            ]);

            doc.autoTable({
              startY: currentY,
              head: [['Artículo', 'Cant.', 'Precio Unit.', 'Subtotal', 'Imagen']],
              body: tableBody,
              theme: 'striped',
              headStyles: { fillColor: [244, 114, 182] },
              columnStyles: { 
                  0: { cellWidth: 65, valign: 'middle' }, 
                  1: { cellWidth: 15, halign: 'center', valign: 'middle' }, 
                  2: { cellWidth: 'auto', halign: 'right', valign: 'middle' }, 
                  3: { cellWidth: 'auto', halign: 'right', valign: 'middle' }, 
                  4: { cellWidth: 20, halign: 'center', valign: 'middle' } 
              },
              didDrawCell: (data: any) => {
                if (data.column.index === 4 && data.cell.raw) {
                    const productId = data.cell.raw as number;
                    const img = imageMap.get(productId);
                    if (img && img.data && img.format !== 'UNKNOWN') {
                        try {
                            const imgProps = doc.getImageProperties(img.data);
                            const imgWidth = 15;
                            const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
                            const x = data.cell.x + (data.cell.width - imgWidth) / 2;
                            const y = data.cell.y + (data.cell.height - imgHeight) / 2;
                            doc.addImage(img.data, img.format, x, y, imgWidth, imgHeight);
                        } catch (e) {
                            console.error(`Error adding image to PDF for product ID ${productId}:`, e);
                        }
                    }
                }
              },
              rowPageBreak: 'auto',
              bodyStyles: { minCellHeight: 20 },
            });

            currentY = (doc as any).lastAutoTable.finalY;

            // --- Totals ---
            let totalsY = currentY + 10;
            doc.setFontSize(10).setFont('helvetica', 'normal');
            doc.text(`Subtotal:`, 140, totalsY, { align: 'right' });
            doc.text(`${formatCurrency(order.subtotal)}`, 196, totalsY, { align: 'right' });
            
            if (order.coupon_discount && order.coupon_discount > 0) {
                totalsY += 7;
                doc.setFontSize(10).setFont('helvetica', 'bold').setTextColor(40, 167, 69);
                doc.text(`Descuento:`, 140, totalsY, { align: 'right' });
                doc.text(`-${formatCurrency(order.coupon_discount)}`, 196, totalsY, { align: 'right' });
                doc.setTextColor(0, 0, 0);
            }

            totalsY += 7;
            doc.setFontSize(10).setFont('helvetica', 'normal');
            doc.text(`Envío:`, 140, totalsY, { align: 'right' });
            doc.text(`${formatCurrency(order.shipping_cost || 0)}`, 196, totalsY, { align: 'right' });
            
            doc.setLineWidth(0.2);
            doc.line(140, totalsY + 3, 196, totalsY + 3);

            totalsY += 10;
            doc.setFontSize(14).setFont('helvetica', 'bold');
            doc.text(`Total:`, 140, totalsY, { align: 'right' });
            doc.text(`${formatCurrency(order.total)}`, 196, totalsY, { align: 'right' });

            currentY = totalsY + 10;

            // --- Delivery Info (if available) ---
            if (order.deliveryDriverName || order.delivery_notes || order.delivered_at) {
                currentY += 4;
                doc.setFontSize(12).setFont('helvetica', 'bold').text("INFORMACIÓN DE REPARTO", 14, currentY);
                doc.line(14, currentY + 2, 75, currentY + 2);
                currentY += 8;
                doc.setFontSize(10).setFont('helvetica', 'normal');
                if (order.deliveryDriverName) {
                    doc.setFont('helvetica', 'bold').text("Repartidor:", 14, currentY);
                    doc.setFont('helvetica', 'normal').text(order.deliveryDriverName, 45, currentY);
                    currentY += 6;
                }
                 if (order.delivered_at) {
                    doc.setFont('helvetica', 'bold').text("Entregado:", 14, currentY);
                    doc.setFont('helvetica', 'normal').text(format(new Date(order.delivered_at), 'Pp', { locale: es }), 45, currentY);
                    currentY += 6;
                }
                 if (order.delivery_notes) {
                    doc.setFont('helvetica', 'bold').text("Notas:", 14, currentY);
                    const notesLines = doc.splitTextToSize(order.delivery_notes, 150);
                    doc.setFont('helvetica', 'normal').text(notesLines, 45, currentY);
                }
            }


            doc.save(`pedido_ORD${String(order.id).padStart(4, '0')}.pdf`);
            toast({ title: '¡Éxito!', description: 'El PDF del pedido se ha descargado.' });
        } catch (err) {
            console.error(err);
            toast({ title: 'Error', description: 'No se pudo generar el PDF.', variant: 'destructive'});
        } finally {
            setIsDownloadingPdf(false);
        }
      }
      

    return (
        <Dialog onOpenChange={(open) => open && fetchOrderDetails()}>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">
                        Detalles del Pedido: ORD${String(orderId).padStart(4, '0')}
                    </DialogTitle>
                </DialogHeader>
                {isLoading ? <LoadingSpinner /> : order ? (
                    <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-semibold mb-2">Detalles del Cliente</h4>
                                <p className="text-sm text-muted-foreground"><strong>Cliente:</strong> {order.customerName}</p>
                                <p className="text-sm text-muted-foreground"><strong>Email:</strong> {order.customerEmail}</p>
                                {order.customerPhone && <p className="text-sm text-muted-foreground"><strong>Teléfono:</strong> {order.customerPhone}</p>}
                                <p className="text-sm text-muted-foreground"><strong>Dirección:</strong> {order.shippingAddress}</p>
                            </div>
                             <div>
                                <h4 className="font-semibold mb-2">Detalles de Entrega</h4>
                                <p className="text-sm text-muted-foreground"><strong>Fecha:</strong> {format(parseISO(order.delivery_date), 'PPP', { locale: es })}</p>
                                <p className="text-sm text-muted-foreground"><strong>Horario:</strong> {formatTimeSlotForUI(order.delivery_time_slot)}</p>
                                <p className="text-sm text-muted-foreground"><strong>Dedicatoria:</strong> {order.dedication || 'N/A'}</p>
                                <p className="text-sm text-muted-foreground"><strong>Firma:</strong> {order.is_anonymous ? 'Anónimo' : (order.signature || 'N/A')}</p>
                            </div>
                        </div>

                        <Separator />
                        <div>
                            <h4 className="font-semibold mb-2">Artículos</h4>
                            <ul className="space-y-2">
                                {order.items?.map((item, i) => (
                                    <li key={i} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                                        <div className="flex items-center gap-4">
                                            <Image src={item.image || 'https://placehold.co/50x50.png'} alt={item.name} width={50} height={50} className="rounded-md" />
                                            <div>
                                                <p className="font-medium">{item.name}</p>
                                                <p className="text-sm text-muted-foreground">Cantidad: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <Separator />
                         <div className="space-y-2 text-right">
                            <p>Subtotal: <strong>{formatCurrency(order.subtotal)}</strong></p>
                            {order.coupon_discount && order.coupon_discount > 0 && <p className="text-green-600">Descuento: -{formatCurrency(order.coupon_discount)}</p>}
                            <p>Envío: <strong>{formatCurrency(order.shipping_cost || 0)}</strong></p>
                            <p className="font-bold text-xl">Total: <strong>{formatCurrency(order.total)}</strong></p>
                        </div>

                         {(order.deliveryDriverName || order.delivery_notes || order.delivered_at) && <Separator />}
                        
                        {(order.deliveryDriverName || order.delivery_notes || order.delivered_at) && (
                             <div>
                                <h4 className="font-semibold mb-2 text-primary">Información del Reparto</h4>
                                <div className="text-sm text-muted-foreground space-y-2 bg-muted/50 p-3 rounded-md">
                                    {order.deliveryDriverName && <p className="flex items-center gap-2"><DeliveryTruckIcon className="w-4 h-4" /><strong>Repartidor:</strong> {order.deliveryDriverName}</p>}
                                    {order.delivered_at && <p className="flex items-center gap-2"><CalendarIcon className="w-4 h-4" /><strong>Entregado:</strong> {format(new Date(order.delivered_at), 'Pp', { locale: es })}</p>}
                                    {order.delivery_notes && <p className="flex items-start gap-2"><MessageSquare className="w-4 h-4 mt-1 flex-shrink-0" /><span><strong>Notas:</strong> {order.delivery_notes}</span></p>}
                                </div>
                            </div>
                        )}
                       

                    </div>
                ) : <p>No se encontraron detalles del pedido.</p>}
                <DialogFooter>
                    <Button variant="outline" onClick={handleDownloadPdf} loading={isDownloadingPdf} disabled={!order || isLoading}>
                        <Download className="mr-2 h-4 w-4" />
                        Descargar PDF
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const OrderActionsCell = ({ row, onUpdateStatus, onCancelOrder, deliveryDrivers, onSendUpdate, isSendingUpdateFor }: { row: any } & OrderColumnsProps) => {
    const order = row.original as Order;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
    const [deliveryDriverId, setDeliveryDriverId] = useState<string | undefined>(order.delivery_driver_id?.toString() || undefined);
    const [deliveryNotes, setDeliveryNotes] = useState<string>(order.delivery_notes || '');
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const { canCancel, message: cancelMessage } = getCancellationInfo(order);
    const isActionable = order.status !== 'entregado' && order.status !== 'cancelado';
    const possibleNextStatuses = availableTransitions[order.status] || [];
    const isSendingUpdate = isSendingUpdateFor === order.id;

    const handleStatusUpdate = async () => {
    setIsSaving(true);
    const payload: { deliveryDriverId?: number; deliveryNotes?: string } = {};

    if (newStatus === 'en_reparto') {
        if (deliveryDriverId === 'other') {
        payload.deliveryNotes = deliveryNotes;
        payload.deliveryDriverId = undefined; 
        } else if (deliveryDriverId) {
        payload.deliveryDriverId = Number(deliveryDriverId);
        payload.deliveryNotes = undefined; 
        }
    }
    
    await onUpdateStatus(order.id, newStatus, payload);
    setIsSaving(false);
    setIsEditOpen(false);
    };

    const handleSendUpdate = () => {
    onSendUpdate(order);
    };
    
    const getStatusAlert = (status: OrderStatus) => {
    if (status === 'en_reparto' && deliveryDriverId === 'other') {
        return null;
    }

    switch(status) {
        case 'procesando':
            return (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Atención</AlertTitle>
                    <AlertDescription>
                        Valida que el pago se refleje correctamente. Al guardar, se notificará al cliente que su pedido está en preparación.
                    </AlertDescription>
                </Alert>
            );
        case 'en_reparto':
            return (
                    <Alert>
                    <DeliveryTruckIcon className="h-4 w-4" />
                    <AlertTitle>Notificación de Envío</AlertTitle>
                    <AlertDescription>
                        Se notificará al cliente que su pedido ha salido a ruta. Asigna un repartidor para el seguimiento.
                    </AlertDescription>
                </Alert>
            )
        case 'entregado':
                return (
                    <Alert>
                    <AlertTitle>Confirmación de Entrega</AlertTitle>
                    <AlertDescription>
                        Se notificará al cliente que su pedido fue entregado.
                    </AlertDescription>
                </Alert>
            )
        default:
            return null;
    }
    }
    
    const isSaveDisabled = isSaving || (newStatus === 'en_reparto' && !deliveryDriverId) || (newStatus === order.status);

    return (
        <div className="text-right">
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menú</span>
                <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <OrderDetailsDialog 
                orderId={order.id}
                trigger={
                    <DropdownMenuItem onSelect={(e) => { e.preventDefault(); }}>
                        Ver Detalles
                    </DropdownMenuItem>
                }
                />
                <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if(!open) setNewStatus(order.status)}}>
                    <DialogTrigger asChild>
                    <DropdownMenuItem 
                        onSelect={(e) => { e.preventDefault(); setIsEditOpen(true); }}
                        disabled={!isActionable}
                    >
                        <PenSquare className="mr-2 h-4 w-4" />
                        Editar Estado
                    </DropdownMenuItem>
                    </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">
                        Editar Pedido: ORD${String(order.id).padStart(4, '0')}
                    </DialogTitle>
                    <DialogDescription>
                        Selecciona el nuevo estado para el pedido.
                    </DialogDescription>
                    </DialogHeader>
                    <div className='space-y-4 py-4'>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="id-pedido" className="text-right">ID Pedido</Label>
                        <Input id="id-pedido" value={`ORD${String(order.id).padStart(4, '0')}`} disabled className="col-span-3" />
                    </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="cliente" className="text-right">Cliente</Label>
                        <Input id="cliente" value={order.customerName} disabled className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="status" className="text-right">Estado</Label>
                        <Select
                        defaultValue={order.status}
                        onValueChange={(value: OrderStatus) => setNewStatus(value)}
                        >
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Selecciona un estado" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={order.status} disabled>{statusTranslations[order.status]} (Actual)</SelectItem>
                            {possibleNextStatuses.map(status => (
                            <SelectItem key={status} value={status}>{statusTranslations[status]}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                    </div>
                        {newStatus === 'en_reparto' && (
                        <>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="driver" className="text-right">Repartidor</Label>
                                <Select
                                value={deliveryDriverId}
                                onValueChange={setDeliveryDriverId}
                                name="driver"
                            >
                                <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Asignar repartidor" />
                                </SelectTrigger>
                                <SelectContent>
                                    {deliveryDrivers.map(driver => (
                                        <SelectItem key={driver.id} value={String(driver.id)}>{driver.name}</SelectItem>
                                    ))}
                                    <SelectItem value="other">Otro</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {deliveryDriverId === 'other' && (
                                <div className="grid grid-cols-4 items-start gap-4">
                                <Label htmlFor="delivery-notes" className="text-right pt-2">Notas</Label>
                                <Textarea 
                                    id="delivery-notes"
                                    value={deliveryNotes}
                                    onChange={(e) => setDeliveryNotes(e.target.value)}
                                    placeholder="Ej: Se entregó por paquetería externa, guía #12345"
                                    className="col-span-3"
                                />
                                </div>
                        )}
                        </>
                    )}
                    <div className="mt-2">
                        {getStatusAlert(newStatus)}
                    </div>
                    </div>
                    <DialogFooter className="flex-col sm:flex-row sm:justify-between w-full space-y-2 sm:space-y-0">
                        {isActionable && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                            <Button variant="destructive" type="button" className="w-full sm:w-auto">Cancelar Pedido</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>¿Confirmar cancelación?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {cancelMessage}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Volver</AlertDialogCancel>
                                <AlertDialogAction onClick={() => { onCancelOrder(order.id); setIsEditOpen(false); }} className="bg-destructive hover:bg-destructive/90">
                                    Sí, cancelar pedido
                                </AlertDialogAction>
                            </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        )}
                        <div className='flex gap-2 w-full sm:w-auto justify-end'>
                            <DialogClose asChild>
                            <Button type="button" variant="secondary" disabled={isSaving} className="flex-1 sm:flex-initial">
                                Cerrar
                            </Button>
                            </DialogClose>
                            <Button type="button" onClick={handleStatusUpdate} loading={isSaving} disabled={isSaveDisabled} className="flex-1 sm:flex-initial">Guardar</Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
                </Dialog>
                <DropdownMenuItem onSelect={handleSendUpdate} disabled={isSendingUpdate}>
                    {isSendingUpdate ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Send className="mr-2 h-4 w-4" />
                    )}
                    {isSendingUpdate ? 'Enviando...' : 'Enviar actualización'}
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};


export const columns = ({ onUpdateStatus, onCancelOrder, deliveryDrivers, onSendUpdate, isSendingUpdateFor }: OrderColumnsProps): ColumnDef<Order>[] => [
  {
    accessorKey: 'id',
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
        Pedido ID
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="font-medium">ORD${String(row.getValue('id')).padStart(4, '0')}</div>,
  },
  {
    accessorKey: 'customerName',
    header: 'Cliente',
     cell: ({ row }) => {
        const order = row.original;
        return (
            <div>
                <p className="font-medium">{order.customerName}</p>
                <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
            </div>
        )
    }
  },
   {
    accessorKey: 'deliveryDriverName',
    header: 'Repartidor',
    cell: ({ row }) => row.original.deliveryDriverName || <span className="text-muted-foreground">No asignado</span>,
  },
  {
    accessorKey: 'delivery_date',
    header: 'Entrega',
    cell: ({ row }) => {
        const order = row.original;
        return (
            <div>
                <p>{format(parseISO(order.delivery_date), 'dd MMM yyyy')}</p>
                <p className="text-xs text-muted-foreground">{formatTimeSlotForUI(order.delivery_time_slot)}</p>
            </div>
        )
    },
  },
   {
    accessorKey: 'total',
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => {
        const order = row.original;
        return (
            <div className="text-right">
                <p className="font-medium">{formatCurrency(order.total)}</p>
                <p className="text-xs text-muted-foreground">Subtotal: {formatCurrency(order.subtotal)}</p>
                 {order.coupon_discount && order.coupon_discount > 0 && <p className="text-xs text-green-600">Desc: -{formatCurrency(order.coupon_discount)}</p>}
            </div>
        )
    },
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as OrderStatus;
      return (
        <Badge variant={getStatusVariant(status)} className="capitalize">
          {statusTranslations[status]}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
        if (!value || (Array.isArray(value) && value.length === 0)) return true;
        return (value as string[]).includes(row.getValue(id));
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <OrderActionsCell 
        row={row} 
        onUpdateStatus={onUpdateStatus} 
        onCancelOrder={onCancelOrder} 
        deliveryDrivers={deliveryDrivers} 
        onSendUpdate={onSendUpdate} 
        isSendingUpdateFor={isSendingUpdateFor} 
    />,
  },
];
