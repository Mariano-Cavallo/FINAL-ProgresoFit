import * as gimnasioService from '../services/gimnasioService.js';
import * as gimnasioRepository from '../repositories/gimnasioRepository.js';
import * as entrenadorRepository from '../repositories/entrenadorRepository.js';
import { guardarFoto } from '../services/fotoService.js';

export async function getAll(req, res) {
    try {
        const search = req.query.search;
        const gimnasios = await gimnasioService.getAllGimnasios(req.user, search);
        res.json(gimnasios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function getById(req, res) {
    try {
        const gimnasio = await gimnasioService.getGimnasioById(req.user, req.params.id);
        res.json(gimnasio);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
}

export async function getMe(req, res) {
    try {
        const gimnasio = await gimnasioService.getMyGimnasio(req.user);
        res.json(gimnasio);
    } catch (error) {
        res.status(403).json({ error: error.message });
    }
}

export async function create(req, res) {
    try {
        const { nombre, direccion, horarios, telefono, email, descripcion, servicios } = req.body;
        if (!nombre) return res.status(400).json({ error: 'Nombre es requerido' });

        const nuevo = await gimnasioService.createGimnasio(req.user, { nombre, direccion, horarios, telefono, email, descripcion, servicios });
        res.status(201).json(nuevo);
    } catch (error) {
        res.status(403).json({ error: error.message });
    }
}
//usuario_id, nombre, direccion, horarios, telefono, email, descripcion, servicios
export async function registrar(req, res) {
  try {
    const {nombre, email, password, direccion, horarios, telefono, descripcion, servicios, foto_url} = req.body;
    const user = await gimnasioService.registrarGimnasio({nombre, email, password, direccion, horarios, telefono, descripcion, servicios, foto_url});
    res.status(201).json({ message: 'Gimnasio registrado exitosamente', user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

export async function update(req, res) {
    try {
        const { nombre, direccion, horarios, telefono, descripcion, servicios } = req.body;
        const actualizado = await gimnasioService.updateGimnasio(req.user, req.params.id, { nombre, direccion, horarios, telefono, descripcion, servicios });
        res.json(actualizado);
    } catch (error) {
        res.status(403).json({ error: error.message });
    }
}

export async function updateMe(req, res) {
    try {
        const { nombre, direccion, horarios, telefono, descripcion, servicios, foto_url } = req.body;
        const gimnasio_id = req.user.gimnasio_id;
        if (!gimnasio_id) return res.status(403).json({ error: 'No tenés un perfil de gimnasio asociado' });

        const actualizado = await gimnasioService.updateGimnasio(req.user, gimnasio_id, { nombre, direccion, horarios, telefono, descripcion, servicios, foto_url });
        res.json(actualizado);
    } catch (error) {
        res.status(403).json({ error: error.message });
    }
}

export async function updateMyFoto(req, res) {
    try {
        const gimnasio_id = req.user.gimnasio_id;
        if (!gimnasio_id) return res.status(403).json({ error: 'No tenés un perfil de gimnasio asociado' });

        const foto_url = await guardarFoto(req.body, 'gym');
        await gimnasioRepository.updateFoto(gimnasio_id, foto_url);
        res.json({ foto_url });
    } catch (error) {
        res.status(error.status || 500).json({ error: error.message });
    }
}

export async function remove(req, res) {
    try {
        await gimnasioService.deleteGimnasio(req.user, req.params.id);
        res.json({ message: 'Gimnasio dado de baja lógicamente' });
    } catch (error) {
        res.status(403).json({ error: error.message });
    }
}

// --- Entrenadores del gimnasio ---

// Devuelve el id del gimnasio si quien pide puede administrarlo; si no, responde el error.
async function gimnasioAdministrable(req, res) {
    const id = Number(req.params.id);
    if (req.user.rol === 'GIMNASIO' && req.user.gimnasio_id !== id) {
        res.status(403).json({ error: 'Solo podés administrar tu gimnasio' });
        return null;
    }
    if (!Number.isInteger(id) || !(await gimnasioRepository.findById(id))) {
        res.status(404).json({ error: 'Gimnasio no encontrado' });
        return null;
    }
    return id;
}

export async function getEntrenadores(req, res) {
    try {
        const id = await gimnasioAdministrable(req, res);
        if (id) res.json(await entrenadorRepository.findByGimnasio(id));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function addEntrenador(req, res) {
    try {
        const id = await gimnasioAdministrable(req, res);
        if (!id) return;
        const email = String(req.body.email ?? '').trim();
        if (!email) return res.status(400).json({ error: 'El email es obligatorio' });

        const entrenadorId = await entrenadorRepository.findIdPorEmail(email);
        if (!entrenadorId) return res.status(404).json({ error: 'No hay ningún entrenador registrado con ese email' });

        if (!(await entrenadorRepository.asignarGimnasio(entrenadorId, id))) {
            return res.status(409).json({ error: 'Ese entrenador ya pertenece a otro gimnasio' });
        }
        res.status(201).json({ message: 'Entrenador agregado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function removeEntrenador(req, res) {
    try {
        const id = await gimnasioAdministrable(req, res);
        if (!id) return;
        await entrenadorRepository.quitarGimnasio(Number(req.params.usuarioId) || 0, id);
        res.json({ message: 'Entrenador quitado del gimnasio' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
