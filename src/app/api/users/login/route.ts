
// This file is now deprecated as Firebase handles login directly on the client.
// It can be safely removed or left as is for reference.
import { NextResponse } from 'next/server';

export async function POST() {
    return new NextResponse(JSON.stringify({ message: 'This endpoint is deprecated. Use Firebase client SDK for login.' }), { status: 410 });
}
