import { NextRequest, NextResponse } from 'next/server';
import { getCategoryBySlug } from '@/lib/controllers/category.controller';

type RouteParams = {
    params: {
        slug: string
    }
}

export async function GET(req: NextRequest, { params }: RouteParams) {
    const slug = params.slug;
    return getCategoryBySlug(slug);
}
