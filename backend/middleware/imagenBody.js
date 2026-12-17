import express from 'express';
import { TIPOS_IMAGEN } from '../services/fotoService.js';

// El cuerpo de la petición es el archivo mismo (máximo 2 MB).
export const imagenBody = express.raw({ type: TIPOS_IMAGEN, limit: '2mb' });
