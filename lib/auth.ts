import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "admin_session";

const SESSION_SECONDS = 8 * 60 * 60;

function key() {
  return createHash("sha256").update(process.env.ADMIN_PASSWORD || "").digest();
}

function signature(expiry: number) {
  return createHmac("sha256", key()).update(String(expiry)).digest("base64url");
}

export function createSessionCookie() {
  const expiry = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return `${expiry}.${signature(expiry)}`;
}

export function verifySessionCookie(value?: string): boolean {
  if (!value) return false;

  const [expiryValue, signatureValue] = value.split(".");
  const expiry = Number(expiryValue);
  if (!Number.isFinite(expiry) || expiry * 1000 < Date.now()) return false;

  const expected = Buffer.from(signature(expiry));
  const actual = Buffer.from(signatureValue || "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function isAdminSession() {
  const store = await cookies();
  return verifySessionCookie(store.get(ADMIN_COOKIE)?.value);
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function verifyCredentials(username: string, password: string): boolean {
  if (!process.env.ADMIN_PASSWORD) return false;

  const expectedUser = process.env.ADMIN_USER || "admin";
  const actualUser = digest(username);
  const expectedUserDigest = digest(expectedUser);
  const actualPassword = digest(password);
  const expectedPassword = digest(process.env.ADMIN_PASSWORD);

  return (
    actualUser.length === expectedUserDigest.length &&
    actualPassword.length === expectedPassword.length &&
    timingSafeEqual(actualUser, expectedUserDigest) &&
    timingSafeEqual(actualPassword, expectedPassword)
  );
}