import { api } from '../api.js';
import { pintarLista, tarjetaClase } from '../clases.js';
import { crear } from '../dom.js';
import { avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ALUMNO'] });

const mensaje = document.querySelector('#mensaje');

function cargar() {
  return pintarLista(async () => {
    const clases = await api('/clases/mis-inscripciones');
    return clases.map((clase) => tarjetaClase(clase, {
      antes: [crear('p', { class: 'card-clase-gym' }, clase.gimnasio_nombre)],
      despues: [clase.estado === 'CANCELADA'
        && crear('p', { class: 'badge badge-lleno' }, 'Esta clase fue cancelada por el gimnasio')],
      acciones: [formBoton({
        texto: 'Cancelar inscripción', clase: 'btn btn-danger btn-sm', mensaje,
        accion: async () => {
          await api(`/clases/${clase.id}/inscribir`, { metodo: 'DELETE' });
          await cargar();
          avisar(mensaje, 'Cancelaste tu inscripción.', false);
        },
      })],
    }));
  }, 'Todavía no te anotaste en ninguna clase.');
}

cargar();
