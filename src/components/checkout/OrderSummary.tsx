
'use client';

import { useCart } from "@/context/CartContext";
import { useFormContext } from "react-hook-form";
import { CheckoutFormValues } from "@/app/checkout/page";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from "react";
import CheckoutItem from "../CheckoutItem";
import { Badge } from "../ui/badge";
import { Sparkles, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderSummaryProps {
  shippingCost: number | null;
  validationIssues?: { cartItemId: string }[];
  isValidating?: boolean;
}

export function OrderSummary({ shippingCost, validationIssues = [], isValidating = false }: OrderSummaryProps) {
  const { cart, subtotal, getDiscountAmount, appliedCoupon, removeFromCart } = useCart();
  const { watch } = useFormContext<CheckoutFormValues>();

  const couponDiscountAmount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);
  
  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeTotalDiscount = Number(couponDiscountAmount) || 0;
    const safeShipping = (shippingCost !== null && !isNaN(Number(shippingCost))) ? Number(shippingCost) : 0;
    const finalTotal = safeSubtotal - safeTotalDiscount + safeShipping;
    return finalTotal < 0 ? 0 : finalTotal;
  }, [subtotal, shippingCost, couponDiscountAmount]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
  }

  const isShippingValid = shippingCost !== null && !isNaN(Number(shippingCost));

  return (
    <Card className="rounded-[2.5rem] border-border/50 shadow-sm overflow-hidden sticky top-24 font-sans">
      <CardHeader className="bg-muted/30 p-6 border-b border-border/50 flex flex-row items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-xl">
            <ShoppingBag className="w-5 h-5 text-primary" />
        </div>
        <CardTitle className="font-headline text-xl">Resumen del pedido</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground font-medium">Subtotal</span>
            <span className="font-bold text-foreground font-sans">{formatCurrency(subtotal)}</span>
          </div>
          {couponDiscountAmount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span className="flex items-center gap-1.5 font-medium"><Sparkles className="w-3.5 h-3.5"/> Descuento ({appliedCoupon?.code})</span>
              <span className="font-bold font-sans">-{formatCurrency(couponDiscountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground font-medium">Envío</span>
            <span className={cn("font-bold font-sans", !isShippingValid && "italic text-muted-foreground/50 font-medium")}>
                {isShippingValid ? formatCurrency(Number(shippingCost)) : 'Pendiente'}
            </span>
          </div>
        </div>
        
        <Separator className="bg-border/50" />
        
        <div className="flex justify-between items-center">
          <span className="text-base font-bold font-headline">Total</span>
          <span className="text-2xl font-bold text-primary font-sans">
            {formatCurrency(total)}
          </span>
        </div>
        
        <div className="pt-2">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Tus productos ({cart.length})</h4>
            <Link href="/cart" className="text-xs font-bold text-primary hover:underline">Editar</Link>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {cart.map(item => (
              <CheckoutItem 
                key={item.cartItemId}
                item={item}
                isOutOfStock={validationIssues.some(issue => issue.cartItemId === item.cartItemId)}
                onRemove={() => removeFromCart(item.cartItemId)}
                isValidating={isValidating}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
