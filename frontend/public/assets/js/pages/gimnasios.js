import { api } from '../api.js';
import { crear } from '../dom.js';
import { avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ sesion: true });

const lista = document.querySelector('#lista');

function tarjeta(gimnasio) {
  return crear('li', {},
    crear('a', { href: `/perfil-gimnasio?id=${gimnasio.id}`, class: 'card-rutina' },
      crear('article', {},
        crear('h3', {}, gimnasio.nombre),
        crear('div', { class: 'card-info' },
          gimnasio.direccion && crear('span', { class: 'card-autor' }, gimnasio.direccion),
          gimnasio.horarios && crear('span', { class: 'card-objetivo' }, gimnasio.horarios)))));
}

try {
  const gimnasios = await api('/gimnasios');
  lista.replaceChildren(...gimnasios.map(tarjeta));
  if (!gimnasios.length) lista.replaceChildren(crear('li', { class: 'text-muted' }, 'No hay gimnasios disponibles en este momento.'));
} catch (error) {
  avisar(document.querySelector('#mensaje'), error.message);
}
