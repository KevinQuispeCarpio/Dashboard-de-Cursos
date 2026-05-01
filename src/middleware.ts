import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(async (context, next) => {
  const role = context.cookies.get("user_role")?.value;
  const url = new URL(context.request.url);

  // 1. Protección de rutas de Administración
  // Si intenta entrar a /admin y no tiene rol de admin, mandarlo al login
  if (url.pathname.startsWith("/admin") && role !== "admin") {
    return context.redirect("/login");
  }

  // 2. Redirección de usuarios logueados
  // Si ya está logueado e intenta ir a /login, redirigir según su rol
  if (url.pathname === "/login" && role) {
    return context.redirect(role === "admin" ? "/admin" : "/");
  }

  // 3. (Opcional) Protección de rutas de Estudiante
  // Podríamos obligar a estar logueado para ver cursos
  // const protectedStudentPaths = ['/course', '/profile', '/my-learning', '/skills'];
  // if (protectedStudentPaths.some(path => url.pathname.startsWith(path)) && !role) {
  //   return context.redirect("/login");
  // }

  return next();
});
