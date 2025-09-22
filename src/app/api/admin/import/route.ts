// src/app/api/admin/import/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';

/**
 * POST /api/admin/import
 * Endpoint para manejar la carga masiva de archivos CSV.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) return errorHandler(new Error('Acceso denegado.'), 401);

    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') return errorHandler(new Error('Acceso prohibido.'), 403);

    const formData = await req.formData();
    const dataType = formData.get('dataType') as string;
    const file = formData.get('file') as File | null;

    if (!dataType) {
      return errorHandler(new Error('No se especificó el tipo de dato a importar.'), 400);
    }
    if (!file || file.size === 0) {
      return errorHandler(new Error('No se subió ningún archivo.'), 400);
    }
    if (file.type !== 'text/csv') {
        return errorHandler(new Error('El archivo debe ser de tipo CSV.'), 400);
    }

    // --- Lógica de Procesamiento (SIMULACIÓN) ---
    // En una implementación real, aquí se leería el CSV, se parsearía,
    // se validaría cada fila y se insertaría en la base de datos
    // correspondiente al 'dataType'.
    
    // Por ahora, solo confirmamos la recepción.
    console.log(`[API_IMPORT] Admin ${user.email} subió un archivo para importar datos de tipo: ${dataType}`);
    console.log(`[API_IMPORT] Nombre del archivo: ${file.name}, Tamaño: ${file.size} bytes`);
    
    // Simular un tiempo de procesamiento
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // --- FIN SIMULACIÓN ---

    return successResponse({
      message: `El archivo '${file.name}' para '${dataType}' fue recibido y será procesado. Recibirás una notificación al finalizar.`
    });

  } catch (error) {
    console.error('[API_ADMIN_IMPORT_ERROR]', error);
    return errorHandler(error);
  }
}
