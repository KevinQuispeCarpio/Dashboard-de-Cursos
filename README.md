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
- Configura credenciales desde `.env` (`ADMIN_*` y `STUDENT_*`) en vez de exponerlas en UI.
- Define `AUTH_SESSION_SECRET` con un valor unico y robusto en entornos reales.
