import { FormValidation } from '../components/form-validation.js';
import { obligatorio, repetirObligatoria } from '../components/reglas.js';
import { alEnviar } from '../formulario.js';
import { montarLayout } from '../layout.js';
import { registrar } from '../registro.js';

montarLayout();

new FormValidation('#form-crear-cuenta-regular', {
  nombre_apellido: obligatorio('El nombre es obligatorio.'),
  email: obligatorio('El email es obligatorio.'),
  contraseña: obligatorio('La contraseña es obligatoria.'),
  ccontraseña: repetirObligatoria('contraseña'),
});

alEnviar(document.querySelector('#form-crear-cuenta-regular'), document.querySelector('#mensaje'), (campos) =>
  registrar('/usuarios/alumno', {
    nombre: campos.nombre_apellido.trim(),
    email: campos.email.trim(),
    password: campos.contraseña,
  }));
