// Tarjeta y carga de las tres listas de clases (alumno, mis clases y gimnasio).
import { crear } from './dom.js';
import { horario } from './formato.js';
import { avisar } from './formulario.js';

export function tarjetaClase(clase, { antes = [], despues = [], acciones }) {
  return crear('li', {},
    crear('article', { class: 'card-clase' },
      crear('h3', {}, clase.nombre),
      ...antes.filter(Boolean),
      crear('p', { class: 'card-clase-horario' }, horario(clase)),
      ...despues.filter(Boolean),
      crear('div', { class: 'card-acciones' }, ...acciones)));
}

export async function pintarLista(obtenerTarjetas, textoVacio) {
  const lista = document.querySelector('#lista');
  try {
    const tarjetas = await obtenerTarjetas();
    lista.replaceChildren(...tarjetas);
    if (!tarjetas.length) lista.replaceChildren(crear('li', { class: 'text-muted' }, textoVacio));
  } catch (error) {
    avisar(document.querySelector('#mensaje'), error.message);
  }
}
