// src/app/admin/orders/columns.tsx
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown, Download, Send, User, Truck as DeliveryTruckIcon, Calendar as CalendarIcon, MessageSquare, AlertTriangle, PenSquare, Loader2, Ban, Image as ImageIcon } from 'lucide-react';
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
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

const availableTransitions: { [key in OrderStatus]?: OrderStatus[] } = {
  pendiente: ['procesando', 'cancelado'],
  procesando: ['en_reparto', 'cancelado'],
  en_reparto: ['completado'],
};


const statusStyles: { [key in OrderStatus]: string } = {
  pendiente: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700',
  completado: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
  en_reparto: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800',
  procesando: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800',
  cancelado: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
};

const statusTranslations: { [key in OrderStatus]: string } = {
  pendiente: 'Pendiente',
  procesando: 'En Proceso',
  en_reparto: 'En Reparto',
  completado: 'Completado',
  cancelado: 'Cancelado',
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
            
            const imagePromises = (order.items || []).flatMap(item => {
              const promises = [];
              if (item.image) {
                promises.push(
                  fetch(item.image)
                    .then(res => res.blob())
                    .then(blob => new Promise<{ id: number; type: string; data: string; format: string }>((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onloadend = () => resolve({ id: item.product_id, type: 'product', data: reader.result as string, format: (blob.type.split('/')[1] || 'jpeg').toUpperCase() });
                      reader.onerror = reject;
                      reader.readAsDataURL(blob);
                    }))
                    .catch(() => ({ id: item.product_id, type: 'product', data: '', format: 'UNKNOWN' }))
                );
              }
              if (item.customPhotoUrl) {
                promises.push(
                  fetch(item.customPhotoUrl)
                    .then(res => res.blob())
                    .then(blob => new Promise<{ id: number; type: string, data: string; format: string }>((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onloadend = () => resolve({ id: item.product_id, type: 'custom', data: reader.result as string, format: (blob.type.split('/')[1] || 'jpeg').toUpperCase() });
                      reader.onerror = reject;
                      reader.readAsDataURL(blob);
                    }))
                    .catch(() => ({ id: item.product_id, type: 'custom', data: '', format: 'UNKNOWN' }))
                );
              }
              return promises;
            });


            const imageResults = (await Promise.all(imagePromises)).filter(Boolean) as { id: number; type: string; data: string | ArrayBuffer | null; format: string }[];
            const imageMap = new Map(imageResults.map(res => [`${res.type}-${res.id}`, res]));
            

            // --- Header ---
            doc.setFontSize(22).setFont('helvetica', 'bold').text(`Detalle del Pedido`, 105, 22, { align: 'center' });
            
            doc.setFontSize(10).setFont('helvetica', 'bold').text(`Pedido: ORD${String(order.id).padStart(4, '0')}`, 14, 35);
            doc.setFont('helvetica', 'normal').text(`Fecha: ${format(new Date(order.created_at), 'PPP', { locale: es })}`, 14, 41);
            doc.setFont('helvetica', 'bold').text(`Estado: ${statusTranslations[order.status]}`, 196, 35, { align: 'right' });

            let currentY = 55;

            // --- Customer and Shipping info ---
            doc.setFontSize(12).setFont('helvetica', 'bold').text("CLIENTE", 14, currentY);
            doc.text("ENVIAR A", 105, currentY);
            currentY += 6;
            doc.setFontSize(10).setFont('helvetica', 'normal');

            const customerInfo = [
                order.customerName,
                order.customerEmail,
                order.customerPhone || 'N/A'
            ];
            const recipientInfo = [
                order.recipientName || order.customerName,
                order.recipientPhone || 'N/A',
                ...(order.shippingAddress || '').split(', ')
            ];
            
            doc.text(customerInfo, 14, currentY);
            doc.text(recipientInfo, 105, currentY);

            currentY += Math.max(customerInfo.length, recipientInfo.length) * 5 + 10;
            
            // --- Delivery Details ---
            doc.setFontSize(12).setFont('helvetica', 'bold').text("DETALLES DE ENTREGA", 14, currentY);
            currentY += 6;
            doc.setFontSize(10).setFont('helvetica', 'normal');
            doc.text(`Fecha y Hora: ${format(new Date(order.delivery_date), 'PPP', { locale: es })} - ${formatTimeSlotForUI(order.delivery_time_slot)}`, 14, currentY);
            currentY += 5;

            doc.text(`Firma: ${order.is_anonymous ? 'Anónimo' : (order.signature || 'N/A')}`, 14, currentY);
            currentY += 5;
            
            const dedicationLines = doc.splitTextToSize(order.dedication || 'N/A', 182);
            doc.text(`Dedicatoria: ${dedicationLines[0]}`, 14, currentY);
            if (dedicationLines.length > 1) {
              currentY += 5;
              doc.text(dedicationLines.slice(1), 14, currentY);
              currentY += (dedicationLines.length - 1) * 5;
            }
            currentY += 10;
            
            // --- Items Table ---
            const tableBody = (order.items || []).map(item => [
                {
                    content: `${item.product_name}${item.variant_name ? ` (${item.variant_name})` : ''}`,
                    image: imageMap.get(`product-${item.product_id}`)
                },
                item.quantity,
                formatCurrency(item.price),
                formatCurrency(item.price * item.quantity),
            ]);

            doc.autoTable({
              startY: currentY,
              head: [['Artículo', 'Cant.', 'Precio Unit.', 'Subtotal']],
              body: tableBody,
              theme: 'grid',
              headStyles: { fillColor: [241, 245, 249], textColor: 20 },
              columnStyles: { 
                  0: { cellWidth: 90, valign: 'middle' }, 
                  1: { cellWidth: 15, halign: 'center', valign: 'middle' }, 
                  2: { cellWidth: 35, halign: 'right', valign: 'middle' }, 
                  3: { cellWidth: 35, halign: 'right', valign: 'middle' },
              },
              didDrawCell: (data: any) => {
                if (data.column.index === 0 && data.cell.raw.image) {
                    const img = data.cell.raw.image;
                    if(img && img.data && typeof img.data === 'string') {
                      try {
                          const imgProps = doc.getImageProperties(img.data);
                          const imgWidth = 12;
                          const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
                          const x = data.cell.x + 2;
                          const y = data.cell.y + (data.cell.height - imgHeight) / 2;
                          doc.addImage(img.data, img.format, x, y, imgWidth, imgHeight);
                          data.cell.textPos.x = x + imgWidth + 2;
                      } catch (e) {
                          console.error("PDF Image Error:", e);
                      }
                    }
                }
              },
              rowPageBreak: 'auto',
              bodyStyles: { minCellHeight: 15, valign: 'middle' },
            });

            currentY = (doc as any).lastAutoTable.finalY + 2;

            // --- Custom Photo Section ---
            const itemsWithCustomPhoto = order.items?.filter(item => item.customPhotoUrl) || [];
            if (itemsWithCustomPhoto.length > 0) {
              currentY = (doc as any).lastAutoTable.finalY;
              doc.addPage();
              currentY = 22;
              doc.setFontSize(12).setFont('helvetica', 'bold').text('FOTOS PERSONALIZADAS', 14, currentY);
              currentY += 6;

              itemsWithCustomPhoto.forEach(item => {
                const img = imageMap.get(`custom-${item.product_id}`);
                if (img?.data && typeof img.data === 'string') {
                  try {
                    const imgProps = doc.getImageProperties(img.data);
                    const imgWidth = 40;
                    const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
                    doc.text(`Para: ${item.product_name}`, 14, currentY);
                    currentY += 4;
                    doc.addImage(img.data, img.format, 14, currentY, imgWidth, imgHeight);
                    currentY += imgHeight + 6;
                  } catch (e) { console.error("PDF Custom Photo Error:", e); }
                }
              });
               (doc as any).lastAutoTable.finalY = currentY;
            }

            // --- Totals ---
            let totalsY = (doc as any).lastAutoTable.finalY + 10;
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

            doc.save(`pedido_ORD${String(order.id).padStart(4, '0')}.pdf`);
            toast({ title: '¡Éxito!', description: 'El PDF del pedido se ha descargado.', variant: 'success' });
        } catch (err) {
            console.error(err);
            toast({ title: 'Error', description: 'No se pudo generar el PDF.', variant: 'destructive'});
        } finally {
            setIsDownloadingPdf(false);
        }
      }
      
    const handleDownloadCustomPhoto = (url: string, filename: string) => {
        fetch(url)
            .then(res => res.blob())
            .then(blob => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(() => toast({ variant: 'destructive', title: 'Error', description: 'No se pudo descargar la imagen.'}));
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
                            <div className="bg-muted/50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Detalles de Entrega</h4>
                                <div className="flex items-center gap-4">
                                     <Avatar className="h-14 w-14 border">
                                        <AvatarImage src={(order as any).deliveryDriverProfilePic} alt={order.deliveryDriverName} />
                                        <AvatarFallback>{order.deliveryDriverName ? order.deliveryDriverName.charAt(0) : '?'}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold">{order.recipientName || 'N/A'}</p>
                                        <Badge variant="outline" className={`capitalize ${statusStyles[order.status]}`}>{statusTranslations[order.status]}</Badge>
                                    </div>
                                </div>
                                <div className="text-sm text-muted-foreground mt-2 space-y-1">
                                    <p><strong>Tel. Recibe:</strong> {order.recipientPhone || 'N/A'}</p>
                                    <p className="font-bold text-primary"><strong>Fecha:</strong> {format(parseISO(order.delivery_date), 'PPP', { locale: es })}</p>
                                    <p className="font-bold text-primary"><strong>Horario:</strong> {formatTimeSlotForUI(order.delivery_time_slot)}</p>
                                    <p><strong>Firma:</strong> {order.is_anonymous ? 'Anónimo' : (order.signature || 'N/A')}</p>
                                    {order.dedication && <p><strong>Dedicatoria:</strong> {order.dedication}</p>}
                                </div>
                            </div>
                        </div>

                        <Separator />
                        <div>
                            <h4 className="font-semibold mb-2">Artículos</h4>
                            <ul className="space-y-2">
                                {order.items?.map((item, i) => (
                                    <li key={i} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                                        <div className="flex items-center gap-4">
                                            <div className="relative h-12 w-12 flex-shrink-0">
                                                <Image src={item.image || 'https://placehold.co/50x50.png'} alt={item.product_name} width={50} height={50} className="rounded-md" />
                                                {item.customPhotoUrl && (
                                                    <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-0.5"><ImageIcon className="w-3 h-3 text-white"/></div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium">{item.product_name}{item.variant_name ? ` (${item.variant_name})` : ''}</p>
                                                <p className="text-sm text-muted-foreground">Cantidad: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {order.items?.some(item => item.customPhotoUrl) && (
                            <>
                            <Separator />
                            <div>
                                <h4 className="font-semibold mb-2">Fotos Personalizadas</h4>
                                {order.items.filter(item => item.customPhotoUrl).map((item, index) => (
                                    <div key={index} className="flex items-center gap-4 p-2 rounded-md bg-muted/50 mt-2">
                                        <Image src={item.customPhotoUrl!} alt={`Foto para ${item.product_name}`} width={60} height={60} className="rounded-md" />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">Para: {item.product_name}</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => handleDownloadCustomPhoto(item.customPhotoUrl!, `foto_${orderId}_${item.product_id}.webp`)}>
                                            <Download className="mr-2 h-4 w-4"/>
                                            Descargar
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            </>
                        )}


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
    const isActionable = order.status !== 'completado' && order.status !== 'cancelado';
    const possibleNextStatuses = availableTransitions[order.status] || [];
    const isSendingUpdate = isSendingUpdateFor === order.id;

    useEffect(() => {
        if (isEditOpen) {
            setNewStatus(order.status);
            setDeliveryDriverId(order.delivery_driver_id?.toString() || undefined);
            setDeliveryNotes(order.delivery_notes || '');
        }
    }, [isEditOpen, order]);

    const handleStatusUpdate = async () => {
        setIsSaving(true);
        const payload: { deliveryDriverId?: number; deliveryNotes?: string } = {};

        if (newStatus === 'en_reparto') {
            if (deliveryDriverId) {
                payload.deliveryDriverId = Number(deliveryDriverId);
            }
            if (deliveryNotes) {
                payload.deliveryNotes = deliveryNotes;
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
                );
            case 'completado':
                return (
                    <Alert>
                        <AlertTitle>Confirmación de Entrega</AlertTitle>
                        <AlertDescription>
                            Se notificará al cliente que su pedido fue entregado.
                        </AlertDescription>
                    </Alert>
                );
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
                <Dialog open={isEditOpen} onOpenChange={(open) => setIsEditOpen(open)}>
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
                                    value={newStatus}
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
                                        >
                                            <SelectTrigger className="col-span-3">
                                                <SelectValue placeholder="Asignar repartidor" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {deliveryDrivers.map(driver => (
                                                    <SelectItem key={driver.id} value={String(driver.id)}>{driver.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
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
        <Badge
          variant="outline"
          className={`capitalize ${statusStyles[status]}`}
        >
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
