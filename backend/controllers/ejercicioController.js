import * as ejercicioService from '../services/ejercicioService.js';

// Ejecuta la acción y traduce los errores del servicio a respuestas HTTP.
const manejar = (accion) => async (req, res) => {
  try {
    await accion(req, res);
  } catch (error) {
    if (!error.status) console.error(error);
    res.status(error.status || 500).json({ error: error.status ? error.message : 'Error al procesar el ejercicio' });
  }
};

// Un id que no es un número entero positivo se trata como inexistente.
const idDe = (req) => (/^[1-9]\d{0,8}$/.test(req.params.id) ? Number(req.params.id) : 0);

export const getAll = manejar(async (req, res) => {
  res.json(await ejercicioService.listar(req.user, req.query));
});

export const getById = manejar(async (req, res) => {
  res.json(await ejercicioService.obtener(req.user, idDe(req)));
});

export const create = manejar(async (req, res) => {
  res.status(201).json(await ejercicioService.crear(req.user, req.body));
});

export const update = manejar(async (req, res) => {
  await ejercicioService.editar(req.user, idDe(req), req.body);
  res.json({ message: 'Ejercicio actualizado' });
});

export const remove = manejar(async (req, res) => {
  await ejercicioService.eliminar(req.user, idDe(req));
  res.json({ message: 'Ejercicio eliminado' });
});
