import { api } from '../api.js';
import { crear } from '../dom.js';
import { alEnviar, avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ sesion: true });
const gestiona = ['ENTRENADOR', 'ADMIN'].includes(usuario.rol);
const lista = document.querySelector('#lista');
const mensaje = document.querySelector('#mensaje');

document.querySelector('#titulo').textContent =
  gestiona ? 'Gestión de Rutinas' : 'Elige tu programa según tu objetivo';

function asignacion(rutina, alumnos) {
  const formulario = crear('form', { class: 'form-asignar', method: 'post' },
    crear('select', { name: 'alumno_id', 'aria-label': `Alumno para ${rutina.titulo}`, required: true },
      crear('option', { value: '' }, 'Asignar a alumno...'),
      ...alumnos.map((a) => crear('option', { value: a.id }, `${a.nombre} (${a.email})`))),
    crear('button', { type: 'submit', class: 'btn-asignar' }, 'Asignar'));

  alEnviar(formulario, mensaje, async (campos) => {
    await api(`/rutinas/${rutina.id}/asignar`, { metodo: 'POST', datos: { alumno_id: Number(campos.alumno_id) } });
    avisar(mensaje, 'Rutina asignada correctamente', false);
  });
  return crear('div', { class: 'admin-actions' }, formulario);
}

function tarjeta(rutina, alumnos) {
  return crear('li', { class: 'card-rutina-container' },
    crear('a', { href: `/rutina?id=${rutina.id}`, class: 'card-rutina' },
      crear('article', {},
        crear('h3', {}, rutina.titulo),
        crear('div', { class: 'card-info' },
          crear('span', { class: 'card-autor' }, rutina.entrenador_nombre || 'Entrenador'),
          rutina.descripcion && crear('p', { class: 'card-descripcion' }, rutina.descripcion),
          rutina.objetivo && crear('span', { class: 'card-objetivo' }, `Objetivo: ${rutina.objetivo}`)))),
    gestiona && asignacion(rutina, alumnos));
}

try {
  const [rutinas, alumnos] = await Promise.all([
    api('/rutinas'),
    gestiona ? api('/usuarios/mis-alumnos') : [],
  ]);
  lista.replaceChildren(...rutinas.map((r) => tarjeta(r, alumnos)));
  if (!rutinas.length) lista.replaceChildren(crear('li', { class: 'sin-resultados' }, 'No hay rutinas disponibles.'));
} catch (error) {
  avisar(mensaje, error.message);
}
