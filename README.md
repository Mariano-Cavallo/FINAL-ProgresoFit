# ProgresoFit

Plataforma web de gestión de gimnasios y rutinas de entrenamiento.

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | HTML, CSS y JavaScript (módulos ES, sin frameworks ni paso de compilación) |
| Servidor web | nginx (sirve el frontend y reenvía `/api` al backend) |
| Backend | Node.js + Express |
| Base de datos | PostgreSQL 16 |
| Infraestructura | Docker + Docker Compose |

## Puesta en marcha

Hace falta [Docker Desktop](https://www.docker.com/products/docker-desktop/) corriendo.

```bash
git clone <url-del-repositorio>
cd <carpeta-del-repositorio>
docker compose up --build
```

| Servicio | Dirección |
|----------|-----------|
| Aplicación | http://localhost:8080 |
| API | http://localhost:3000 |
| PostgreSQL | localhost:5432 |

Las tablas y los datos de ejemplo se crean solos al arrancar el backend.

Los cambios en `frontend/public/` se ven al recargar la página. Después de cambiar el backend hay que reiniciarlo: `docker compose restart backend`.

## Usuarios de ejemplo

Todos usan la contraseña `123456`.

| Email | Rol |
|-------|-----|
| `maria@test.com` | Alumno |
| `carlos@test.com` | Entrenador |
| `gimnasio@gimnasiocentral.com` | Gimnasio |
| `admin@progresofit.com` | Administrador |

El rol administrador no se puede pedir desde el registro. **Antes de publicar el sitio, cambiá su contraseña**: los datos de ejemplo se cargan también en producción.

## Ejercicios

Hay un catálogo general (lo administra `admin@progresofit.com`) y una biblioteca por gimnasio. Para que un entrenador pueda crear ejercicios, su gimnasio tiene que agregarlo en **Mi equipo**. Los ejercicios de ejemplo se cargan desde `backend/database/init/03-ejercicios.sql`.

## Estructura

```
├── frontend/
│   ├── public/                 # Lo que ve el navegador
│   │   ├── *.html              # Una página por pantalla
│   │   └── assets/
│   │       ├── css/
│   │       ├── img/
│   │       └── js/
│   │           ├── api.js      # Único punto de contacto con el backend
│   │           ├── layout.js   # Encabezado, menú por rol, pie y acceso a cada página
│   │           ├── components/ # Validación de formularios y arrastrar imágenes
│   │           └── pages/      # El JavaScript de cada pantalla
│   ├── nginx.conf.template
│   └── Dockerfile
├── backend/                    # API (ver backend/README.md)
│   ├── src/server.js
│   ├── routes/ controllers/ services/ repositories/ middleware/
│   └── database/init/          # Tablas y datos de ejemplo
├── docker-compose.yml
└── render.yaml                 # Despliegue en Render
```

## Mercado Pago

Para probar pagos, copiá `.env.example` como `.env` en la raíz y completá las credenciales. Sin ellas todo lo demás funciona.

## Despliegue en Render

`render.yaml` crea la base, el backend y el frontend. Si Render asigna otras direcciones (por ejemplo porque los nombres ya están usados), hay que actualizar `BACKEND_URL` y las tres variables `MP_*_URL`.

En el plan gratuito las imágenes subidas se pierden cuando el servicio se reinicia.

## Detener y reiniciar

```bash
docker compose down       # detiene; los datos se conservan
docker compose down -v    # detiene y BORRA los datos
docker compose logs backend
```
