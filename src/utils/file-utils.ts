

// src/utils/file-utils.ts
import { storage as adminStorage } from '@/lib/firebase-admin';
import sharp from 'sharp';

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
            cacheControl: 'public, max-age=300',
        },
        public: true,
    });
    
    return filePath;
}

/**
 * Saves an uploaded product image file to Firebase Storage.
 * @param file The file object from FormData.
 * @param filename A unique name for the file (e.g., product-slug-timestamp).
 * @returns The public URL of the saved WebP image.
 */
export async function saveProductImage(file: File, filename: string): Promise<string> {
    const imageBuffer = Buffer.from(await file.arrayBuffer());

    const webpBuffer = await sharp(imageBuffer)
        .webp({ quality: 80 })
        .toBuffer();

    const bucket = adminStorage.bucket();
    const filePath = `products/${filename}.webp`;
    const fileRef = bucket.file(filePath);

    await fileRef.save(webpBuffer, {
        metadata: {
            contentType: 'image/webp',
            cacheControl: 'public, max-age=3600',
        },
        public: true,
    });

    return filePath;
}

/**
 * Saves an uploaded category image file to Firebase Storage.
 * @param file The file object from FormData.
 * @param categoryId The ID of the category.
 * @returns The storage path of the saved WebP image.
 */
export async function saveCategoryImage(file: File, categoryId: number): Promise<string> {
    const imageBuffer = Buffer.from(await file.arrayBuffer());

    const webpBuffer = await sharp(imageBuffer)
        .webp({ quality: 80 })
        .toBuffer();

    const bucket = adminStorage.bucket();
    const filePath = `categories/${categoryId}/image.webp`;
    const fileRef = bucket.file(filePath);

    await fileRef.save(webpBuffer, {
        metadata: {
            contentType: 'image/webp',
            cacheControl: 'public, max-age=3600',
        },
        public: true,
    });

    return filePath;
}


/**
 * Constructs the public URL for a file in a Firebase Storage bucket.
 * @param filePath The path to the file in the bucket (e.g., "users/123/profile.webp").
 * @returns The permanent, publicly accessible URL.
 */
export function getPublicUrlForPath(filePath: string): string {
    if (!filePath || !filePath.includes('/')) return ""; // Basic check for valid path
    const bucketName = adminStorage.bucket().name;
    // Note: Standard public URL format, requires object to be publicly accessible.
    return `https://storage.googleapis.com/${bucketName}/${filePath}`;
}
