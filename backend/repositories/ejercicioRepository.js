import { pool } from '../database/connection.js';

const COLUMNAS = `e.id, e.nombre, e.descripcion, e.dificultad, e.grupo_muscular, e.musculos,
  e.equipamiento, e.video_url, e.gimnasio_id, e.activo, g.nombre AS gimnasio_nombre`;
const DESDE = 'FROM ejercicios e LEFT JOIN gimnasios g ON g.id = e.gimnasio_id';

// Para que "triceps" encuentre "Tríceps"
const sinAcentos = (texto) => `translate(lower(${texto}), 'áéíóúüñ', 'aeiouun')`;

// todos: el ADMIN ve las bibliotecas de todos los gimnasios.
export async function buscar({ q, grupo, gimnasioId, todos, limit, offset }) {
  const condiciones = ['e.activo'];
  const params = [];
  const param = (valor) => `$${params.push(valor)}`;

  if (!todos) condiciones.push(`(e.gimnasio_id IS NULL OR e.gimnasio_id = ${param(gimnasioId)})`);
  if (grupo) condiciones.push(`e.grupo_muscular = ${param(grupo)}`);
  if (q) {
    // % y _ se buscan como letras, no como comodines
    const patron = param(`%${q.replace(/[\\%_]/g, '\\$&')}%`);
    condiciones.push(`(${sinAcentos('e.nombre')} LIKE ${sinAcentos(patron)}
      OR ${sinAcentos("coalesce(e.musculos, '')")} LIKE ${sinAcentos(patron)})`);
  }
  const donde = `WHERE ${condiciones.join(' AND ')}`;

  const { rows: [{ total }] } = await pool.query(`SELECT count(*)::int AS total ${DESDE} ${donde}`, params);
  const { rows } = await pool.query(
    `SELECT ${COLUMNAS} ${DESDE} ${donde} ORDER BY e.nombre, e.id LIMIT ${param(limit)} OFFSET ${param(offset)}`,
    params
  );
  return { total, ejercicios: rows };
}

export async function findById(id) {
  const { rows: [row] } = await pool.query(`SELECT ${COLUMNAS} ${DESDE} WHERE e.id = $1`, [id]);
  return row;
}

export async function existeNombre(nombre, gimnasioId, excluirId = 0) {
  const { rowCount } = await pool.query(
    `SELECT 1 FROM ejercicios
     WHERE activo AND lower(nombre) = lower($1) AND gimnasio_id IS NOT DISTINCT FROM $2 AND id <> $3`,
    [nombre, gimnasioId, excluirId]
  );
  return rowCount > 0;
}

const CAMPOS = ['nombre', 'grupo_muscular', 'dificultad', 'musculos', 'equipamiento', 'descripcion', 'video_url'];

export async function crear(datos, gimnasioId, usuarioId) {
  const valores = [...CAMPOS.map((c) => datos[c]), gimnasioId, usuarioId];
  const { rows: [{ id }] } = await pool.query(
    `INSERT INTO ejercicios (${CAMPOS.join(', ')}, gimnasio_id, creado_por)
     VALUES (${valores.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`,
    valores
  );
  return id;
}

export async function actualizar(id, datos) {
  await pool.query(
    `UPDATE ejercicios SET ${CAMPOS.map((c, i) => `${c} = $${i + 1}`).join(', ')} WHERE id = $${CAMPOS.length + 1}`,
    [...CAMPOS.map((c) => datos[c]), id]
  );
}

// Baja lógica: las rutinas que ya lo usan lo siguen mostrando.
export async function desactivar(id) {
  await pool.query('UPDATE ejercicios SET activo = FALSE WHERE id = $1', [id]);
}

// ¿Aparece en una rutina que este usuario creó o tiene asignada?
export async function estaEnRutinaDe(ejercicioId, usuarioId) {
  const { rowCount } = await pool.query(
    `SELECT 1
     FROM entrenamiento_ejercicios ee
     INNER JOIN entrenamientos en ON en.id = ee.entrenamiento_id
     INNER JOIN rutinas r ON r.id = en.rutina_id
     LEFT JOIN alumno_rutinas ar ON ar.rutina_id = r.id AND ar.alumno_id = $2
     WHERE ee.ejercicio_id = $1 AND (r.entrenador_id = $2 OR ar.alumno_id = $2)
     LIMIT 1`,
    [ejercicioId, usuarioId]
  );
  return rowCount > 0;
}

export async function gimnasioDeEntrenador(usuarioId) {
  const { rows: [row] } = await pool.query(
    `SELECT g.id, g.nombre FROM entrenadores e
     INNER JOIN gimnasios g ON g.id = e.gimnasio_id AND g.activo
     WHERE e.usuario_id = $1`,
    [usuarioId]
  );
  return row;
}

export async function gimnasioDeRutina(rutinaId) {
  const { rows: [row] } = await pool.query(
    `SELECT e.gimnasio_id FROM rutinas r
     LEFT JOIN entrenadores e ON e.usuario_id = r.entrenador_id
     WHERE r.id = $1`,
    [rutinaId]
  );
  return row?.gimnasio_id ?? null;
}
