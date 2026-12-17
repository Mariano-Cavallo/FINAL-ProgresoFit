import { DragDrop } from '../components/drag-drop.js';
import { FormValidation } from '../components/form-validation.js';
import { imagenOpcional, obligatorio, repetirObligatoria, telefonoOpcional } from '../components/reglas.js';
import { alEnviar } from '../formulario.js';
import { montarLayout } from '../layout.js';
import { registrar } from '../registro.js';

montarLayout();

new DragDrop('#logo');
new FormValidation('#form-crear-cuenta-gim', {
  email: obligatorio('El email es obligatorio.'),
  nombre: obligatorio('El nombre es obligatorio.'),
  telefono: telefonoOpcional,
  direccion: obligatorio('La dirección es obligatoria.'),
  logo: imagenOpcional('El logo'),
  contra_nueva: obligatorio('La contraseña es obligatoria.'),
  contra_nueva_repetida: repetirObligatoria('contra_nueva'),
});

alEnviar(document.querySelector('#form-crear-cuenta-gim'), document.querySelector('#mensaje'), (campos) =>
  registrar('/gimnasios/registrar', {
    nombre: campos.nombre.trim(),
    email: campos.email.trim(),
    password: campos.contra_nueva,
    direccion: campos.direccion.trim(),
    horarios: campos.horarios,
    telefono: campos.telefono,
    servicios: campos.servicios,
    descripcion: campos.descripcion,
  }, { archivo: campos.logo, rutaFoto: '/gimnasios/me/foto' }));
