# GymManager

Aplicación académica para administrar usuarios, planes, membresías, rutinas y
asistencias de un gimnasio. El proyecto está separado en `backend` (API
Express + PostgreSQL) y `frontend` (React + Vite).

## Requisitos

- Node.js 18 o posterior y npm
- Una cuenta de GitHub
- PostgreSQL local o una base de datos en la nube
- Cuentas gratuitas de Neon o Supabase y Vercel para el despliegue

## 1. Clonar y trabajar en equipo

Clona el repositorio y entra en la carpeta:

```bash
git clone https://github.com/USUARIO/GymManager.git
cd GymManager
```

Reemplaza `USUARIO` por la cuenta u organización propietaria del repositorio.
Para trabajar en equipo, cada estudiante puede crear una rama con su tarea,
por ejemplo `frontend`, `api` o `documentacion`; después sube la rama y abre un
Pull Request para que otro integrante revise los cambios antes de integrarlos.

## 2. Crear la base de datos PostgreSQL gratuita

Puedes usar **Neon** o **Supabase**. Ambos ofrecen un nivel gratuito sujeto a
los límites y condiciones actuales del proveedor.

1. Crea un proyecto PostgreSQL y una base de datos.
2. Copia la cadena de conexión PostgreSQL (connection string) desde la sección
   de conexión del proveedor. Debe empezar con `postgresql://` y, para una
   conexión SSL, normalmente incluir `sslmode=require`.
3. Abre el editor SQL de la base de datos.
4. Copia y ejecuta primero todo el contenido de
   [`backend/db/schema.sql`](backend/db/schema.sql).
5. Si el esquema se creó sin errores, copia y ejecuta
   [`backend/db/seed.sql`](backend/db/seed.sql) para cargar los datos de
   demostración.

No publiques ni compartas la cadena de conexión: contiene las credenciales de
la base de datos. No la pegues en archivos que se vayan a subir a GitHub.

### Ejecutar localmente

Abre dos terminales desde la raíz del repositorio.

En la primera, configura e inicia la API:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edita `backend\.env` y reemplaza `DATABASE_URL` por la cadena PostgreSQL del
proveedor. Si la URL ya incluye `sslmode=require`, `pg` negociará SSL
automáticamente. Como alternativa, se puede configurar `DB_SSL=true`.

```powershell
Set-Location backend
npm install
npm run dev
```

La API local usa `http://localhost:4000`. Comprueba la conexión visitando
`http://localhost:4000/api/health`.

En la segunda terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. Por defecto, el frontend solicita datos a
`http://localhost:4000/api`. Si hace falta cambiar esa URL, copia
`frontend\.env.example` a `frontend\.env`, ajusta `VITE_API_URL` y reinicia
Vite.

## 3. Publicar el repositorio en GitHub

Si todavía no existe un repositorio remoto, créalo en GitHub, luego configura
su dirección y sube el proyecto:

```bash
git init
git add .
git commit -m "Preparar GymManager para despliegue"
git branch -M main
git remote add origin https://github.com/USUARIO/GymManager.git
git push -u origin main
```

Si ya clonaste el repositorio, no repitas `git init` ni `git remote add`.
Revisa `git status` antes de confirmar cambios: `.gitignore` excluye
`node_modules`, archivos `.env`, carpetas `dist` y archivos temporales. Los
archivos `.env.example` sí se versionan porque no contienen credenciales.

## 4. Desplegar el backend en Vercel

1. En Vercel, selecciona **Add New → Project** e importa el repositorio
   `GymManager` desde GitHub.
2. En **Root Directory**, elige `backend`. Confirma la selección de esta
   carpeta para este proyecto.
3. Deja que Vercel detecte Node.js. El archivo
   [`backend/vercel.json`](backend/vercel.json) publica Express como una
   función serverless; `src/server.js` exporta la aplicación y solo abre un
   puerto cuando se ejecuta localmente.
4. En **Project Settings → Environment Variables**, agrega:

   | Nombre | Valor |
   |---|---|
   | `DATABASE_URL` | Cadena de conexión PostgreSQL de Neon o Supabase |
   | `DB_SSL` | Opcional. Usa `true` solo si el proveedor lo requiere y la URL no configura SSL |

   Si activas `DB_SSL=true`, `DB_SSL_REJECT_UNAUTHORIZED` se deja en `true` por
   defecto para validar el certificado. No desactives esa validación salvo
   indicación específica de tu proveedor.
