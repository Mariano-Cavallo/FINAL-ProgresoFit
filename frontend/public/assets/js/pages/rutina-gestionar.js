import { api } from '../api.js';
import { crear } from '../dom.js';
import { idDeLaUrl } from '../formato.js';
import { alEnviar, avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ENTRENADOR'] });

const id = idDeLaUrl();
if (!id) location.replace('/entrenador/rutinas');

const base = `/rutinas/${id}`;
const mensaje = document.querySelector('#mensaje');
const formAsignar = document.querySelector('#form-asignar');
const formDia = document.querySelector('#form-dia');
let alumnos = [];
let cantidadDias = 0;

const borrar = (ruta) => async () => {
  await api(ruta, { metodo: 'DELETE' });
  await cargar();
};

// ── Alumnos asignados ──
function pintarAlumnos(asignados) {
  document.querySelector('#asignados').replaceChildren(...asignados.map((a) =>
    crear('li', {},
      crear('span', {}, a.nombre || a.email),
      formBoton({ texto: 'Quitar', clase: 'btn btn-danger btn-xs', mensaje, accion: borrar(`${base}/asignar/${a.id}`) }))));

  const yaEstan = new Set(asignados.map((a) => a.id));
  const libres = alumnos.filter((a) => !yaEstan.has(a.id));
  document.querySelector('#alumno_id').replaceChildren(
    crear('option', { value: '' }, '— Seleccioná un alumno —'),
    ...libres.map((a) => crear('option', { value: a.id }, a.nombre || a.email)));
  formAsignar.hidden = libres.length === 0;

  const aviso = document.querySelector('#sin-alumnos');
  aviso.hidden = asignados.length > 0 && alumnos.length > 0;
  aviso.textContent = alumnos.length
    ? 'Ningún alumno asignado todavía.'
    : 'No tenés alumnos registrados. Pedile a un alumno que te siga en la plataforma.';
}

// ── Buscador de ejercicios de un día ──
function agregarEjercicio(dia) {
  const idElegido = crear('input', { type: 'hidden', name: 'ejercicio_id' });
  const elegido = crear('span', { class: 'nombre-seleccionado' });
  const limpiar = crear('button', { type: 'button', class: 'btn-limpiar-ej', 'aria-label': 'Quitar ejercicio elegido' }, '✕');
  const seleccion = crear('div', { class: 'ejercicio-seleccionado', hidden: true }, elegido, limpiar);
  const enviar = crear('button', { type: 'submit', class: 'btn btn-primary btn-sm btn-submit-ej', disabled: true }, 'Agregar');
  const buscar = crear('input', {
    type: 'search', class: 'buscador-input', autocomplete: 'off',
    'aria-label': `Buscar ejercicio para ${dia.nombre_dia}`,
    placeholder: 'Buscar ejercicio (ej.: sentadilla, tríceps)',
  });
  const resultados = crear('div', { class: 'buscador-resultados', hidden: true });

  const numero = (etiqueta, nombre, valor) => {
    const id = `${nombre}-${dia.id}`;
    return crear('div', {},
      crear('label', { for: id }, etiqueta),
      crear('input', { type: 'number', id, name: nombre, value: valor, min: 1, required: true }));
  };

  const formulario = crear('form', { class: 'form-agregar-ej', method: 'post' },
    idElegido, seleccion,
    crear('div', { class: 'form-ejercicio-fila' },
      numero('Series', 'series', 3),
      numero('Repeticiones', 'repeticiones', 10),
      numero('Orden', 'orden', dia.ejercicios.length + 1),
      crear('div', {}, enviar)));

  const elegir = (ejercicio) => {
    idElegido.value = ejercicio?.id ?? '';
    elegido.textContent = ejercicio?.nombre ?? '';
    seleccion.hidden = !ejercicio;
    enviar.disabled = !ejercicio;
    resultados.hidden = true;
    buscar.value = '';
  };
  limpiar.addEventListener('click', () => elegir(null));

  let espera;
  let ultima = 0; // para descartar respuestas viejas que llegan tarde
  buscar.addEventListener('input', () => {
    clearTimeout(espera);
    const pedido = ++ultima;
    const texto = buscar.value.trim();
    if (texto.length < 2) {
      resultados.hidden = true;
      return;
    }
    espera = setTimeout(async () => {
      let contenido;
      try {
        const { ejercicios } = await api(`/ejercicios?q=${encodeURIComponent(texto)}&limit=10`);
        contenido = ejercicios.map((ejercicio) => {
          const opcion = crear('button', { type: 'button', class: 'resultado-item' },
            crear('strong', {}, ejercicio.nombre),
            crear('span', {}, [ejercicio.grupo_muscular, ejercicio.musculos, ejercicio.gimnasio_nombre]
              .filter(Boolean).join(' · ')));
          opcion.addEventListener('click', () => elegir(ejercicio));
          return opcion;
        });
        if (!contenido.length) contenido = [crear('p', { class: 'sin-resultados' }, 'Sin resultados.')];
      } catch (error) {
        contenido = [crear('p', { class: 'sin-resultados' }, error.message)];
      }
      if (pedido !== ultima) return;
      resultados.replaceChildren(...contenido);
      resultados.hidden = false;
    }, 400);
  });

  alEnviar(formulario, mensaje, async (campos) => {
    await api(`${base}/dias/${dia.id}/ejercicios`, {
      metodo: 'POST',
      datos: {
        ejercicio_id: Number(campos.ejercicio_id),
        series_repeticiones: `${campos.series}x${campos.repeticiones}`,
        orden: Number(campos.orden),
      },
    });
    await cargar();
  });

  return crear('div', { class: 'agregar-ejercicio' },
    crear('h4', {}, 'Agregar ejercicio'),
    crear('div', { class: 'buscador-ejercicio' }, buscar, resultados),
    formulario);
}

// ── Días ──
function tarjetaDia(dia) {
  const ejercicios = dia.ejercicios.map((e) => crear('li', {},
    crear('div', { class: 'ej-info' },
      crear('strong', {}, e.nombre),
      crear('span', { class: 'ej-series' }, e.series_repeticiones ?? ''),
      e.musculos && crear('span', { class: 'text-muted' }, `· ${e.musculos}`)),
    formBoton({
      texto: '×',
      etiqueta: `Quitar ${e.nombre}`,
      clase: 'btn btn-danger btn-xs',
      mensaje,
      accion: borrar(`${base}/dias/${dia.id}/ejercicios/${e.pivot_id}`),
    })));

  return crear('section', { class: 'dia-card' },
    crear('div', { class: 'dia-header' },
      crear('h3', {}, dia.nombre_dia),
      formBoton({
        texto: 'Eliminar día',
        clase: 'btn btn-danger btn-xs',
        mensaje,
        confirmacion: '¿Eliminar este día y todos sus ejercicios?',
        accion: borrar(`${base}/dias/${dia.id}`),
      })),
    ejercicios.length
      ? crear('ul', { class: 'lista-ejercicios' }, ...ejercicios)
      : crear('p', { class: 'sin-ejercicios' }, 'Sin ejercicios aún.'),
    agregarEjercicio(dia));
}

async function cargar() {
  const rutina = await api(base);
  cantidadDias = rutina.dias.length;
  document.title = `Gestionar ${rutina.titulo} — ProgresoFit`;
  document.querySelector('#titulo').textContent = rutina.titulo;
  const descripcion = document.querySelector('#descripcion');
  descripcion.textContent = rutina.descripcion ?? '';
  descripcion.hidden = !rutina.descripcion;

  pintarAlumnos(rutina.alumnos_asignados ?? []);
  document.querySelector('#dias').replaceChildren(...(rutina.dias.length
    ? rutina.dias.map(tarjetaDia)
    : [crear('p', { class: 'text-muted' }, 'Esta rutina todavía no tiene días. Agregá uno arriba.')]));
}

// Un solo listener para cerrar los resultados al hacer click afuera.
document.addEventListener('click', (evento) => {
  for (const bloque of document.querySelectorAll('.agregar-ejercicio')) {
    if (!bloque.contains(evento.target)) bloque.querySelector('.buscador-resultados').hidden = true;
  }
});

alEnviar(formAsignar, mensaje, async (campos) => {
  await api(`${base}/asignar`, { metodo: 'POST', datos: { alumno_id: Number(campos.alumno_id) } });
  await cargar();
});

alEnviar(formDia, mensaje, async (campos) => {
  await api(`${base}/dias`, { metodo: 'POST', datos: { nombre_dia: campos.nombre_dia, orden: cantidadDias + 1 } });
  formDia.reset();
  await cargar();
});

try {
  alumnos = await api('/usuarios/mis-alumnos');
  await cargar();
} catch (error) {
  avisar(mensaje, error.message);
}
