import { api } from '../api.js';
import { pintarLista, tarjetaClase } from '../clases.js';
import { crear } from '../dom.js';
import { avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ALUMNO'] });

const mensaje = document.querySelector('#mensaje');

async function cambiar(clase, metodo, aviso) {
  try {
    await api(`/clases/${clase.id}/inscribir`, { metodo });
  } finally {
    await cargar(); // también si falla: los cupos pueden haber cambiado
  }
  avisar(mensaje, aviso, false);
}

function acciones(clase, anotado) {
  if (anotado) {
    return [
      crear('span', { class: 'badge badge-anotado' }, 'Ya estás anotado'),
      formBoton({
        texto: 'Cancelar inscripción', clase: 'btn btn-danger btn-sm', mensaje,
        accion: () => cambiar(clase, 'DELETE', 'Cancelaste tu inscripción.'),
      }),
    ];
  }
  if (clase.inscriptos >= clase.cupo_maximo) {
    return [crear('button', { type: 'button', class: 'btn btn-primary btn-sm', disabled: true }, 'Sin cupo')];
  }
  return [formBoton({
    texto: 'Anotarme', clase: 'btn btn-primary btn-sm', mensaje,
    accion: () => cambiar(clase, 'POST', 'Te anotaste en la clase.'),
  })];
}

function etiquetaCupo(clase) {
  if (clase.inscriptos >= clase.cupo_maximo) return crear('span', { class: 'badge badge-lleno' }, 'Llena');
  if (clase.pocos_cupos) return crear('span', { class: 'badge badge-pocos-cupos' }, '¡Últimos cupos!');
  return null;
}

function cargar() {
  return pintarLista(async () => {
    const [clases, mias] = await Promise.all([api('/clases/disponibles'), api('/clases/mis-inscripciones')]);
    const anotadas = new Set(mias.map((c) => c.id));
    return clases.map((clase) => tarjetaClase(clase, {
      antes: [
        crear('p', { class: 'card-clase-gym' }, clase.gimnasio_nombre),
        clase.descripcion && crear('p', { class: 'text-muted' }, clase.descripcion),
      ],
      despues: [crear('p', { class: 'card-clase-cupo' },
        `Cupos: ${clase.inscriptos} / ${clase.cupo_maximo} `, etiquetaCupo(clase))],
      acciones: acciones(clase, anotadas.has(clase.id)),
    }));
  }, 'No hay clases disponibles por el momento.');
}

cargar();
