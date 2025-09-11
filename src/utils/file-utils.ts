// src/utils/file-utils.ts
import { storage as adminStorage } from '@/lib/firebase-admin';
import sharp from 'sharp';

/**
 * Constructs the public URL for a file in a Firebase Storage bucket.
 * @param filePath The path to the file in the bucket (e.g., "users/123/profile.webp").
 * @returns The permanent, publicly accessible URL.
 */
export function getPublicUrlForPath(filePath: string): string {
    if (!filePath || !filePath.includes('/')) return ""; // Basic check for valid path
    
    // The public URL is constructed from the bucket name and the file path.
    // This format is consistent and doesn't require signing URLs for public objects.
    const bucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    if (!bucketName) {
        console.error("Firebase Storage bucket name is not configured.");
        return "";
    }
    
    // Replaces spaces with %20 for URL compatibility
    const encodedFilePath = filePath.replace(/ /g, '%20');

    return `https://storage.googleapis.com/${bucketName}/${encodedFilePath}`;
}
