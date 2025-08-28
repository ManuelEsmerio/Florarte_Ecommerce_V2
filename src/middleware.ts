// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

export function middleware(request: NextRequest) {
  let sessionId = request.cookies.get(CART_SESSION_COOKIE)?.value;
  const response = NextResponse.next();

  if (!sessionId) {
    sessionId = uuidv4();
    // Set the cookie for future requests
    response.cookies.set({
      name: CART_SESSION_COOKIE,
      value: sessionId,
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 días
      path: '/',
    });
  }
  
  // Ensure the API route has access to the session ID on the current request
  response.headers.set('x-session-id', sessionId);

  return response;
}

// Apply middleware to all relevant paths
export const config = {
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico|assets).*)',
  ],
};
