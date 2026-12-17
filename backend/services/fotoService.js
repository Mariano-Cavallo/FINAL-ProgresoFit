import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

export const UPLOADS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];

const FIRMA_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Se mira el contenido del archivo: el Content-Type lo elige quien lo envía.
function detectarExtension(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buffer.subarray(0, 8).equals(FIRMA_PNG)) return 'png';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

// Guarda la imagen y devuelve la URL pública.
export async function guardarFoto(buffer, prefijo) {
  const extension = Buffer.isBuffer(buffer) ? detectarExtension(buffer) : null;
  if (!extension) {
    const error = new Error('El archivo debe ser una imagen JPG, PNG o WEBP');
    error.status = 400;
    throw error;
  }
  const nombre = `${prefijo}_${randomUUID()}.${extension}`;
  await mkdir(UPLOADS_DIR, { recursive: true });
  await writeFile(join(UPLOADS_DIR, nombre), buffer);
  return `/uploads/${nombre}`;
}
