// Ayudantes para enviar formularios y mostrar el resultado.
import { crear } from './dom.js';

export function avisar(elemento, texto, esError = true) {
  elemento.textContent = texto;
  elemento.className = esError ? 'error-msg' : 'ok-msg';
  elemento.hidden = !texto;
  if (texto) elemento.scrollIntoView({ block: 'nearest' });
}

// Envía el formulario con JavaScript. Si accion() falla, muestra el error del backend.
export function alEnviar(formulario, mensaje, accion) {
  formulario.addEventListener('submit', async (evento) => {
    if (evento.defaultPrevented) return; // FormValidation ya encontró errores
    evento.preventDefault();
    const boton = evento.submitter ?? formulario.querySelector('[type="submit"]');
    avisar(mensaje, '');
    boton.disabled = true;
    try {
      await accion(Object.fromEntries(new FormData(formulario)));
    } catch (error) {
      avisar(mensaje, error.message);
    } finally {
      boton.disabled = false;
    }
  });
}

// Botón suelto dentro de su propio <form> (seguir, anotarse, eliminar...).
// etiqueta: nombre accesible para botones cuyo texto es un símbolo.
export function formBoton({ texto, clase, mensaje, confirmacion, etiqueta, accion }) {
  const boton = crear('button', { type: 'submit', class: clase, 'aria-label': etiqueta }, ...[texto].flat());
  const formulario = crear('form', {}, boton);
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (confirmacion && !confirm(confirmacion)) return;
    avisar(mensaje, '');
    boton.disabled = true;
    try {
      await accion();
    } catch (error) {
      avisar(mensaje, error.message);
    } finally {
      boton.disabled = false;
    }
  });
  return formulario;
}
