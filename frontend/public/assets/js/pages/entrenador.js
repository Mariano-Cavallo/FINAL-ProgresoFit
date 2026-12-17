import { api } from '../api.js';
import { crear } from '../dom.js';
import { datos, fichaPerfil } from '../ficha.js';
import { idDeLaUrl } from '../formato.js';
import { montarLayout } from '../layout.js';

montarLayout();

const contenido = document.querySelector('#contenido');
const id = idDeLaUrl();

if (!id) {
  location.replace('/entrenadores');
} else {
  try {
    const e = await api(`/entrenadores/${id}`);
    const nombre = e.nombre || 'Sin nombre';
    document.title = `${nombre} — ProgresoFit`;
    contenido.replaceChildren(fichaPerfil(e.foto_url, `Foto de ${nombre}`,
      datos([
        ['Nombre', nombre],
        ['Especialidad', e.especialidad],
        ['Descripción', e.descripcion, 'dd-descripcion'],
        ['Horarios', e.horario],
        ['Gimnasio', e.gimnasio_nombre],
      ]),
      crear('a', { href: '/', class: 'btn btn-outline' }, '← Volver')));
  } catch (error) {
    contenido.replaceChildren(crear('p', { class: 'text-muted' }, error.message));
  }
}
