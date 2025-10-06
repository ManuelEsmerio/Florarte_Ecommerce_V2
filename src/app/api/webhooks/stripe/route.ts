// src/app/api/webhooks/stripe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { orderService } from '@/services/orderService';
import { errorHandler, successResponse } from '@/utils/api-utils';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export async function POST(req: NextRequest) {
  const buf = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return errorHandler(new Error('Falta la firma de Stripe.'), 400);
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return errorHandler(new Error(`Error en la verificación del webhook: ${err.message}`), 400);
  }
  
  try {
    let result;
    
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntentSucceeded = event.data.object;
        result = await orderService.finalizeOrderFromWebhook({
          gateway: 'stripe',
          intentId: paymentIntentSucceeded.id,
          transactionId: paymentIntentSucceeded.latest_charge as string | null,
          status: 'exitoso',
          amountCaptured: paymentIntentSucceeded.amount_received / 100, // Stripe usa centavos
          currency: paymentIntentSucceeded.currency,
          rawEvent: JSON.stringify(event),
        });
        break;

      case 'payment_intent.payment_failed':
        const paymentIntentFailed = event.data.object;
        result = await orderService.finalizeOrderFromWebhook({
          gateway: 'stripe',
          intentId: paymentIntentFailed.id,
          transactionId: null,
          status: 'fallido',
          amountCaptured: 0,
          currency: paymentIntentFailed.currency,
          rawEvent: JSON.stringify(event),
        });
        break;
      
      // ... puedes manejar otros eventos como charge.refunded aquí
        
      default:
        console.log(`Evento de webhook no manejado: ${event.type}`);
    }
    
    return successResponse({ received: true, ...result });

  } catch (error: any) {
      // Devolver un error 500 para que Stripe reintente el webhook si hay un error de procesamiento
      return errorHandler(error, 500);
  }
}
