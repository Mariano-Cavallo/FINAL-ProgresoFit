// Único punto de contacto con el backend.

export class ErrorApi extends Error {
  constructor(mensaje, status) {
    super(mensaje);
    this.status = status;
  }
}

// datos: objeto que viaja como JSON. archivo: File que viaja tal cual (fotos).
export async function api(ruta, { metodo = 'GET', datos, archivo } = {}) {
  const opciones = { method: metodo, headers: {} };
  if (archivo) {
    opciones.headers['Content-Type'] = archivo.type;
    opciones.body = archivo;
  } else if (datos !== undefined) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }

  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, opciones);
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor', 0);
  }

  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const mensaje = cuerpo?.message ?? cuerpo?.error ?? 'El servidor no está disponible';
    throw new ErrorApi(mensaje, respuesta.status);
  }
  return cuerpo;
}
