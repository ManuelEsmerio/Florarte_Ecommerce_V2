
import { NextRequest, NextResponse } from 'next/server';
import { saveProductImage } from '@/lib/utils/file-utils';
import { isAdmin } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';

export async function POST(req: NextRequest) {
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const formData = await req.formData();
        const images = formData.getAll('images') as File[];
        const productName = formData.get('productName') as string;

        if (!images || images.length === 0) {
            return errorHandler(new Error('No se subieron imágenes.'), 400);
        }
        if (!productName) {
            return errorHandler(new Error('El nombre del producto es requerido.'), 400);
        }

        const baseFilename = productName.trim().replace(/\s+/g, '_');
        const urls: { [tempId: string]: string } = {};

        for (const file of images) {
            const tempId = file.name; // The blob URL was sent as the filename
            const filename = `${baseFilename}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
            const url = await saveProductImage(file, filename);
            urls[tempId] = url;
        }

        return successResponse({ urls });

    } catch (error) {
        console.error("Image upload error:", error);
        return errorHandler(error);
    }
}
