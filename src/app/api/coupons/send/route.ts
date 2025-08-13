
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { isAdmin } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { couponService } from '@/lib/services/coupon.service';
import { userService } from '@/lib/services/user.service';
import { emailService } from '@/lib/services/email.service';

const sendCouponSchema = z.object({
  couponId: z.number(),
  customerId: z.number(),
});

/**
 * POST /api/coupons/send
 * Endpoint seguro para enviar un email de cupón a un cliente específico.
 * Solo para administradores.
 */
export async function POST(req: NextRequest) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 403);
  }

  try {
    const body = await req.json();
    const validation = sendCouponSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error);
    }
    
    const { couponId, customerId } = validation.data;

    const [coupon, customer] = await Promise.all([
      couponService.getById(couponId),
      userService.findById(customerId),
    ]);

    if (!coupon) {
      return errorHandler(new Error('Cupón no encontrado.'), 404);
    }
    if (!customer) {
      return errorHandler(new Error('Cliente no encontrado.'), 404);
    }

    await emailService.sendCouponAssignment(customer.name, customer.email, coupon);

    return successResponse({ message: `El cupón ${coupon.code} ha sido enviado a ${customer.name}.` });

  } catch (error) {
    return errorHandler(error);
  }
}
