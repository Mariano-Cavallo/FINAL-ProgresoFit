import { api } from '../api.js';
import { pintarLista, tarjetaClase } from '../clases.js';
import { crear } from '../dom.js';
import { avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['GIMNASIO', 'ADMIN'] });

const mensaje = document.querySelector('#mensaje');

function cargar() {
  return pintarLista(async () => {
    const clases = await api('/clases/mias');
    return clases.map((clase) => tarjetaClase(clase, {
      antes: [clase.descripcion && crear('p', { class: 'text-muted' }, clase.descripcion)],
      despues: [crear('p', { class: 'card-clase-cupo' },
        `Inscriptos: ${clase.inscriptos} / ${clase.cupo_maximo} `,
        clase.inscriptos >= clase.cupo_maximo && crear('span', { class: 'badge badge-lleno' }, 'Llena'))],
      acciones: [
        crear('a', { href: `/gimnasio/clases/inscriptos?id=${clase.id}`, class: 'btn btn-secondary btn-sm' }, 'Ver inscriptos'),
        formBoton({
          texto: 'Cancelar clase', clase: 'btn btn-danger btn-sm', mensaje,
          confirmacion: '¿Cancelar esta clase? Los inscriptos la van a ver como cancelada.',
          accion: async () => {
            await api(`/clases/${clase.id}`, { metodo: 'DELETE' });
            await cargar();
            avisar(mensaje, 'Clase cancelada.', false);
          },
        }),
      ],
    }));
  }, 'Todavía no creaste ninguna clase.');
}

await cargar();
if (new URLSearchParams(location.search).has('creada')) avisar(mensaje, 'Clase creada.', false);
