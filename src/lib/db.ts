// lib/db.ts
import mysql from 'mysql2/promise'
import type { Pool, PoolConnection } from 'mysql2/promise';

// Declara una variable global para el pool.
// Esto es clave para reutilizar la misma instancia en un entorno serverless.
declare global {
  var pool: Pool | null;
}

function getPool(): Pool {
  // Si el pool ya existe en el ámbito global, lo reutilizamos.
  if (global.pool) {
    return global.pool;
  }
  
  // Si no, creamos uno nuevo y lo asignamos a la variable global.
  console.log("Creando un nuevo pool de conexiones MySQL...");
  global.pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  return global.pool;
}

/**
 * Ejecuta una consulta dentro de una conexión, asegurando que la variable
 * de sesión @audit_user_id esté establecida para los triggers de auditoría.
 * @param userId El ID del usuario que realiza la acción.
 * @param queryFn Una función que recibe la conexión y ejecuta la consulta.
 * @returns El resultado de la función queryFn.
 */
export async function dbWithAudit<T>(
  userId: number,
  queryFn: (connection: PoolConnection) => Promise<T>
): Promise<T> {
  let connection: PoolConnection | undefined;
  const currentPool = getPool();
  try {
    connection = await currentPool.getConnection();
    // Establece el ID de usuario para la auditoría en esta sesión específica.
    // Esta variable solo existe para esta conexión y no interfiere con otras.
    await connection.query('SET @audit_user_id = ?', [userId]);
    
    // Ejecuta la lógica de la consulta principal.
    const result = await queryFn(connection);
    
    return result;
  } catch (error) {
    console.error("Error en la transacción auditada:", error);
    throw error;
  } finally {
    // Limpia la variable de sesión y libera la conexión.
    if (connection) {
      await connection.query('SET @audit_user_id = NULL');
      connection.release();
    }
  }
}

export default {
    query: (sql: string, params?: any[]) => getPool().query(sql, params),
    execute: (sql: string, params?: any[]) => getPool().execute(sql, params),
    getConnection: () => getPool().getConnection(),
};
