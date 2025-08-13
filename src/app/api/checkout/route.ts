

import { NextRequest } from 'next/server';
import { errorHandler } from '@/lib/utils/api-utils';

// This endpoint is now deprecated. The logic has been moved to:
// 1. /api/checkout/create-payment-intent (to initiate payment)
// 2. /api/webhooks/stripe (to fulfill the order after successful payment)
export async function POST(req: NextRequest) {
    return errorHandler(new Error('This endpoint is deprecated. Use /api/checkout/create-payment-intent instead.'), 410);
}
