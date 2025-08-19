// src/middleware.ts
import { NextResponse } from "next/server";
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';

export async function middleware(req: Request) {
  const token = req.headers.get("authorization")?.split("Bearer ")[1];

  if (!token) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    await firebaseAdminAuth.verifyIdToken(token, true);
    return NextResponse.next();
  } catch {
    return NextResponse.json({ error: "Token inválido o expirado" }, { status: 401 });
  }
}

export const config = {
  matcher: ["/api/wishlist/:path*", "/api/shipping/:path*"],
};
