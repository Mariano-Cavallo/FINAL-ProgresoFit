# ProgresoFit — Backend API

API REST para la plataforma de gestión de gimnasios, rutinas y usuarios. Node.js + Express + PostgreSQL.

## Cómo levantarla

Desde la raíz del proyecto (no desde `/backend`):

```bash
docker compose up -d --build
curl http://localhost:3000/   # {"message":"API ProgresoFit funcionando"}
```

En cada arranque el backend ejecuta los scripts de `database/init/` (crean las tablas que falten y cargan los datos de ejemplo). La instalación completa y los usuarios de ejemplo están en el [README principal](../README.md).

---

## Autenticación

El login crea una cookie `pf_session` con un JWT (HttpOnly, dura 24 horas). El navegador la envía sola en cada pedido; el JavaScript de la página no puede leerla.

Para probar con `curl`:

```bash
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"maria@test.com","password":"123456"}' http://localhost:3000/auth/login
curl -b cookies.txt http://localhost:3000/auth/me
```

El frontend llama a la API bajo `/api` (por ejemplo `/api/auth/me`); nginx quita el prefijo.

Los roles son `ADMIN`, `ENTRENADOR`, `ALUMNO` y `GIMNASIO`.

---

## Arquitectura del código

Cada feature sigue el mismo patrón de 4 capas:

```
Request HTTP
    ↓
Route       → define la URL + qué middlewares aplica
    ↓
Controller  → parsea req, llama al service, devuelve res (sin lógica de negocio)
    ↓
Service     → lógica de negocio (quién puede hacer qué, validaciones)
    ↓
Repository  → SQL puro contra la base de datos
```

Si querés cambiar una regla de negocio → tocás el Service.
Si querés optimizar una query → tocás el Repository.
El Controller nunca escribe SQL. El Repository nunca verifica roles.

---

## Endpoints

### Auth — `/auth`

#### `POST /auth/register`
Registra un usuario. Si `rol = "GIMNASIO"` también crea el perfil del gimnasio en una sola operación.

- **Protegido**: NO
- **Body**: `{ "email", "password", "rol" }` — `rol` es opcional, por defecto `ALUMNO`
- **Body extra para rol GIMNASIO**: `"nombre"` (obligatorio), `"direccion"`, `"horarios"`, `"telefono"`, `"descripcion"`, `"servicios"`
- **Respuesta 201**: `{ "message", "user": { id, email, rol, gimnasio_id }, "gimnasio_id" }`
- **Errores**: `400` email ya registrado, email o password faltante, nombre del gimnasio faltante

#### `POST /auth/login`
Inicia la sesión (crea la cookie).

- **Protegido**: NO
- **Body**: `{ "email", "password" }`
- **Respuesta 200**: `{ "user": { id, email, rol } }`
- **Errores**: `401` credenciales inválidas

#### `GET /auth/me`
Usuario de la sesión actual.

- **Protegido**: SÍ
- **Respuesta 200**: `{ id, nombre, email, rol, foto_url, created_at, gimnasio_id? }`

#### `POST /auth/logout`
Borra la cookie.

- **Protegido**: NO
- **Respuesta 200**: `{ "message" }`

---

### Usuarios — `/usuarios`

#### `POST /usuarios/alumno`
Registra un nuevo alumno. Endpoint público para el formulario de registro.

- **Protegido**: NO
- **Body**: `{ "nombre", "email", "password" }` — `nombre` es opcional
- **Respuesta 201**: `{ "message", "user": { id, nombre, email, rol } }`

#### `POST /usuarios/entrenador`
Crea un entrenador. Solo ADMIN.

- **Protegido**: SÍ + **Rol ADMIN**
- **Body**: `{ "nombre", "email", "password" }`
- **Respuesta 201**: `{ "message", "user": { id, nombre, email, rol } }`

#### `GET /usuarios/:id`
Devuelve el perfil de un usuario.

- **Protegido**: SÍ (el propio usuario o ADMIN)
- **Respuesta 200**: `{ id, nombre, email, rol, foto_url, created_at }`

#### `PUT /usuarios/:id`
Edita el perfil. Un usuario solo puede editar el suyo propio; un ADMIN puede editar cualquiera.

- **Protegido**: SÍ
- **Body** (todos opcionales, solo se actualizan los enviados): `{ "nombre", "email", "password", "contra_actual" }` (`contra_actual` es obligatoria para cambiar la contraseña)
- **Respuesta 200**: `{ "message", "user": { id, nombre, email, rol, created_at } }`
- **Errores**: `403` intentando editar el perfil de otro usuario

---

### Gimnasios — `/gimnasios`

#### `GET /gimnasios/me`
Devuelve el perfil del gimnasio del usuario autenticado (basado en el `gimnasio_id` del JWT).