5. Guarda las variables y pulsa **Deploy**. Copia el dominio asignado, por
   ejemplo `https://gymmanager-api.vercel.app`.
6. Prueba `https://TU-DOMINIO-BACKEND/api/health`. Debe responder con estado
   `ok` y base de datos `conectada`.

Los cambios en `main` pueden desplegarse automáticamente después de conectar
el repositorio a Vercel.

## 5. Desplegar el frontend en Vercel

1. En Vercel, crea un segundo proyecto e importa el mismo repositorio
   `GymManager`.
2. En **Root Directory**, elige `frontend`.
3. Selecciona Vite si Vercel no lo detecta automáticamente. Los valores
   habituales son Build Command `npm run build` y Output Directory `dist`.
   [`frontend/vercel.json`](frontend/vercel.json) redirige las rutas de la
   aplicación a `index.html` para que una recarga no termine en 404.
4. En **Environment Variables**, agrega:

   | Nombre | Valor |
   |---|---|
   | `VITE_API_URL` | `https://TU-DOMINIO-BACKEND/api` |

   Reemplaza el dominio con el backend ya desplegado. Debe terminar en `/api`,
   sin una barra final.
5. Pulsa **Deploy** y abre el dominio del frontend. Si cambias una variable
   después del despliegue, inicia un nuevo deployment para que Vite la incluya
   en la compilación.

El backend permite solicitudes CORS para que el frontend alojado en un dominio
distinto pueda usar la API. Si se cambia esa política en el futuro, habrá que
permitir expresamente el dominio del frontend.

## 6. Guion para la demostración en la feria

1. **Presentar el proyecto:** explicar que GymManager separa una API Express,
   una interfaz React y una base de datos PostgreSQL; mostrar brevemente la
   estructura `backend` y `frontend`.
2. **Comprobar el despliegue:** abrir `/api/health` en el dominio del backend
   y luego la página principal del frontend.
3. **Mostrar el panel administrador:** seleccionar “Administrador” y recorrer
   las tarjetas del dashboard, incluidos usuarios, estados de membresía y
   asistencias recientes.
4. **Registrar un usuario:** abrir “Usuarios”, completar el formulario y
   cambiar su rol o estado en la tabla.
5. **Asignar un plan:** abrir “Planes y membresías”, mostrar los planes de
   ejemplo, crear o editar uno y asignarlo a un cliente. Explicar que el
   servidor calcula `fecha_fin` con la duración del plan y determina el
   estado.
6. **Preparar una rutina:** abrir “Rutinas y ejercicios”, crear un ejercicio,
   crear una rutina asignada a un cliente y agregar el ejercicio indicando
   series y repeticiones.
7. **Registrar una entrada:** abrir “Asistencias”, elegir un usuario y pulsar
   “Registrar entrada”; mostrar la hora y el registro en el historial.
8. **Cambiar a la vista Usuario / Cliente:** seleccionar un perfil de cliente
   y enseñar sus datos, membresía, vencimiento, rutina e historial.
9. **Cerrar explicando el flujo:** la interfaz envía peticiones HTTP a Express;
   Express consulta PostgreSQL mediante `pg`, sin ORM.

## Endpoints principales

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/health` | Estado de la API y conexión a PostgreSQL |
| GET, POST | `/api/usuarios` | Listar y crear usuarios |
| PATCH | `/api/usuarios/:id` | Cambiar estado o rol |
| GET, POST | `/api/planes` | Listar y crear planes |
| GET, PUT, DELETE | `/api/planes/:id` | Consultar, actualizar o eliminar un plan |
| GET, POST | `/api/membresias` | Listar o asignar una membresía |
| GET, POST | `/api/rutinas` | Listar o crear rutinas |
| GET, POST | `/api/rutinas/ejercicios` | Listar o crear ejercicios |
| POST | `/api/rutinas/:id/ejercicios` | Agregar un ejercicio a una rutina |
| GET, POST | `/api/asistencias` | Consultar historial o registrar una entrada |
| GET | `/api/dashboard` | Conteos y asistencias recientes |
