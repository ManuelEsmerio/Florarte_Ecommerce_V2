// tokenManager.ts
let cachedToken: string | null = null;
let tokenExpiration: number | null = null; // epoch ms

export const getCachedToken = () => cachedToken;

export const saveToken = (token: string, expiresIn: number = 3600) => {
  cachedToken = token;
  tokenExpiration = Date.now() + expiresIn * 1000; // por defecto 1h
};

export const isTokenValid = () => {
  return cachedToken && tokenExpiration && Date.now() < tokenExpiration - 60000; // margen de 1min
};

export const clearToken = () => {
  cachedToken = null;
  tokenExpiration = null;
};
