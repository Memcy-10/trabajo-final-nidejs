# Trabajo Final - Backend Node.js con Microservicios

## Servicios desplegados

### [Autenticación](https://autenticacion-qqbe.onrender.com) · [Gestión de personal](https://gestion-i8wa.onrender.com) · [Reportes](https://reportes-9lit.onrender.com)

Backend en **Node.js (>= 20.12) + Express** compuesto por **3 microservicios** que consumirá una app **React Native**:

- **Autenticación** propia: OAuth 2.0 (Google y Facebook) + verificación de correo con **EmailJS**.
- **Gestión de personal**: personas, teléfonos, redes sociales y perfiles sociales.
- **Reportes**: genera un **PDF** con los datos que pide por HTTPS al servicio de gestión.

Base de datos: **PostgreSQL en Supabase**, usada **solo como base de datos** (no se usa Supabase Auth).
Evaluación SENA — Tecnólogo ADSO (fichas 3406204 y 3406211).

> Este repositorio **no incluye despliegues ni credenciales**. Cada servicio queda *listo para desplegar*
> (`npm install` + `npm start`). El despliegue, la creación del proyecto Supabase y las credenciales
> las hace quien reproduce el trabajo (ver [Pasos manuales pendientes](#pasos-manuales-pendientes)).

---

## Arquitectura

| Servicio | Rama | Puerto local | Datos | Responsabilidad |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | esquema `authentication` | Registro, verificación de correo, login, OAuth, emisión del JWT |
| Gestión de personal | `srv-gestion` | 3000 | esquema `personal_management` | Personas, teléfonos, redes sociales, perfiles sociales |
| Reportes | `srv-reportes` | 3002 | ninguna | PDF con datos pedidos por HTTPS a gestión |

Reglas de la arquitectura:

- Cada servicio tiene su propio `package.json` en la **raíz de su rama**, su `.env.example`, su `.gitignore`
  (excluye `.env` y `node_modules`), su `src/` y su `npm start`.
- Ningún servicio consulta tablas de otro. **Reportes NO se conecta a la base de datos.**
- Los tres comparten el mismo `JWT_SECRET` (HS256): autenticación **firma**, los otros dos **verifican** y
  responden **401** si el token falta, es falso o expiró.
- Capas en cada servicio: **rutas → middleware → controladores → services → modelos** (y **repositorios** para el SQL).
- Controladores **sin SQL**; modelos **sin conocer `req`/`res`**. Un solo estilo de módulos: **CommonJS** en todos.
- `GET /` responde JSON confirmando que el servicio está activo.
- Respuestas JSON (excepto el PDF y las redirecciones OAuth). Sesión por `Authorization: Bearer <token>`, sin cookies.
- Formato de error idéntico en los 3 servicios: `{ "error": "mensaje", "detalles": [] }`.
- **CORS configurable** por variable de entorno (`CORS_ORIGIN`).

### Diagrama

```mermaid
flowchart LR
    RN["App React Native"] -- "HTTPS + Bearer JWT" --> AUTH["srv-autenticacion :3001"]
    RN -- "Bearer JWT" --> GEST["srv-gestion :3000"]
    RN -- "Bearer JWT" --> REP["srv-reportes :3002"]

    AUTH -- "OAuth 2.0 Auth Code" --> GOOGLE["Google / Facebook"]
    AUTH -- "correo de verificación" --> EMAILJS["EmailJS"]
    AUTH -- "SQL (schema authentication)" --> DB[("PostgreSQL / Supabase")]
    GEST -- "SQL (schema personal_management)" --> DB
    REP -- "HTTPS GET /api/usuarios/detalle (Bearer JWT)" --> GEST

    subgraph SUP["Supabase = solo base de datos"]
        DB
    end
```

---

## Estructura del repositorio (ramas)

- **`main`** *(no se despliega)*: `README.md`, `parametrization/` (SQL), `postman/` (colección + entorno),
  `docs/evidencias/.gitkeep`.
- **`srv-autenticacion`**: solo el microservicio de autenticación (raíz = servicio).
- **`srv-gestion`**: solo el microservicio de gestión (raíz = servicio).
- **`srv-reportes`**: solo el microservicio de reportes (raíz = servicio).

Las ramas de servicios se crearon como **huérfanas** (`git checkout --orphan`) para que no compartan archivos con
`main`, y **no se fusionan** entre sí ni en `main`. Ver [Verificación de ramas](#verificación-de-ramas).

### Ramas, plataforma y dirección de cada servicio

> Completa los `PENDIENTE` cuando despliegues (Render/Vercel). El proveedor de base de datos es Supabase.

| Servicio | Rama | Plataforma | Dirección (URL pública) | Estado |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | PENDIENTE (Render/Vercel) | `PENDIENTE` | PENDIENTE |
| Gestión | `srv-gestion` | PENDIENTE (Render/Vercel) | `PENDIENTE` | PENDIENTE |
| Reportes | `srv-reportes` | PENDIENTE (Render/Vercel) | `PENDIENTE` | PENDIENTE |

---

## Instalación local

Requisitos: **Node.js >= 20.12** y **npm**.

Cada servicio se instala y ejecuta de forma independiente. Ejemplo con `srv-gestion`:

```bash
# 1. Cambiar a la rama del servicio
git checkout srv-gestion

# 2. Instalar dependencias
npm install

# 3. Crear el .env a partir del ejemplo y completar valores
#    (Windows PowerShell)
Copy-Item .env.example .env
#    (Linux/macOS)
cp .env.example .env

# 4. Arrancar
npm start
# GET http://localhost:3000/  ->  JSON confirmando que el servicio está activo
```

Repite el mismo procedimiento en `srv-autenticacion` (puerto 3001) y `srv-reportes` (puerto 3002).
Recuerda usar en los tres el **mismo `JWT_SECRET`**.

---

## Base de datos (Supabase)

El archivo **`parametrization/supabase_completo.sql`** es el entregable principal: se pega **completo** en el
SQL Editor de Supabase y se ejecuta de una sola vez. Es **re-ejecutable (idempotente)**.

Qué hace:

1. Crea los esquemas `authentication` y `personal_management`.
2. Crea todas las tablas con PK, FK, `UNIQUE`, `CHECK` e índices.
3. Inserta datos **ficticios** (8 personas —una inactiva, una sin teléfonos y otra sin perfiles—, teléfonos de los
   4 tipos, 5 redes sociales y varios perfiles sociales).
4. Protege los esquemas para que Supabase **no los exponga** por su Data API (`REVOKE ALL` a `anon` y
   `authenticated`, `ALTER DEFAULT PRIVILEGES`, y `ROW LEVEL SECURITY` sin políticas).
5. Termina con consultas de verificación comentadas.

> En `authentication` **no** se insertan cuentas con contraseña (no se dejan hashes inventados): las cuentas se
> crean con el registro real.

**Cómo ejecutarlo:**

1. Crea un proyecto en [Supabase](https://supabase.com).
2. Entra a **SQL Editor** → **New query**.
3. Abre `parametrization/supabase_completo.sql`, **copia todo** y pégalo en el editor.
4. Ejecuta (**Run**). No requiere ediciones.
5. (Opcional) Ve a **Project Settings → Database → Connection string → Connection pooling** y copia la
   cadena del **pooler** (modo *Transaction*). Esa cadena es tu `DATABASE_URL`.

Archivos SQL:

- `parametrization/supabase_completo.sql` — **principal** (todo junto).
- `parametrization/01_authentication.sql` — esquema de autenticación por separado.
- `parametrization/02_personal_management.sql` — esquema de gestión de personal por separado.

---

## Variables de entorno por servicio

Cada servicio incluye su `.env.example` (valores vacíos o de ejemplo evidente). **Nunca** se versionea `.env`.

### `srv-autenticacion`

| Variable | Descripción |
|---|---|
| `PORT` / `SERVER_PORT` | Puerto (preferencia: `PORT`, luego `SERVER_PORT`, por defecto **3001**) |
| `DATABASE_URL` | Cadena del **pooler** de Supabase |
| `DB_PREPARE` | `true` habilita sentencias preparadas. Por defecto **`false`** (seguro para el pooler en modo *transaction*) |
| `DB_SSL` | `false` deshabilita SSL. Por defecto se **exige SSL** |
| `JWT_SECRET` | Secreto HS256 **compartido** por los 3 servicios |
| `JWT_EXPIRES_IN` | Expiración del token (por defecto `1h`) |
| `CORS_ORIGIN` | Orígenes permitidos separados por coma, o `*` |
| `EMAILJS_SERVICE_ID` | ID de servicio de EmailJS |
| `EMAILJS_TEMPLATE_ID` | ID de plantilla de EmailJS |
| `EMAILJS_PUBLIC_KEY` | Public key de EmailJS |
| `EMAILJS_PRIVATE_KEY` | Private key de EmailJS |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google |
| `GOOGLE_REDIRECT_URI` | URI de retorno de Google (`.../api/auth/google/callback`) |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | Credenciales OAuth de Facebook |
| `FACEBOOK_REDIRECT_URI` | URI de retorno de Facebook (`.../api/auth/facebook/callback`) |
| `APP_REDIRECT_URL` | Destino final del callback OAuth; recibe `?codigo=XXXX`. Por defecto apunta a `/api/auth/oauth/resultado` |
| `CODE_TTL_MINUTES` | Vigencia del código de verificación (por defecto `15`) |
| `LINK_TTL_HOURS` | Vigencia del enlace de verificación (por defecto `24`) |
| `MAX_INTENTOS` | Máximo de intentos por código (por defecto `5`) |
| `OAUTH_CODE_TTL_MINUTES` | Vigencia del código de un solo uso de OAuth (por defecto `5`) |
| `OAUTH_STATE_TTL_MINUTES` | Vigencia del `state` de OAuth (por defecto `10`) |

### `srv-gestion`

| Variable | Descripción |
|---|---|
| `PORT` / `SERVER_PORT` | Puerto (por defecto **3000**) |
| `DATABASE_URL` | Cadena del **pooler** de Supabase |
| `DB_PREPARE` | Por defecto **`false`** |
| `DB_SSL` | Por defecto se **exige SSL** |
| `JWT_SECRET` | Secreto HS256 **compartido** (este servicio solo verifica) |
| `CORS_ORIGIN` | Orígenes permitidos separados por coma, o `*` |

### `srv-reportes`

| Variable | Descripción |
|---|---|
| `PORT` / `SERVER_PORT` | Puerto (por defecto **3002**) |
| `JWT_SECRET` | Secreto HS256 **compartido** (este servicio solo verifica) |
| `CORS_ORIGIN` | Orígenes permitidos separados por coma, o `*` |
| `GESTION_API_URL` | URL base del servicio de gestión (sin barra final) |
| `GESTION_TIMEOUT_MS` | Timeout por intento (por defecto `15000`) |
| `GESTION_RETRIES` | Reintentos adicionales ante fallos/timeout (por defecto `2`) |

---

## Endpoints

### Autenticación (`srv-autenticacion`)

| Método | Ruta | Token | Descripción |
|---|---|---|---|
| GET | `/` | No | Estado del servicio |
| POST | `/api/auth/registro` | No | Crea la cuenta (pendiente) y envía verificación. `201`; `409` si el correo existe |
| POST | `/api/auth/verificar` | No | Verifica con `{correo, codigo}`. `200`; `400` inválido/usado/vencido |
| GET | `/api/auth/verificar` | No | Verifica con `?token=` (enlace). `200`; `400` inválido/usado/vencido |
| POST | `/api/auth/reenviar-verificacion` | No | Reenvía y **anula** los anteriores. `200` |
| POST | `/api/auth/login` | No | `200` con token; `401` (mismo mensaje para correo/key errada); `403` si la cuenta no está verificada |
| GET | `/api/auth/google` · `/google/callback` | No | OAuth 2.0 Google (Authorization Code) |
| GET | `/api/auth/facebook` · `/facebook/callback` | No | OAuth 2.0 Facebook (Authorization Code) |
| POST | `/api/auth/oauth/token` | No | Canjea `{codigo}` por JWT. `401` inválido/usado/vencido |
| GET | `/api/auth/oauth/resultado` | No | HTML simple que muestra el código (para probar sin la app) |
| GET | `/api/auth/perfil` | Sí | Datos de la cuenta sin nada sensible |

### Gestión (`srv-gestion`) — todas requieren token

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Estado del servicio |
| GET | `/api/usuarios` | Personas **activas** |
| GET | `/api/usuarios/detalle` | **Todas** las personas activas con teléfonos y perfiles anidados (para reportes) |
| GET | `/api/usuarios/:id` | Persona con teléfonos y perfiles. `404` si no existe/inactiva |
| POST | `/api/usuarios` | Crea persona. `201` |
| PUT | `/api/usuarios/:id` | Actualiza persona. `200`; `404` |
| DELETE | `/api/usuarios/:id` | **Baja lógica** (`estado = 0`). `200`; `404` |
| GET | `/api/telefonos` | Lista teléfonos |
| GET | `/api/telefonos/usuario/:usuarioId` | Teléfonos de una persona |
| POST | `/api/telefonos` | Crea teléfono. `201` |
| PUT | `/api/telefonos/:id` | Actualiza. `200`; `404` |
| DELETE | `/api/telefonos/:id` | Elimina. `200`; `404` |
| GET | `/api/redes-sociales` | Lista redes sociales |
| POST | `/api/redes-sociales` | Crea. `201`; `409` si el nombre existe |
| PUT | `/api/redes-sociales/:id` | Actualiza. `200`; `404` |
| DELETE | `/api/redes-sociales/:id` | Elimina. `409` si tiene perfiles asociados |
| GET | `/api/perfiles-sociales` | Lista perfiles |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | Perfiles de una persona |
| POST | `/api/perfiles-sociales` | Crea. `201`; `409` si la persona ya tiene esa red |
| PUT | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza. `200`; `404` |
| DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Elimina. `200`; `404` |

### Reportes (`srv-reportes`)

| Método | Ruta | Token | Descripción |
|---|---|---|---|
| GET | `/` | No | Estado del servicio |
| GET | `/api/reportes/personas` | Sí | Devuelve un **PDF** (`application/pdf`) |

---

## Paquete usado para el PDF

El servicio de reportes usa **`pdfkit`** (no puppeteer; no se construye el PDF a mano). Está en `dependencies`,
por lo que se instala con:

```bash
npm install pdfkit
```

(o simplemente `npm install` dentro de `srv-reportes`).

---

## Patrones de diseño

Implementados **de verdad** en el flujo (no son ejemplos aislados).

| Patrón | Servicio | Archivo(s) | Problema que resuelve | Justificación |
|---|---|---|---|---|
| **Strategy** | Autenticación | `src/strategies/LoginStrategy.js`, `CorreoStrategy.js`, `GoogleStrategy.js`, `FacebookStrategy.js` | Un algoritmo de login distinto por método de ingreso | Permite añadir/quitar métodos sin tocar el flujo común |
| **Adapter** | Autenticación | `src/adapters/GoogleAdapter.js`, `FacebookAdapter.js` | Google y Facebook entregan perfiles con formatos distintos | Normaliza ambos a un mismo formato de identidad |
| **Repository** | Autenticación y Gestión | `src/repositories/*Repository.js` (ambos servicios) | Aislar todo el SQL del resto de la lógica | Centraliza consultas parametrizadas; los servicios no escriben SQL |
| **Singleton** | Autenticación, Gestión y Reportes | `src/db/pool.js` (auth/gestion), `src/utils/logger.js` (los 3) | Evitar múltiples pools de conexión / múltiples loggers | Una sola conexión y un solo logger por proceso |
| **Facade** | Reportes | `src/services/ReporteService.js` (`generarReporte()`) | Simplificar "consultar + organizar + dibujar el PDF" en una sola llamada | El controlador solo invoca la fachada |
| **Observer** | Autenticación | `src/services/events.js` | Desacoplar "cuenta registrada" del envío del correo | El registro emite un evento; el envío reacciona a él |
| **Decorator** | Reportes | `src/decorators/retryDecorator.js` (aplicado en `src/clients/GestionClient.js`) | Añadir reintentos y medición de tiempo a la llamada a gestión | Envuelve la llamada sin modificar su implementación |

---

## Códigos de error

| Código | Significado |
|---|---|
| `200` / `201` | OK / recurso creado |
| `400` | Datos inválidos (el campo que falla va en `detalles`) |
| `401` | No autorizado (token ausente/falso/expirado; credenciales inválidas) |
| `403` | Prohibido (p. ej. cuenta no verificada) |
| `404` | Recurso no encontrado |
| `409` | Conflicto (duplicado, integridad referencial en borrado, etc.) |
| `500` | Error interno del servidor |
| `502` / `503` | El servicio de gestión no responde (reportes) |

Formato de error:

```json
{ "error": "mensaje", "detalles": [] }
```

---

## Colección de Postman

En `postman/`:

- `Trabajo-Final.postman_collection.json` (v2.1) — casos correctos y de error (`400`, `401`, `403`, `404`, `409`).
- `Trabajo-Final.postman_environment.json` — variables `{{auth_url}}`, `{{gestion_url}}`, `{{reportes_url}}`, `{{token}}`.

El request **"Login (guarda token)"** tiene un *test script* que guarda el JWT en `{{token}}` automáticamente.

---

## Despliegue (guía)

> Ninguno de los servicios se despliega desde aquí. Esta es la guía para que lo hagas tú.

### Opción A — Render (Web Service)

Para **cada** uno de los 3 servicios:

1. Sube la rama correspondiente (ya está en el remoto).
2. En Render: **New → Web Service** → conecta el repositorio.
3. **Branch**: la rama del servicio (`srv-autenticacion`, `srv-gestion` o `srv-reportes`).
4. **Build Command**: `npm install`
5. **Start Command**: `npm start`
6. **Environment**: agrega las variables de la tabla correspondiente (ver
   [Variables de entorno](#variables-de-entorno-por-servicio)). Render inyecta `PORT` automáticamente.
7. Crea el servicio y copia la URL pública → pégala en la tabla de
   [ramas/plataforma/dirección](#ramas-plataforma-y-dirección-de-cada-servicio).

Los servicios incluyen un `vercel.json` y un `api/index.js`, de modo que `npm start` sigue funcionando igual.

### Opción B — Vercel

Para **cada** servicio:

1. **New Project** → importa el repositorio → selecciona el directorio raíz (la rama del servicio).
2. Vercel detecta `api/index.js` (Node) y usa `vercel.json`.
3. **Environment Variables**: agrega las variables del servicio.
4. Deploy y copia la URL.

### Supabase

- Crea el proyecto y ejecuta `parametrization/supabase_completo.sql` (ver [Base de datos](#base-de-datos-supabase)).
- Copia la cadena del **pooler** y úsala como `DATABASE_URL` en autenticación y gestión.
- Usa el **mismo `JWT_SECRET`** en los 3 servicios.

---

## Configuración de proveedores externos

### Google (OAuth 2.0)

1. [Google Cloud Console](https://console.cloud.google.com) → crea un proyecto.
2. **APIs & Services → OAuth consent screen**: configúralo (tipo *External*).
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID → Web application**.
4. **Authorized redirect URIs**: agrega
   `https://<URL_AUTENTICACION>/api/auth/google/callback`
   (y `http://localhost:3001/api/auth/google/callback` para local).
5. Copia **Client ID** y **Client Secret** a `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`,
   y la URI a `GOOGLE_REDIRECT_URI`.
6. Scopes usados por el servicio: `openid email profile`.

### Facebook (OAuth 2.0)

1. [Facebook Developers](https://developers.facebook.com) → crea una app (**Consumer**).
2. Agrega el producto **Facebook Login → Web**.
3. **Valid OAuth Redirect URIs**: agrega
   `https://<URL_AUTENTICACION>/api/auth/facebook/callback`
   (y `http://localhost:3001/api/auth/facebook/callback`).
4. Copia **App ID** y **App Secret** a `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET`,
   y la URI a `FACEBOOK_REDIRECT_URI`.
5. Scopes usados por el servicio: `email public_profile`.

### EmailJS

1. Crea una cuenta en [EmailJS](https://www.emailjs.com) y un **Email Service**.
2. Crea un **Template** con las variables: `to_email`, `nombre`, `codigo`, `enlace`.
3. Copia **Service ID**, **Template ID**, **Public Key** y **Private Key** a las variables `EMAILJS_*`.
4. **Importante:** en **Account → Security** activa la opción
   **"Allow EmailJS API for applications that are not browsers"** (peticiones de aplicaciones que no son navegador),
   necesaria para llamar a EmailJS desde el backend.

---

## Verificación de ramas

Cada rama de servicio contiene **solo** lo suyo. Para comprobarlo:

```bash
git ls-tree -r --name-only srv-autenticacion
git ls-tree -r --name-only srv-gestion
git ls-tree -r --name-only srv-reportes
git ls-tree -r --name-only main
```

Y para confirmar que **ningún** `.env` está versionado:

```bash
git ls-tree -r --name-only main | Select-String -Pattern "\.env$"        # PowerShell
git ls-tree -r --name-only srv-gestion | Select-String -Pattern "\.env$"
git ls-tree -r --name-only srv-autenticacion | Select-String -Pattern "\.env$"
git ls-tree -r --name-only srv-reportes | Select-String -Pattern "\.env$"
```

---

## Decisiones ante ambigüedades

Se tomaron las siguientes decisiones razonables (no indicadas explícitamente):

1. **`DB_PREPARE` por defecto `false`** (sentencias preparadas deshabilitadas), porque el pooler de Supabase en
   modo *transaction* lo requiere. Se habilita con `DB_PREPARE=true` solo para conexiones directas.
2. **`DB_SSL` por defecto exige SSL**; se desactiva con `DB_SSL=false`.
3. **`APP_REDIRECT_URL` por defecto** apunta a `/api/auth/oauth/resultado` del propio servicio de autenticación,
   para poder probar el flujo OAuth sin la app móvil.
4. **Baja lógica solo para personas** (`estado = 0`). Teléfonos, redes y perfiles usan borrado físico; una red
   social con perfiles asociados no se puede borrar (`409`).
5. **El login no impone complejidad de contraseña** en la validación de entrada, para que una contraseña
   incorrecta siempre devuelva **401** (y no un `400` que revele información).
6. **`package-lock.json` incluido** en cada rama de servicio para builds reproducibles.
7. **`GET /api/usuarios/detalle`** se declara **antes** de `/api/usuarios/:id` para que no quede eclipsada.

---

## Pasos manuales pendientes

Lo que queda por hacer **manualmente** (fuera del alcance de este repositorio):

1. **Crear el proyecto en Supabase** y ejecutar `parametrization/supabase_completo.sql` en el SQL Editor.
2. Copiar la cadena del **pooler** → `DATABASE_URL`.
3. Crear las credenciales de **Google** y **Facebook** (URIs de retorno indicadas arriba).
4. Configurar **EmailJS** (plantilla con `to_email`, `nombre`, `codigo`, `enlace`) y activar la opción de
   *Account → Security*.
5. **Desplegar** los 3 servicios (Render o Vercel) y llenar sus variables de entorno (mismo `JWT_SECRET`).
6. Completar los `PENDIENTE` de la tabla de URLs.
7. **Probar** con la colección de Postman y las validaciones.
8. Tomar **capturas** de evidencia y guardarlas en `docs/evidencias/`.
9. Generar `docs/reporte_ejemplo.pdf` con el **sistema desplegado**.
10. Entregar los enlaces (repositorio + servicios desplegados).
