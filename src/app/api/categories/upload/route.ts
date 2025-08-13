
import { NextRequest, NextResponse } from 'next/server';
import { saveCategoryImage } from '@/lib/utils/file-utils';
import { isAdmin } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';

export async function POST(req: NextRequest) {
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const formData = await req.formData();
        const image = formData.get('image') as File | null;
        const categoryName = formData.get('categoryName') as string;

        if (!image) {
            return errorHandler(new Error('No se subió ninguna imagen.'), 400);
        }
        if (!categoryName) {
            return errorHandler(new Error('El nombre de la categoría es requerido.'), 400);
        }

        const baseFilename = categoryName.trim().toLowerCase().replace(/\s+/g, '_');
        const filename = `${baseFilename}_${Date.now()}`;
        const url = await saveCategoryImage(image, filename);

        return successResponse({ url });

    } catch (error) {
        console.error("Image upload error:", error);
        return errorHandler(error);
    }
}
