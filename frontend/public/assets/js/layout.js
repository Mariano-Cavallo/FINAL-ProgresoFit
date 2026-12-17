// Arma el encabezado, el menú inferior (celular) y el pie de todas las páginas.
import { crear, icono } from './dom.js';
import { cerrarSesion, obtenerUsuario } from './sesion.js';

const SECCIONES = [
  ['/', 'Inicio'],
  ['/rutinas', 'Rutinas'],
  ['/gimnasios', 'Gimnasios'],
  ['/entrenadores', 'Entrenadores'],
];

// Enlaces propios de cada rol en el encabezado.
const ACCIONES = {
  ALUMNO: [['/pago-suscripcion', 'Suscripción'], ['/mi-qr', 'Mi QR de acceso'], ['/clases', 'Clases']],
  ENTRENADOR: [['/entrenador/rutinas', 'Mis rutinas'], ['/ejercicios', 'Ejercicios'], ['/aforo', 'Aforo del gimnasio']],
  GIMNASIO: [['/gimnasio/clases', 'Mis clases'], ['/ejercicios', 'Ejercicios'], ['/gimnasio/entrenadores', 'Mi equipo']],
  ADMIN: [['/ejercicios', 'Ejercicios'], ['/aforo', 'Aforo del gimnasio'], ['/escanear', 'Escanear QR']],
};

const INICIO = ['/', 'Inicio', 'casa'];
const PERFIL = ['/perfil', 'Perfil', 'persona'];
const EJERCICIOS = ['/ejercicios', 'Ejercicios', 'pesa'];

// Menú inferior: [ruta, texto, ícono, clase extra]
const MENU_INFERIOR = {
  VISITANTE: [INICIO, ['/preCrearCuenta', 'Registro', 'persona-nueva'], ['/inicio-sesion', 'Iniciar sesión', 'entrar']],
  ALUMNO: [
    ['/clases', 'Clases', 'calendario'],
    ['/entrenadores', 'Entrenadores', 'grupo'],
    ['/mi-qr', 'Mi QR', 'qr', 'btn-nav-qr'],
    ['/gimnasios', 'Gimnasios', 'casa'],
    PERFIL,
  ],
  ENTRENADOR: [INICIO, ['/entrenador/rutinas', 'Mis rutinas', 'documento'], EJERCICIOS, PERFIL],
  GIMNASIO: [INICIO, ['/aforo', 'Aforo', 'grupo'], ['/gimnasio/clases', 'Mis clases', 'calendario'], EJERCICIOS, PERFIL],
  ADMIN: [INICIO, ['/aforo', 'Aforo', 'grupo'], ['/escanear', 'Escanear', 'escaner'], EJERCICIOS, PERFIL],
};

function estaActiva(ruta) {
  const actual = location.pathname;
  return actual === ruta || (ruta !== '/' && actual.startsWith(`${ruta}/`));
}

function enlace(ruta, ...hijos) {
  const a = crear('a', { href: ruta }, ...hijos);
  if (estaActiva(ruta)) {
    a.classList.add('active');
    a.setAttribute('aria-current', 'page');
  }
  return a;
}

function montarEncabezado() {
  const items = SECCIONES.map(([ruta, texto]) => crear('li', {}, enlace(ruta, texto)));
  document.querySelector('.site-header').append(
    crear('h1', {}, crear('a', { href: '/' }, 'progresoFit')),
    crear('nav', { 'aria-label': 'Principal' }, crear('ul', {}, ...items), crear('div', { class: 'nav-acciones' })),
  );
}

function montarAcciones(usuario) {
  const contenedor = document.querySelector('.nav-acciones');
  if (!usuario) {
    contenedor.append(enlace('/preCrearCuenta', 'Registro'), enlace('/inicio-sesion', 'Iniciar sesión'));
    return;
  }
  const propias = (ACCIONES[usuario.rol] ?? []).map(([ruta, texto]) => enlace(ruta, texto));
  contenedor.append(...propias, enlace('/perfil', usuario.nombre || 'Mi perfil'));

  // Va fuera del <nav> para que también se vea en el celular.
  const salir = crear('button', { type: 'button', class: 'btn-salir' }, 'Cerrar sesión');
  salir.addEventListener('click', async () => {
    salir.disabled = true;
    try {
      await cerrarSesion();
    } catch (error) {
      salir.disabled = false;
      alert(error.message);
    }
  });
  document.querySelector('.site-header').append(salir);
}

function montarMenuInferior(usuario) {
  const opciones = MENU_INFERIOR[usuario?.rol ?? 'VISITANTE'] ?? MENU_INFERIOR.VISITANTE;
  const enlaces = opciones.map(([ruta, texto, nombreIcono, clase]) => {
    const a = enlace(ruta, icono(nombreIcono), crear('span', {}, texto));
    if (clase) a.classList.add(clase);
    return a;
  });
  document.querySelector('.bottom-nav').append(...enlaces);
}

function montarPie() {
  const externo = (url, texto) =>
    crear('li', {}, crear('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, texto));

  document.querySelector('body > footer').append(
    crear('section', { 'aria-label': 'Redes sociales' },
      crear('h2', {}, 'Seguinos'),
      crear('ul', {},
        externo('https://www.instagram.com', 'Instagram'),
        externo('https://www.twitter.com', 'Twitter'),
        externo('https://www.facebook.com', 'Facebook'))),
    crear('nav', { 'aria-label': 'Enlaces del sitio' },
      crear('h2', {}, 'ProgresoFit'),
      crear('ul', {}, crear('li', {}, crear('a', { href: '/nosotros' }, 'Nosotros')))),
    crear('section', { 'aria-label': 'Atención al cliente' },
      crear('h2', {}, 'Atención al cliente'),
      crear('address', {},
        '+54 9 11 5555-5555', crear('br'),
        crear('a', { href: 'mailto:atencion@progresofit.com' }, 'atencion@progresofit.com'), crear('br'),
        'Calle Falsa 123')),
    crear('p', {}, crear('small', {}, `© ${new Date().getFullYear()} ProgresoFit. Todos los derechos reservados.`)),
  );
}

// Corta la ejecución de la página mientras el navegador se va a otra.
function irA(ruta) {
  location.replace(ruta);
  return new Promise(() => {});
}

// Devuelve el usuario logueado para que cada página pueda usarlo.
// sesion: true exige estar logueado. roles: lista de roles que pueden ver la página.
// Es solo para navegar cómodo: los permisos reales los controla el backend.
export async function montarLayout({ sesion = false, roles } = {}) {
  montarEncabezado();
  montarPie();
  let usuario = null;
  let sinServidor = false;
  try {
    usuario = await obtenerUsuario();
  } catch (error) {
    console.error(error); // sin backend se muestra el menú de visitante
    sinServidor = true;
  }
  montarAcciones(usuario);
  montarMenuInferior(usuario);

  if (!sesion && !roles) return usuario;
  if (sinServidor) {
    document.querySelector('main').replaceChildren(
      crear('p', { class: 'error-msg', role: 'alert' }, 'No se pudo conectar con el servidor.'));
    return new Promise(() => {});
  }
  if (!usuario) return irA('/inicio-sesion');
  if (roles && !roles.includes(usuario.rol)) return irA('/');
  return usuario;
}
