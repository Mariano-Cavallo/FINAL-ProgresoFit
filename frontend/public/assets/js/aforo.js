// Porcentaje de ocupación de un gimnasio y en qué estado está.
export function calcularAforo({ ocupacion_actual: ocupacion, capacidad_maxima: capacidad }) {
  const porcentaje = capacidad > 0 ? Math.round((ocupacion / capacidad) * 100) : 0;
  let estado = 'libre';
  if (porcentaje >= 90) estado = 'lleno';
  else if (porcentaje >= 60) estado = 'moderado';
  return { porcentaje, estado };
}

export function barra(porcentaje) {
  const elemento = document.createElement('div');
  elemento.className = 'aforo-barra';
  elemento.style.width = `${Math.min(porcentaje, 100)}%`;
  const contenedor = document.createElement('div');
  contenedor.className = 'aforo-barra-wrap';
  contenedor.append(elemento);
  return contenedor;
}
