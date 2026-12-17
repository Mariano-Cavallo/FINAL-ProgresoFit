import { api } from '../api.js';
import { crear } from '../dom.js';
import { fecha, hora, horario, idDeLaUrl } from '../formato.js';
import { avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['GIMNASIO', 'ADMIN'] });

const id = idDeLaUrl();
if (!id) location.replace('/gimnasio/clases');

const mensaje = document.querySelector('#mensaje');
const celda = (etiqueta, texto) => crear('td', { 'data-label': etiqueta }, texto);

try {
  const [clases, inscriptos] = await Promise.all([api('/clases/mias'), api(`/clases/${id}/inscriptos`)]);
  const clase = clases.find((c) => c.id === id);
  if (clase) {
    document.querySelector('#titulo').textContent = `Inscriptos: ${clase.nombre}`;
    const detalle = document.querySelector('#detalle');
    detalle.textContent = `${horario(clase)} · ${clase.inscriptos} / ${clase.cupo_maximo}`;
    detalle.hidden = false;
  }
  if (inscriptos.length) {
    document.querySelector('#filas').replaceChildren(...inscriptos.map((i) => crear('tr', {},
      celda('Nombre', i.nombre ?? '—'),
      celda('Email', i.email),
      celda('Se anotó', `${fecha(i.inscripto_at)} ${hora(i.inscripto_at)}`))));
    document.querySelector('#tabla').hidden = false;
  } else {
    avisar(mensaje, 'Todavía no hay nadie anotado en esta clase.');
    mensaje.className = 'text-muted';
  }
} catch (error) {
  avisar(mensaje, error.message);
}
