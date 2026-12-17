import { api } from '../api.js';
import { crear } from '../dom.js';
import { avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ sesion: true });
const esAlumno = usuario.rol === 'ALUMNO';
const lista = document.querySelector('#lista');
const mensaje = document.querySelector('#mensaje');

function botonSeguir(entrenador, loSigue) {
  const accion = async () => {
    await api(`/entrenadores/${entrenador.id}/suscribirse`, { metodo: loSigue ? 'DELETE' : 'POST' });
    await cargar();
  };
  if (!loSigue) return formBoton({ texto: 'Seguir', clase: 'btn btn-primary btn-sm', mensaje, accion });
  const texto = [
    crear('span', { class: 'label-default' }, '✓ Siguiendo'),
    crear('span', { class: 'label-hover' }, 'Dejar de seguir'),
  ];
  return formBoton({ texto, clase: 'btn btn-suscripto btn-sm', mensaje, accion });
}

function tarjeta(e, seguidos) {
  return crear('li', { class: 'card-entrenador-lista' },
    crear('div', { class: 'entrenador-info' },
      crear('h3', {}, crear('a', { href: `/entrenador?id=${e.id}` }, e.nombre || 'Sin nombre')),
      e.especialidad && crear('span', { class: 'tag-objetivo' }, e.especialidad),
      e.descripcion && crear('p', { class: 'text-muted' }, e.descripcion),
      e.horario && crear('p', { class: 'text-muted' }, `Horario: ${e.horario}`),
      e.gimnasio_nombre && crear('p', { class: 'text-muted' }, `Gimnasio: ${e.gimnasio_nombre}`)),
    esAlumno && crear('div', { class: 'entrenador-accion' }, botonSeguir(e, seguidos.has(e.id))));
}

async function cargar() {
  const [entrenadores, mios] = await Promise.all([
    api('/entrenadores'),
    esAlumno ? api('/usuarios/mis-entrenadores') : [],
  ]);
  const seguidos = new Set(mios.map((e) => e.id));
  lista.replaceChildren(...entrenadores.map((e) => tarjeta(e, seguidos)));
  if (!entrenadores.length) lista.replaceChildren(crear('li', { class: 'text-muted' }, 'No hay entrenadores registrados todavía.'));
}

cargar().catch((error) => avisar(mensaje, error.message));
