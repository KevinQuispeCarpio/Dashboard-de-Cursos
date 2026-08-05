import { defineMiddleware } from "astro:middleware";
import { SESSION_COOKIE_NAME, readSessionToken } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const session = readSessionToken(context.cookies.get(SESSION_COOKIE_NAME)?.value);
  context.locals.user = session;
  const url = new URL(context.request.url);
  const role = session?.role;
  const isLoggedIn = !!session;

  // 1. Protección de rutas de Administración
  // Si intenta entrar a /admin y no tiene rol de admin, mandarlo al login
  if (url.pathname.startsWith("/admin") && role !== "admin") {
    return context.redirect("/login");
  }

  // 2. Redirección de usuarios logueados
  // Si ya está logueado e intenta ir a /login o /register, redirigir según su rol
  if ((url.pathname === "/login" || url.pathname === "/register") && role) {
    return context.redirect(role === "admin" ? "/admin" : "/");
  }

  // 3. Protección de rutas de Estudiante
  const protectedStudentPaths = ['/course', '/profile', '/my-learning', '/skills'];
  if (protectedStudentPaths.some(path => url.pathname.startsWith(path)) && !isLoggedIn) {
    return context.redirect("/login");
  }

  const response = await next();
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return response;
});
