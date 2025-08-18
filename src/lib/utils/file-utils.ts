
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * Saves a base64 encoded image to the filesystem, converting it to WebP.
 * @param base64Data The base64 data URI (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @param userId The ID of the user to create a unique folder.
 * @returns The public URL path of the saved .webp image.
 */
export async function saveProfilePicture(base64Data: string, userId: number): Promise<string> {
    const match = base64Data.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match) {
        throw new Error('Invalid base64 image data');
    }

    const base64Image = match[2];
    const imageBuffer = Buffer.from(base64Image, 'base64');
    
    const filename = `profile_${Date.now()}.webp`;
    const userDirPath = path.join(process.cwd(), 'public', 'assets', 'users', String(userId));
    const filePath = path.join(userDirPath, filename);

    // Ensure the directory exists
    fs.mkdirSync(userDirPath, { recursive: true });

    // Convert to WebP and save
    await sharp(imageBuffer)
        .webp({ quality: 80 })
        .toFile(filePath);

    // Return the public URL path
    return `/assets/users/${String(userId)}/${filename}`;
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
