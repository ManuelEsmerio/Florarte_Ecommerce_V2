
import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error('STRIPE_SECRET_KEY no está configurada en las variables de entorno.');
}

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2024-04-10',
  typescript: true,
});


interface Metadata {
  [key: string]: any;
}

export const stripeService = {
  /**
   * Creates a Stripe Payment Intent.
   * @param amount - The amount in the smallest currency unit (e.g., cents).
   * @param currency - The currency code (e.g., 'mxn').
   * @param metadata - Additional data to store with the payment intent.
   * @returns A Stripe PaymentIntent object.
   */
  createPaymentIntent: async (amount: number, currency: string, metadata: Metadata) => {
    
    if (amount <= 0) {
        throw new Error('El monto del pago debe ser positivo.');
    }
    
    try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount,
          currency,
          metadata,
          automatic_payment_methods: { enabled: true },
        });
        return paymentIntent;
    } catch (error) {
        console.error("Error creating Stripe PaymentIntent:", error);
        if (error instanceof Stripe.errors.StripeError) {
            throw new Error(`Error de Stripe: ${error.message}`);
        }
        throw new Error('No se pudo crear la intención de pago.');
    }
  },

  /**
   * Retrieves a Payment Intent from Stripe.
   * @param paymentIntentId The ID of the Payment Intent.
   * @returns The Stripe PaymentIntent object.
   */
  retrievePaymentIntent: async (paymentIntentId: string) => {
      try {
          const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
          return paymentIntent;
      } catch (error) {
          console.error(`Error retrieving Stripe PaymentIntent ${paymentIntentId}:`, error);
          if (error instanceof Stripe.errors.StripeError) {
            throw new Error(`Error de Stripe: ${error.message}`);
          }
          throw new Error('No se pudo recuperar la intención de pago.');
      }
  }
};
