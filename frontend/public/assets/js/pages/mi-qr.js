import { api } from '../api.js';
import { crear } from '../dom.js';
import { hora } from '../formato.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ALUMNO'] });

const contenido = document.querySelector('#contenido');

function tarjeta(qr) {
  const regenerar = crear('form', { class: 'qr-regenerar' },
    crear('button', { type: 'submit', class: 'btn-secundario' }, 'Generar nuevo QR'));
  regenerar.addEventListener('submit', (evento) => {
    evento.preventDefault();
    evento.submitter.disabled = true;
    generar();
  });

  return crear('div', { class: 'qr-card' },
    crear('p', { class: 'qr-instruccion' }, 'Mostrá este código al encargado del gimnasio para registrar tu entrada o salida.'),
    crear('div', { class: 'qr-imagen' },
      crear('img', { src: qr.qr_image, alt: 'Código QR de acceso', width: 300, height: 300 })),
    crear('div', { class: 'qr-info' },
      crear('p', { class: 'qr-aviso' }, 'Este QR es de ', crear('strong', {}, 'un solo uso'),
        '. Una vez escaneado, deberás generar uno nuevo.'),
      crear('p', { class: 'qr-expira' }, 'Válido hasta: ', crear('strong', {}, `${hora(qr.expires_at)} hs`))),
    regenerar);
}

async function generar() {
  try {
    const qr = await api('/accesos/mi-qr', { metodo: 'POST' });
    contenido.replaceChildren(tarjeta(qr));
  } catch (error) {
    contenido.replaceChildren(crear('div', { class: 'qr-error' },
      crear('p', {}, error.message),
      error.message.includes('suscripción')
        && crear('a', { href: '/pago-suscripcion', class: 'btn-primario' }, 'Ver planes de suscripción')));
  }
}

generar();
