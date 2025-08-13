
import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { z } from 'zod';
import { stripeService } from '@/lib/services/stripe.service';
import { productService } from '@/lib/services/product.service';
import { couponService } from '@/lib/services/coupon.service';
import { DiscountType } from '@/lib/coupon-data';
import { v4 as uuidv4 } from 'uuid';

const checkoutIntentSchema = z.object({
  cartItems: z.array(z.object({
    id: z.number(),
    quantity: z.number().min(1),
  })).min(1),
  couponId: z.number().optional().nullable(),
  shippingCost: z.number().min(0),
  shippingAddressId: z.number(),
  deliveryDetails: z.object({
      deliveryDate: z.string(),
      deliveryTimeSlot: z.string(),
      dedication: z.string().optional(),
      isAnonymous: z.boolean().optional(),
      signature: z.string().optional(),
  }),
});

export async function POST(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);

  if (!decodedToken || !decodedToken.dbId) {
    return errorHandler(new Error('No autorizado para crear una intención de pago.'), 401);
  }

  try {
    const body = await req.json();
    const validation = checkoutIntentSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error);
    }
    
    const { cartItems, couponId, shippingCost, ...restOfMetadata } = validation.data;

    // --- Server-side validation and calculation ---
    let calculatedSubtotal = 0;
    const itemsForMetadata = [];

    const productIds = cartItems.map(item => item.id);
    const [dbProducts] = await productService.getByIds(productIds);
    const productMap = new Map((dbProducts as any[]).map(p => [p.id, p]));

    for (const item of cartItems) {
      const product = productMap.get(item.id);
      if (!product || product.status !== 'publicado') {
        throw new Error(`El producto con ID ${item.id} ya no está disponible.`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para "${product.name}". Disponible: ${product.stock}.`);
      }
      const priceToUse = product.sale_price ?? product.price;
      calculatedSubtotal += priceToUse * item.quantity;
      itemsForMetadata.push({productId: item.id, quantity: item.quantity, price: priceToUse});
    }

    let calculatedDiscount = 0;
    let validCouponId = couponId;
    if (couponId) {
        const coupon = await couponService.validateCoupon(couponId, decodedToken.dbId);
        if (coupon) {
            if (coupon.discount_type === DiscountType.PERCENTAGE) {
                calculatedDiscount = calculatedSubtotal * (coupon.discount_value / 100);
            } else {
                calculatedDiscount = coupon.discount_value;
            }
        } else {
            validCouponId = null;
        }
    }
    
    const calculatedTotal = calculatedSubtotal - calculatedDiscount + shippingCost;
    const finalAmountInCents = Math.round(calculatedTotal * 100);
    // --- End of server-side calculation ---
    
    const idempotencyKey = uuidv4();
    
    const metadataForStripe = {
      orderMetadata: JSON.stringify({
        userId: decodedToken.dbId,
        subtotal: calculatedSubtotal,
        discount: calculatedDiscount,
        shippingCost,
        couponId: validCouponId,
        cartItems: itemsForMetadata,
        ...restOfMetadata
      }),
      idempotencyKey,
    };

    const paymentIntent = await stripeService.createPaymentIntent(finalAmountInCents, 'mxn', metadataForStripe);
    
    if (!paymentIntent.client_secret) {
        throw new Error('No se pudo generar el client_secret de Stripe.');
    }

    return successResponse({ clientSecret: paymentIntent.client_secret });

  } catch (error) {
    return errorHandler(error);
  }
}
