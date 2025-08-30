

// src/components/DateTimePicker.tsx
"use client";

import { useState, useMemo, useEffect, useCallback } from 'react';
import { format, isToday, setHours, setMinutes, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon, Clock, PlusCircle, Edit, Gift, ArrowLeft, ArrowRight, Camera, ImageUp, X, Share2, Link as LinkIcon } from 'lucide-react';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/context/CartContext';
import type { Product, ProductVariant, ProductCategory } from '@/lib/definitions';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { ToastAction } from '@/components/ui/toast';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from './ui/skeleton';
import { ComplementQuickView } from './ComplementQuickView';
import { ComplementCategoryModal } from './ComplementCategoryModal';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Input } from './ui/input';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { FacebookIcon } from './icons/facebook-icon';
import { WhatsAppIcon } from './icons/whatsapp-icon';

type DeliveryTimeSlot = {
    label: string;
    endHour: number; // 24-hour format
};

const deliveryTimes: DeliveryTimeSlot[] = [
    { label: '9 AM - 1 PM', endHour: 13 },
    { label: '12 PM - 5 PM', endHour: 17 },
    { label: '3 PM - 8 PM', endHour: 20 },
];

interface DateTimePickerProps {
  product: Product;
  selectedVariant: ProductVariant | null;
  setSelectedVariant: (variant: ProductVariant | null) => void;
  complementProducts: Product[];
  onProductAdded?: () => void; // Callback to close modal
}

type PhotoOption = 'Sin Foto' | 'Con Foto';

