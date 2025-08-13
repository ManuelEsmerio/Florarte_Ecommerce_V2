
import { NextRequest } from 'next/server';
import { paypalService } from '@/lib/services/paypal.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken } from '@/lib/utils/auth';
import { z } from 'zod';
import db from '@/lib/db';
import { orderService, OrderCreationData } from '@/lib/services/order.service';
import { paymentService } from '@/lib/services/payment.service';
import { couponService } from '@/lib/services/coupon.service';
import { emailService } from '@/lib/services/email.service';
import { userService } from '@/lib/services/user.service';
import { v4 as uuidv4 } from 'uuid';

const captureSchema = z.object({
  orderID: z.string(),
  cartItems: z.array(z.object({
    id: z.number(),
    quantity: z.number().min(1),
  })).min(1),
  couponId: z.number().optional().nullable(),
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
        return errorHandler(new Error('No autorizado'), 401);
    }

    try {
        const body = await req.json();
        const validation = captureSchema.safeParse(body);
        if (!validation.success) {
            return errorHandler(validation.error);
        }
        
        const { orderID, cartItems, couponId, shippingAddressId, deliveryDetails } = validation.data;

        // Capture the payment
        const { jsonResponse, httpStatusCode } = await paypalService.captureOrder(orderID);
        
        if (httpStatusCode !== 201 || jsonResponse.status !== 'COMPLETED') {
            throw new Error('No se pudo completar el pago con PayPal.');
        }

        // --- Payment Successful, now fulfill the order ---
        const purchaseUnit = jsonResponse.purchase_units[0];
        const shippingAmount = purchaseUnit.amount.breakdown?.shipping?.value || '0.00';
        const subtotalAmount = purchaseUnit.amount.breakdown?.item_total?.value || '0.00';
        const discountAmount = purchaseUnit.amount.breakdown?.discount?.value || '0.00';
        const totalAmount = purchaseUnit.amount.value;

        const idempotencyKey = uuidv4();
        
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            const [existingOrder] = await connection.query('SELECT id FROM orders WHERE idempotency_key = ?', [orderID]);
            if ((existingOrder as any[]).length > 0) {
                console.log(`Pedido de PayPal con ID ${orderID} ya existe. Omitiendo.`);
                await connection.commit();
                return successResponse({ received: true, message: 'Pedido duplicado omitido.' }, 200);
            }

            const orderData: OrderCreationData = {
                userId: decodedToken.dbId,
                addressId: shippingAddressId,
                couponId: couponId,
                status: 'pending',
                subtotal: parseFloat(subtotalAmount),
                discount: parseFloat(discountAmount),
                shippingCost: parseFloat(shippingAmount),
                total: parseFloat(totalAmount),
                ...deliveryDetails
            };

            const itemsForProcedure = cartItems.map(item => {
                const productPrice = parseFloat(purchaseUnit.items.find((p: any) => p.sku === String(item.id))?.unit_amount?.value || '0');
                return { productId: item.id, quantity: item.quantity, price: productPrice };
            });

            const newOrder = await orderService.createOrder(orderData, itemsForProcedure, connection, orderID);
            
            await paymentService.recordPayment({
                orderId: newOrder.id,
                provider: 'paypal',
                transactionId: jsonResponse.id,
                amount: newOrder.total,
                status: 'completed',
            }, connection);
            
            if (couponId) {
                await couponService.incrementUseCount(couponId, connection);
            }
            
            await connection.commit();

            // Send emails after successful commit
            const dbUser = await userService.findByDbId(decodedToken.dbId);
            if(dbUser) {
                const userName = `${dbUser.first_name || ''} ${dbUser.last_name || ''}`.trim();
                await Promise.all([
                    emailService.sendOrderConfirmationToUser(userName, dbUser.email, newOrder),
                    emailService.sendNewOrderNotificationToAdmin(newOrder)
                ]);
            }
            
            return successResponse({ order: newOrder }, 201);
            
        } catch (error) {
            await connection.rollback();
            // Consider creating a refund in PayPal here if the DB transaction fails.
            console.error("Error saving order after PayPal capture:", error);
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        return errorHandler(error);
    }
}
