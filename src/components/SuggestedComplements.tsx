// src/components/SuggestedComplements.tsx -> renombrado a FrequentlyBoughtTogether.tsx
'use client';

import ProductCarousel from './ProductCarousel';
import { useCart } from '@/context/CartContext';
import { useMemo } from 'react';

export default function FrequentlyBoughtTogether() {
  const { cart } = useCart();
  
  // Usar el primer producto del carrito como referencia.
  // Una lógica más avanzada podría considerar todos los productos.
  const referenceProduct = useMemo(() => cart.length > 0 ? cart[0] : null, [cart]);

  if (!referenceProduct) {
    return null;
  }
  
  return (
    <ProductCarousel
      title="Frecuentemente Comprados Juntos"
      subtitle="Otros clientes también llevaron estos productos para complementar su regalo."
      context="cart"
      productId={referenceProduct.id}
      limit={4}
      cardVariant="compact"
    />
  );
}
