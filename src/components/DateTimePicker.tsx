// src/components/DateTimePicker.tsx
"use client";

import { useState, useMemo, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon, Clock, Edit, ShieldCheck, Truck, Flower2, Gift, Camera, ImageUp, Link as LinkIcon, Loader2, Share2, X, RefreshCw, Star, Heart, AlertCircle, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn, formatTimeSlotForUI } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/context/CartContext';
import type { Product, ProductVariant } from '@/lib/definitions';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { ToastAction } from '@/components/ui/toast';
import Link from 'next/link';
import { AddedToCartModal } from './AddedToCartModal';
import { Input } from './ui/input';
import { FacebookIcon } from './icons/facebook-icon';
import { WhatsAppIcon } from './icons/whatsapp-icon';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { ComplementSlider } from './ComplementSlider';

interface DateTimePickerProps {
  product: Product;
  selectedVariant: ProductVariant | null;
  setSelectedVariant: (variant: ProductVariant | null) => void;
  onProductAdded?: () => void; // Callback to close modal
}

type PhotoOption = 'Sin Foto' | 'Con Foto';

const CommitmentItem = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 text-primary mt-1">{icon}</div>
        <div>
            <h4 className="font-semibold text-foreground">{title}</h4>
            <p className="text-muted-foreground">{description}</p>
        </div>
    </div>
);

