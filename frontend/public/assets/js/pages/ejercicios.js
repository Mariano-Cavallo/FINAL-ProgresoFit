import { api } from '../api.js';
import { crear } from '../dom.js';
import { avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ sesion: true });

const POR_PAGINA = 20;
const offset = Math.max(0, Number.parseInt(new URLSearchParams(location.search).get('offset'), 10) || 0);

function tarjeta(e) {
  return crear('li', {},
    crear('a', { href: `/ejercicio?id=${e.api_id}`, class: 'card-ejercicio' },
      crear('article', {},
        crear('h3', {}, e.nombre),
        crear('div', { class: 'card-ejercicio-info' },
          e.musculos && crear('span', { class: 'badge-musculo' }, e.musculos),
          e.dificultad && crear('span', { class: `badge-dificultad badge-dificultad--${e.dificultad}` }, e.dificultad),
          e.equipamiento && crear('span', { class: 'card-equipamiento' }, e.equipamiento)))));
}

function paginacion(total) {
  const pagina = (desde, texto) => crear('a', { href: `/ejercicios?offset=${desde}`, class: 'btn-pagina' }, texto);
  return [
    offset > 0 && pagina(Math.max(0, offset - POR_PAGINA), '← Anterior'),
    crear('span', { class: 'paginacion-info' }, `${offset + 1}–${Math.min(offset + POR_PAGINA, total)} de ${total}`),
    offset + POR_PAGINA < total && pagina(offset + POR_PAGINA, 'Siguiente →'),
  ].filter(Boolean);
}

try {
  const { total, ejercicios } = await api(`/ejercicios?limit=${POR_PAGINA}&offset=${offset}`);
  document.querySelector('#lista').replaceChildren(...ejercicios.map(tarjeta));
  document.querySelector('#paginacion').replaceChildren(...paginacion(total));
} catch (error) {
  avisar(document.querySelector('#mensaje'), error.message);
}
