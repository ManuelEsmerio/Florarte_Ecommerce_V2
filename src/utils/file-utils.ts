// src/utils/file-utils.ts
import { storage as adminStorage } from '@/lib/firebase-admin';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

/**
 * Saves a base64 encoded image to Firebase Storage as a private WebP file.
 * @param base64Data The base64 data URI (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @param userId The ID of the user to create a unique folder.
 * @returns The storage path of the saved image (e.g., "users/123/profile.webp").
 */
export async function saveProfilePicture(base64Data: string, userId: number): Promise<string> {
    const match = base64Data.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match) {
        throw new Error('Invalid base64 image data');
    }

    const base64Image = match[2];
    const imageBuffer = Buffer.from(base64Image, 'base64');
    
    // Convert to WebP using sharp
    const webpBuffer = await sharp(imageBuffer)
      .webp({ quality: 80 }) // Adjust quality as needed
      .toBuffer();

    const bucket = adminStorage.bucket();
    // La ruta del archivo ya no incluye una fecha para que se pueda sobreescribir
    const filePath = `users/${userId}/profile.webp`;
    const file = bucket.file(filePath);

    await file.save(webpBuffer, {
        metadata: {
            contentType: 'image/webp',
        },
        // Los archivos son privados por defecto, no es necesario cambiar la visibilidad.
    });
    
    // Devolvemos la RUTA del archivo, no la URL.
    return filePath;
}

/**
 * Generates a short-lived signed URL for a private file in Firebase Storage.
 * @param filePath The path to the file in the bucket (e.g., "users/123/profile.webp").
 * @returns A temporary, publicly accessible URL.
 */
export async function getSignedUrlForPath(filePath: string): Promise<string> {
    if (!filePath) return "";
    try {
        const bucket = adminStorage.bucket();
        const file = bucket.file(filePath);

        const [url] = await file.getSignedUrl({
            action: 'read',
            // La URL expira en 1 hora.
            expires: Date.now() + 60 * 60 * 1000, 
        });

        return url;
    } catch (error) {
        console.error(`Failed to get signed URL for ${filePath}:`, error);
        // Devuelve una cadena vacía o una URL de imagen predeterminada si falla.
        return "";
    }
}


/**
 * Saves an uploaded image file to the filesystem for products, converting it to WebP.
 * @param file The file object (e.g., from FormData).
 * @param filename The desired filename without extension.
 * @returns The public URL path of the saved .webp image.
 */
export async function saveProductImage(file: File, filename: string): Promise<string> {
    const imageBuffer = Buffer.from(await file.arrayBuffer());

    const finalFilename = `${filename}.webp`;
    
    const dirPath = path.join(process.cwd(), 'public', 'assets', 'products');
    const filePath = path.join(dirPath, finalFilename);

    fs.mkdirSync(dirPath, { recursive: true });

    await sharp(imageBuffer)
        .webp({ quality: 80 })
        .toFile(filePath);

    return `/assets/products/${finalFilename}`;
}

/**
 * Saves an uploaded image file to the filesystem for categories, converting it to WebP.
 * @param file The file object (e.g., from FormData).
 * @param filename The desired filename without extension.
 * @returns The public URL path of the saved .webp image.
 */
export async function saveCategoryImage(file: File, filename: string): Promise<string> {
    const imageBuffer = Buffer.from(await file.arrayBuffer());

    const finalFilename = `${filename}.webp`;
    
    const dirPath = path.join(process.cwd(), 'public', 'assets', 'categories');
    const filePath = path.join(dirPath, finalFilename);

    fs.mkdirSync(dirPath, { recursive: true });

    await sharp(imageBuffer)
        .webp({ quality: 80 })
        .toFile(filePath);

    return `/assets/categories/${finalFilename}`;
}
