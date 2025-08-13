
import { NextRequest } from 'next/server';
import { paypalService } from '@/lib/services/paypal.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken } from '@/lib/utils/auth';
import { z } from 'zod';
import { productService } from '@/lib/services/product.service';
import { couponService } from '@/lib/services/coupon.service';
import { DiscountType } from '@/lib/coupon-data';

const createOrderSchema = z.object({
  cartItems: z.array(z.object({
    id: z.number(),
    quantity: z.number().min(1),
  })).min(1),
  couponId: z.number().optional().nullable(),
  shippingCost: z.number().min(0),
});


export async function POST(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const body = await req.json();
        const validation = createOrderSchema.safeParse(body);
        if(!validation.success) {
            return errorHandler(validation.error);
        }

        const { cartItems, couponId, shippingCost } = validation.data;

        // --- Server-side validation and calculation ---
        let calculatedSubtotal = 0;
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
        }

        let calculatedDiscount = 0;
        if (couponId) {
            const coupon = await couponService.validateCoupon(couponId, decodedToken.dbId);
            if (coupon) {
                if (coupon.discount_type === DiscountType.PERCENTAGE) {
                    calculatedDiscount = calculatedSubtotal * (coupon.discount_value / 100);
                } else {
                    calculatedDiscount = coupon.discount_value;
                }
            }
        }
        const finalSubtotal = calculatedSubtotal - calculatedDiscount;
        // --- End of server-side calculation ---
        
        const { jsonResponse, httpStatusCode } = await paypalService.createOrder({ subtotal: finalSubtotal, shippingCost });
        return successResponse(jsonResponse, httpStatusCode);
    } catch (error) {
        return errorHandler(error);
    }
}
