
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * Saves a base64 encoded image to the filesystem.
 * @param base64Data The base64 data URI (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @param userFolder A unique folder name for the user.
 * @returns The public URL path of the saved image.
 */
export function saveBase64Image(base64Data: string, userFolder: string): string {
    // 1. Validate and extract image data and type
    const match = base64Data.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match) {
        throw new Error('Invalid base64 image data');
    }

    const imageType = match[1]; // e.g., "image/png"
    const base64Image = match[2];
    const extension = imageType.split('/')[1]; // e.g., "png"

    // 2. Create a buffer from the base64 string
    const imageBuffer = Buffer.from(base64Image, 'base64');

    // 3. Define the path and filename
    const filename = `profile_${Date.now()}.${extension}`;
    const userDirPath = path.join(process.cwd(), 'public', 'assets', 'users', userFolder);
    const filePath = path.join(userDirPath, filename);

    // 4. Ensure the directory exists
    // The `recursive: true` option creates parent directories if they don't exist.
    fs.mkdirSync(userDirPath, { recursive: true });

    // 5. Write the file to the public directory
    fs.writeFileSync(filePath, imageBuffer);

    // 6. Return the public URL path
    // path.join uses backslashes on Windows, which doesn't work for URLs.
    // So we manually construct the URL path with forward slashes.
    return `/assets/users/${userFolder}/${filename}`;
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
