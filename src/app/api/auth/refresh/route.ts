
// This file is deprecated.
import { NextResponse } from 'next/server';

export async function POST() {
    return new NextResponse(JSON.stringify({ message: 'This endpoint is deprecated.' }), { status: 410 });
}
