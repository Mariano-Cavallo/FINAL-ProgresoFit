import { api } from '../api.js';
import { crear } from '../dom.js';
import { avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ENTRENADOR'] });

const lista = document.querySelector('#lista');
const mensaje = document.querySelector('#mensaje');

function tarjeta(rutina) {
  return crear('li', {},
    crear('article', { class: 'card-rutina-panel' },
      crear('div', { class: 'card-rutina-info' },
        crear('h3', {}, rutina.titulo),
        rutina.descripcion && crear('p', { class: 'text-muted' }, rutina.descripcion),
        rutina.objetivo && crear('span', { class: 'tag-objetivo' }, rutina.objetivo)),
      crear('div', { class: 'card-acciones' },
        crear('a', { href: `/entrenador/rutinas/gestionar?id=${rutina.id}`, class: 'btn btn-primary btn-sm' }, 'Editar días y ejercicios'),
        crear('a', { href: `/entrenador/rutinas/editar?id=${rutina.id}`, class: 'btn btn-secondary btn-sm' }, 'Editar'),
        formBoton({
          texto: 'Eliminar',
          clase: 'btn btn-danger btn-sm',
          mensaje,
          confirmacion: '¿Eliminar esta rutina?',
          accion: async () => {
            await api(`/rutinas/${rutina.id}`, { metodo: 'DELETE' });
            await cargar();
          },
        }))));
}

async function cargar() {
  const rutinas = await api('/rutinas');
  lista.replaceChildren(...rutinas.map(tarjeta));
  if (!rutinas.length) lista.replaceChildren(crear('li', { class: 'text-muted' }, 'Todavía no creaste ninguna rutina.'));
}

cargar().catch((error) => avisar(mensaje, error.message));
