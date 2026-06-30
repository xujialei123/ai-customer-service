import crypto from "node:crypto";
import { config } from "../config.js";

export function authenticate(username: string, password: string) {
  return timingSafeEqual(username, config.auth.username) && timingSafeEqual(password, config.auth.password);
}

export function issueToken(username: string) {
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: Date.now() + config.auth.tokenTtlHours * 3600_000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", config.auth.tokenSecret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyToken(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = crypto.createHmac("sha256", config.auth.tokenSecret).update(payload).digest("base64url");
  if (!timingSafeEqual(signature, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number };
    return typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch { return false; }
}

function timingSafeEqual(left: string, right: string) {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
