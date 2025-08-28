// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

export function middleware(request: NextRequest) {
  let sessionId = request.cookies.get(CART_SESSION_COOKIE)?.value;
  
  // Clone the request headers and set a new header.
  // This is the correct way to modify headers in Next.js middleware.
  const requestHeaders = new Headers(request.headers);

  if (!sessionId) {
    sessionId = uuidv4();
    // Setting the header here makes it available to the API route in the current request.
    requestHeaders.set('x-session-id', sessionId);
  } else {
    // If the cookie already exists, ensure the header is also set for consistency.
    requestHeaders.set('x-session-id', sessionId);
  }
  
  // Create the response object with the modified headers.
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // If a new session ID was created, set it as a cookie on the response.
  if (!request.cookies.has(CART_SESSION_COOKIE)) {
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

  return response;
}

// Apply middleware to all relevant paths
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|assets).*)',
  ],
};