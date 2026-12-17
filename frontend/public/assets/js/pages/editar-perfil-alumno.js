import { DragDrop } from '../components/drag-drop.js';
import { FormValidation } from '../components/form-validation.js';
import { contraActual, imagenOpcional, obligatorio, repetirOpcional } from '../components/reglas.js';
import { actualizarCuenta, completar, mostrarCabecera, subirImagen } from '../edicion.js';
import { alEnviar } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ sesion: true });
const formulario = document.querySelector('#form-editar-perfil-alumno');

// Entrenadores y gimnasios tienen su propia pantalla, con más campos.
const otra = { ENTRENADOR: '/editar-perfil-entrenador', GIMNASIO: '/editar-perfil-gimnasio' }[usuario.rol];
if (otra) location.replace(otra);

mostrarCabecera(usuario, usuario.foto_url);
completar(formulario, { nombre: usuario.nombre, email: usuario.email });

new DragDrop('#fotodeperfil');
new FormValidation('#form-editar-perfil-alumno', {
  nombre: obligatorio('El nombre es obligatorio.'),
  email: obligatorio('El email es obligatorio.'),
  fotodeperfil: imagenOpcional('La foto de perfil'),
  contra_actual: contraActual,
  contra_nueva_repetida: repetirOpcional('contra_nueva'),
});

alEnviar(formulario, document.querySelector('#mensaje'), async (campos) => {
  await actualizarCuenta(usuario, campos, { email: campos.email.trim() });
  await subirImagen('/usuarios/me/foto', campos.fotodeperfil);
  location.assign('/perfil');
});

// Si más adelante alumnos o entrenadores necesitan validaciones propias (por ejemplo,
// especialidad obligatoria), se agregan en el archivo de cada uno.
