
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';
import db from '@/lib/db';
import { orderService, OrderCreationData } from '@/lib/services/order.service';
import { emailService } from '@/lib/services/email.service';
import { userService } from '@/lib/services/user.service';
import { couponService } from '@/lib/services/coupon.service';
import { paymentService } from '@/lib/services/payment.service';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: NextRequest) {
    const body = await req.text();
    const signature = headers().get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error desconocido de webhook';
        console.error(`❌ Error al verificar la firma del webhook: ${errorMessage}`);
        return new NextResponse(`Webhook Error: ${errorMessage}`, { status: 400 });
    }

    // --- Manejo del evento payment_intent.succeeded ---
    if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const { orderMetadata, idempotencyKey } = paymentIntent.metadata;

        if (!orderMetadata) {
            console.error('❌ Metadata del pedido no encontrada en el PaymentIntent:', paymentIntent.id);
            return new NextResponse('Error: Metadata del pedido faltante.', { status: 400 });
        }

        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();

            const [existingOrder] = await connection.query('SELECT id FROM orders WHERE idempotency_key = ?', [idempotencyKey]);
            if ((existingOrder as any[]).length > 0) {
                console.log(`Pedido con idempotency key ${idempotencyKey} ya existe. Omitiendo.`);
                await connection.commit();
                return new NextResponse(JSON.stringify({ received: true, message: 'Pedido duplicado omitido.' }), { status: 200 });
            }

            const parsedMeta = JSON.parse(orderMetadata);
            
            const orderData: OrderCreationData = {
                userId: parsedMeta.userId,
                addressId: parsedMeta.shippingAddressId,
                couponId: parsedMeta.couponId,
                status: 'pending',
                subtotal: parsedMeta.subtotal,
                discount: parsedMeta.discount,
                shippingCost: parsedMeta.shippingCost,
                total: paymentIntent.amount / 100, // Stripe amount is in cents
                deliveryDate: parsedMeta.deliveryDetails.deliveryDate,
                deliveryTimeSlot: parsedMeta.deliveryDetails.deliveryTimeSlot,
                dedication: parsedMeta.deliveryDetails.dedication,
                isAnonymous: parsedMeta.deliveryDetails.isAnonymous,
                signature: parsedMeta.deliveryDetails.signature,
            };

            const itemsForProcedure = parsedMeta.cartItems.map((item: any) => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
            }));

            // --- Lógica del pedido ---
            const newOrder = await orderService.createOrder(orderData, itemsForProcedure, connection, idempotencyKey);
            
            await paymentService.recordPayment({
                orderId: newOrder.id,
                provider: 'credit-card',
                transactionId: paymentIntent.id,
                amount: newOrder.total,
                status: 'completed',
            }, connection);

            if (orderData.couponId) {
                await couponService.incrementUseCount(orderData.couponId, connection);
            }

            // --- Enviar correos después de confirmar la transacción ---
            const dbUser = await userService.findByDbId(orderData.userId);
            if (!dbUser) {
                throw new Error('Usuario no encontrado para enviar correos.');
            }

            await connection.commit(); // Commit before sending emails

            const userName = `${dbUser.first_name || ''} ${dbUser.last_name || ''}`.trim();
            
            try {
                await Promise.all([
                    emailService.sendOrderConfirmationToUser(userName, dbUser.email, newOrder),
                    emailService.sendNewOrderNotificationToAdmin(newOrder)
                ]);
            } catch (emailError) {
                console.error(`Error al enviar correos para el pedido ${newOrder.id} (pago ${paymentIntent.id}):`, emailError);
                // No revertir la transacción, el pedido es válido. Solo registrar el error.
            }

        } catch (error) {
            console.error('Error al procesar el webhook:', error);
            await connection.rollback();
            // Notificar a Stripe de un error para que pueda reintentar.
            return new NextResponse('Error interno del servidor al procesar el webhook.', { status: 500 });
        } finally {
            connection.release();
        }
    }

    return new NextResponse(JSON.stringify({ received: true }), { status: 200 });
}
