import { api } from '../api.js';
import { crear } from '../dom.js';
import { idDeLaUrl } from '../formato.js';
import { montarLayout } from '../layout.js';

await montarLayout({ sesion: true });

const contenido = document.querySelector('#contenido');
const id = idDeLaUrl();

function ejercicio(e) {
  return crear('div', { class: 'ejercicio-item' },
    crear('div', {},
      crear('a', { href: `/ejercicio-local?id=${e.id}`, class: 'ejercicio-nombre' }, e.nombre),
      e.series_repeticiones && crear('div', { class: 'ejercicio-series' }, e.series_repeticiones)));
}

function dia(d) {
  return crear('article', { class: 'card-entrenamiento' },
    crear('div', { class: 'card-header' },
      crear('h3', {}, d.nombre_dia),
      crear('div', { class: 'card-meta-badges' },
        d.duracion_minutos && crear('span', { class: 'badge-duracion' }, `${d.duracion_minutos} min`),
        d.ejercicios.length > 0 && crear('span', { class: 'badge-ejercicios' }, `${d.ejercicios.length} ejercicios`),
        d.grupo_muscular && crear('span', { class: 'badge-grupo' }, d.grupo_muscular))),
    crear('div', { class: 'lista-ejercicios' },
      ...(d.ejercicios.length
        ? d.ejercicios.map(ejercicio)
        : [crear('p', { class: 'sin-resultados' }, 'Sin ejercicios cargados.')])));
}

if (!id) {
  location.replace('/rutinas');
} else {
  try {
    const rutina = await api(`/rutinas/${id}`);
    document.title = `${rutina.titulo} — ProgresoFit`;
    contenido.replaceChildren(
      crear('div', { class: 'rutina-header' },
        crear('h2', {}, rutina.titulo),
        crear('div', { class: 'rutina-meta' },
          crear('span', { class: 'rutina-autor' }, rutina.entrenador_nombre || 'Entrenador'),
          rutina.objetivo && crear('span', { class: 'rutina-objetivo' }, `Objetivo: ${rutina.objetivo}`)),
        rutina.descripcion && crear('p', { class: 'rutina-descripcion' }, rutina.descripcion)),
      crear('section', { class: 'grid-entrenamientos' },
        ...(rutina.dias.length
          ? rutina.dias.map(dia)
          : [crear('p', { class: 'sin-resultados' }, 'Esta rutina no tiene días cargados.')])));
  } catch (error) {
    contenido.replaceChildren(crear('p', { class: 'sin-resultados' }, error.message));
  }
}
