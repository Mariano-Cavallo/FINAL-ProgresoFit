// La sesión vive en una cookie HttpOnly: acá solo se le pregunta al backend quién es.
import { api } from './api.js';

// Devuelve el usuario logueado, o null si es un visitante.
export async function obtenerUsuario() {
  try {
    return await api('/auth/me');
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function cerrarSesion() {
  await api('/auth/logout', { metodo: 'POST' });
  location.assign('/');
}
