
import { NextRequest } from 'next/server';
import { register } from '@/lib/controllers/user.controller';
import { isAdmin } from '@/lib/utils/auth';
import { errorHandler } from '@/lib/utils/api-utils';

const USE_FAKE_AUTH = process.env.NEXT_PUBLIC_USE_FAKE_AUTH === 'true';

/**
 * Handles user creation.
 * In production, this is admin-only.
 * In fake auth mode, this endpoint is used for public registration.
 */
export async function POST(req: NextRequest) {
  // If not in fake auth mode, this is a protected admin route.
  if (!USE_FAKE_AUTH) {
    const isRequestFromAdmin = await isAdmin(req);
    if (!isRequestFromAdmin) {
      return errorHandler(new Error('No autorizado'), 403);
    }
  }
  
  // The 'register' controller handles both admin creation and fake public registration.
  return register(req);
}
