
import { NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/controllers/user.controller';
import { getDecodedToken } from '@/lib/utils/auth';

/**
 * Endpoint dedicated to fetching the current authenticated user's profile.
 * This ensures that the client-side session can be re-hydrated with the latest
 * user data from the database, including all associated addresses.
 */
export async function GET(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  return getCurrentUser(decodedToken);
}
