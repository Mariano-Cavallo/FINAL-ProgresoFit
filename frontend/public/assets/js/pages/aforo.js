import { barra, calcularAforo } from '../aforo.js';
import { api } from '../api.js';
import { crear } from '../dom.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ roles: ['ADMIN', 'ENTRENADOR', 'GIMNASIO'] });
const contenido = document.querySelector('#contenido');
const selector = document.querySelector('#gimnasio');
let gimnasioId = usuario.gimnasio_id; // solo lo tiene el rol GIMNASIO

const TEXTOS = {
  lleno: 'Gimnasio al límite de capacidad',
  moderado: 'Gimnasio con alta concurrencia',
  libre: 'Gimnasio con buena disponibilidad',
};

function error(texto) {
  contenido.replaceChildren(crear('p', { class: 'aforo-error' }, texto));
}

async function cargar() {
  try {
    const aforo = await api(`/accesos/aforo/${gimnasioId}`);
    const { porcentaje, estado } = calcularAforo(aforo);
    contenido.replaceChildren(crear('div', { class: `aforo-card aforo-${estado}` },
      crear('div', { class: 'aforo-numero' },
        crear('span', { class: 'aforo-actual' }, String(aforo.ocupacion_actual)),
        crear('span', { class: 'aforo-sep' }, '/'),
        crear('span', { class: 'aforo-max' }, String(aforo.capacidad_maxima))),
      crear('p', { class: 'aforo-etiqueta' }, 'personas en el gimnasio'),
      barra(porcentaje),
      crear('p', { class: 'aforo-porcentaje' }, `${porcentaje}% de ocupación`),
      crear('p', { class: 'aforo-estado-texto' }, TEXTOS[estado])));
  } catch (e) {
    error(e.message);
  }
}

// El gimnasio ve el suyo; el resto elige cuál mirar.
async function elegirGimnasio() {
  const gimnasios = await api('/gimnasios');
  if (!gimnasios.length) return;
  selector.replaceChildren(...gimnasios.map((g) => crear('option', { value: g.id }, g.nombre)));
  if (usuario.rol === 'ENTRENADOR') {
    const perfil = await api(`/entrenadores/${usuario.id}`).catch(() => null);
    if (perfil?.gimnasio_id) selector.value = perfil.gimnasio_id;
  }
  gimnasioId = Number(selector.value);
  selector.addEventListener('change', () => {
    gimnasioId = Number(selector.value);
    cargar();
  });
  document.querySelector('#selector').hidden = false;
}

try {
  if (usuario.rol !== 'GIMNASIO') await elegirGimnasio();
  if (gimnasioId) {
    await cargar();
    setInterval(cargar, 30000);
  } else {
    error('No hay ningún gimnasio para mostrar.');
  }
} catch (e) {
  error(e.message);
}
