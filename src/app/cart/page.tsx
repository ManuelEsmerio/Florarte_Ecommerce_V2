

'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { CreditCard, MapPin, Loader2, AlertCircle, Check, Gift, ShoppingCart, Lock, Gem, Sparkles, Edit, ShieldCheck, ShoppingBag, Trash2, CalendarIcon, ClockIcon } from 'lucide-react';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import CheckoutItem from '@/components/CheckoutItem';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { AddressModal } from '@/components/AddressModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { Address } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { allProducts } from '@/lib/data/product-data';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, isToday, setHours, setMinutes, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { ComplementCategoryModal } from '@/components/ComplementCategoryModal';
import Image from 'next/image';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useProductContext } from '@/context/ProductContext';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { formatTimeSlotForUI } from '@/lib/utils';


const checkoutSchema = z.object({
  dedication: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  signature: z.string().optional(),
  useLoyaltyPoints: z.boolean().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const steps = [
    { id: 1, name: 'Envío', icon: MapPin },
    { id: 2, name: 'Detalles', icon: Gift },
    { id: 3, name: 'Pago', icon: CreditCard },
];

type DeliveryTimeSlot = {
    label: string;
    endHour: number;
};

const deliveryTimes: DeliveryTimeSlot[] = [
    { label: '9 AM - 1 PM', endHour: 13 },
    { label: '12 PM - 5 PM', endHour: 17 },
    { label: '3 PM - 8 PM', endHour: 20 },
];

const ShippingDetailsModal = ({ 
    isOpen, 
    onOpenChange, 
    currentDate, 
    currentTime,
    onSave,
}: { 
    isOpen: boolean; 
    onOpenChange: (isOpen: boolean) => void;
    currentDate?: string;
    currentTime?: string;
    onSave: (date: Date, time: string) => void;
}) => {
    const [date, setDate] = useState<Date | undefined>();
    const [selectedTime, setSelectedTime] = useState<string | undefined>(currentTime);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const { toast } = useToast();

     useEffect(() => {
        if (isOpen) {
            if (currentDate && !currentDate.includes('No especificada')) {
                const dateFromISO = parseISO(currentDate);
                setDate(dateFromISO);
            } else {
                setDate(undefined);
            }
            setSelectedTime(currentTime);
        }
    }, [isOpen, currentDate, currentTime]);


    const isTimeSlotDisabled = (slot: DeliveryTimeSlot): boolean => {
        if (!date || !isToday(date)) {
            return false;
        }
        const now = new Date();
        const cutoffTime = setMinutes(setHours(new Date(), slot.endHour), 0);
        cutoffTime.setHours(cutoffTime.getHours() - 4);
        
        return now > cutoffTime;
    }

    const handleDateSelect = (selectedDate: Date | undefined) => {
        setDate(selectedDate);
        setSelectedTime(undefined); 
        if (selectedDate) {
            setIsCalendarOpen(false);
        }
    }

    const handleSave = () => {
        if (!date || !selectedTime) {
            toast({ title: "Información incompleta", description: "Por favor, selecciona una fecha y un horario.", variant: "destructive"});
            return;
        }
        onSave(date, selectedTime);
        onOpenChange(false);
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">Editar Fecha y Hora de Entrega</DialogTitle>
                    <DialogDescription>Estos cambios se aplicarán a todos los productos en tu carrito.</DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                     <div>
                        <Label className="text-base font-semibold">
                            1. Elige la fecha de envío
                        </Label>
                        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                            <PopoverTrigger asChild>
                            <Button
                                variant={'outline'}
                                className={cn(
                                'w-full justify-start text-left font-normal mt-2 h-12 text-base',
                                !date && 'text-muted-foreground'
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? (
                                format(date, 'PPP', { locale: es })
                                ) : (
                                <span>Selecciona una fecha</span>
                                )}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 z-50">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={handleDateSelect}
                                disabled={{ before: new Date() }}
                                initialFocus
                                locale={es}
                                numberOfMonths={1}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div>
                        <Label className="text-base font-semibold">
                            2. Selecciona el horario de entrega
                        </Label>
                        <RadioGroup
                            value={selectedTime}
                            onValueChange={setSelectedTime}
                            className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-4"
                        >
                            {deliveryTimes.map((time) => {
                                const isDisabled = isTimeSlotDisabled(time);
                                return (
                                <div key={time.label}>
                                    <RadioGroupItem 
                                        value={time.label} 
                                        id={`modal-${time.label}`} 
                                        className="sr-only" 
                                        disabled={isDisabled}
                                    />
                                    <Label
                                    htmlFor={`modal-${time.label}`}
                                    className={cn(
                                        'flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 transition-colors',
                                        !isDisabled && 'cursor-pointer hover:bg-accent hover:text-accent-foreground',
                                        selectedTime === time.label && 'border-primary bg-primary text-primary-foreground',
                                        isDisabled && 'opacity-50 cursor-not-allowed'
                                    )}
                                    >
                                    <ClockIcon className="mb-3 h-6 w-6" />
                                    {time.label}
                                    </Label>
                                </div>
                                )
                            })}
                        </RadioGroup>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleSave}>Guardar Cambios</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const CartItemSkeleton = () => (
    <div className="flex items-start p-4 space-x-4 border-b last:border-b-0 animate-pulse">
      <Skeleton className="w-20 h-20 rounded-md" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
      </div>
      <div className="hidden md:flex w-7/12 items-center">
        <div className="w-3/12 text-center"><Skeleton className="h-5 w-16 mx-auto" /></div>
        <div className="w-4/12 flex justify-center"><Skeleton className="h-8 w-32" /></div>
        <div className="w-4/12 text-right"><Skeleton className="h-5 w-20 ml-auto" /></div>
        <div className="w-1/12 flex flex-col items-center justify-center"><Skeleton className="h-8 w-8" /></div>
      </div>
    </div>
);


const CartPageSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
    <div className="lg:col-span-2 space-y-4">
      <Skeleton className="h-48 w-full rounded-lg" />
      <Skeleton className="h-24 w-full rounded-lg" />
    </div>
    <div className="lg:col-span-1">
      <Skeleton className="h-72 w-full rounded-lg" />
    </div>
  </div>
);


export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, getCartTotal, updateShippingDetails, addComplementsToCart, updatingItemId } = useCart();
  const { categories } = useProductContext();
  const [isClient, setIsClient] = useState(false);
  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
  const [isComplementModalOpen, setIsComplementModalOpen] = useState(false);
  const [activeCartItemId, setActiveCartItemId] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const firstItem = cart.length > 0 ? cart[0] : null;
  
  const isShippingInfoComplete = useMemo(() => {
    return firstItem && firstItem.deliveryDate && !firstItem.deliveryDate.includes('No especificada') && firstItem.deliveryTime;
  }, [firstItem]);

  const handleSaveShipping = (date: Date, time: string) => {
    if (updateShippingDetails) {
        updateShippingDetails(format(date, 'yyyy-MM-dd'), time);
    }
  }

  const handleOpenComplementModal = (cartItemId?: string) => {
    const targetId = cartItemId || cart.find(item => item.category.slug !== 'complemento')?.cartItemId || null;
    setActiveCartItemId(targetId);
    setIsComplementModalOpen(true);
  }

  const handleConfirmComplements = (newSelection: any[]) => {
    if (addComplementsToCart) {
        const mainProductCartId = activeCartItemId || cart.find(item => item.category.slug !== 'complemento')?.cartItemId;
        if(mainProductCartId) {
            addComplementsToCart(mainProductCartId, newSelection);
        } else {
             toast({
                title: 'Error',
                description: 'No se encontró un producto principal para añadir los complementos.',
                variant: 'destructive',
            });
        }
    }
  };

  const { toast } = useToast();
  
  const complementCategories = useMemo(() => {
    const parentCategory = categories.find(c => c.slug === 'complemento');
    if (!parentCategory) return [];
    return categories.filter(c => c.parent_id === parentCategory.id);
  }, [categories]);

 const renderCartItem = (item: any) => {
    if (updatingItemId === item.cartItemId) {
      return <CartItemSkeleton key={item.cartItemId} />;
    }
    
    const isComplement = item.category.slug === 'complemento';
    const itemTotal = item.price * item.quantity;
    const hasPhoto = item.photoOption === 'Con Foto' && item.customPhotoUrl;

    return (
        <div
            key={item.cartItemId}
            className="flex flex-col md:flex-row items-start p-4 space-x-4 border-b last:border-b-0"
        >
            <div className="flex w-full md:w-5/12 items-start gap-4">
                <div className="flex-shrink-0 flex flex-col items-center w-20">
                    <Image
                        src={item.image}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="rounded-md object-cover"
                    />
                    <span className="text-xs text-muted-foreground mt-2 font-mono text-center">SKU: {item.code}</span>
                </div>
                <div className="flex-1 pt-1">
                    <p className='font-semibold'>
                         {item.name} {hasPhoto && <span className="font-bold text-primary">con Mini Foto</span>}
                    </p>
                    {hasPhoto && (
                        <div className="flex items-center gap-2 mt-2 mb-2">
                             <Image src={item.customPhotoUrl!} alt="Foto personalizada" width={40} height={40} className="rounded-md" />
                             <span className="text-sm text-muted-foreground">1x foto</span>
                        </div>
                    )}
                    {!isComplement && (
                        <Button variant="link" className="p-0 h-auto text-primary flex items-center gap-1" onClick={() => handleOpenComplementModal(item.cartItemId)}>
                            <Gift className="w-4 h-4" />
                            Ver globos y más
                        </Button>
                    )}
                    <div className="md:hidden mt-2 space-y-1">
                        <div>
                            <span className='font-semibold'>Precio: </span>
                            <span>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price)}</span>
                        </div>
                        <div>
                            <span className='font-semibold'>Total: </span>
                            <span className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(itemTotal)}</span>
                        </div>
                    </div>
                </div>
            </div>

             <div className="hidden md:flex w-7/12 items-center">
                <div className="w-3/12 text-center">
                    <span>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price)}</span>
                </div>
                <div className="w-4/12 flex justify-center">
                    {isComplement ? (
                        <div className="text-center w-12 h-8 flex items-center justify-center font-semibold">{item.quantity}</div>
                    ) : (
                        <div className="flex items-center space-x-2">
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>
                                -
                            </Button>
                            <Input readOnly value={item.quantity} className="w-12 h-8 text-center" />
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>
                                +
                            </Button>
                        </div>
                    )}
                </div>
                <div className="w-4/12 text-right">
                    <p className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(itemTotal)}</p>
                </div>
                 <div className="w-1/12 flex flex-col items-center justify-center gap-1 pl-4">
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground" onClick={() => removeFromCart(item.cartItemId)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>


            <div className="md:hidden w-full flex items-center justify-between mt-4">
                 <div className="flex items-center space-x-2">
                    {!isComplement ? (
                        <>
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>
                            -
                        </Button>
                        <Input readOnly value={item.quantity} className="w-12 h-8 text-center" />
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>
                            +
                        </Button>
                        </>
                    ) : (
                         <div className="text-center w-12 h-8 flex items-center justify-center font-semibold text-sm">Cant: {item.quantity}</div>
                    )}
                </div>
                 <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => removeFromCart(item.cartItemId)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
  }
  
  const formatDate = (dateString?: string): string => {
      if (!dateString || dateString.includes('No especificada')) return 'No especificada';
      try {
        const date = parseISO(dateString);
        return format(date, "dd 'de' MMMM 'del' yyyy", { locale: es });
      } catch (error) {
        console.error("Invalid date format:", dateString);
        return dateString;
      }
    };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow bg-secondary py-8">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Carrito de Compras</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <h1 className="text-3xl font-bold font-headline mb-8">
              Carrito de Compras
          </h1>

          {!isClient ? (
            <CartPageSkeleton />
          ) : cart.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2 space-y-6">
                 <div className="flex justify-end">
                    <Button variant="outline" onClick={() => handleOpenComplementModal()}>
                      <Gift className="mr-2 h-4 w-4" />
                      Complementa tu pedido
                    </Button>
                </div>
                <div className="bg-background rounded-lg shadow-sm">
                  <div className="hidden md:flex justify-between items-center p-4 font-semibold text-muted-foreground border-b">
                     <div className="w-5/12">Producto</div>
                     <div className="w-2/12 text-center">Precio</div>
                     <div className="w-2/12 text-center">Cantidad</div>
                     <div className="w-2/12 text-right">Total</div>
                     <div className="w-1/12 text-right"></div>
                  </div>
                  {cart.map(item => renderCartItem(item))}
                </div>

                <div className="bg-background rounded-lg shadow-sm p-4">
                  <Accordion type="single" collapsible>
                    <AccordionItem value="item-2">
                        <AccordionTrigger className="text-base font-semibold">
                            <div className='flex items-center gap-3'>
                                <Gem className="w-6 h-6 text-primary" />
                                <h3>Programa de Puntos Florarte</h3>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 text-muted-foreground text-sm space-y-4">
                            <div>
                                <h4 className='font-bold text-foreground/90'>Cómo acumular puntos</h4>
                                <ul className="list-disc pl-5 mt-2 space-y-2">
                                    <li>1 peso gastado = 1 punto Florarte (sin incluir envío ni descuentos).</li>
                                    <li>Los puntos se acumulan automáticamente en tu cuenta registrada en Florería Florarte.</li>
                                </ul>
                            </div>
                             <div>
                                <h4 className='font-bold text-foreground/90'>Beneficios</h4>
                                <ul className="list-disc pl-5 mt-2 space-y-2">
                                     <li>3,000 puntos = $200 MXN en compras.</li>
                                     <li>Al llegar a 3,000 puntos recibirás un cupón digital de $200 MXN, que se enviará a tu correo y quedará registrado en tu perfil en la sección “Mis Recompensas”.</li>
                                     <li>Podrás usar tu cupón en el carrito seleccionando la opción “Aplicar Cupón ($200 MXN)”.</li>
                                </ul>
                            </div>
                             <div>
                                <h4 className='font-bold text-foreground/90'>Vigencia</h4>
                                <ul className="list-disc pl-5 mt-2 space-y-2">
                                    <li>Los puntos acumulados tienen una vigencia de 12 meses a partir de la compra.</li>
                                    <li>Los cupones generados tienen una vigencia de 6 meses desde su emisión.</li>
                                </ul>
                            </div>
                             <div>
                                <h4 className='font-bold text-foreground/90'>Ejemplo práctico</h4>
                                <ul className="list-disc pl-5 mt-2 space-y-2">
                                     <li>Si compras un ramo de $1,200 MXN, acumulas 1,200 puntos.</li>
                                     <li>Con tres compras similares, llegarías a más de 3,000 puntos y recibirías un cupón de $200 MXN para tu próxima compra.</li>
                                </ul>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-1">
                      <AccordionTrigger className="text-base font-semibold">
                         <div className='flex items-center gap-3'>
                              <ShieldCheck className="w-6 h-6 text-primary" />
                              <h3>Garantía Florarte</h3>
                         </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-4 text-muted-foreground text-sm space-y-3">
                         <p>En Florarte entendemos que cada entrega representa un momento especial, por eso nos comprometemos a realizar tu envío en la fecha y horario seleccionados.</p>
                         <p>Si al llegar no se encuentra el destinatario, intentaremos contactarte o contactar al destinatario para encontrar la mejor solución.</p>
                         <p>En caso de no obtener respuesta, el arreglo será entregado a una persona de confianza cercana, como un vecino, recepcionista o compañero de trabajo (si aplica).</p>
                         <p>Si nadie puede recibir el pedido, nos comunicaremos contigo para reprogramar la entrega en el menor tiempo posible.</p>
                         <p>📩 **Importante:** Todas las actualizaciones de tu pedido serán enviadas al correo electrónico que registraste al realizar la compra.</p>
                         <p className="font-semibold text-foreground/80">Gracias por confiar en Florarte, donde cada flor habla por ti. 💐</p>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>

              </div>
              <div className="lg:col-span-1">
                 <div className="bg-background rounded-lg shadow-sm p-6 space-y-6 sticky top-24">
                  <div>
                    <h3 className="font-semibold text-lg mb-4">Resumen de tu Orden</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>{getCartTotal()}</span>
                      </div>
                       <Separator className="my-2" />
                       <div className="space-y-2">
                            <h4 className="font-semibold">Detalles de envío</h4>
                            <div className="flex items-start justify-between">
                                <div className="text-sm text-muted-foreground">
                                    <p className="flex items-center gap-2"><CalendarIcon className="w-4 h-4" /> {formatDate(firstItem?.deliveryDate)}</p>
                                    <p className="flex items-center gap-2"><ClockIcon className="w-4 h-4" /> {formatTimeSlotForUI(firstItem?.deliveryTime)}</p>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => setIsShippingModalOpen(true)}>
                                    <Edit className="w-3 h-3 mr-1.5" /> Editar
                                </Button>
                            </div>
                       </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between font-bold text-xl">
                        <span>Total (antes de envío):</span>
                         <span>{getCartTotal()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <div className="w-full">
                            <Button size="lg" className="w-full text-lg" asChild disabled={!isShippingInfoComplete}>
                                <Link href="/checkout">Continuar al pago</Link>
                            </Button>
                           </div>
                        </TooltipTrigger>
                        {!isShippingInfoComplete && (
                          <TooltipContent>
                            <p>Por favor, selecciona una fecha y hora de envío.</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>
                    <Button variant="outline" size="lg" className="w-full text-lg" asChild>
                      <Link href="/products/all">Seguir comprando</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-background rounded-lg shadow-sm">
              <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/50" />
              <h2 className="mt-6 text-2xl font-semibold">
                Tu carrito de compras está vacío
              </h2>
              <p className="mt-2 text-muted-foreground">
                ¡Añade flores y regalos para alegrar el día de alguien!
              </p>
              <Button asChild className="mt-8">
                <Link href="/products/all">Ir a la tienda</Link>
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
       <ShippingDetailsModal
        isOpen={isShippingModalOpen}
        onOpenChange={setIsShippingModalOpen}
        currentDate={firstItem?.deliveryDate}
        currentTime={firstItem?.deliveryTime}
        onSave={handleSaveShipping}
      />
      <ComplementCategoryModal
        isOpen={isComplementModalOpen}
        onOpenChange={setIsComplementModalOpen}
        complementCategories={complementCategories}
        selectedComplements={cart.filter(item => item.isComplement)}
        onConfirm={handleConfirmComplements}
        startView="all"
      />
    </div>
  );
}