const DateTimePicker = ({ product, selectedVariant, setSelectedVariant, onProductAdded } : DateTimePickerProps) => {
  const [date, setDate] = useState<Date | undefined>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isPeakDay, setIsPeakDay] = useState(false);
  const { toast } = useToast();
  const { cart, addToCart, editCartItem, isAddingToCart, deliveryDate: globalDeliveryDate, setDeliveryDate } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editCartItemId = searchParams.get('edit');
  
  const [photoOption, setPhotoOption] = useState<PhotoOption>('Sin Foto');
  const [customPhoto, setCustomPhoto] = useState<File | null>(null);
  const [customPhotoPreview, setCustomPhotoPreview] = useState<string | null>(null);

  const [addedToCartModalOpen, setAddedToCartModalOpen] = useState(false);
  const [lastAddedItemId, setLastAddedItemId] = useState<string | null>(null);
  
  const { name, category, occasions } = product;
  
  const displayPrice = useMemo(() => selectedVariant ? selectedVariant.price : product.price, [product.price, selectedVariant]);
  const displaySalePrice = useMemo(() => selectedVariant ? selectedVariant.sale_price ?? null : product.sale_price ?? null, [product.sale_price, selectedVariant]);
  const displayStock = useMemo(() => selectedVariant ? selectedVariant.stock : product.stock, [product.stock, selectedVariant]);
  const displayCode = useMemo(() => selectedVariant?.code || product.code, [product.code, selectedVariant]);
  const displayShortDescription = useMemo(() => selectedVariant?.short_description || product.short_description, [product.short_description, selectedVariant]);

  const currentPrice = useMemo(() => {
    if (product.has_variants) return selectedVariant ? (selectedVariant.sale_price ?? selectedVariant.price) : null;
    return product.sale_price ?? product.price;
  }, [product, selectedVariant]);
  
  const isOutOfStock = currentPrice === null || (displayStock !== null && displayStock <= 0);

  useEffect(() => {
    const effectiveDate = globalDeliveryDate || (editCartItemId ? cart?.find(item => item.cartItemId === editCartItemId)?.deliveryDate : undefined);
    if(effectiveDate) {
        try {
            setDate(parseISO(effectiveDate));
        } catch (e) {
            console.error("Invalid date format in context/cart:", effectiveDate);
        }
    } else {
        setDate(undefined);
    }
    
    if (editCartItemId) {
      const itemToEdit = cart?.find(item => item.cartItemId === editCartItemId);
      if(itemToEdit){
          setSelectedVariant(product.variants?.find(v => v.id === itemToEdit.variants?.[0]?.id) || null);
          if (itemToEdit.photoOption) setPhotoOption(itemToEdit.photoOption);
          if (itemToEdit.customPhotoUrl) setCustomPhotoPreview(itemToEdit.customPhotoUrl);
      }
    } else {
        const defaultVariant = product.has_variants ? product.variants?.find(v => v.stock > 0) || null : null;
        setSelectedVariant(defaultVariant);
        setPhotoOption('Sin Foto');
        setCustomPhoto(null);
        setCustomPhotoPreview(null);
    }
  }, [editCartItemId, cart, product, setSelectedVariant, globalDeliveryDate]);

  const photoPrice = useMemo(() => photoOption === 'Con Foto' && product.photo_price ? product.photo_price : 0, [photoOption, product.photo_price]);
  const finalPrice = useMemo(() => (Number(currentPrice) || 0) + (Number(photoPrice) || 0), [currentPrice, photoPrice]);
  const originalPrice = useMemo(() => (Number(displayPrice) || 0) + (Number(photoPrice) || 0), [displayPrice, photoPrice]);
  
  const handleAction = async () => {
    const finalDeliveryDate = globalDeliveryDate || (date ? format(date, 'yyyy-MM-dd') : undefined);
    if (!finalDeliveryDate) {
      toast({ title: '¡Un momento!', description: 'Por favor, selecciona una fecha de entrega para poder continuar.', variant: 'destructive'});
      return;
    }
    
    if (product.has_variants && !selectedVariant) {
       toast({ title: '¡Selecciona una opción!', description: 'Por favor, elige una de las variantes del producto.', variant: 'destructive'});
       return;
    }
    
    if (photoOption === 'Con Foto' && !customPhoto && !customPhotoPreview) {
        toast({ title: "Foto requerida", description: "Por favor, sube una foto para personalizar tu producto.", variant: 'destructive'});
        return;
    }

    const productForCart = {
      ...product,
      price: currentPrice || 0,
      sale_price: displaySalePrice,
      code: displayCode,
      stock: displayStock,
      variants: selectedVariant ? [selectedVariant] : undefined,
    };

    const actionParams: any = {
      product: productForCart,
      quantity: 1,
      deliveryDate: finalDeliveryDate,
      photoOption: product.allow_photo ? photoOption : undefined,
      customPhotoFile: customPhoto,
    };
    
    if (editCartItemId && editCartItem) {
      await editCartItem(editCartItemId, actionParams);
       toast({
        title: '¡Producto Actualizado!', description: `${productForCart.name} ha sido actualizado en tu carrito.`,
        action: <ToastAction altText="Ver carrito" asChild><Link href="/cart">Ver carrito</Link></ToastAction>,
      });
      router.push(`/products/${product.slug}`);
    } else if (addToCart) {
      const newCartItemId = await addToCart(actionParams);
      if (newCartItemId) {
        setLastAddedItemId(newCartItemId);
        setAddedToCartModalOpen(true);
      }
    }

    if (onProductAdded && !editCartItemId) onProductAdded();
  };
  
  const checkIsPeakDay = async (checkDate: Date) => {
    try {
      const formattedDate = format(checkDate, 'yyyy-MM-dd');
      const res = await fetch(`/api/peak-dates/is-peak?date=${formattedDate}`);
      const data = await handleApiResponse(res);
      setIsPeakDay(data.isPeak);
    } catch (error) {
      console.error("Error checking peak day", error);
      setIsPeakDay(false);
    }
  };

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    if(selectedDate) {
        if(setDeliveryDate) setDeliveryDate(format(selectedDate, 'yyyy-MM-dd'));
        checkIsPeakDay(selectedDate); // Check if the new date is a peak day
        setIsCalendarOpen(false);
    } else {
        setIsPeakDay(false);
    }
  };
  
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            toast({ title: 'Archivo muy grande', description: 'Por favor, sube una imagen de menos de 2MB.', variant: 'destructive' });
            return;
        }
        setCustomPhoto(file);
        setCustomPhotoPreview(URL.createObjectURL(file));
    }
  }

  const removePhoto = () => {
    setCustomPhoto(null);
    setCustomPhotoPreview(null);
  }
  
  const productUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `¡Mira este increíble arreglo de Florería Florarte: ${product.name}!`;

  const handleShareFacebook = () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`, '_blank');
  const handleShareWhatsApp = () => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + productUrl)}`, '_blank');
  const handleCopyLink = () => {
    navigator.clipboard.writeText(productUrl);
    toast({ title: '¡Enlace copiado!' });
  };

  const lastAddedProduct = lastAddedItemId && cart ? cart.find(item => item.cartItemId === lastAddedItemId) : null;
  
  const dynamicProductName = useMemo(() => {
    if (product.has_variants && selectedVariant) {
      return `${product.name} con ${selectedVariant.name}`;
    }
    return product.name;
  }, [product, selectedVariant]);

  return (
    <>
      <div className="space-y-2">
        <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight font-headline">{dynamicProductName}</h1>
                <p className="text-muted-foreground mt-1 text-sm font-mono">SKU: {displayCode}</p>
                {displayShortDescription && (
                    <p className="text-muted-foreground mt-2 text-base">{displayShortDescription}</p>
                )}
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon"><Share2 className="h-5 w-5" /><span className="sr-only">Compartir</span></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleShareFacebook}><FacebookIcon className="mr-2 h-4 w-4" /><span>Facebook</span></DropdownMenuItem>
                    <DropdownMenuItem onClick={handleShareWhatsApp}><WhatsAppIcon className="mr-2 h-4 w-4" /><span>WhatsApp</span></DropdownMenuItem>
                    <DropdownMenuItem onClick={handleCopyLink}><LinkIcon className="mr-2 h-4 w-4" /><span>Copiar Enlace</span></DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
        <div className="flex items-baseline gap-4 pt-2">
            {!isOutOfStock ? (
                <>
                <p className="text-4xl font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(finalPrice)} <span className="text-lg font-normal text-muted-foreground">MXN</span></p>
                {displaySalePrice && finalPrice < originalPrice && (<p className="text-2xl font-semibold text-muted-foreground line-through">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(originalPrice)}</p>)}
                </>
            ) : (
                <p className="text-2xl font-semibold text-destructive">Agotado</p>
            )}
        </div>
      </div>
      <div className="space-y-6 pt-6">
        {(product.has_variants || product.allow_photo) && (
          <div className='space-y-4'>
            <h3 className="text-base font-semibold">Elige tu opción favorita</h3>
            {product.has_variants && product.variants && (
              <div>
                <p className="text-sm font-medium">Cantidad: <span className='font-bold'>{selectedVariant?.name || 'Selecciona'}</span></p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {product.variants.map((variant) => (<Button key={variant.id} variant={selectedVariant?.id === variant.id ? "default" : "outline"} onClick={() => setSelectedVariant(variant)} disabled={variant.stock <= 0} className="rounded-full">{variant.name}</Button>))}
                </div>
              </div>
            )}
            {product.allow_photo && (
              <div>
                <p className="text-sm font-medium">Personaliza con Foto: <span className="font-bold">{photoOption}</span></p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Button variant={photoOption === 'Con Foto' ? 'default' : 'outline'} onClick={() => setPhotoOption('Con Foto')} className="rounded-full">Con Foto (+{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.photo_price || 0)})</Button>
                  <Button variant={photoOption === 'Sin Foto' ? 'default' : 'outline'} onClick={() => setPhotoOption('Sin Foto')} className="rounded-full">Sin Foto</Button>
                </div>
                {photoOption === 'Con Foto' && (
                  <div className="mt-4 space-y-2">
                    <Label htmlFor="photo-upload" className='text-xs'>Sube tu foto en .jpg o .png (máx 2MB)</Label>
                    {customPhotoPreview ? (
                      <div className="relative w-32 h-32"><Image src={customPhotoPreview} alt="Vista previa" fill className="rounded-md object-cover" /><Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={removePhoto}><X className="h-4 w-4" /></Button></div>
                    ) : (
                      <Label htmlFor="photo-upload" className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6"><ImageUp className="w-8 h-8 mb-2 text-muted-foreground" /><p className="text-sm text-muted-foreground">Agregar fotografía</p></div>
                        <Input id="photo-upload" type="file" className="hidden" onChange={handlePhotoUpload} accept="image/png, image/jpeg" />
                      </Label>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {!isOutOfStock && (globalDeliveryDate ? (
            <div className="flex justify-between items-center bg-primary/10 p-3 rounded-lg border border-primary/20">
                <div>
                    <Label className="text-base font-semibold text-primary">Fecha de envío seleccionada:</Label>
                    <p className="font-bold text-lg text-primary">{format(parseISO(globalDeliveryDate), 'PPP', { locale: es })}</p>
                </div>
                <Button variant="ghost" onClick={() => setDeliveryDate(null)} size="sm">
                    <Edit className="mr-2 h-4 w-4"/>
                    Cambiar
                </Button>
            </div>
        ) : (
        <div className="pt-6">
          <Label className="text-base font-semibold">Elige la fecha de envío</Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant={'outline'} className={cn('w-full justify-start text-left font-normal mt-2 h-12 text-base', !date && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, 'PPP', { locale: es }) : <span>Selecciona una fecha</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-50">
               <Calendar mode="single" selected={date} onSelect={handleDateSelect} disabled={{ before: new Date() }} initialFocus locale={es} numberOfMonths={1}/>
            </PopoverContent>
          </Popover>
          {isPeakDay && (
            <Alert variant="info" className="mt-2">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>¡Fecha de alta demanda!</AlertTitle>
              <AlertDescription>
                Los precios para esta fecha pueden ser de temporada alta. El precio final se reflejará en tu carrito.
              </AlertDescription>
            </Alert>
          )}
          <p className="text-center text-xs text-muted-foreground mt-2 px-4">Podrás elegir el <strong>horario de entrega</strong> en el siguiente paso.</p>
        </div>
        ))}
         {!isOutOfStock && (
            <div className="pt-6">
                <ComplementSlider product={product} parentCartItemId={cart.find(item => item.id === product.id)?.cartItemId}/>
            </div>
        )}
      </div>
      <div className="mt-8">
        {isOutOfStock ? (
            <div className='space-y-4'>
                 <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Producto no disponible</AlertTitle>
                  <AlertDescription>
                    Este producto se encuentra agotado por el momento.
                  </AlertDescription>
                </Alert>
                <Button size="lg" className="w-full text-lg" asChild>
                    <Link href={`/categories/${product.category.slug}`}>
                        <ShoppingBag className="mr-2 h-5 w-5"/>
                        Ver más productos
                    </Link>
                </Button>
            </div>
        ) : (
          <>
            <Button onClick={handleAction} size="lg" className="w-full text-lg" loading={isAddingToCart}>
              {editCartItemId ? 'Actualizar Producto' : 'Agregar al Carrito'}
            </Button>
            <div className="mt-6 text-center text-sm text-muted-foreground">
                <p className="flex items-center justify-center gap-2">
                    <Gift className="w-4 h-4" />
                    Incluye tarjeta para dedicatoria gratis.
                </p>
            </div>
          </>
        )}
        </div>
      {lastAddedProduct && <AddedToCartModal isOpen={addedToCartModalOpen} onOpenChange={setAddedToCartModalOpen} product={lastAddedProduct} />}
    </>
  );
};

export default DateTimePicker;
