// LEGACY DATABASE CONNECTION - DO NOT USE IN DEMO
// =================================================
// This file contains the original MySQL database connection logic. It has been
// intentionally commented out to ensure the application runs in a fully mocked,
// self-contained demo mode without any external database dependencies.
//
// WHY IS IT KEPT?
// This file is preserved as a reference for developers who might want to
// connect this application to a real MySQL database in the future.
//
// HOW TO REACTIVATE:
// 1. Uncomment the code below.
// 2. Install the MySQL driver: `npm install mysql2`.
// 3. Set up the required environment variables (.env.local) for your database:
//    - DB_HOST
//    - DB_USER
//    - DB_PASSWORD
//    - DB_NAME
// 4. Find and replace all mock repository logic (in src/repositories/*)
//    with the original service logic that uses this database connection.

/*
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

export async function dbWithAudit<T>(
  userId: number,
  queryFn: (connection: PoolConnection) => Promise<T>
): Promise<T> {
  let connection: PoolConnection | undefined;
  const currentPool = getPool();
  try {
    connection = await currentPool.getConnection();
    await connection.query('SET @audit_user_id = ?', [userId]);
    
    const result = await queryFn(connection);
    
    return result;
  } catch (error) {
    console.error("Error en la transacción auditada:", error);
    throw error;
  } finally {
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
*/

// Mock implementation to avoid breaking imports that are not yet refactored.
// This allows for a gradual refactoring process.
const dbMock = {
    query: async (sql: string, params?: any[]): Promise<[any[], any]> => { 
        console.warn("DB.query MOCK called. This should not happen in a fully mocked environment.");
        return Promise.resolve([[], []]); 
    },
    execute: async (sql: string, params?: any[]): Promise<[any[], any]> => { 
        console.warn("DB.execute MOCK called. This should not happen in a fully mocked environment.");
        return Promise.resolve([[], []]); 
    },
    getConnection: async () => {
        console.warn("DB.getConnection MOCK called. This should not happen in a fully mocked environment.");
        return Promise.resolve({
            query: async () => [[], []],
            execute: async () => [[], []],
            release: () => {},
        });
    }
};

export default dbMock;
