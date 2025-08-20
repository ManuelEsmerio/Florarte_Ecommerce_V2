// src/utils/file-utils.ts
import { storage as adminStorage } from '@/lib/firebase-admin';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

/**
 * Saves a base64 encoded image to Firebase Storage as a public WebP file.
 * @param base64Data The base64 data URI (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @param userId The ID of the user to create a unique folder.
 * @returns The public URL of the saved image.
 */
export async function saveProfilePicture(base64Data: string, userId: number): Promise<string> {
    const match = base64Data.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match) {
        throw new Error('Invalid base64 image data');
    }

    const base64Image = match[2];
    const imageBuffer = Buffer.from(base64Image, 'base64');
    
    const webpBuffer = await sharp(imageBuffer)
      .webp({ quality: 80 })
      .toBuffer();

    const bucket = adminStorage.bucket();
    const filePath = `users/${userId}/profile.webp`;
    const file = bucket.file(filePath);

    await file.save(webpBuffer, {
        metadata: {
            contentType: 'image/webp',
            // Opcional: añade un control de caché para que los navegadores actualicen la imagen.
            cacheControl: 'public, max-age=300',
        },
        // Hacemos el archivo públicamente legible.
        public: true,
    });
    
    // Devolvemos la URL pública del archivo.
    return getPublicUrlForPath(filePath);
}

/**
 * Constructs the public URL for a file in a Firebase Storage bucket.
 * @param filePath The path to the file in the bucket (e.g., "users/123/profile.webp").
 * @returns The permanent, publicly accessible URL.
 */
export function getPublicUrlForPath(filePath: string): string {
    if (!filePath) return "";
    const bucketName = adminStorage.bucket().name;
    return `https://storage.googleapis.com/${bucketName}/${filePath}`;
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
