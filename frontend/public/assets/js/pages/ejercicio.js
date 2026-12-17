import { api } from '../api.js';
import { crear } from '../dom.js';
import { datos } from '../ficha.js';
import { idDeLaUrl } from '../formato.js';
import { formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ sesion: true });

const contenido = document.querySelector('#contenido');
const mensaje = document.querySelector('#mensaje');
const id = idDeLaUrl();

// Solo se incrustan videos de YouTube; cualquier otro enlace se abre aparte.
function idDeYouTube(direccion) {
  if (!URL.canParse(direccion)) return null;
  const { protocol, hostname, pathname, searchParams } = new URL(direccion);
  if (protocol !== 'https:') return null;
  const sitio = hostname.replace(/^(www|m)\./, '');
  let video = null;
  if (sitio === 'youtu.be') video = pathname.slice(1);
  else if (sitio === 'youtube.com') video = searchParams.get('v') ?? /^\/(?:shorts|embed)\/([^/]+)/.exec(pathname)?.[1];
  return /^[\w-]{11}$/.test(video ?? '') ? video : null;
}

function video(e) {
  if (!e.video_url?.startsWith('https://')) return null;
  const youtube = idDeYouTube(e.video_url);
  return crear('section', {},
    crear('h2', {}, 'Video tutorial'),
    youtube
      ? crear('iframe', {
          class: 'video-ejercicio',
          src: `https://www.youtube-nocookie.com/embed/${youtube}`,
          title: `Video tutorial — ${e.nombre}`,
          allow: 'fullscreen; picture-in-picture',
        })
      : crear('p', {}, crear('a', { href: e.video_url, target: '_blank', rel: 'noopener noreferrer' }, 'Ver video')));
}

function acciones(e) {
  return crear('div', { class: 'card-acciones' },
    crear('a', { href: `/ejercicios/editar?id=${e.id}`, class: 'btn btn-primary' }, 'Editar'),
    formBoton({
      texto: 'Eliminar',
      clase: 'btn btn-danger',
      mensaje,
      confirmacion: '¿Eliminar este ejercicio del catálogo? Las rutinas que ya lo usan lo van a seguir mostrando.',
      accion: async () => {
        await api(`/ejercicios/${e.id}`, { metodo: 'DELETE' });
        location.assign('/ejercicios');
      },
    }));
}

if (!id) {
  location.replace('/ejercicios');
} else {
  try {
    const e = await api(`/ejercicios/${id}`);
    document.title = `${e.nombre} — ProgresoFit`;
    contenido.replaceChildren(...[
      crear('div', { class: 'rutina-header' },
        crear('h2', {}, e.nombre),
        crear('div', { class: 'rutina-meta' },
          e.grupo_muscular && crear('span', {}, e.grupo_muscular),
          e.dificultad && crear('span', {}, `Dificultad: ${e.dificultad}`),
          e.gimnasio_nombre && crear('span', {}, `Biblioteca de ${e.gimnasio_nombre}`))),
      video(e),
      crear('section', {},
        crear('h2', {}, 'Descripción'),
        crear('div', { class: 'info-lista' },
          datos([
            ['Músculos involucrados', e.musculos],
            ['Equipamiento necesario', e.equipamiento],
            // puede haber HTML viejo del catálogo externo: se muestra como texto plano
            ['Instrucciones', e.descripcion?.replace(/<[^>]*>/g, '')],
          ]))),
      e.editable && acciones(e),
      crear('p', { class: 'mt-md' }, crear('a', { href: '/ejercicios' }, '← Volver al catálogo')),
    ].filter(Boolean));
  } catch (error) {
    contenido.replaceChildren(crear('p', { class: 'sin-resultados' }, error.message));
  }
}
