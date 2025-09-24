
// src/api/apiFetch.ts

import { auth } from "@/lib/firebase";
import { getCachedToken, saveToken } from "@/utils/tokenManager";

async function getValidToken(): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const idToken = await currentUser.getIdToken(true); // Force refresh
      saveToken(idToken);
      return idToken;
    } catch (error) {
      console.error("Error refreshing token:", error);
      return null;
    }
  }
  
  return getCachedToken();
}

export async function apiFetch(url: string, options: RequestInit = {}) {
  const idToken = await getValidToken();

  const headers: HeadersInit = {
    ...options.headers,
    ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
  };

  if (!(options.body instanceof FormData)) {
    if (!headers.hasOwnProperty('Content-Type')) {
      (headers as Record<string, string>)['Content-Type'] = 'application/json';
    }
  }

  return fetch(url, { ...options, headers });
}
