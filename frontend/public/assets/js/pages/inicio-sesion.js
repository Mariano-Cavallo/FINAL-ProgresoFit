import { api } from '../api.js';
import { montarLayout } from '../layout.js';

montarLayout();

const formulario = document.querySelector('#form-inicio-sesion');
const mensajeError = document.querySelector('#error');
const boton = formulario.querySelector('button[type="submit"]');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensajeError.hidden = true;
  boton.disabled = true;

  const datos = Object.fromEntries(new FormData(formulario));
  try {
    await api('/auth/login', { metodo: 'POST', datos });
    location.assign('/');
  } catch (error) {
    mensajeError.textContent = error.message;
    mensajeError.hidden = false;
  } finally {
    boton.disabled = false;
  }
});
