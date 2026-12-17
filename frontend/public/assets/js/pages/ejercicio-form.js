// Sirve para /ejercicios/nuevo y /ejercicios/editar?id=
import { api } from '../api.js';
import { FormValidation } from '../components/form-validation.js';
import { obligatorio } from '../components/reglas.js';
import { crear } from '../dom.js';
import { completar } from '../edicion.js';
import { idDeLaUrl } from '../formato.js';
import { alEnviar, avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ENTRENADOR', 'GIMNASIO', 'ADMIN'] });

const formulario = document.querySelector('#form-ejercicio');
const mensaje = document.querySelector('#mensaje');
const esEdicion = location.pathname.endsWith('/editar');
const id = idDeLaUrl();
if (esEdicion && !id) location.replace('/ejercicios');

new FormValidation('#form-ejercicio', {
  nombre: obligatorio('El nombre es obligatorio.'),
  grupo_muscular: obligatorio('Elegí un grupo muscular.'),
  video_url: {
    validar: (input) => {
      const valor = input.value.trim();
      return valor === '' ? null : valor.startsWith('https://') && URL.canParse(valor);
    },
    mensaje: 'El enlace tiene que empezar con https://',
  },
});

alEnviar(formulario, mensaje, async (campos) => {
  if (esEdicion) {
    await api(`/ejercicios/${id}`, { metodo: 'PUT', datos: campos });
    location.assign(`/ejercicio?id=${id}`);
  } else {
    const nuevo = await api('/ejercicios', { metodo: 'POST', datos: campos });
    location.assign(`/ejercicio?id=${nuevo.id}`);
  }
});

const cargarGrupos = (grupos) => document.querySelector('#grupo_muscular')
  .append(...grupos.map((g) => crear('option', { value: g }, g)));

try {
  if (esEdicion) {
    const ejercicio = await api(`/ejercicios/${id}`);
    if (!ejercicio.editable) throw new Error('No tenés permiso para modificar este ejercicio.');
    cargarGrupos(ejercicio.grupos);
    completar(formulario, {
      nombre: ejercicio.nombre,
      grupo_muscular: ejercicio.grupo_muscular,
      dificultad: ejercicio.dificultad,
      musculos: ejercicio.musculos,
      equipamiento: ejercicio.equipamiento,
      descripcion: ejercicio.descripcion,
      video_url: ejercicio.video_url,
    });
    document.querySelector('#cancelar').href = `/ejercicio?id=${id}`;
  } else {
    const { grupos, puede_crear: puedeCrear, destino } = await api('/ejercicios?limit=1');
    if (!puedeCrear) throw new Error('Para crear ejercicios, tu gimnasio primero tiene que agregarte a su equipo.');
    cargarGrupos(grupos);
    const aviso = document.querySelector('#destino');
    aviso.textContent = `Se va a guardar en ${destino}.`;
    aviso.hidden = false;
  }
  formulario.querySelector('[type="submit"]').disabled = false;
} catch (error) {
  avisar(mensaje, error.message);
}
