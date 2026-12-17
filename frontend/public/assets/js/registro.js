// Pasos comunes a los tres registros: crear la cuenta, iniciar sesión y subir la imagen.
import { api } from './api.js';

export async function registrar(ruta, datos, { archivo, rutaFoto } = {}) {
  await api(ruta, { metodo: 'POST', datos });
  await api('/auth/login', { metodo: 'POST', datos: { email: datos.email, password: datos.password } });

  let destino = '/cuenta-creada';
  if (archivo?.size) {
    try {
      await api(rutaFoto, { metodo: 'PUT', archivo });
    } catch (error) {
      console.error(error); // la cuenta ya existe: se avisa en la pantalla siguiente
      destino += '?sinFoto=1';
    }
  }
  location.assign(destino);
}
