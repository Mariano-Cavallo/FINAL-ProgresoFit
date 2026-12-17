import { DragDrop } from '../components/drag-drop.js';
import { FormValidation } from '../components/form-validation.js';
import { imagenOpcional, obligatorio, repetirObligatoria } from '../components/reglas.js';
import { alEnviar } from '../formulario.js';
import { montarLayout } from '../layout.js';
import { registrar } from '../registro.js';

montarLayout();

new DragDrop('#fotodeperfil');
new FormValidation('#form-crear-cuenta-entrenador', {
  email: obligatorio('El email es obligatorio.'),
  nombre: obligatorio('El nombre es obligatorio.'),
  fotodeperfil: imagenOpcional('La foto de perfil'),
  contra_nueva: obligatorio('La contraseña es obligatoria.'),
  contra_nueva_repetida: repetirObligatoria('contra_nueva'),
});

alEnviar(document.querySelector('#form-crear-cuenta-entrenador'), document.querySelector('#mensaje'), (campos) =>
  registrar('/entrenadores/registrar', {
    nombre: campos.nombre.trim(),
    email: campos.email.trim(),
    password: campos.contra_nueva,
    horario: campos.horario,
    descripcion: campos.descripcion,
    especialidad: campos.especialidad,
  }, { archivo: campos.fotodeperfil, rutaFoto: '/usuarios/me/foto' }));
