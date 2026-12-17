// GIMNASIO administra su equipo; el ADMIN entra con ?id= de cualquier gimnasio.
import { api } from '../api.js';
import { crear } from '../dom.js';
import { idDeLaUrl } from '../formato.js';
import { alEnviar, avisar, formBoton } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ roles: ['GIMNASIO', 'ADMIN'] });

const id = usuario.rol === 'ADMIN' ? idDeLaUrl() : usuario.gimnasio_id;
if (!id) location.replace('/gimnasios');

const ruta = `/gimnasios/${id}/entrenadores`;
const formulario = document.querySelector('#form-entrenador');
const mensaje = document.querySelector('#mensaje');

async function cargar() {
  const equipo = await api(ruta);
  document.querySelector('#lista').replaceChildren(...(equipo.length
    ? equipo.map((e) => crear('li', {},
        crear('span', {}, crear('strong', {}, e.nombre || 'Sin nombre'), ` · ${e.email}`,
          e.especialidad ? ` · ${e.especialidad}` : ''),
        formBoton({
          texto: 'Quitar',
          clase: 'btn btn-danger btn-xs',
          mensaje,
          confirmacion: `¿Quitar a ${e.nombre || e.email} del equipo?`,
          accion: async () => {
            await api(`${ruta}/${e.id}`, { metodo: 'DELETE' });
            await cargar();
          },
        })))
    : [crear('li', {}, 'Todavía no agregaste entrenadores.')]));
}

alEnviar(formulario, mensaje, async (campos) => {
  await api(ruta, { metodo: 'POST', datos: { email: campos.email } });
  formulario.reset();
  await cargar();
});

try {
  if (usuario.rol === 'ADMIN') {
    const gimnasio = await api(`/gimnasios/${id}`);
    document.querySelector('#titulo').textContent = `Equipo de ${gimnasio.nombre}`;
  }
  await cargar();
} catch (error) {
  avisar(mensaje, error.message);
}
