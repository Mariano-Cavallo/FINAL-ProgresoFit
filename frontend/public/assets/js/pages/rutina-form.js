// Sirve para /entrenador/rutinas/nueva y /entrenador/rutinas/editar?id=
import { api } from '../api.js';
import { completar } from '../edicion.js';
import { idDeLaUrl } from '../formato.js';
import { alEnviar, avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ENTRENADOR'] });

const formulario = document.querySelector('#form-rutina');
const mensaje = document.querySelector('#mensaje');
const esEdicion = location.pathname.endsWith('/editar');
const id = idDeLaUrl();

alEnviar(formulario, mensaje, async (campos) => {
  if (esEdicion) {
    await api(`/rutinas/${id}`, { metodo: 'PUT', datos: campos });
    location.assign('/entrenador/rutinas');
  } else {
    const rutina = await api('/rutinas', { metodo: 'POST', datos: campos });
    location.assign(`/entrenador/rutinas/gestionar?id=${rutina.id}`);
  }
});

if (esEdicion) {
  if (!id) location.replace('/entrenador/rutinas');
  try {
    const { titulo, descripcion, objetivo } = await api(`/rutinas/${id}`);
    completar(formulario, { titulo, descripcion, objetivo });
  } catch (error) {
    formulario.querySelector('[type="submit"]').disabled = true;
    avisar(mensaje, error.message);
  }
}