- **Protegido**: SÍ + **Rol GIMNASIO**
- **Respuesta 200**: `{ id, usuario_id, nombre, direccion, horarios, telefono, email, descripcion, servicios, activo }`
- **Errores**: `403` no tenés perfil de gimnasio asociado

#### `PUT /gimnasios/me`
Edita el perfil del gimnasio del usuario autenticado.

- **Protegido**: SÍ + **Rol GIMNASIO**
- **Body**: `{ "nombre", "direccion", "horarios", "telefono", "descripcion", "servicios" }` — todos opcionales
- **Respuesta 200**: perfil actualizado
- **Errores**: `403` no tenés perfil de gimnasio asociado

#### `GET /gimnasios`
Lista todos los gimnasios activos.

- **Protegido**: SÍ (cualquier rol)
- **Query params**: `?search=Central` (opcional)
- **Respuesta 200**: `[ { id, nombre, direccion, horarios, activo } ]`

#### `GET /gimnasios/:id`
Devuelve un gimnasio por ID.

- **Protegido**: SÍ (cualquier rol)
- **Respuesta 200**: `{ id, nombre, direccion, horarios, activo }`
- **Errores**: `404` no encontrado

#### `POST /gimnasios`
Crea un gimnasio. Solo ADMIN.

- **Protegido**: SÍ + **Rol ADMIN**
- **Body**: `{ "nombre", "direccion", "horarios" }`
- **Respuesta 201**: `{ id, nombre, direccion, horarios, activo }`

#### `PUT /gimnasios/:id`
Actualiza un gimnasio. Solo ADMIN.

- **Protegido**: SÍ + **Rol ADMIN**
- **Body**: `{ "nombre", "direccion", "horarios" }`

#### `DELETE /gimnasios/:id`
Baja lógica (marca `activo = FALSE`). Solo ADMIN.

- **Protegido**: SÍ + **Rol ADMIN**
- **Respuesta 200**: `{ "message" }`

#### `GET /gimnasios/:id/entrenadores`
Lista el equipo del gimnasio.

- **Protegido**: SÍ + **Rol GIMNASIO (solo el suyo) o ADMIN**

#### `POST /gimnasios/:id/entrenadores`
Suma al equipo a un entrenador ya registrado.

- **Body**: `{ "email" }`
- **Errores**: `404` no hay un entrenador con ese email, `409` ya pertenece a otro gimnasio

#### `DELETE /gimnasios/:id/entrenadores/:usuarioId`
Quita a un entrenador del equipo.

---

### Rutinas — `/rutinas`

#### `GET /rutinas`
Lista rutinas. El resultado varía según el rol del usuario autenticado:

- **ALUMNO** → ve únicamente las rutinas que le fueron asignadas
- **ENTRENADOR** → ve las rutinas que creó
- **ADMIN** → ve todas las rutinas

- **Protegido**: SÍ (cualquier rol)
- **Respuesta 200**:
  ```json
  [
    {
      "id": 1,
      "titulo": "Rutina Fuerza Total",
      "descripcion": "...",
      "objetivo": "Hipertrofia",
      "created_at": "2026-05-31T22:27:30.000Z",
      "entrenador_nombre": "Carlos Entrenador"
    }
  ]
  ```

#### `GET /rutinas/:id`
Devuelve el detalle completo de una rutina con sus días de entrenamiento y los ejercicios de cada día.

- **Protegido**: SÍ (cualquier rol)
- **Respuesta 200**:
  ```json
  {
    "id": 1,
    "titulo": "Rutina Fuerza Total",
    "descripcion": "...",
    "objetivo": "Hipertrofia",
    "entrenador_nombre": "Carlos Entrenador",
    "dias": [
      {
        "id": 1,
        "nombre_dia": "Lunes",
        "grupo_muscular": "Pecho y Tríceps",
        "duracion_minutos": 60,
        "orden": 1,
        "ejercicios": [
          {
            "id": 1,
            "nombre": "Press de banca",
            "musculos": "Chest",
            "equipamiento": "Barbell",
            "dificultad": "media",
            "series_repeticiones": "4x8",
            "orden": 1
          }
        ]
      }
    ]
  }
  ```
- **Errores**: `404` rutina no encontrada

#### `POST /rutinas`
Crea una nueva rutina. El `entrenador_id` se toma del JWT automáticamente.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Body**: `{ "titulo", "descripcion", "objetivo" }` — solo `titulo` es obligatorio
- **Respuesta 201**: `{ id, titulo, descripcion, objetivo, entrenador_id }`

#### `PUT /rutinas/:id`
Edita una rutina. Un ENTRENADOR solo puede editar las suyas propias.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Body**: `{ "titulo", "descripcion", "objetivo" }`
- **Errores**: `403` intentando editar una rutina ajena

