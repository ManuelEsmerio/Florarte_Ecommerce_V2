
// src/components/checkout/OrderSummary.tsx
'use client';

import { useCart } from "@/context/CartContext";
import { useFormContext } from "react-hook-form";
import { CheckoutFormValues } from "@/app/checkout/page";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from "react";

interface OrderSummaryProps {
  shippingCost: number | null;
}

export function OrderSummary({ shippingCost }: OrderSummaryProps) {
  const { cart, subtotal, getDiscountAmount, appliedCoupon } = useCart();
  const { watch } = useFormContext<CheckoutFormValues>();
  const addressId = watch("addressId");

  const couponDiscountAmount = useMemo(() => getDiscountAmount(subtotal), [getDiscountAmount, subtotal]);
  
  const total = useMemo(() => {
    const safeSubtotal = Number(subtotal) || 0;
    const safeTotalDiscount = Number(couponDiscountAmount) || 0;
    const safeShipping = Number(shippingCost) || 0;
    const finalTotal = safeSubtotal - safeTotalDiscount + safeShipping;
    return finalTotal < 0 ? 0 : finalTotal;
  }, [subtotal, shippingCost, couponDiscountAmount]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle>Resumen del pedido</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          {couponDiscountAmount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Descuento ({appliedCoupon?.code})</span>
              <span>-{formatCurrency(couponDiscountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Envío</span>
            <span>{shippingCost !== null ? formatCurrency(shippingCost) : 'Al ingresar la dirección'}</span>
          </div>
        </div>
        <Separator />
        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
        <Separator />
        <div>
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold">Tus productos</h4>
            <Link href="/cart" className="text-sm text-primary hover:underline">Ir al carrito</Link>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            {cart.map(item => (
              <div key={item.cartItemId} className="flex items-center gap-3 text-sm">
                <Image src={item.image} alt={item.name} width={50} height={50} className="rounded-md" />
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-muted-foreground">Cantidad: {item.quantity}</p>
                  <p className="text-muted-foreground">SKU: {item.code}</p>
                </div>
                <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
