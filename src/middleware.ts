
// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';

// El middleware de sesión ya no es necesario aquí, ya que la lógica
// de creación y sincronización de la sesión del carrito de invitado
// se ha movido a un componente de cliente (`CartSessionBootstrap.tsx`)
// para garantizar que se ejecute en el navegador.

// Este middleware se puede eliminar o dejar vacío si no se usa para otras cosas.
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

// Actualizamos el matcher para que ya no se ejecute en todas las rutas,
// o lo eliminamos si el middleware se vacía.
export const config = {
  matcher: [
    // Ya no es necesario que el middleware se ejecute para gestionar la sesión del carrito.
    // Puedes añadir aquí otras rutas si necesitas el middleware para otros propósitos.
    // '/api/some-other-route/:path*',
  ],
};
