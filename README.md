# Dashboard Cursos

Panel de cursos hecho con Astro SSR y `astro:db`, con experiencia para estudiante y panel de administracion.

## Requisitos

- Node `>=22.12.0`
- npm

## Configuracion local

1. Instalar dependencias:
   - `npm install`
2. Copiar variables de entorno:
   - Copia `.env.example` a `.env`
3. Inicializar base de datos local:
   - `npx astro db push`
   - `npx astro db seed`
4. Levantar entorno de desarrollo:
   - `npm run dev`

## Scripts disponibles

- `npm run dev`: inicia servidor local.
- `npm run build`: compila para produccion.
- `npm run preview`: previsualiza build.
- `npm run check`: validacion de tipos Astro/TypeScript.
- `npm run lint`: revisa JS/TS con ESLint.
- `npm run format`: verifica formato con Prettier.
- `npm run format:write`: corrige formato automaticamente.
- `npm run test`: ejecuta pruebas con Vitest.

## Seguridad de autenticacion

- La sesion usa cookie firmada (`session_token`) con `httpOnly`, `sameSite=lax` y `secure` en produccion.
- Los usuarios viven en la tabla `UserStats` (`astro:db`), con contrasena
  hasheada (`scrypt` + salt, verificacion con comparacion timing-safe).
  Las cuentas se crean via `/register`, o se siembran para desarrollo con
  `ADMIN_*`/`STUDENT_*` en `.env` (ver `db/seed.ts`).
- Define `AUTH_SESSION_SECRET` con un valor unico y robusto en entornos
  reales: si falta o queda en su valor por defecto, la app **no arranca**
  cuando `NODE_ENV=production` (en desarrollo usa un fallback inseguro con
  aviso, para no bloquear `npm run dev`).

## Base de datos remota (produccion)

Por defecto, `npm run build` fija `ASTRO_DATABASE_FILE=local` y usa el
archivo SQLite local (`local`, no versionado). Para produccion, `@astrojs/db`
soporta conectar a una base de datos remota (libSQL/Turso u otro proveedor
compatible) via dos variables de entorno:

- `ASTRO_DB_REMOTE_URL`: URL de conexion de la base remota.
- `ASTRO_DB_APP_TOKEN`: token de autenticacion de esa base.

Pasos:

1. Define ambas variables en el entorno de produccion (no en `.env` versionado).
2. Sincroniza el esquema contra la base remota:
   - `npx astro db push --remote`
3. Compila **sin** `ASTRO_DATABASE_FILE=local` (por ejemplo, ejecuta
   `cross-env astro build` en vez de `npm run build`, o ajusta el script
   segun tu plataforma de despliegue) para que el runtime use la base remota
   en vez del archivo local.

Este repositorio no incluye ninguna base de datos remota provisionada:
crear la cuenta/proyecto en el proveedor libSQL que elijas queda fuera de
este flujo y requiere sus propias credenciales.
