// Usa la librería html5-qrcode (global Html5Qrcode), cargada desde el HTML.
import { api } from '../api.js';
import { crear } from '../dom.js';
import { montarLayout } from '../layout.js';

await montarLayout({ roles: ['ADMIN'] });

const selector = document.querySelector('#gimnasio');
const lector = document.querySelector('#qr-reader');
const resultado = document.querySelector('#resultado');
const CONFIGURACION = { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 };

let escaner;
let escaneando = false;

function errorLector(texto) {
  lector.replaceChildren(crear('p', { class: 'scanner-error' }, texto));
}

function mostrarResultado({ tipo, mensaje, aforo, esError }) {
  escaner.stop().catch(() => {});
  resultado.hidden = false;
  resultado.className = `resultado ${esError ? 'resultado-error' : 'resultado-ok'}`;
  let simbolo = '✗';
  if (!esError) simbolo = tipo === 'ENTRADA' ? '↑' : '↓';
  document.querySelector('#resultado-icono').textContent = simbolo;
  document.querySelector('#resultado-tipo').textContent = esError ? 'Error' : tipo;
  document.querySelector('#resultado-mensaje').textContent = mensaje;
  const detalle = document.querySelector('#resultado-aforo');
  detalle.hidden = !aforo;
  if (aforo) detalle.textContent = `Ocupación: ${aforo.ocupacion_actual} / ${aforo.capacidad_maxima} personas`;
}

async function alLeer(token) {
  if (!escaneando) return;
  escaneando = false;
  try {
    const acceso = await api('/accesos/escanear', {
      metodo: 'POST', datos: { token, gimnasio_id: Number(selector.value) },
    });
    const mensaje = acceso.tipo === 'ENTRADA' ? 'Entrada registrada' : 'Salida registrada';
    mostrarResultado({ tipo: acceso.tipo, mensaje, aforo: acceso });
  } catch (error) {
    mostrarResultado({ mensaje: error.message, esError: true });
  }
}

async function encender() {
  resultado.hidden = true;
  escaneando = true;
  try {
    // cámara trasera; si no hay, la frontal
    await escaner.start({ facingMode: 'environment' }, CONFIGURACION, alLeer, () => {})
      .catch(() => escaner.start({ facingMode: 'user' }, CONFIGURACION, alLeer, () => {}));
  } catch {
    errorLector('No se pudo acceder a la cámara. Verificá los permisos del navegador.');
  }
}

try {
  const gimnasios = await api('/gimnasios');
  selector.replaceChildren(...gimnasios.map((g) => crear('option', { value: g.id }, g.nombre)));
  if (!window.Html5Qrcode) {
    errorLector('No se pudo cargar el lector de QR. Revisá la conexión a internet.');
  } else {
    escaner = new window.Html5Qrcode('qr-reader');
    document.querySelector('#btn-nuevo-scan').addEventListener('click', encender);
    encender();
  }
} catch (error) {
  errorLector(error.message);
}
