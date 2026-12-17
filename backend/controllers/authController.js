import * as authService from '../services/authService.js';
import * as usuarioRepository from '../repositories/usuarioRepository.js';
import { COOKIE_NAME } from '../middleware/authMiddleware.js';

// El rol ADMIN nunca se puede pedir desde el registro público.
const ROLES_PUBLICOS = ['ALUMNO', 'ENTRENADOR', 'GIMNASIO'];

// HttpOnly: el JavaScript de la página no puede leer el token.
function opcionesCookie(req) {
    return {
        httpOnly: true,
        sameSite: 'lax',
        secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
        path: '/',
    };
}

export async function registerController(req, res) {
    try {
        const { email, password, rol, nombre, direccion, horarios, telefono, descripcion, servicios } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email y password son obligatorios' });
        }

        if (rol !== undefined && !ROLES_PUBLICOS.includes(rol)) {
            return res.status(403).json({ error: 'Rol no permitido' });
        }

        const gymData = { nombre, direccion, horarios, telefono, descripcion, servicios };
        const user = await authService.register(email, password, rol, gymData);

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            user,
            ...(user.gimnasio_id && { gimnasio_id: user.gimnasio_id }),
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

export async function loginController(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email y password son obligatorios' });
        }

        const result = await authService.login(email, password);

        res.cookie(COOKIE_NAME, result.token, { ...opcionesCookie(req), maxAge: 24 * 60 * 60 * 1000 });
        res.json({ user: result.user });
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
}

export async function logoutController(req, res) {
    res.clearCookie(COOKIE_NAME, opcionesCookie(req));
    res.json({ message: 'Logout exitoso' });
}

// Datos del usuario logueado: el frontend lo usa para armar el menú según el rol.
export async function meController(req, res) {
    const user = await usuarioRepository.findById(req.user.id);
    if (!user) {
        res.clearCookie(COOKIE_NAME, opcionesCookie(req));
        return res.status(401).json({ error: 'Usuario no encontrado' });
    }
    res.json({ ...user, ...(req.user.gimnasio_id && { gimnasio_id: req.user.gimnasio_id }) });
}
