import { api } from '../api.js';
import { crear } from '../dom.js';
import { datos, enlaceEmail, fichaPerfil, foto } from '../ficha.js';
import { fecha, precio } from '../formato.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ sesion: true });
const contenido = document.querySelector('#contenido');

const EDICION = {
  ENTRENADOR: '/editar-perfil-entrenador',
  GIMNASIO: '/editar-perfil-gimnasio',
};
const botonEditar = () =>
  crear('a', { href: EDICION[usuario.rol] ?? '/editar-perfil', class: 'btn btn-primary' }, 'Editar perfil');

async function suscripcion() {
  const activa = await api('/suscripciones/mi-suscripcion');
  const estado = activa
    ? crear('div', { class: 'sub-status activa' },
        crear('p', { class: 'plan-nombre' }, activa.plan.toUpperCase()),
        crear('div', { class: 'sub-fechas' },
          crear('span', {}, crear('strong', {}, 'Inicio:'), ` ${fecha(activa.fecha_inicio)}`),
          crear('span', {}, crear('strong', {}, 'Vence:'), ` ${fecha(activa.fecha_fin)}`)),
        crear('p', { class: 'precio-tag' }, precio(activa.precio, 2)),
        crear('span', { class: 'badge-status' }, 'Activa'))
    : crear('div', { class: 'sub-status vacia' },
        crear('p', {}, 'No tenés una suscripción activa.'),
        crear('a', { href: '/pago-suscripcion', class: 'btn-suscribirse' }, 'Suscribirse ahora'));
  return crear('section', { class: 'info-lista suscripcion-card' },
    crear('div', { class: 'info-header' }, crear('h2', {}, 'Mi Suscripción')), estado);
}

// Ficha de ALUMNO y ADMIN
async function basica() {
  return crear('div', { class: 'perfil-grid' },
    foto(usuario.foto_url, 'Foto del usuario'),
    crear('section', { class: 'info-lista' },
      crear('div', { class: 'info-header' }, crear('h2', {}, 'Mis datos')),
      datos([
        ['Nombre', usuario.nombre || 'Sin nombre'],
        ['Email', enlaceEmail(usuario.email)],
        ['Rol', usuario.rol],
        ['Miembro desde', fecha(usuario.created_at)],
      ]),
      botonEditar()),
    usuario.rol === 'ALUMNO' && await suscripcion());
}

async function entrenador() {
  const e = await api(`/entrenadores/${usuario.id}`);
  return fichaPerfil(e.foto_url, 'Foto del entrenador',
    datos([
      ['Nombre', e.nombre || 'Sin nombre'],
      ['Email', enlaceEmail(usuario.email)],
      ['Especialidad', e.especialidad],
      ['Descripción', e.descripcion, 'dd-descripcion'],
      ['Horarios', e.horario],
      ['Gimnasio', e.gimnasio_nombre || 'Ningún gimnasio te agregó todavía'],
    ]),
    botonEditar());
}

async function gimnasio() {
  const g = await api('/gimnasios/me');
  return fichaPerfil(g.foto_url, 'Foto del gimnasio',
    datos([
      ['Nombre', g.nombre],
      ['Email', enlaceEmail(usuario.email)],
      ['Dirección', g.direccion || '-'],
      ['Horarios', g.horarios || '-'],
      ['Teléfono', g.telefono || '-'],
      ['Descripción', g.descripcion || '-', 'dd-descripcion'],
      ['Servicios', g.servicios || '-', 'dd-descripcion'],
    ]),
    crear('a', { href: '/gimnasio/entrenadores', class: 'btn btn-outline' }, 'Mi equipo de entrenadores'),
    botonEditar());
}

try {
  const vista = { ENTRENADOR: entrenador, GIMNASIO: gimnasio }[usuario.rol] ?? basica;
  contenido.replaceChildren(await vista());
} catch (error) {
  contenido.replaceChildren(crear('p', { class: 'error-msg' }, error.message));
}
