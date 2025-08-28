// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

export function middleware(request: NextRequest) {
  // 1. Clona las cabeceras de la solicitud para poder modificarlas.
  const requestHeaders = new Headers(request.headers);
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // 2. Obtiene la cookie de sesión del carrito de la solicitud entrante.
  let sessionId = request.cookies.get(CART_SESSION_COOKIE)?.value;

  // 3. Si no existe una cookie de sesión, crea una nueva.
  if (!sessionId) {
    sessionId = uuidv4();
    console.log(`MIDDLEWARE: No session found. Creating new session ID: ${sessionId}`);

    // 4. Establece la nueva cookie en la respuesta que se enviará al cliente.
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

  // 5. Devuelve la respuesta, que puede incluir la nueva cookie si se creó.
  return response;
}

// 6. Define en qué rutas se ejecutará este middleware.
// Se aplica a todas las rutas excepto las de assets estáticos y archivos de Next.js.
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|assets).*)',
  ],
};
