
// src/api/apiFetch.ts

import { auth } from "@/lib/firebase";

export async function apiFetch(url: string, options: RequestInit = {}) {
  const currentUser = auth.currentUser;
  const idToken = currentUser ? await currentUser.getIdToken() : null;

  const headers: HeadersInit = {
    ...options.headers,
    ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
  };

  // Do not set Content-Type for FormData, let the browser handle it.
  // For other requests, default to application/json if not specified.
  if (!(options.body instanceof FormData)) {
    if (!headers.hasOwnProperty('Content-Type')) {
      (headers as Record<string, string>)['Content-Type'] = 'application/json';
    }
  }

  return fetch(url, { ...options, headers });
}