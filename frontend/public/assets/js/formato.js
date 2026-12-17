// Formato de fechas, horas, precios y parámetros de la URL.

// 'YYYY-MM-DD' (columnas DATE) o fecha con hora (columnas TIMESTAMP) -> dd/mm/aaaa
export function fecha(valor) {
  if (!valor) return '-';
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (soloFecha) return `${soloFecha[3]}/${soloFecha[2]}/${soloFecha[1]}`;
  return new Date(valor).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function hora(valor) {
  return new Date(valor).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function horario({ fecha: dia, hora_inicio: desde, hora_fin: hasta }) {
  const fin = hasta ? ` - ${hasta.slice(0, 5)}` : '';
  return `📅 ${fecha(dia)} · 🕒 ${desde.slice(0, 5)}${fin}`;
}

export function precio(valor, decimales = 0) {
  const numero = Number(valor).toLocaleString('es-AR', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
  return `$${numero}`;
}

// ?id=12 -> 12. Devuelve null si falta o no es un número válido.
export function idDeLaUrl(nombre = 'id') {
  const valor = new URLSearchParams(location.search).get(nombre);
  return /^[1-9]\d*$/.test(valor ?? '') ? Number(valor) : null;
}
