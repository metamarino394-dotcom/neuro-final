import { Router, type IRouter } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db, usersTable, kycSessionsTable } from "@workspace/db";
import { StartRegistrationBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { registrationLimiter } from "../lib/rateLimiters";

const router: IRouter = Router();

const KYC_TTL_MS = 1000 * 60 * 60 * 48; // 48h to finish KYC

router.post("/registration/start", registrationLimiter, async (req, res) => {
  const parsed = StartRegistrationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Ungültige Eingabe", details: parsed.error.issues });
    return;
  }
  const data = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, data.email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "E-Mail-Adresse bereits registriert" });
    return;
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const [user] = await db.insert(usersTable).values({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    country: data.country,
    dateOfBirth: data.dateOfBirth ?? null,
    city: data.city ?? null,
    address: data.address ?? null,
    postalCode: data.postalCode ?? null,
    investmentAmount: data.investmentAmount ?? null,
    passwordHash,
    status: "pending",
  }).returning();

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + KYC_TTL_MS);
  await db.insert(kycSessionsTable).values({
    userId: user.id,
    token,
    status: "started",
    startedOnDevice: "desktop",
    expiresAt,
  });

  const protocol = req.protocol;
  const host = req.get("host");
  const kycUrl = `${protocol}://${host}/kyc/${token}`;

  res.status(201).json({
    userId: user.id,
    kycToken: token,
    kycUrl,
    expiresAt: expiresAt.toISOString(),
  });
});

export default router;
