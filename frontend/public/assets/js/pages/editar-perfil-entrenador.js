import { api } from '../api.js';
import { DragDrop } from '../components/drag-drop.js';
import { FormValidation } from '../components/form-validation.js';
import { contraActual, imagenOpcional, obligatorio, repetirOpcional } from '../components/reglas.js';
import { actualizarCuenta, completar, mostrarCabecera, subirImagen } from '../edicion.js';
import { alEnviar, avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ roles: ['ENTRENADOR'] });
const formulario = document.querySelector('#form-editar-perfil-entrenador');
const mensaje = document.querySelector('#mensaje');

new DragDrop('#fotodeperfil');
new FormValidation('#form-editar-perfil-entrenador', {
  nombre: obligatorio('El nombre es obligatorio.'),
  fotodeperfil: imagenOpcional('La foto de perfil'),
  contra_actual: contraActual,
  contra_nueva_repetida: repetirOpcional('contra_nueva'),
});

alEnviar(formulario, mensaje, async (campos) => {
  await actualizarCuenta(usuario, campos);
  await api(`/entrenadores/${usuario.id}`, {
    metodo: 'PUT',
    datos: { especialidad: campos.especialidad, descripcion: campos.descripcion, horario: campos.horario },
  });
  await subirImagen('/usuarios/me/foto', campos.fotodeperfil);
  location.assign('/perfil');
});

try {
  const e = await api(`/entrenadores/${usuario.id}`);
  mostrarCabecera(usuario, e.foto_url);
  completar(formulario, {
    nombre: e.nombre, especialidad: e.especialidad, descripcion: e.descripcion, horario: e.horario,
  });
} catch (error) {
  // Sin los datos actuales, guardar borraría lo que hay: se bloquea el botón.
  formulario.querySelector('[type="submit"]').disabled = true;
  avisar(mensaje, error.message);
}
