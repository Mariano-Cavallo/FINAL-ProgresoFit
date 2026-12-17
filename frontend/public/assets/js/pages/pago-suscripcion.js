import { api } from '../api.js';
import { crear } from '../dom.js';
import { precio } from '../formato.js';
import { alEnviar, avisar } from '../formulario.js';
import { montarLayout } from '../layout.js';

const usuario = await montarLayout({ roles: ['ALUMNO'] });
const mensaje = document.querySelector('#mensaje');

const BENEFICIOS = {
  basico: [],
  premium: ['Asesoramiento personalizado'],
  elite: ['Asesoramiento personalizado', 'Acceso a eventos exclusivos'],
};

function tarjeta(plan) {
  const beneficios = ['Acceso ilimitado a rutinas', 'Seguimiento de progreso', ...(BENEFICIOS[plan.nombre] ?? [])];
  return crear('label', { class: 'card-plan' },
    crear('input', { type: 'radio', name: 'plan', value: plan.nombre, required: true }),
    crear('span', { class: 'plan-info' },
      crear('strong', { class: 'plan-titulo' }, plan.nombre),
      crear('span', { class: 'precio' }, `${precio(plan.precio)} / mes`),
      ...beneficios.map((b) => crear('span', { class: 'beneficio' }, b))));
}

alEnviar(document.querySelector('#form-plan'), mensaje, async ({ plan }) => {
  const suscripcion = await api('/suscripciones', { metodo: 'POST', datos: { plan } });
  // El monto lo calcula el servidor a partir de la suscripción.
  const preferencia = await api('/mercadopago/preference', {
    metodo: 'POST',
    datos: { suscripcion_id: suscripcion.id, titular: usuario.nombre || 'Alumno' },
  });
  location.assign(preferencia.init_point);
});

try {
  const planes = await api('/suscripciones/planes');
  document.querySelector('#planes').replaceChildren(...planes.map(tarjeta));
} catch (error) {
  avisar(mensaje, error.message);
}
