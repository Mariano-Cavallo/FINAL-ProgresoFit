import { Router } from 'express';
import * as ejercicioController from '../controllers/ejercicioController.js';
import { authenticateToken, checkRole } from '../middleware/authMiddleware.js';

const router = Router();
const EDITORES = ['ENTRENADOR', 'GIMNASIO', 'ADMIN'];

// Todos los usuarios ven el catálogo; qué aparece depende de su rol y gimnasio.
router.get('/',    authenticateToken, ejercicioController.getAll);
router.get('/:id', authenticateToken, ejercicioController.getById);

// ABM
router.post('/',      authenticateToken, checkRole(EDITORES), ejercicioController.create);
router.put('/:id',    authenticateToken, checkRole(EDITORES), ejercicioController.update);
router.delete('/:id', authenticateToken, checkRole(EDITORES), ejercicioController.remove);

export default router;
