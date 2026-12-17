// Catálogo de ejercicios. Reglas:
//  - El catálogo general (sin gimnasio) lo ven todos y lo administra el ADMIN.
//  - Cada gimnasio tiene su biblioteca: la ven y editan el gimnasio y sus entrenadores.
//  - Un alumno ve un ejercicio de un gimnasio solo si está en una rutina suya.
import * as repo from '../repositories/ejercicioRepository.js';
import * as gimnasioRepository from '../repositories/gimnasioRepository.js';

export const GRUPOS = ['Pecho', 'Espalda', 'Piernas', 'Glúteos', 'Hombros', 'Brazos', 'Core', 'Cardio', 'Cuerpo completo'];
const DIFICULTADES = ['baja', 'media', 'alta'];

function error(status, mensaje) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

// El gimnasio del usuario: el propio (GIMNASIO) o el que lo dio de alta (ENTRENADOR).
async function gimnasioDe(user) {
  if (user.rol === 'GIMNASIO') return (await gimnasioRepository.findByUsuarioId(user.id)) ?? null;
  if (user.rol === 'ENTRENADOR') return (await repo.gimnasioDeEntrenador(user.id)) ?? null;
  return null;
}

const esDelAlcance = (user, gimnasio, ejercicio) =>
  user.rol === 'ADMIN' || ejercicio.gimnasio_id === null || ejercicio.gimnasio_id === gimnasio?.id;

const puedeEditar = (user, gimnasio, ejercicio) =>
  user.rol === 'ADMIN' || (gimnasio !== null && ejercicio.gimnasio_id === gimnasio.id);

const presentar = (user, gimnasio, { activo, ...ejercicio }) =>
  ({ ...ejercicio, editable: activo && puedeEditar(user, gimnasio, ejercicio) });

export async function listar(user, { q, grupo, limit, offset }) {
  const gimnasio = await gimnasioDe(user);
  const { total, ejercicios } = await repo.buscar({
    q: String(q ?? '').trim().slice(0, 100),
    grupo: GRUPOS.includes(grupo) ? grupo : '',
    gimnasioId: gimnasio?.id ?? null,
    todos: user.rol === 'ADMIN',
    limit: Math.min(Math.max(Number.parseInt(limit, 10) || 20, 1), 50),
    offset: Math.max(Number.parseInt(offset, 10) || 0, 0),
  });

  const puedeCrear = user.rol === 'ADMIN' || gimnasio !== null;
  let destino = null;
  if (puedeCrear) destino = user.rol === 'ADMIN' ? 'el catálogo general' : `la biblioteca de ${gimnasio.nombre}`;

  return {
    total,
    ejercicios: ejercicios.map((e) => presentar(user, gimnasio, e)),
    grupos: GRUPOS,
    puede_crear: puedeCrear,
    destino,
  };
}

export async function obtener(user, id) {
  const ejercicio = await repo.findById(id);
  const gimnasio = await gimnasioDe(user);
  const visible = ejercicio && (
    (ejercicio.activo && esDelAlcance(user, gimnasio, ejercicio))
    || user.rol === 'ADMIN'
    || await repo.estaEnRutinaDe(id, user.id));
  // "No encontrado" también si es de otro gimnasio: no se revela que existe.
  if (!visible) throw error(404, 'Ejercicio no encontrado');
  return { ...presentar(user, gimnasio, ejercicio), grupos: GRUPOS };
}

// Validación del lado del servidor: el navegador no es de fiar.
function validar(datos) {
  const texto = (campo, maximo, etiqueta) => {
    const valor = String(datos?.[campo] ?? '').trim();
    if (valor.length > maximo) throw error(400, `${etiqueta} no puede superar los ${maximo} caracteres`);
    return valor || null;
  };

  const limpio = {
    nombre: texto('nombre', 255, 'El nombre'),
    grupo_muscular: texto('grupo_muscular', 40, 'El grupo muscular'),
    dificultad: texto('dificultad', 10, 'La dificultad') ?? 'media',
    musculos: texto('musculos', 255, 'Los músculos'),
    equipamiento: texto('equipamiento', 255, 'El equipamiento'),
    descripcion: texto('descripcion', 2000, 'La descripción'),
    video_url: texto('video_url', 500, 'El enlace del video'),
  };

  if (!limpio.nombre) throw error(400, 'El nombre es obligatorio');
  if (!GRUPOS.includes(limpio.grupo_muscular)) throw error(400, 'Elegí un grupo muscular de la lista');
  if (!DIFICULTADES.includes(limpio.dificultad)) throw error(400, 'La dificultad debe ser baja, media o alta');
  if (limpio.video_url && !(URL.canParse(limpio.video_url) && new URL(limpio.video_url).protocol === 'https:')) {
    throw error(400, 'El video tiene que ser un enlace que empiece con https://');
  }
  return limpio;
}

async function revisarNombreLibre(nombre, gimnasioId, excluirId) {
  if (await repo.existeNombre(nombre, gimnasioId, excluirId)) {
    throw error(409, 'Ya existe un ejercicio con ese nombre');
  }
}

export async function crear(user, datos) {
  const gimnasio = await gimnasioDe(user);
  if (user.rol !== 'ADMIN' && !gimnasio) {
    throw error(403, 'Para crear ejercicios, tu gimnasio primero tiene que darte de alta');
  }
  const gimnasioId = user.rol === 'ADMIN' ? null : gimnasio.id;
  const limpio = validar(datos);
  await revisarNombreLibre(limpio.nombre, gimnasioId);
  return { id: await repo.crear(limpio, gimnasioId, user.id) };
}

// Ejercicio activo que el usuario puede modificar; si no, el error que corresponda.
async function editable(user, id) {
  const ejercicio = await repo.findById(id);
  const gimnasio = await gimnasioDe(user);
  if (!ejercicio?.activo || !esDelAlcance(user, gimnasio, ejercicio)) throw error(404, 'Ejercicio no encontrado');
  if (!puedeEditar(user, gimnasio, ejercicio)) {
    throw error(403, 'El catálogo general solo lo puede modificar un administrador');
  }
  return ejercicio;
}

export async function editar(user, id, datos) {
  const ejercicio = await editable(user, id);
  const limpio = validar(datos);
  await revisarNombreLibre(limpio.nombre, ejercicio.gimnasio_id, ejercicio.id);
  await repo.actualizar(ejercicio.id, limpio);
}

export async function eliminar(user, id) {
  const ejercicio = await editable(user, id);
  await repo.desactivar(ejercicio.id);
}

export async function asegurarUsableEnRutina(ejercicioId, rutinaId) {
  const id = Number(ejercicioId);
  if (!Number.isInteger(id) || id <= 0) throw error(400, 'Elegí un ejercicio');
  const ejercicio = await repo.findById(id);
  const gimnasioId = await repo.gimnasioDeRutina(rutinaId);
  if (!ejercicio?.activo || (ejercicio.gimnasio_id !== null && ejercicio.gimnasio_id !== gimnasioId)) {
    throw error(400, 'Ese ejercicio no está disponible para esta rutina');
  }
}
