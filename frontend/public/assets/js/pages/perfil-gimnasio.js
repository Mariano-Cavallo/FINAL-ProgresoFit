import { barra, calcularAforo } from '../aforo.js';
import { api } from '../api.js';
import { crear } from '../dom.js';
import { datos, fichaPerfil } from '../ficha.js';
import { idDeLaUrl } from '../formato.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ sesion: true });

const contenido = document.querySelector('#contenido');
const id = idDeLaUrl();

function ocupacion(aforo) {
  const { porcentaje, estado } = calcularAforo(aforo);
  return crear('div', { class: `aforo-inline aforo-${estado}` },
    crear('span', { class: 'aforo-label' }, 'Ocupación actual'),
    crear('div', { class: 'aforo-numeros' },
      crear('strong', {}, String(aforo.ocupacion_actual)), ` / ${aforo.capacidad_maxima} personas`),
    barra(porcentaje),
    crear('span', { class: 'aforo-pct' }, `${porcentaje}% de ocupación`));
}

if (!id) {
  location.replace('/gimnasios');
} else {
  try {
    const gimnasio = await api(`/gimnasios/${id}`);
    // No todos los roles pueden ver el aforo: si no se puede, la ficha sale sin él.
    const aforo = await api(`/accesos/aforo/${id}`).catch(() => null);

    document.title = `${gimnasio.nombre} — ProgresoFit`;
    contenido.replaceChildren(fichaPerfil(gimnasio.foto_url, 'Foto del gimnasio',
      datos([
        ['Nombre', gimnasio.nombre],
        ['Dirección', gimnasio.direccion],
        ['Descripción', gimnasio.descripcion, 'dd-descripcion'],
        ['Servicios', gimnasio.servicios, 'dd-descripcion'],
        ['Horarios', gimnasio.horarios],
        ['Teléfono', gimnasio.telefono],
      ]),
      aforo && ocupacion(aforo),
      usuario.rol === 'ADMIN'
        && crear('a', { href: `/gimnasio/entrenadores?id=${id}`, class: 'btn btn-primary' }, 'Entrenadores del gimnasio'),
      crear('a', { href: '/gimnasios', class: 'btn btn-outline' }, '← Volver a gimnasios')));
  } catch (error) {
    contenido.replaceChildren(crear('p', { class: 'text-muted' }, error.message));
  }
}
