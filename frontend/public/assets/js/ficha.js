// Piezas que se repiten en las pantallas de perfil.
import { crear } from './dom.js';

export function foto(url, alt) {
  return crear('section', { class: 'perfil-hero', 'aria-label': 'Foto' },
    crear('figure', {}, crear('img', { src: url || '/assets/img/imagenUser.jpg', alt })));
}

// filas: [término, valor, clase]. Las que no tienen valor no se muestran.
export function datos(filas) {
  return crear('dl', {}, ...filas
    .filter(([, valor]) => valor)
    .flatMap(([termino, valor, clase]) => [crear('dt', {}, termino), crear('dd', { class: clase }, valor)]));
}

export const enlaceEmail = (email) => crear('a', { href: `mailto:${email}` }, email);

export function fichaPerfil(urlFoto, alt, ...contenido) {
  return crear('div', { class: 'perfil-grid' },
    foto(urlFoto, alt),
    crear('section', { class: 'info-lista' }, ...contenido));
}
