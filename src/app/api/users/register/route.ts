
import { NextRequest } from 'next/server';
import { register } from '@/lib/controllers/user.controller';
import { errorHandler } from '@/lib/utils/api-utils';

const USE_FAKE_AUTH = process.env.NEXT_PUBLIC_USE_FAKE_AUTH === 'true';

/**
 * Handles public user registration ONLY IN FAKE AUTH MODE.
 * This endpoint is disabled in production.
 */
export async function POST(req: NextRequest) {
  if (!USE_FAKE_AUTH) {
    return errorHandler(new Error('This endpoint is for development purposes only and is disabled in production.'), 404);
  }
  
  // The 'register' controller handles the user creation.
  // We can trust it to only assign 'customer' role for public registration.
  return register(req);
}