#### `DELETE /rutinas/:id`
Elimina una rutina (y en cascada sus días y ejercicios). Un ENTRENADOR solo puede eliminar las suyas.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Errores**: `403` intentando eliminar una rutina ajena

#### `POST /rutinas/:id/dias`
Agrega un día de entrenamiento a la rutina.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Body**: `{ "nombre_dia", "grupo_muscular", "duracion_minutos", "orden" }` — solo `nombre_dia` es obligatorio
- **Respuesta 201**: `{ id, rutina_id, nombre_dia, grupo_muscular, duracion_minutos, orden }`

#### `DELETE /rutinas/:rutinaId/dias/:diaId`
Elimina un día de entrenamiento (y en cascada sus ejercicios).

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Errores**: `400` si el día no pertenece a esa rutina

#### `POST /rutinas/:rutinaId/dias/:diaId/ejercicios`
Agrega a un día un ejercicio del catálogo. Solo se aceptan ejercicios activos del catálogo general o de la biblioteca del gimnasio del entrenador dueño de la rutina.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Body**: `{ "ejercicio_id", "series_repeticiones", "orden" }`
- **Respuesta 201**: `{ id, entrenamiento_id, ejercicio_id, series_repeticiones, orden }`
- **Errores**: `400` si el ejercicio no está disponible para la rutina

#### `DELETE /rutinas/:rutinaId/dias/:diaId/ejercicios/:pivotId`
Quita un ejercicio de un día.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**

#### `POST /rutinas/:id/asignar`
Asigna una rutina a un alumno.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Body**: `{ "alumno_id": 5 }`
- **Respuesta 201**: `{ "message": "Rutina asignada exitosamente" }`
- **Errores**: `400` si ya estaba asignada

#### `DELETE /rutinas/:rutinaId/asignar/:alumnoId`
Quita la asignación de una rutina a un alumno.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**

---

### Ejercicios — `/ejercicios`

El catálogo está en la base de datos y tiene dos partes:

| Parte | La ven | La modifica |
|-------|--------|-------------|
| General (`gimnasio_id` nulo) | Todos | ADMIN |
| Biblioteca de un gimnasio | El gimnasio, sus entrenadores y el ADMIN | El gimnasio, sus entrenadores y el ADMIN |

Un alumno ve un ejercicio de una biblioteca solo si está en una de sus rutinas. A quien no le corresponde se le responde `404`.

#### `GET /ejercicios`
Lista paginada. Busca en nombre y músculos, sin distinguir mayúsculas ni acentos.

- **Protegido**: SÍ (cualquier rol)
- **Query params**: `?q=&grupo=&limit=20&offset=0` (`limit` máximo 50)
- **Respuesta 200**: `{ total, ejercicios: [...], grupos: [...], puede_crear, destino }`

Cada ejercicio: `{ id, nombre, descripcion, dificultad, grupo_muscular, musculos, equipamiento, video_url, gimnasio_id, gimnasio_nombre, editable }`

#### `GET /ejercicios/:id`
Detalle. Además de los campos anteriores devuelve `grupos`.

#### `POST /ejercicios`
Crea un ejercicio. El ADMIN lo crea en el catálogo general; un gimnasio o un entrenador de su equipo, en la biblioteca del gimnasio.

- **Protegido**: SÍ + **Rol ENTRENADOR, GIMNASIO o ADMIN**
- **Body**: `{ "nombre", "grupo_muscular", "dificultad", "musculos", "equipamiento", "descripcion", "video_url" }` — obligatorios `nombre` y `grupo_muscular`; `dificultad` es `baja`, `media` o `alta`; `video_url` debe empezar con `https://`
- **Respuesta 201**: `{ id }`
- **Errores**: `400` datos inválidos, `403` entrenador sin gimnasio, `409` nombre repetido

#### `PUT /ejercicios/:id` y `DELETE /ejercicios/:id`
Modifica o da de baja. La baja es lógica: deja de aparecer en el catálogo, pero las rutinas que lo usan lo siguen mostrando.

- **Protegido**: SÍ + **Rol ENTRENADOR, GIMNASIO o ADMIN**
- **Errores**: `403` catálogo general sin ser ADMIN, `404` de otro gimnasio o ya dado de baja

---

### Entrenadores — `/entrenadores`

Los entrenadores son usuarios con `rol = 'ENTRENADOR'`. Esta sección maneja su perfil extendido (especialidad, descripción, horario, gimnasio).

#### `GET /entrenadores`
Lista todos los usuarios con rol ENTRENADOR junto con su perfil y gimnasio.

