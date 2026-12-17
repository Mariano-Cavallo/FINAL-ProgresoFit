import jwt from 'jsonwebtoken';

export const COOKIE_NAME = 'pf_session';

function leerCookie(req, nombre){
    for (const parte of (req.headers.cookie ?? '').split(';')) {
        const i = parte.indexOf('=');
        if (i !== -1 && parte.slice(0, i).trim() === nombre) {
            return parte.slice(i + 1).trim();
        }
    }
    return null;
}

export function authenticateToken(req, res, next){
    // El token llega en el header "Authorization: Bearer <token>"
    // o en la cookie de sesión que se crea en el login.
    const authHeader = req.headers['authorization'];
    const token = (authHeader && authHeader.split(' ')[1]) || leerCookie(req, COOKIE_NAME);

    if (!token){
        return res.status(401).json({error: 'Token no proporcionado'});
    }

    try{
        //Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //Guardo los datos del usuario para usarlo en los controllers
        req.user = decoded;
        next(); //Continua con el siguiente middleware controller
    } catch (error){
        return res.status(401).json({ error: 'Token inválido o expirado'});
    }
}

export function checkRole(allowedRoles){
    return (req, res, next) => {
        if (!req.user){
            return res.status(401).json({ error: 'Usuario no autenticado'});
        }
        if (!allowedRoles.includes(req.user.rol)){
            return res.status(403).json({ error: 'No tenes permiso para acceder a este recurso'});
        }
        next(); //Continua con el siguiente middleware controller
    };
}
