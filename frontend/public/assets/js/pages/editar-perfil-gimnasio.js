import { api } from '../api.js';
import { DragDrop } from '../components/drag-drop.js';
import { FormValidation } from '../components/form-validation.js';
import {
  contraActual, imagenOpcional, obligatorio, repetirOpcional, telefonoOpcional,
} from '../components/reglas.js';
import { actualizarCuenta, completar, mostrarCabecera, subirImagen } from '../edicion.js';
import { alEnviar, avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ roles: ['GIMNASIO'] });
const formulario = document.querySelector('#form-editar-perfil-gim');
const mensaje = document.querySelector('#mensaje');

new DragDrop('#logo');
new FormValidation('#form-editar-perfil-gim', {
  nombre: obligatorio('El nombre es obligatorio.'),
  telefono: telefonoOpcional,
  direccion: obligatorio('La dirección es obligatoria.'),
  logo: imagenOpcional('El logo'),
  contra_actual: contraActual,
  contra_nueva_repetida: repetirOpcional('contra_nueva'),
});

alEnviar(formulario, mensaje, async (campos) => {
  await actualizarCuenta(usuario, campos);
  const { nombre, direccion, horarios, telefono, descripcion, servicios } = campos;
  await api('/gimnasios/me', {
    metodo: 'PUT',
    datos: { nombre: nombre.trim(), direccion, horarios, telefono, descripcion, servicios },
  });
  await subirImagen('/gimnasios/me/foto', campos.logo);
  location.assign('/perfil');
});

try {
  const g = await api('/gimnasios/me');
  mostrarCabecera(usuario, g.foto_url);
  completar(formulario, {
    nombre: g.nombre, telefono: g.telefono, direccion: g.direccion,
    horarios: g.horarios, descripcion: g.descripcion, servicios: g.servicios,
  });
} catch (error) {
  formulario.querySelector('[type="submit"]').disabled = true;
  avisar(mensaje, error.message);
}
