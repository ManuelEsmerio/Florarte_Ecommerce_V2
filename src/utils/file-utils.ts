// src/utils/file-utils.ts

/**
 * Constructs the public URL for a file stored in the /public directory or an external URL.
 * Ensures the path is always absolute for client-side routing.
 * @param relativePath The path to the file relative to the /public directory (e.g., "images/products/123/image.webp") or a full URL.
 * @returns The publicly accessible URL path (e.g., "/images/products/123/image.webp") or an empty string.
 */
export function getPublicUrlForPath(relativePath: string | null | undefined): string {
    if (!relativePath) {
        return "";
    }

    const pathStr = String(relativePath).trim();

    // Si ya es una URL absoluta, la devolvemos tal cual.
    if (pathStr.startsWith('http://') || pathStr.startsWith('https://') || pathStr.startsWith('data:')) {
        return pathStr;
    }

    // Si ya comienza con una barra, la ruta es correcta.
    if (pathStr.startsWith('/')) {
        return pathStr;
    }

    // Si no comienza con una barra, la añadimos.
    return `/${pathStr}`;
}
