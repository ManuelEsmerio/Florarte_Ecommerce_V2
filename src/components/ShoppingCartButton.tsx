
"use client";

import { useCart } from "@/context/CartContext";
import { Button } from "./ui/button";
import { ShoppingBag, X, Camera, Trash2 } from "lucide-react";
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
            <Skeleton className="h-8 w-8 rounded-full" />
        </div>
    </li>
);

const ShoppingCartButton = () => {
    const { cart, cartItemCount, updateQuantity, removeFromCart, getCartTotal, isCartOpen, setCartOpen, updatingItemId, isLoading, subtotal, clearCart } = useCart();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);
    
    const handleRemove = (e: React.MouseEvent, cartItemId: string) => {
        e.stopPropagation();
        removeFromCart(cartItemId);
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
                <SheetHeader className="flex-row justify-between items-center">
                    <SheetTitle className="text-2xl font-bold font-headline">Carrito de Compras</SheetTitle>
                    {isClient && cart.length > 0 && (
                        <Button variant="outline" size="sm" onClick={clearCart} className="flex items-center gap-2">
                            <Trash2 className="w-4 h-4" />
                            Vaciar carrito
                        </Button>
                    )}
                </SheetHeader>
                <div className="flex-grow overflow-y-auto pr-4 -mr-4 my-4">
                    {isLoading && cart.length === 0 ? (
                        <ul className="divide-y divide-border">
                            {Array.from({ length: 3 }).map((_, i) => <CartItemSkeleton key={i} />)}
                        </ul>
                    ) : cart && cart.length > 0 ? (
                        <ul className="divide-y divide-border">
                            {cart.map((item, index) => {
                                const isUpdating = updatingItemId === item.cartItemId;
                                if(isUpdating) return <CartItemSkeleton key={item.cartItemId} />;

                                const hasCustomPhoto = typeof item.customPhotoUrl === 'string' && item.customPhotoUrl.length > 0;

                                return (
                                    <li key={item.cartItemId} className="flex py-6 space-x-4">
                                        <div className="flex-shrink-0 relative h-20 w-20">
                                            <Image 
                                                src={item.image || '/placehold.webp'} 
                                                alt={item.name} 
                                                fill
                                                className="rounded-md object-cover"
                                            />
                                            {hasCustomPhoto && (
                                                <div className="absolute top-0 right-0 transform translate-x-1/3 -translate-y-1/3">
                                                    <Image 
                                                        src={item.customPhotoUrl} 
                                                        alt="Foto personalizada"
                                                        width={40} 
                                                        height={40} 
                                                        className="rounded-md object-cover border-2 border-background shadow-md"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div>
                                                <h3 className="font-medium">
                                                    {item.name} {hasCustomPhoto && <span className="font-normal text-muted-foreground">(con mini foto)</span>}
                                                </h3>
                                                <div className="text-sm text-muted-foreground mt-1 space-y-1">
                                                    <p>Cantidad: {item.quantity}</p>
                                                    <p className="font-mono">SKU: {item.code}</p>
                                                    {item.isComplement && (
                                                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Complemento</Badge>
                                                    )}
                                                </div>
                                            </div>
                                             {item.category.slug !== 'complemento' ? (
                                                <div className="flex items-center space-x-2 mt-2">
                                                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); updateQuantity(item.cartItemId, item.quantity - 1); }} disabled={isUpdating}>–</Button>
                                                    <Input readOnly value={item.quantity || 1} className="w-12 h-8 text-center" disabled={isUpdating}/>
                                                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); updateQuantity(item.cartItemId, item.quantity + 1); }} disabled={isUpdating}>+</Button>
                                                </div>
                                             ) : null}
                                        </div>
                                        <div className="flex flex-col justify-between items-end">
                                            <p className="font-bold">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(item.price * item.quantity)}</p>
                                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-destructive hover:text-destructive-foreground" onClick={(e) => handleRemove(e, item.cartItemId)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center text-center h-full">
                            <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-semibold">Tu carrito está vacío</h3>
                            <p className="text-muted-foreground mt-2">¡Añade flores y regalos para alegrar el día de alguien!</p>
                        </div>
                    )}
                </div>
                <SheetFooter>
                  <div className="space-y-4 w-full">
                      <Separator />
                      {isLoading || updatingItemId ? (
                        <div className="space-y-4 w-full">
                          <div className="flex justify-between">
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-6 w-28" />
                          </div>
                          <Skeleton className="h-11 w-full" />
                          <Skeleton className="h-9 w-full" />
                        </div>
                      ) : cart && cart.length > 0 ? (
                        <>
                           <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>{getCartTotal()}</span>
                                </div>
                                 <div className="flex justify-between">
                                    <span className="text-muted-foreground">Envío</span>
                                    <span>Al ingresar la dirección</span>
                                </div>
                            </div>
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
                        </>
                      ) : null }
                  </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}

export default ShoppingCartButton;
