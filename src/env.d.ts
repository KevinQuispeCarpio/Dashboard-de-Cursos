/// <reference types="astro/client" />

type AppUserRole = 'admin' | 'student';

interface AppSessionUser {
  userId: number;
  role: AppUserRole;
  userName: string;
}

declare namespace App {
  interface Locals {
    user?: AppSessionUser | null;
  }
}
