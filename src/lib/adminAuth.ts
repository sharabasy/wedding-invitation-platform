import { cookies } from "next/headers";

const ADMIN_SESSION_COOKIE = "wedding_admin_session";

export async function createAdminSession(role: "admin" | "demo" = "admin") {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, role, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return value === "admin" || value === "demo" || value === "active";
}

export async function getAdminRole() {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return value === "demo" ? "demo" : value ? "admin" : null;
}