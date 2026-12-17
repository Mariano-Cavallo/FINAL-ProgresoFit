import { api } from '../api.js';
import { alEnviar } from '../formulario.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['GIMNASIO', 'ADMIN'] });

const formulario = document.querySelector('#form-clase');
formulario.elements.fecha.min = new Date().toLocaleDateString('en-CA'); // hoy, en YYYY-MM-DD local

alEnviar(formulario, document.querySelector('#mensaje'), async (campos) => {
  await api('/clases', { metodo: 'POST', datos: { ...campos, cupo_maximo: Number(campos.cupo_maximo) } });
  location.assign('/gimnasio/clases?creada=1');
});
