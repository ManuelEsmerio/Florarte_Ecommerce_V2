// src/services/auth.service.ts
'use client';

import { allUsers } from '@/lib/data/user-data';
import type { User, LoginCredentials, RegisterData } from '@/lib/definitions';
import { v4 as uuidv4 } from 'uuid';

const USER_STORAGE_KEY = 'florarte_user_session';

/**
 * Simula el inicio de sesión de un usuario.
 */
export const login = (credentials: LoginCredentials): User => {
  const { email } = credentials;
  const user = allUsers.find(u => u.email === email && !u.is_deleted);

  if (!user) {
    throw new Error('Credenciales inválidas o usuario no encontrado.');
  }

  // En una app real, aquí validarías la contraseña. Para la demo, el email es suficiente.
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
  return user;
};

/**
 * Simula el registro de un nuevo usuario.
 */
export const register = (data: RegisterData): User => {
  const { email, name, password } = data;
  
  const existingUser = allUsers.find(u => u.email === email);
  if (existingUser) {
    throw new Error('El correo electrónico ya está registrado.');
  }

  const newUser: User = {
    id: allUsers.length + 1,
    uid: uuidv4(),
    name,
    email,
    role: 'customer',
    loyalty_points: 0,
    created_at: new Date().toISOString(),
  };

  // En una demo real, esto no persistirá entre recargas del servidor.
  // Para la demo, el usuario se guarda en localStorage después del registro.
  allUsers.push(newUser);
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
  }
  return newUser;
};

/**
 * Cierra la sesión del usuario.
 */
export const logout = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
};

/**
 * Obtiene el usuario actual desde localStorage.
 */
export const getCurrentUser = (): User | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  const userJson = localStorage.getItem(USER_STORAGE_KEY);
  if (!userJson) {
    return null;
  }
  try {
    return JSON.parse(userJson);
  } catch (e) {
    return null;
  }
};