- **Protegido**: SÍ (cualquier rol)
- **Respuesta 200**:
  ```json
  [
    {
      "id": 3,
      "nombre": "Carlos Entrenador",
      "email": "carlos@test.com",
      "perfil_id": 1,
      "especialidad": "Fuerza y Acondicionamiento",
      "descripcion": "...",
      "horario": "Lunes a Viernes 7:00-13:00",
      "gimnasio_id": 1,
      "gimnasio_nombre": "Gimnasio Central"
    }
  ]
  ```

#### `GET /entrenadores/:id`
Devuelve el perfil de un entrenador por su `usuario_id`.

- **Protegido**: SÍ (cualquier rol)
- **Respuesta 200**: mismo formato que un ítem del listado
- **Errores**: `404` usuario no encontrado o no es entrenador

#### `PUT /entrenadores/:id`
Crea o actualiza el perfil de un entrenador (upsert). Un ENTRENADOR solo puede editar su propio perfil. Un ADMIN puede editar cualquiera.

- **Protegido**: SÍ + **Rol ENTRENADOR o ADMIN**
- **Body**: `{ "especialidad", "descripcion", "horario" }` — todos opcionales. El gimnasio no se cambia desde acá: ver `/gimnasios/:id/entrenadores`
- **Respuesta 200**: perfil completo actualizado
- **Errores**: `403` intentando editar el perfil de otro entrenador

---

### Suscripciones — `/suscripciones`

#### `GET /suscripciones/planes`
Lista los planes disponibles. No requiere rol específico.

- **Protegido**: SÍ (cualquier rol)
- **Respuesta 200**:
  ```json
  [
    { "nombre": "basico",  "precio": 2999, "duracion_dias": 30 },
    { "nombre": "premium", "precio": 4999, "duracion_dias": 30 },
    { "nombre": "elite",   "precio": 7999, "duracion_dias": 30 }
  ]
  ```

#### `GET /suscripciones/mi-suscripcion`
Devuelve la suscripción activa del alumno autenticado, o `null` si no tiene ninguna.

- **Protegido**: SÍ + **Rol ALUMNO**
- **Respuesta 200**:
  ```json
  {
    "id": 1,
    "usuario_id": 2,
    "plan": "premium",
    "precio": "4999.00",
    "estado": "activa",
    "fecha_inicio": "2026-05-31T00:00:00.000Z",
    "fecha_fin": "2026-06-30T00:00:00.000Z",
    "created_at": "..."
  }
  ```

#### `POST /suscripciones`
Crea una suscripción **pendiente**. Se activa cuando Mercado Pago confirma el pago, y recién ahí se cancela la anterior.

- **Protegido**: SÍ + **Rol ALUMNO**
- **Body**: `{ "plan": "premium" }`
- **Respuesta 201**: objeto de suscripción creada
- **Errores**: `400` plan inválido (opciones: `basico`, `premium`, `elite`)

---

## Otros endpoints

| Endpoint | Rol | Para qué |
|----------|-----|----------|
| `POST /usuarios/alumno` · `POST /entrenadores/registrar` · `POST /gimnasios/registrar` | público | Registro de cada tipo de cuenta |
| `PUT /usuarios/me/foto` · `PUT /gimnasios/me/foto` | logueado · GIMNASIO | Subir imagen: el cuerpo es el archivo (JPG, PNG o WEBP, máx. 2 MB) |
| `GET /usuarios/mis-alumnos` · `GET /usuarios/mis-entrenadores` | logueado | Seguidores de un entrenador / entrenadores que sigue un alumno |
| `POST` y `DELETE /entrenadores/:id/suscribirse` | ALUMNO | Seguir o dejar de seguir |
| `GET /clases/disponibles` · `GET /clases/mis-inscripciones` | logueado · ALUMNO | Ver clases |
| `POST` y `DELETE /clases/:id/inscribir` | ALUMNO | Anotarse o cancelar |
| `GET /clases/mias` · `POST /clases` · `DELETE /clases/:id` · `GET /clases/:id/inscriptos` | GIMNASIO, ADMIN | Gestionar clases |
| `POST /accesos/mi-qr` · `GET /accesos/historial` | ALUMNO | QR de acceso de un solo uso |
| `POST /accesos/escanear` | ADMIN | Registrar entrada o salida |
| `GET /accesos/aforo/:gimnasioId` | logueado (GIMNASIO: solo el suyo) | Ocupación actual |
| `POST /mercadopago/preference` · `POST /mercadopago/webhook` | logueado · Mercado Pago | Pagos |

---

## Códigos de respuesta

| Código | Cuándo ocurre |
|--------|---------------|
| `200` / `201` | OK / recurso creado |
| `400` | Datos inválidos o faltantes |
| `401` | Sin sesión, o sesión vencida |
| `403` | Rol sin permiso |
| `404` | Recurso no encontrado |
| `409` | Conflicto (sin cupo, QR ya usado, etc.) |
| `500` | Error interno del servidor |
