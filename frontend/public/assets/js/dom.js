// Ayudantes para crear elementos. Los textos se agregan como texto, nunca como HTML,
// así un nombre cargado por un usuario no puede inyectar código.
const SVG = 'http://www.w3.org/2000/svg';

export function crear(etiqueta, atributos = {}, ...hijos) {
  const elemento = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    // false/null/undefined: el atributo no se pone (sirve para disabled, hidden, etc.)
    if (valor === false || valor === null || valor === undefined) continue;
    elemento.setAttribute(nombre, valor === true ? '' : valor);
  }
  elemento.append(...hijos.filter((hijo) => hijo !== false && hijo !== null && hijo !== undefined));
  return elemento;
}

export function icono(nombre) {
  const svg = document.createElementNS(SVG, 'svg');
  const atributos = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  };
  for (const [clave, valor] of Object.entries(atributos)) {
    svg.setAttribute(clave, valor);
  }
  const uso = document.createElementNS(SVG, 'use');
  uso.setAttribute('href', `/assets/img/iconos.svg#${nombre}`);
  svg.append(uso);
  return svg;
}
