import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";

const SESSION_COOKIE = "neuro_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h

function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET env var missing");
  return s;
}

export function getAdminPassword(): string | null {
  return process.env.ADMIN_PASSWORD ?? null;
}

function sign(value: string): string {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

export function issueSessionCookie(res: Response): void {
  const issuedAt = Date.now();
  const payload = `admin.${issuedAt}`;
  const sig = sign(payload);
  const token = `${payload}.${sig}`;
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export function isAuthenticated(req: Request): boolean {
  const raw = req.cookies?.[SESSION_COOKIE];
  if (!raw || typeof raw !== "string") return false;
  const lastDot = raw.lastIndexOf(".");
  if (lastDot < 1) return false;
  const payload = raw.slice(0, lastDot);
  const sig = raw.slice(lastDot + 1);
  if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(sign(payload), "hex"))) return false;
  const issuedAt = parseInt(payload.split(".")[1] ?? "0", 10);
  if (!issuedAt || Date.now() - issuedAt > SESSION_TTL_MS) return false;
  return true;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isAuthenticated(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}
