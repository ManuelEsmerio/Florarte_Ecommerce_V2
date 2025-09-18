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
    
    // --- PDF Helper Functions ---
    const STATUS_STYLES: Record<string, {bg:[number,number,number]; fg:[number,number,number]}> = {
      'pendiente':        { bg:[107, 114, 128],  fg:[255,255,255] }, // gray-500
      'procesando':      { bg:[251,191,36],  fg:[48,48,48]   },  // amber
      'en_reparto':{ bg:[59,130,246],  fg:[255,255,255] }, // blue
      'completado':      { bg:[16,185,129], fg:[255,255,255] }, // green
      'cancelado':       { bg:[239,68,68],   fg:[255,255,255] }, // red
    };
    const getStatusStyle = (code: string) => STATUS_STYLES[code] ?? { bg:[107,114,128], fg:[255,255,255] };

    function drawStatusBadge(doc: jsPDF, text: string, xRight: number, y: number, bg: [number,number,number], fg: [number,number,number]) {
      doc.setFontSize(11).setFont('helvetica','bold');
      const padX = 4, padY = 2;
      const w = doc.getTextWidth(text) + padX*2;
      const h = 8;
      const x = xRight - w;
      const r = 3;
      doc.setFillColor(...bg);
      (doc as any).roundedRect(x, y - h + 2, w, h, r, r, 'F');
      doc.setTextColor(...fg);
      doc.text(text, x + padX, y, { baseline: 'bottom' });
      doc.setTextColor(0,0,0);
    }
    
    const imgCache = new Map<string, string>();

    function blobToDataURL(blob: Blob): Promise<string> {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }

    async function fetchToDataURL(url: string): Promise<string> {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error('fetch failed');
      const blob = await res.blob();
      return blobToDataURL(blob);
    }

    async function htmlImageToDataURL(url: string): Promise<string> {
      const img = new (window as any).Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.src = url;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('img onerror'));
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      const isWebp = /\.webp($|\?)/i.test(url);
      const mime = isWebp ? 'image/png' : 'image/png';
      return canvas.toDataURL(mime, 0.92);
    }
    
    async function loadDataURLForPDF(url?: string): Promise<string | null> {
      if (!url) return null;
      if (imgCache.has(url)) return imgCache.get(url)!;
      if (url.startsWith('data:image/')) {
        imgCache.set(url, url);
        return url;
      }
      const attempts: Array<() => Promise<string>> = [
        () => fetchToDataURL(url),
        () => htmlImageToDataURL(url),
      ];
      for (const attempt of attempts) {
        try {
          const dataURL = await attempt();
          imgCache.set(url, dataURL);
          return dataURL;
        } catch { /* next attempt */ }
      }
      return null;
    }

    const handleDownloadPdf = async () => {
        if (!order) return;
        setIsDownloadingPdf(true);
        try {
            const doc = new jsPDF();
            
            // --- Preload all images ---
            const allUrls = new Set<string>();
            for (const it of order.items || []) {
              if (it.image) allUrls.add(it.image);
              if ((it as any).allow_photo && it.customPhotoUrl) allUrls.add(it.customPhotoUrl);
            }
            await Promise.all(Array.from(allUrls).map(u => loadDataURLForPDF(u)));

            // --- Title ---
            doc.setFontSize(22).setFont('helvetica','bold');
            doc.text('Detalle del Pedido', 105, 22, { align:'center' });

            // --- Order ID (izq) + Estado con badge (der) ---
            let startY = 40;
            doc.setFontSize(11).setFont('helvetica','normal');
            doc.text(`Pedido: ORD${String(order.id).padStart(4, '0')}`, 14, startY);

            const statusCode = order.status;
            const statusText = `Estado: ${statusTranslations[statusCode] ?? order.status}`;
            const { bg, fg } = getStatusStyle(statusCode);
            drawStatusBadge(doc, statusText, 196, startY + 6, bg, fg);

            // --- Cliente y Enviar a ---
            startY += 15;
            const addr = (order.shippingAddress || '').split(', ').join('\n');
            doc.autoTable({
              startY,
              body: [[
                  { content:'CLIENTE', styles:{ fontStyle:'bold', textColor:'#333' } },
                  { content:'ENVIAR A', styles:{ fontStyle:'bold', textColor:'#333' } },
              ], [
                  `${order.customerName}\n${order.customerEmail ?? ''}`,
                  `${order.recipientName || order.customerName}\n${order.recipientPhone || ''}\n${addr}`
              ]],
              theme: 'plain',
              styles: { fontSize:10, cellPadding:{ top:0,right:0,bottom:2,left:0 } },
              columnStyles: { 0:{ cellWidth:70 }, 1:{ cellWidth:112 } },
              didDrawPage: (data: any) => { data.cursor.y += 5; }
            });
            startY = (doc as any).lastAutoTable.finalY + 5;
            doc.setLineWidth(0.2).line(14, startY, 196, startY);

            // --- Repartidor ---
            if (order.deliveryDriverName) {
                startY += 8;
                doc.autoTable({
                  startY,
                  body: [
                    [{ content:'REPARTIDOR', styles:{ fontStyle:'bold', textColor:'#333' } }],
                    [`Nombre: ${order.deliveryDriverName}`]
                  ],
                  theme:'plain',
                  styles:{ fontSize:10, cellPadding:{ top:0,right:0,bottom:2,left:0 } }
                });
                startY = (doc as any).lastAutoTable.finalY + 5;
                doc.setLineWidth(0.2).line(14, startY, 196, startY);
            }

            // --- Detalles de entrega ---
            startY += 8;
            const deliveryDateTime = `${format(new Date(order.delivery_date), 'PPP', { locale: es })} – ${formatTimeSlotForUI(order.delivery_time_slot)}`;
            doc.autoTable({
              startY,
              body: [
                [{ content:'DETALLES DE ENTREGA', styles:{ fontStyle:'bold', textColor:'#333' } }],
                [`Fecha y Hora: ${deliveryDateTime}`],
                [`Firma: ${order.is_anonymous ? 'Anónimo' : (order.signature || 'N/A')}`],
                [`Dedicación: ${order.dedication || 'N/A'}`]
              ],
              theme:'plain',
              styles:{ fontSize:10, cellPadding:{ top:0,right:0,bottom:2,left:0 } }
            });
            startY = (doc as any).lastAutoTable.finalY + 10;
            
            // --- Tabla de artículos ---
            doc.autoTable({
              startY,
              head: [['', '', 'Artículo', 'Cant.', 'Precio Unit.', 'Subtotal']],
              body: (order.items || []).map(it => [
                '',
                '',
                `${it.product_name || 'Artículo'}\n${it.customPhotoUrl ? 'Foto personalizada: Sí' : ''}`,
                it.quantity,
                formatCurrency(it.price),
                formatCurrency(it.price * it.quantity),
              ]),
              theme:'grid',
              headStyles:{ fillColor:[241,245,249], textColor:20, fontStyle:'bold', halign:'center' },
              styles:{ fontSize:10, cellPadding:3, minCellHeight: 20 },
              columnStyles:{
                0:{ cellWidth: 14, halign:'center' }, 1:{ cellWidth: 14, halign:'center' },
                2:{ cellWidth: 78, halign:'left'  }, 3:{ cellWidth: 18, halign:'center'},
                4:{ cellWidth: 30, halign:'right' }, 5:{ cellWidth: 32, halign:'right' },
              },
              didDrawCell: (data:any) => {
                if (data.section !== 'body') return;

                const item = (order.items || [])[data.row.index];
                const drawThumb = (url: string | undefined, x: number, y: number, size = 12) => {
                  const dataURL = url ? imgCache.get(url) : null;
                  if (!dataURL) {
                    doc.setFillColor(230, 232, 235);
                    doc.rect(x, y, size, size, 'F');
                    return;
                  }
                  try { doc.addImage(dataURL, 'PNG', x, y, size, size); } catch { doc.setFillColor(230, 232, 235); doc.rect(x, y, size, size, 'F'); }
                };

                const size = 12;
                if (data.column.index === 0) {
                  const x = data.cell.x + (data.cell.width - size) / 2;
                  const y = data.cell.y + (data.cell.height - size) / 2;
                  drawThumb(item.image, x, y, size);
                }

                if (data.column.index === 1) {
                  const x = data.cell.x + (data.cell.width - size) / 2;
                  const y = data.cell.y + (data.cell.height - size) / 2;
                  if (item.customPhotoUrl) {
                    drawThumb(item.customPhotoUrl, x, y, size);
                    const bx = x + size - 8, by = y - 2, bw = 10, bh = 5, r = 2;
                    doc.setFillColor(16, 185, 129);
                    (doc as any).roundedRect(bx, by, bw, bh, r, r, 'F');
                    doc.setTextColor(255,255,255);
                    doc.setFontSize(7).setFont('helvetica','bold');
                    doc.text('FOTO', bx + bw/2, by + bh - 1.2, { align:'center', baseline: 'bottom' });
                    doc.setTextColor(0,0,0);
                  } else {
                    doc.setFillColor(245, 246, 248);
                    doc.rect(x, y, size, size, 'F');
                  }
                }
                
                if (data.column.index === 2) {
                  doc.setFontSize(9).setFont('helvetica','normal');
                }
              }
            });

            // --- Totales ---
            let totalsY = (doc as any).lastAutoTable.finalY + 10;
            const totalsBody: any[] = [['Subtotal:', formatCurrency(order.subtotal)]];
            if (order.coupon_discount && order.coupon_discount > 0) {
              totalsBody.push(['Descuento:', `-${formatCurrency(order.coupon_discount)}`]);
            }
            totalsBody.push(['Envío:', formatCurrency(order.shipping_cost || 0)]);

            doc.autoTable({
              startY: totalsY, body: totalsBody, theme: 'plain', styles: { fontSize: 10, cellPadding: 1 },
              columnStyles: { 0: { halign: 'right', fontStyle: 'bold' }, 1: { halign: 'right' } },
              tableWidth: 'wrap', margin: { left: 140 }
            });

            const totalsFinalY = (doc as any).lastAutoTable.finalY;
            doc.setLineWidth(0.5).line(140, totalsFinalY + 2, 196, totalsFinalY + 2);
            doc.setFontSize(14).setFont('helvetica','bold');
            doc.text('Total:', 140, totalsFinalY + 8, { align:'right' });
            doc.text(formatCurrency(order.total), 196, totalsFinalY + 8, { align:'right' });

            doc.save(`pedido_ORD${String(order.id).padStart(4, '0')}.pdf`);
            toast({ title: '¡Éxito!', description: 'El PDF del pedido se ha descargado.', variant: 'success' });
        } catch (err) {
            console.error(err);
            toast({ title: 'Error', description: 'No se pudo generar el PDF.', variant: 'destructive' });
        } finally {
            setIsDownloadingPdf(false);
        }
    };
      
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
                            Se notificará al cliente que su pedido fue completado.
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
