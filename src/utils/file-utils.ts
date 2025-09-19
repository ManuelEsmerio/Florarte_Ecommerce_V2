// src/utils/file-utils.ts

/**
 * Constructs the public URL for a file stored in the /public directory.
 * @param relativePath The path to the file relative to the /public directory (e.g., "images/products/123/image.webp").
 * @returns The publicly accessible URL path (e.g., "/images/products/123/image.webp").
 */
export function getPublicUrlForPath(relativePath: string | null | undefined): string {
    if (!relativePath) return "";

    // Asegurarse de que la ruta comience con una barra.
    return relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
}
