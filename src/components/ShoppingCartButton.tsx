
"use client";

import { useCart } from "@/context/CartContext";
import { Button } from "./ui/button";
import { ShoppingBag, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import Image from 'next/image';
import { Input } from "./ui/input";
import { Separator } from "./ui/separator";
import Link from "next/link";
import { SheetFooter } from "./ui/sheet";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./ui/skeleton";
import { Badge } from "./ui/badge";
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatTimeSlotForUI } from "@/lib/utils";

const CartItemSkeleton = () => (
    <li className="flex py-6 space-x-4">
        <div className="flex-shrink-0">
            <Skeleton className="h-20 w-20 rounded-md" />
        </div>
        <div className="flex-1 flex flex-col justify-between space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-8 w-32" />
        </div>
        <div className="flex flex-col justify-between items-end space-y-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-8 w-8 rounded-md" />
        </div>
    </li>
);

const ShoppingCartButton = () => {
    const { cart, cartItemCount, updateQuantity, removeFromCart, getCartTotal, isCartOpen, setCartOpen, updatingItemId } = useCart();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);
    
    const formatDate = (dateString?: string): string => {
      if (!dateString || dateString.includes('No especificada')) return 'Fecha no especificada';
      try {
        const date = parseISO(dateString);
        return format(date, "dd 'de' MMMM 'del' yyyy", { locale: es });
      } catch (error) {
        console.error("Invalid date format:", dateString);
        return dateString;
      }
    };

    return (
        <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
            <SheetTrigger asChild>
                 <Button variant="ghost" size="icon" aria-label="Shopping Cart" className="relative">
                    <ShoppingBag className="h-5 w-5" />
                    {isClient && cartItemCount > 0 && (
                        <span className={cn("absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground animate-in fade-in zoom-in")}>
                            {cartItemCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[90vw] sm:w-[500px] sm:max-w-none flex flex-col">
                <SheetHeader>
                    <SheetTitle className="text-2xl font-bold font-headline">Carrito de Compras</SheetTitle>
                </SheetHeader>
                {cart.length > 0 ? (
                    <>
                        <div className="flex-grow overflow-y-auto pr-4 -mr-4 my-4">
                            <ul className="divide-y divide-border">
                                {cart.map((item, index) => {
                                    const isUpdating = updatingItemId === item.cartItemId;
                                    if(isUpdating) return <CartItemSkeleton key={item.cartItemId} />;

                                    const parentProduct = item.isComplement
                                      ? cart.find(p => p.cartItemId === item.parentCartItemId?.toString())
                                      : null;

                                    return (
                                        <li key={item.cartItemId} className="flex py-6 space-x-4">
                                            <div className="flex-shrink-0">
                                                <Image 
                                                    src={item.image} 
                                                    alt={item.name} 
                                                    width={80} 
                                                    height={80} 
                                                    className="rounded-md object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between">
                                                <div>
                                                    <h3 className="font-medium">{item.name}</h3>
                                                    {item.isComplement && parentProduct ? (
                                                      <div className="mt-1 text-sm text-muted-foreground">
                                                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Complemento</Badge>
                                                        <p className="text-xs mt-1">De: {parentProduct.name}</p>
                                                      </div>
                                                    ) : (
                                                      <>
                                                        {item.photoOption === 'Con Foto' && (
                                                            <p className="text-xs text-primary font-semibold">Incluye Mini Foto</p>
                                                        )}
                                                        <div className="text-sm text-muted-foreground mt-1">
                                                            <p>Entrega: {formatDate(item.deliveryDate)}</p>
                                                            <p>Horario: {formatTimeSlotForUI(item.deliveryTime)}</p>
                                                        </div>
                                                      </>
                                                    )}
                                                </div>
                                                 {item.category.slug !== 'complemento' ? (
                                                    <div className="flex items-center space-x-2 mt-2">
                                                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} loading={isUpdating}>–</Button>
                                                        <Input readOnly value={item.quantity || 1} className="w-12 h-8 text-center" disabled={isUpdating}/>
                                                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} loading={isUpdating}>+</Button>
                                                    </div>
                                                 ) : (
                                                    <div className="text-sm text-muted-foreground mt-2">
                                                        Cantidad: {item.quantity}
                                                    </div>
                                                 )}
                                            </div>
                                            <div className="flex flex-col justify-between items-end">
                                                <p className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price * item.quantity)}</p>
                                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-destructive hover:text-destructive-foreground" onClick={() => removeFromCart(item.cartItemId)}>
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>
                        <SheetFooter>
                          <div className="space-y-4 w-full">
                              <Separator />
                              <div className="flex justify-between font-bold text-lg">
                                  <span>Total</span>
                                  <span>{getCartTotal()}</span>
                              </div>
                              <Button className="w-full" size="lg" asChild>
                                <Link href="/cart" onClick={() => setCartOpen(false)}>Continuar</Link>
                              </Button>
                              <Button variant="outline" className="w-full" asChild>
                                <Link href="/products/all" onClick={() => setCartOpen(false)}>Seguir comprando</Link>
                              </Button>
                          </div>
                        </SheetFooter>
                    </>
                ) : (
                    <div className="flex-grow flex flex-col items-center justify-center text-center">
                        <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold">Tu carrito está vacío</h3>
                        <p className="text-muted-foreground mt-2">¡Añade flores y regalos para alegrar el día de alguien!</p>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}

export default ShoppingCartButton;
