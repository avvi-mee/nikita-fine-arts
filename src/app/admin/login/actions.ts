"use server";

import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

const MAX_TRIES = 5;
const LOCK_MS = 5 * 60 * 1000;
// shortcut: attempts are counted per server instance in memory, so a lock can reset on a cold start.
// bcrypt keeps guessing slow regardless; move this to a store (e.g. Upstash) if you ever see abuse.
const attempts = new Map<string, { fails: number; lockedUntil: number }>();

export type LoginState = { error?: string };

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || !process.env.SESSION_SECRET) {
    return { error: "Login is not set up yet. Add ADMIN_PASSWORD_HASH and SESSION_SECRET to your environment." };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const entry = attempts.get(ip) ?? { fails: 0, lockedUntil: 0 };
  if (entry.lockedUntil > Date.now()) {
    const minutes = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
    return { error: `Too many wrong attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }

  const password = String(formData.get("password") ?? "");
  if (!password || !(await bcrypt.compare(password, hash))) {
    entry.fails += 1;
    if (entry.fails >= MAX_TRIES) {
      attempts.set(ip, { fails: 0, lockedUntil: Date.now() + LOCK_MS });
      return { error: "Too many wrong attempts. Login is locked for 5 minutes." };
    }
    attempts.set(ip, entry);
    const left = MAX_TRIES - entry.fails;
    return { error: `That password is not right. ${left} attempt${left === 1 ? "" : "s"} left.` };
  }

  attempts.delete(ip);
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}
