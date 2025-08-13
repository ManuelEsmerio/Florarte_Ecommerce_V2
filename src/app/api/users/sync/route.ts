// This endpoint is obsolete and has been removed for security and code cleanliness.
import {NextRequest} from 'next/server';
import {errorHandler} from '@/lib/utils/api-utils';

export async function POST(req: NextRequest) {
  return errorHandler(new Error('This endpoint is deprecated.'), 410);
}
