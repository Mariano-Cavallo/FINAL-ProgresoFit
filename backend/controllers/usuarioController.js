import * as usuarioService from '../services/usuarioService.js';
import * as usuarioRepository from '../repositories/usuarioRepository.js';
import * as entrenadorRepository from '../repositories/entrenadorRepository.js';
import { guardarFoto } from '../services/fotoService.js';

export async function createEntrenador(req, res) {
  try {
    const { nombre, email, password } = req.body;
    const user = await usuarioService.createEntrenador(req.user, { nombre, email, password });
    res.status(201).json({ message: 'Entrenador creado exitosamente', user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

export async function createAlumno(req, res) {
  try {
    const { nombre, email, password } = req.body;
    const user = await usuarioService.createAlumno({ nombre, email, password });
    res.status(201).json({ message: 'Alumno registrado exitosamente', user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

export async function updateProfile(req, res) {
  try {
    // contra_actual se usa para verificar la contraseña antes de cambiarla
    const { nombre, email, password, contra_actual } = req.body;
    const user = await usuarioService.updateProfile(req.user, req.params.id, { nombre, email, password, contra_actual });
    res.json({ message: 'Perfil actualizado', user });
  } catch (error) {
    res.status(403).json({ error: error.message });
  }
}

export async function updateFoto(req, res) {
  try {
    const foto_url = await guardarFoto(req.body, 'usr');
    await usuarioRepository.updateProfile(req.user.id, { foto_url });
    res.json({ foto_url });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
}

export async function getMisEntrenadores(req, res) {
  try {
    const entrenadores = await entrenadorRepository.findMisEntrenadores(req.user.id);
    res.json(entrenadores);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getMisAlumnos(req, res) {
  try {
    const alumnos = await usuarioRepository.findMisAlumnos(req.user.id);
    res.json(alumnos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getProfile(req, res) {
  try {
    if (req.user.rol !== 'ADMIN' && req.user.id !== Number(req.params.id)) {
      return res.status(403).json({ error: 'Solo podés ver tu propio perfil' });
    }
    const user = await usuarioService.getProfile(req.params.id);
    res.json(user);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
}
