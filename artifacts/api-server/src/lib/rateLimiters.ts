/**
 * Centralised rate limiters. Numbers err on the strict side because every
 * one of these endpoints is either expensive (Claude calls), abuse-magnet
 * (login bruteforce), or revenue-relevant (registration spam).
 *
 * Identification key: trust the proxy chain to set X-Forwarded-For (the
 * Replit edge proxy does), then fall back to req.ip.
 */
import rateLimit, { ipKeyGenerator, type Options } from "express-rate-limit";

function clientKey(req: { ip?: string; headers: Record<string, unknown> }): string {
  const fwd = req.headers["x-forwarded-for"];
  const first = Array.isArray(fwd)
    ? fwd[0]
    : typeof fwd === "string"
      ? fwd.split(",")[0]
      : undefined;
  const candidate = (first?.trim() || req.ip || "unknown");
  // ipKeyGenerator normalises IPv6 prefixes — required by express-rate-limit
  // when not relying on its default keyGenerator.
  return ipKeyGenerator(candidate);
}

const baseOptions: Partial<Options> = {
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: clientKey,
};

/** Admin login: brute-force defence. 10 attempts per 15 minutes per IP. */
export const adminLoginLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: "Zu viele Anmeldeversuche. Bitte später erneut versuchen." },
});

/** Registration: 5 new accounts per hour per IP. */
export const registrationLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { error: "Zu viele Registrierungen von dieser Adresse. Bitte später erneut versuchen." },
});

/**
 * KYC submission: caps Claude cost. Each call burns image tokens; without
 * a limiter a hostile script could drain budget. 5 per hour per IP is
 * generous for honest users (who normally submit once) and lethal for bots.
 */
export const kycCompleteLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { error: "Zu viele Verifizierungsversuche. Bitte später erneut versuchen." },
});

/** KYC capture upload: bounds storage abuse. 60 per 10 min per IP. */
export const kycCaptureLimiter = rateLimit({
  ...baseOptions,
  windowMs: 10 * 60 * 1000,
  limit: 60,
  message: { error: "Zu viele Aufnahmen. Bitte kurz warten." },
});
