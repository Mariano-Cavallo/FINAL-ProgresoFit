// Sirve para /ejercicio?id= (catálogo externo) y /ejercicio-local?id= (guardado en la base).
import { api } from '../api.js';
import { crear } from '../dom.js';
import { datos } from '../ficha.js';
import { idDeLaUrl } from '../formato.js';
import { montarLayout } from '../layout.js';

await montarLayout({ sesion: true });

const contenido = document.querySelector('#contenido');
const id = idDeLaUrl();
const ruta = location.pathname.startsWith('/ejercicio-local') ? `/ejercicios/local/${id}` : `/ejercicios/${id}`;

function video(e) {
  return crear('section', {},
    crear('h2', {}, 'Video tutorial'),
    crear('article', { class: 'card-entrenamiento' },
      crear('iframe', {
        src: e.video_url, title: `Video tutorial — ${e.nombre}`, width: '100%', height: '360', allowfullscreen: true,
      })));
}

if (!id) {
  location.replace('/ejercicios');
} else {
  try {
    const e = await api(ruta);
    document.title = `${e.nombre} — ProgresoFit`;
    contenido.replaceChildren(
      crear('div', { class: 'rutina-header' },
        crear('h2', {}, e.nombre),
        crear('div', { class: 'rutina-meta' },
          e.musculos && crear('span', {}, e.musculos),
          e.dificultad && crear('span', {}, `Dificultad: ${e.dificultad}`),
          e.equipamiento && crear('span', {}, e.equipamiento))),
      // solo se incrustan direcciones https
      ...(e.video_url?.startsWith('https://') ? [video(e)] : []),
      crear('section', {},
        crear('h2', {}, 'Descripción'),
        crear('div', { class: 'info-lista' },
          datos([
            ['Músculos involucrados', e.musculos],
            ['Equipamiento necesario', e.equipamiento],
            // la base puede tener HTML viejo del catálogo externo: se muestra como texto plano
            ['Instrucciones', e.descripcion?.replace(/<[^>]*>/g, '')],
          ]))));
  } catch (error) {
    contenido.replaceChildren(crear('p', { class: 'sin-resultados' }, error.message));
  }
}
