// Pasos comunes a las tres pantallas de edición de perfil.
import { api } from './api.js';
import { fecha } from './formato.js';

export function completar(formulario, valores) {
  for (const [nombre, valor] of Object.entries(valores)) {
    formulario.elements[nombre].value = valor ?? '';
  }
}

export function mostrarCabecera(usuario, urlFoto) {
  const email = document.querySelector('#email-actual');
  if (email) email.textContent = usuario.email;
  document.querySelector('#miembro').textContent = fecha(usuario.created_at);
  if (urlFoto) document.querySelector('#foto').src = urlFoto;
}

// Nombre y, solo si se escribió una nueva, la contraseña.
export function actualizarCuenta(usuario, campos, extra = {}) {
  const cambios = { nombre: campos.nombre.trim(), ...extra };
  if (campos.contra_nueva) {
    cambios.password = campos.contra_nueva;
    cambios.contra_actual = campos.contra_actual;
  }
  return api(`/usuarios/${usuario.id}`, { metodo: 'PUT', datos: cambios });
}

export async function subirImagen(ruta, archivo) {
  if (archivo.size) await api(ruta, { metodo: 'PUT', archivo });
}
