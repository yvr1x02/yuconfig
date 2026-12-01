import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getDb } from "@/db";
import { deleteSession, findSessionUser } from "./auth-core";
import { isPlatformAdmin } from "./env";

export const SESSION_COOKIE = "yuconfig_session";

export type CurrentUser = { id: string; email: string; isPlatformAdmin: boolean };

export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Session checks compare expiry with the current time: never part of a prerender.
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const user = await findSessionUser(await getDb(), token);
  return user ? { ...user, isPlatformAdmin: isPlatformAdmin(user.email) } : null;
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function setSessionCookie(token: string, expires: Date) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function signOut() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(await getDb(), token);
  store.delete(SESSION_COOKIE);
}
