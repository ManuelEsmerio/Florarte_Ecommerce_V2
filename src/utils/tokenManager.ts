// src/utils/tokenManager.ts

// Este módulo gestiona un token en memoria para evitar llamadas innecesarias a Firebase.
// Es solo para el lado del cliente.

let cachedToken: string | null = null;
// El token de Firebase expira en 1 hora (3600s). Guardamos en ms.
let tokenExpiration: number | null = null; 

export const getCachedToken = (): string | null => {
  if (cachedToken && tokenExpiration && Date.now() < tokenExpiration) {
    return cachedToken;
  }
  return null;
};

export const saveToken = (token: string, expiresInSeconds: number = 3600) => {
  cachedToken = token;
  // Guardamos el tiempo de expiración con un margen de seguridad de 60 segundos.
  tokenExpiration = Date.now() + (expiresInSeconds - 60) * 1000;
};

export const isTokenValid = (): boolean => {
    return !!getCachedToken();
};

export const clearToken = () => {
  cachedToken = null;
  tokenExpiration = null;
};
