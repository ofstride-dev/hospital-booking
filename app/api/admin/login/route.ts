import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  createSessionCookie,
  verifyCredentials,
} from "@/lib/auth";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const timestamps = (attempts.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  attempts.set(ip, timestamps);
  return timestamps.length >= MAX_ATTEMPTS;
}

function recordAttempt(ip: string) {
  const now = Date.now();
  const timestamps = (attempts.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  timestamps.push(now);
  attempts.set(ip, timestamps);
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, message: "Too many sign-in attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { username?: unknown; password?: unknown }
    | null;

  const username = String(body?.username ?? "");
  const password = String(body?.password ?? "");

  if (!verifyCredentials(username, password)) {
    recordAttempt(ip);
    return NextResponse.json(
      { ok: false, message: "Incorrect username or password." },
      { status: 401 }
    );
  }

  attempts.delete(ip);

  const store = await cookies();
  store.set(ADMIN_COOKIE, createSessionCookie(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1" || process.env.ADMIN_COOKIE_SECURE === "true",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return NextResponse.json({ ok: true });
}