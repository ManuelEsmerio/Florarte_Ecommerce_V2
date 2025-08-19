// src/api/apiFetch.ts

import { auth } from "@/lib/firebase";

export async function apiFetch(url: string, options: RequestInit = {}) {
  const currentUser = auth.currentUser;
  const idToken = currentUser ? await currentUser.getIdToken() : null;

  const headers = {
    ...(options.headers || {}),
    "Content-Type": "application/json",
    ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
  };

  return fetch(url, { ...options, headers });
}
