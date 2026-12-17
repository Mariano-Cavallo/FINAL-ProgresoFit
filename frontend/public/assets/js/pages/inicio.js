import { api } from '../api.js';
import { crear } from '../dom.js';
import { montarLayout } from '../layout.js';

montarLayout();

const contenedor = document.querySelector('#entrenadores');

function tarjeta(entrenador) {
  const nombre = entrenador.nombre || 'Sin nombre';
  const foto = crear('img', { src: entrenador.foto_url || '/assets/img/imagenUser.jpg', alt: `Foto de ${nombre}` });
  return crear('a', { href: `/entrenador?id=${encodeURIComponent(entrenador.id)}` },
    crear('article', { class: 'card-entrenador' },
      crear('div', { class: 'avatar' }, foto),
      crear('p', {}, nombre)));
}

try {
  const entrenadores = await api('/entrenadores');
  contenedor.replaceChildren(...entrenadores.slice(0, 5).map(tarjeta));
  if (!entrenadores.length) {
    contenedor.replaceChildren(crear('p', {}, 'No hay entrenadores disponibles.'));
  }
} catch (error) {
  contenedor.replaceChildren(crear('p', { class: 'error-msg' }, error.message));
}
