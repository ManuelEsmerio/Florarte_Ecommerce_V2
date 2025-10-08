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
import CheckoutItem from "../CheckoutItem"; // Importar el nuevo componente

interface OrderSummaryProps {
  shippingCost: number | null;
  validationIssues?: { cartItemId: string }[];
  isValidating?: boolean;
}

export function OrderSummary({ shippingCost, validationIssues = [], isValidating = false }: OrderSummaryProps) {
  const { cart, subtotal, getDiscountAmount, appliedCoupon, removeFromCart } = useCart();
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
    <Card className="top-24">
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
