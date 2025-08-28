// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

export function middleware(request: NextRequest) {
  // Clonar las cabeceras de la petición para poder modificarlas.
  const requestHeaders = new Headers(request.headers);
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Obtener el sessionId de las cookies de la petición.
  let sessionId = request.cookies.get(CART_SESSION_COOKIE)?.value;

  // Si no hay sessionId en las cookies, es un nuevo visitante.
  if (!sessionId) {
    // Generar un nuevo sessionId.
    sessionId = uuidv4();
    console.log(`No session cookie found. Generated new sessionId: ${sessionId}`);

    // Establecer el nuevo sessionId en la cabecera de la petición actual
    // para que las API Routes puedan acceder a él inmediatamente.
    requestHeaders.set('x-session-id', sessionId);
    
    // Establecer la cookie en la respuesta que se enviará al navegador.
    response.cookies.set({
      name: CART_SESSION_COOKIE,
      value: sessionId,
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 días
      path: '/',
    });
  } else {
    // Si la cookie ya existe, simplemente pasamos el valor en la cabecera
    // para un acceso consistente en las API Routes.
    requestHeaders.set('x-session-id', sessionId);
  }

  return response;
}

// Aplicar el middleware a las rutas relevantes, excluyendo assets y archivos estáticos.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|assets|Logo_Flor.svg).*)',
  ],
};