const DateTimePicker = ({ product, selectedVariant, setSelectedVariant, complementProducts, onProductAdded } : DateTimePickerProps) => {
  const [date, setDate] = useState<Date | undefined>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | undefined>();
  const [selectedComplements, setSelectedComplements] = useState<Product[]>([]);
  const { toast } = useToast();
  const { cart, addToCart, editCartItem, setCartOpen, isAddingToCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const editCartItemId = searchParams.get('edit');
  const [isNotifying, setIsNotifying] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedComplement, setSelectedComplement] = useState<Product | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [photoOption, setPhotoOption] = useState<PhotoOption>('Sin Foto');
  const [customPhoto, setCustomPhoto] = useState<File | null>(null);
  const [customPhotoPreview, setCustomPhotoPreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<ProductCategory[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/products');
            const data = await handleApiResponse(res);
            setCategories(data.categories || []);
        } catch (error) {
            console.error(error)
        }
    }
    fetchCategories();
  }, []);
  
  const { name } = product;
  
  const displayPrice = useMemo(() => {
    if (selectedVariant) return selectedVariant.price;
    return product.price;
  }, [product.price, selectedVariant]);

  const displaySalePrice = useMemo(() => {
    if (selectedVariant) return selectedVariant.sale_price ?? null;
    return product.sale_price ?? null;
  }, [product.sale_price, selectedVariant]);

  const displayStock = useMemo(() => {
    if (selectedVariant) return selectedVariant.stock;
    return product.stock;
  }, [product.stock, selectedVariant]);
  
  const displayCode = useMemo(() => {
    return selectedVariant?.code || product.code;
  }, [product.code, selectedVariant]);

  const currentPrice = useMemo(() => {
    if (product.has_variants) {
        return selectedVariant ? (selectedVariant.sale_price ?? selectedVariant.price) : null;
    }
    return product.sale_price ?? product.price;
  }, [product, selectedVariant]);

  useEffect(() => {
    if (editCartItemId) {
      const itemToEdit = cart.find(item => item.cartItemId === editCartItemId);
      if (itemToEdit && itemToEdit.deliveryDate && itemToEdit.deliveryTime) {
        
        const dateParts = itemToEdit.deliveryDate.split('-').map(Number);
        const utcDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));
        setDate(utcDate);

        setSelectedTime(itemToEdit.deliveryTime);
        const variantToEdit = product.variants?.find(v => v.id === itemToEdit.variants?.[0]?.id) || null;
        setSelectedVariant(variantToEdit);
        
        const associatedComplements = cart.filter(item => 
          item.category.slug === 'complemento' && item.cartItemId.endsWith(`-${editCartItemId}`)
        );
        const complementIds = associatedComplements.map(comp => comp.id);
        
        if (complementProducts.length > 0) {
            setSelectedComplements(complementProducts.filter(comp => complementIds.includes(comp.id)));
        }

        if (itemToEdit.photoOption) {
            setPhotoOption(itemToEdit.photoOption);
        }
        if (itemToEdit.customPhotoUrl) {
            setCustomPhotoPreview(itemToEdit.customPhotoUrl);
        }
      }
    } else {
        // Clear fields for new products
        setDate(undefined);
        setSelectedTime(undefined);
        const defaultVariant = product.has_variants ? product.variants?.find(v => v.stock > 0) || null : null;
        setSelectedVariant(defaultVariant);
        setSelectedComplements([]);
        setPhotoOption('Sin Foto');
        setCustomPhoto(null);
        setCustomPhotoPreview(null);
    }
  }, [editCartItemId, cart, complementProducts, product, setSelectedVariant]);


  const totalComplementsPrice = useMemo(() => {
    return selectedComplements.reduce((total, comp) => total + (comp.sale_price || comp.price), 0);
  }, [selectedComplements]);

  const photoPrice = useMemo(() => {
    return photoOption === 'Con Foto' && product.photo_price ? product.photo_price : 0;
  }, [photoOption, product.photo_price]);

  const finalPrice = useMemo(() => {
    const base = Number(currentPrice) || 0;
    const complements = Number(totalComplementsPrice) || 0;
    const photo = Number(photoPrice) || 0;
    return base + complements + photo;
  }, [currentPrice, totalComplementsPrice, photoPrice]);

  const originalPrice = useMemo(() => {
      const base = Number(displayPrice) || 0;
      const complements = Number(totalComplementsPrice) || 0;
      const photo = Number(photoPrice) || 0;
      return base + complements + photo;
  }, [displayPrice, totalComplementsPrice, photoPrice]);
  
  const handleAction = async () => {
    if (!date || !selectedTime) {
      toast({ title: '¡Un momento!', description: 'Por favor, selecciona una fecha y un horario de entrega para poder continuar.', variant: 'destructive'});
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
      name: selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name,
      price: currentPrice || 0,
      sale_price: displaySalePrice,
      code: displayCode,
      stock: displayStock,
      variants: selectedVariant ? [selectedVariant] : undefined,
    };

    const actionParams: AddToCartParams = {
      product: productForCart,
      quantity: 1, // Cantidad fija en 1
      deliveryDate: format(date, 'yyyy-MM-dd'),
      deliveryTime: selectedTime,
      complements: selectedComplements,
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
    } else {
      await addToCart(actionParams);
    }

    if (onProductAdded) onProductAdded();
  };
  
  const handleNotifyStock = async () => {
    if (!user) {
        toast({
            title: 'Inicia sesión para recibir notificaciones', description: 'Debes iniciarte sesión para registrarte y recibir un aviso cuando el producto esté disponible.', variant: 'destructive',
            action: <ToastAction altText="Iniciar Sesión" asChild><Link href={`/login?redirect=/products/${product.slug}`}>Iniciar Sesión</Link></ToastAction>
        });
        return;
    }
    setIsNotifying(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: '¡Notificación Registrada!', description: 'Te avisaremos cuando este producto vuelva a estar disponible.' });
    setIsNotifying(false);
  };
  
  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(undefined); 
    if (selectedDate) setIsCalendarOpen(false);
  }
  
  const isTimeSlotDisabled = (slot: DeliveryTimeSlot): boolean => {
    if (!date || !isToday(date)) return false;
    const now = new Date();
    const cutoffTime = setMinutes(setHours(new Date(), slot.endHour), 0);
    cutoffTime.setHours(cutoffTime.getHours() - 4);
    return now > cutoffTime;
  }
  
  const handleComplementToggle = (complement: Product) => {
    setSelectedComplements(prev => {
        const isSelected = prev.find(c => c.id === complement.id);
        if(isSelected) return prev.filter(c => c.id !== complement.id);
        else return [...prev, complement];
    });
  }
  
  const handleComplementClick = (complement: Product) => {
    setSelectedComplement(complement);
    setIsQuickViewOpen(true);
  }

  const isComplementSelected = (complementId: number) => !!selectedComplements.find(c => c.id === complementId);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) { // 2MB limit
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
  
  const complementCategories = useMemo(() => {
    const parentCategory = categories.find(c => c.slug === 'complemento');
    if (!parentCategory) return [];
    return categories.filter(c => c.parent_id === parentCategory.id);
  }, [categories]);

  const productUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `¡Mira este increíble arreglo de Florería Florarte: ${product.name}!`;

  const handleShareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + productUrl)}`, '_blank');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(productUrl);
    toast({ title: '¡Enlace copiado!', description: 'El enlace del producto se ha copiado al portapapeles.' });
  };

  const randomComplements = useMemo(() => {
    if (!complementProducts || complementProducts.length === 0) return [];
    const shuffled = [...complementProducts].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 4);
  }, [complementProducts]);

  return (
    <>
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight font-headline">{name}</h1>
                {selectedVariant && (<p className="text-sm text-muted-foreground font-mono -mt-2">{selectedVariant.name}</p>)}
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Share2 className="h-5 w-5" />
                        <span className="sr-only">Compartir</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleShareFacebook}>
                        <FacebookIcon className="mr-2 h-4 w-4" />
                        <span>Facebook</span>
                    </DropdownMenuItem>
                     <DropdownMenuItem onClick={handleShareWhatsApp}>
                        <WhatsAppIcon className="mr-2 h-4 w-4" />
                        <span>WhatsApp</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleCopyLink}>
                        <LinkIcon className="mr-2 h-4 w-4" />
                        <span>Copiar Enlace</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
        {displayStock <= 0 && (<Badge variant="destructive" className="text-base">Sin existencias</Badge>)}
        <div className="flex items-baseline gap-4">
            <p className="text-4xl font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(finalPrice)}</p>
            {displaySalePrice && finalPrice < originalPrice && (<p className="text-2xl font-semibold text-muted-foreground line-through">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(originalPrice)}</p>)}
        </div>
      </div>
      <div className="space-y-6">
        {product.has_variants && product.variants && (
          <div>
            <Label className="text-base font-semibold">Elige una opción</Label>
            <RadioGroup value={selectedVariant?.id.toString()} onValueChange={(val) => setSelectedVariant(product.variants?.find(v => v.id === Number(val)) || null)} className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {product.variants.map((variant) => (
                <div key={variant.id}>
                  <RadioGroupItem value={String(variant.id)} id={`variant-${variant.id}`} className="sr-only" disabled={variant.stock <= 0}/>
                  <Label htmlFor={`variant-${variant.id}`} className={cn('flex items-center justify-between rounded-md border-2 border-muted bg-popover p-4 transition-colors', variant.stock > 0 ? 'cursor-pointer hover:bg-accent hover:text-accent-foreground' : 'opacity-50 cursor-not-allowed', selectedVariant?.id === variant.id && 'border-primary bg-primary text-primary-foreground')}>
                    <span>{variant.name}</span>
                    <span className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(variant.price)}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        )}

        <div>
          <Label className="text-base font-semibold">1. Elige la fecha de envío</Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant={'outline'} disabled={displayStock <= 0} className={cn('w-full justify-start text-left font-normal mt-2 h-12 text-base', !date && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, 'PPP', { locale: es }) : <span>Selecciona una fecha</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-50">
               <Calendar mode="single" selected={date} onSelect={handleDateSelect} disabled={{ before: new Date() }} initialFocus locale={es} numberOfMonths={1}/>
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <Label className="text-base font-semibold">2. Selecciona el horario de entrega</Label>
          <RadioGroup value={selectedTime} onValueChange={setSelectedTime} className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-4" disabled={displayStock <= 0}>
            {deliveryTimes.map((time) => {
                const isDisabled = isTimeSlotDisabled(time);
                return (
                  <div key={time.label}>
                    <RadioGroupItem value={time.label} id={time.label} className="sr-only" disabled={isDisabled || displayStock <= 0}/>
                    <Label htmlFor={time.label} className={cn('flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 transition-colors', !isDisabled && displayStock > 0 && 'cursor-pointer hover:bg-accent hover:text-accent-foreground', selectedTime === time.label && 'border-primary bg-primary text-primary-foreground', (isDisabled || displayStock <= 0) && 'opacity-50 cursor-not-allowed')}>
                      <Clock className="mb-3 h-6 w-6" />
                      {time.label}
                    </Label>
                  </div>
                )
            })}
          </RadioGroup>
        </div>

        {product.allow_photo && (
          <div>
            <Label className="text-base font-semibold">3. Personaliza tu regalo</Label>
            <RadioGroup value={photoOption} onValueChange={(value: PhotoOption) => setPhotoOption(value)} className="mt-2 grid grid-cols-2 gap-4">
              <div>
                <RadioGroupItem value="Sin Foto" id="sin-foto" className="sr-only" />
                <Label htmlFor="sin-foto" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 h-full", photoOption === 'Sin Foto' && 'border-primary', "cursor-pointer")}>Sin Foto</Label>
              </div>
               <div>
                <RadioGroupItem value="Con Foto" id="con-foto" className="sr-only" />
                <Label htmlFor="con-foto" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 h-full", photoOption === 'Con Foto' && 'border-primary', "cursor-pointer")}>
                   <Camera className="mr-2 h-4 w-4" /> Con Foto (+{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(product.photo_price || 0)})
                </Label>
              </div>
            </RadioGroup>
            {photoOption === 'Con Foto' && (
                <div className="mt-4 space-y-2">
                    <Label htmlFor="photo-upload">Agrega una mini foto en formato .jpg o .png</Label>
                    {customPhotoPreview ? (
                        <div className="relative w-32 h-32">
                            <Image src={customPhotoPreview} alt="Vista previa" fill className="rounded-md object-cover" />
                            <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={removePhoto}><X className="h-4 w-4" /></Button>
                        </div>
                    ) : (
                        <Label htmlFor="photo-upload" className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <ImageUp className="w-8 h-8 mb-2 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">Agregar fotografía</p>
                            </div>
                            <Input id="photo-upload" type="file" className="hidden" onChange={handlePhotoUpload} accept="image/png, image/jpeg" />
                        </Label>
                    )}
                </div>
            )}
          </div>
        )}
        
        <div>
            <div className="flex justify-between items-center mb-2">
                <Label className="text-base font-semibold">{product.allow_photo ? '4. ' : '3. '}Complementar pedido (opcional)</Label>
            </div>
            {randomComplements && randomComplements.length > 0 ? (
              <div className="flex items-center gap-4">
                <Carousel opts={{ align: "start", loop: false }} className="w-full">
                  <CarouselContent className="-ml-2">
                    {randomComplements.filter(c => c.stock > 0).map(complement => (
                      <CarouselItem key={complement.id} className="basis-1/2 md:basis-1/3 pl-2">
                        <Card className={cn("relative group overflow-hidden h-full flex flex-col", displayStock > 0 ? "cursor-pointer" : "cursor-not-allowed opacity-60")} onClick={() => displayStock > 0 && handleComplementClick(complement)}>
                          <CardContent className="p-0 flex-grow"><Image src={complement.image || 'https://placehold.co/150x150.png'} alt={complement.name} width={150} height={150} className="w-full h-auto object-cover aspect-square"/>
                            <div className="p-2 text-center bg-background"><p className="text-sm truncate font-medium">{complement.name}</p><p className="text-sm font-bold text-primary">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(complement.price)}</p></div>
                            <div className="absolute top-2 right-2"><Checkbox checked={isComplementSelected(complement.id)} className="h-6 w-6 border-2 bg-white pointer-events-none" disabled={displayStock <= 0}/></div>
                          </CardContent>
                        </Card>
                      </CarouselItem>
                    ))}
                     <CarouselItem className="basis-1/2 md:basis-1/3 pl-2">
                        <Card className="h-full flex flex-col items-center justify-center bg-muted/50 hover:bg-muted cursor-pointer text-center" onClick={() => setIsCategoryModalOpen(true)}>
                          <CardContent className="p-4 flex flex-col items-center justify-center"><Gift className="mx-auto h-8 w-8 text-primary" /><p className="mt-2 text-sm font-semibold">Ver globos y más</p></CardContent>
                        </Card>
                     </CarouselItem>
                  </CarouselContent>
                  <CarouselPrevious className="absolute -left-4 top-1/2 -translate-y-1/2" /><CarouselNext className="absolute -right-4 top-1/2 -translate-y-1/2" />
                </Carousel>
              </div>
            ) : (<div className="space-y-2"><Skeleton className="h-24 w-full" /></div>) }
        </div>
      </div>
      <div className="mt-8">
        {displayStock <= 0 ? (<Button onClick={handleNotifyStock} size="lg" className="w-full text-lg" loading={isNotifying}>Avísame cuando esté disponible</Button>) : editCartItemId ? (<Button onClick={handleAction} size="lg" className="w-full text-lg" loading={isAddingToCart}><Edit className='mr-2'/>Actualizar Producto</Button>) : (<Button onClick={handleAction} size="lg" className="w-full text-lg" loading={isAddingToCart}>Agregar al Carrito</Button>)}
        <p className="text-center text-xs text-muted-foreground mt-2 px-4">El mensaje de la tarjeta podrás escribirlo más adelante en la sección de "Datos de Envío y Formas de Pago".</p>
      </div>
      {selectedComplement && (<ComplementQuickView isOpen={isQuickViewOpen} onOpenChange={setIsQuickViewOpen} complement={selectedComplement} isSelected={isComplementSelected(selectedComplement.id)} onToggleComplement={handleComplementToggle}/>)}
      <ComplementCategoryModal isOpen={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen} complementCategories={complementCategories} selectedComplements={selectedComplements} onConfirm={(newSelection) => setSelectedComplements(newSelection)}/>
    </>
  );
};

export default DateTimePicker;





