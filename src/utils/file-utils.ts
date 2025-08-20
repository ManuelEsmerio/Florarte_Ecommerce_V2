// src/utils/file-utils.ts
import { storage as adminStorage } from '@/lib/firebase-admin';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

/**
 * Saves a base64 encoded image to Firebase Storage, converting it to WebP.
 * @param base64Data The base64 data URI (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @param userId The ID of the user to create a unique folder.
 * @returns The public, signed URL of the saved image.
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
    const filename = `users/${userId}/profile_${Date.now()}.webp`;
    const file = bucket.file(filename);

    await file.save(webpBuffer, {
        metadata: {
            contentType: 'image/webp',
            cacheControl: 'public, max-age=31536000', // Cache por 1 año
        },
    });

    // Devolvemos la URL firmada para acceso público
    const [url] = await file.getSignedUrl({
        action: 'read',
        expires: '03-09-2491', // Una fecha muy lejana en el futuro
    });
    
    return url;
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
