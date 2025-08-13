

import { NextRequest } from 'next/server';
import { z } from 'zod';
import { errorHandler, successResponse } from '../utils/api-utils';
import { stripeService } from '../services/stripe.service';
import { paypalService } from '../services/paypal.service';
import { cartService } from '../services/cart.service';

// This file is deprecated as the logic is now handled in /api/checkout/create-payment-intent
// and the webhook handler. It can be removed.
export const createPaymentIntent = async (req: NextRequest, userId: number) => {
  return errorHandler(new Error('This endpoint is deprecated.'), 410);
};
