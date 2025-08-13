

import { NextRequest, NextResponse } from 'next/server';
import { getProductBySlug, updateProduct, deleteProduct } from '@/lib/controllers/product.controller';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler } from '@/lib/utils/api-utils';

type RouteParams = {
    params: {
        id: string // This is actually the slug
    }
}

export async function GET(req: NextRequest, { params }: RouteParams) {
    const slug = params.id;
    const decodedToken = await getDecodedToken(req);
    return getProductBySlug(slug, decodedToken);
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
    const slug = params.id;
    return updateProduct(slug, req);
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
    const slug = params.id;
    return deleteProduct(slug, req);
}
