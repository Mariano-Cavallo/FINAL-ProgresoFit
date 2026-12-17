import { api } from '../api.js';
import { crear } from '../dom.js';
import { avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ sesion: true });

const POR_PAGINA = 20;
const url = new URLSearchParams(location.search);
const offset = Math.max(0, Number.parseInt(url.get('offset'), 10) || 0);
// El formulario de filtros recarga la página con estos parámetros en la URL.
const filtros = { q: url.get('q') ?? '', grupo: url.get('grupo') ?? '' };

function tarjeta(e) {
  return crear('li', {},
    crear('a', { href: `/ejercicio?id=${e.id}`, class: 'card-ejercicio' },
      crear('article', {},
        crear('h3', {}, e.nombre),
        crear('div', { class: 'card-ejercicio-info' },
          e.grupo_muscular && crear('span', { class: 'badge-musculo' }, e.grupo_muscular),
          e.dificultad && crear('span', { class: `badge-dificultad badge-dificultad--${e.dificultad}` }, e.dificultad),
          e.gimnasio_nombre && crear('span', { class: 'badge-gimnasio' }, e.gimnasio_nombre),
          e.equipamiento && crear('span', { class: 'card-equipamiento' }, e.equipamiento)))));
}

function paginacion(total) {
  if (!total) return [];
  const enlace = (desde, texto) =>
    crear('a', { href: `/ejercicios?${new URLSearchParams({ ...filtros, offset: desde })}`, class: 'btn-pagina' }, texto);
  return [
    offset > 0 && enlace(Math.max(0, offset - POR_PAGINA), '← Anterior'),
    crear('span', { class: 'paginacion-info' }, `${offset + 1}–${Math.min(offset + POR_PAGINA, total)} de ${total}`),
    offset + POR_PAGINA < total && enlace(offset + POR_PAGINA, 'Siguiente →'),
  ].filter(Boolean);
}

try {
  const catalogo = await api(`/ejercicios?${new URLSearchParams({ ...filtros, limit: POR_PAGINA, offset })}`);

  document.querySelector('#q').value = filtros.q;
  const grupo = document.querySelector('#grupo');
  grupo.append(...catalogo.grupos.map((g) => crear('option', { value: g }, g)));
  grupo.value = catalogo.grupos.includes(filtros.grupo) ? filtros.grupo : '';
  grupo.addEventListener('change', () => grupo.form.requestSubmit());

  document.querySelector('#nuevo').hidden = !catalogo.puede_crear;
  if (usuario.rol === 'ENTRENADOR' && !catalogo.puede_crear) {
    const aviso = document.querySelector('#aviso');
    aviso.textContent = 'Para crear ejercicios, pedile a tu gimnasio que te agregue a su equipo.';
    aviso.hidden = false;
  }

  document.querySelector('#lista').replaceChildren(...(catalogo.ejercicios.length
    ? catalogo.ejercicios.map(tarjeta)
    : [crear('li', { class: 'text-muted' }, 'No hay ejercicios que coincidan.')]));
  document.querySelector('#paginacion').replaceChildren(...paginacion(catalogo.total));
} catch (error) {
  avisar(document.querySelector('#mensaje'), error.message);
}
