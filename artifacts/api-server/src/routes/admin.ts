import { Router, type IRouter } from "express";
import {
  db,
  usersTable,
  kycSessionsTable,
  kycCapturesTable,
  kycVerificationRunsTable,
  type KycSession,
} from "@workspace/db";
import { AdminLoginBody, RejectAdminUserBody } from "@workspace/api-zod";
import { eq, desc, sql } from "drizzle-orm";
import {
  clearSessionCookie,
  getAdminPassword,
  isAuthenticated,
  issueSessionCookie,
  requireAdmin,
} from "../lib/sessionAuth";
import { ObjectStorageService } from "../lib/objectStorage";
import { getVerificationRuns, runKycAiVerification } from "../lib/kycAiVerification";
import { adminLoginLimiter } from "../lib/rateLimiters";

function buildAdminVerification(session: KycSession | undefined) {
  let flags: string[] = [];
  if (session?.verificationFlags) {
    try {
      const p = JSON.parse(session.verificationFlags);
      if (Array.isArray(p)) flags = p.map((f) => String(f));
    } catch {
      flags = [];
    }
  }
  return {
    decision: session?.verificationDecision ?? null,
    startedAt: session?.verificationStartedAt ? session.verificationStartedAt.toISOString() : null,
    completedAt: session?.verificationCompletedAt ? session.verificationCompletedAt.toISOString() : null,
    summary: session?.verificationSummary ?? null,
    errorMessage: session?.verificationError ?? null,
    flags,
    scores: {
      documentAuthenticity: session?.documentAuthenticityScore ?? null,
      faceMatch: session?.faceMatchScore ?? null,
      liveness: session?.livenessScore ?? null,
      fraudRisk: session?.fraudRiskScore ?? null,
    },
    extracted: {
      firstName: session?.extractedFirstName ?? null,
      lastName: session?.extractedLastName ?? null,
      dateOfBirth: session?.extractedDateOfBirth ?? null,
      documentNumber: session?.extractedDocumentNumber ?? null,
      nationality: session?.extractedNationality ?? null,
      expiryDate: session?.extractedExpiryDate ?? null,
      sex: session?.extractedSex ?? null,
      mrz: session?.extractedMrz ?? null,
    },
  };
}

const router: IRouter = Router();
const storage = new ObjectStorageService();

router.post("/admin/login", adminLoginLimiter, (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Passwort fehlt" });
    return;
  }
  const expected = getAdminPassword();
  if (!expected) {
    req.log.error("ADMIN_PASSWORD env var not configured");
    res.status(500).json({ error: "Server nicht konfiguriert" });
    return;
  }
  if (parsed.data.password !== expected) {
    res.status(401).json({ error: "Falsches Passwort" });
    return;
  }
  issueSessionCookie(res);
  res.json({ success: true });
});

router.get("/admin/me", (req, res) => {
  res.json({ authenticated: isAuthenticated(req) });
});

router.post("/admin/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ success: true });
});

router.get("/admin/users", requireAdmin, async (req, res) => {
  const statusFilter = String(req.query.status ?? "").toLowerCase();
  const users = await db
    .select({
      id: usersTable.id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
      country: usersTable.country,
      status: usersTable.status,
      createdAt: usersTable.createdAt,
      kycStatus: kycSessionsTable.status,
    })
    .from(usersTable)
    .leftJoin(kycSessionsTable, eq(kycSessionsTable.userId, usersTable.id))
    .orderBy(desc(usersTable.createdAt));

  const filtered = (() => {
    if (statusFilter === "approved") return users.filter((u) => u.status === "approved");
    if (statusFilter === "rejected") return users.filter((u) => u.status === "rejected");
    if (statusFilter === "pending") {
      return users.filter((u) => u.status === "pending" || u.status === "review");
    }
    return users;
  })();

  const counts = {
    pending: 0,
    approved: 0,
    rejected: 0,
    review: 0,
    total: users.length,
  };
  for (const u of users) {
    if (u.status === "approved") counts.approved++;
    else if (u.status === "rejected") counts.rejected++;
    else if (u.status === "review") counts.review++;
    else counts.pending++;
  }
  const formatted = filtered.map((u) => {
    return {
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      country: u.country,
      status: u.status,
      createdAt: u.createdAt.toISOString(),
      kycComplete: u.kycStatus === "submitted",
    };
  });

  res.json({
    users: formatted,
    counts: {
      pending: counts.pending + counts.review,
      approved: counts.approved,
      rejected: counts.rejected,
      total: counts.total,
    },
  });
});

router.get("/admin/users/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (!id) {
    res.status(400).json({ error: "Ungültige ID" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Nutzer nicht gefunden" });
    return;
  }

  const [session] = await db
    .select()
    .from(kycSessionsTable)
    .where(eq(kycSessionsTable.userId, id))
    .orderBy(desc(kycSessionsTable.createdAt))
    .limit(1);

  const captures = session
    ? await db.select().from(kycCapturesTable).where(eq(kycCapturesTable.sessionId, session.id))
    : [];

  const captureDetails = captures
    .slice()
    .sort((a, b) => {
      // Stable order: documents first, face, then frames by index
      const order = ["document_front", "document_back", "face", "face_frame_1", "face_frame_2", "face_frame_3"];
      const ai = order.indexOf(a.captureType);
      const bi = order.indexOf(b.captureType);
      if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return (a.frameIndex ?? 0) - (b.frameIndex ?? 0);
    })
    .map((c) => ({
      captureType: c.captureType,
      url: `/api${storage.normalizeObjectEntityPath(c.objectPath)}`,
      capturedAt: c.capturedAt.toISOString(),
      contentType: c.contentType ?? null,
      livenessChallenge: c.livenessChallenge ?? null,
      frameIndex: c.frameIndex ?? null,
    }));

  const verificationRuns = session ? await getVerificationRuns(session.id) : [];

  res.json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      country: user.country,
      status: user.status,
      createdAt: user.createdAt.toISOString(),
      kycComplete: session?.status === "submitted",
    },
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
    city: user.city,
    address: user.address,
    postalCode: user.postalCode,
    investmentAmount: user.investmentAmount,
    rejectionReason: user.rejectionReason,
    kycSession: session
      ? {
          token: session.token,
          status: session.status,
          documentType: session.documentType,
          startedOnDevice: session.startedOnDevice,
          completedAt: session.completedAt ? session.completedAt.toISOString() : null,
        }
      : null,
    captures: captureDetails,
    verification: buildAdminVerification(session),
    verificationRuns,
  });
});

router.post("/admin/users/:id/approve", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (!id) {
    res.status(400).json({ error: "Ungültige ID" });
    return;
  }
  await db
    .update(usersTable)
    .set({ status: "approved", approvedAt: new Date(), rejectionReason: null })
    .where(eq(usersTable.id, id));
  res.json({ success: true });
});

router.post("/admin/users/:id/reject", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (!id) {
    res.status(400).json({ error: "Ungültige ID" });
    return;
  }
  const parsed = RejectAdminUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Grund fehlt" });
    return;
  }
  await db
    .update(usersTable)
    .set({ status: "rejected", rejectionReason: parsed.data.reason })
    .where(eq(usersTable.id, id));
  res.json({ success: true });
});

// Window during which a rerun is considered still in flight.
const RERUN_INFLIGHT_MS = 2 * 60 * 1000; // 2 minutes
// Minimum gap between consecutive admin reruns on the same session.
const RERUN_COOLDOWN_MS = 10 * 1000; // 10 seconds

router.post("/admin/users/:id/rerun-verification", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (!id) {
    res.status(400).json({ error: "Ungültige ID" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Nutzer nicht gefunden" });
    return;
  }
  const [session] = await db
    .select()
    .from(kycSessionsTable)
    .where(eq(kycSessionsTable.userId, id))
    .orderBy(desc(kycSessionsTable.createdAt))
    .limit(1);
  if (!session) {
    res.status(400).json({ error: "Keine KYC-Sitzung vorhanden" });
    return;
  }
  const captureCount = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(kycCapturesTable)
    .where(eq(kycCapturesTable.sessionId, session.id));
  if (!captureCount[0] || captureCount[0].c === 0) {
    res.status(400).json({ error: "Keine Aufnahmen vorhanden" });
    return;
  }

  // In-progress guard: if a verification was just started and has not yet
  // completed within the in-flight window, refuse to start another one to
  // avoid concurrent Claude calls + last-writer-wins on the session row.
  if (
    session.verificationStartedAt &&
    !session.verificationCompletedAt &&
    Date.now() - session.verificationStartedAt.getTime() < RERUN_INFLIGHT_MS
  ) {
    res.status(409).json({ error: "Eine KI-Prüfung läuft bereits." });
    return;
  }

  // Cooldown: prevent rapid-fire reruns (cost amplification + abuse).
  const [latestRun] = await db
    .select({ createdAt: kycVerificationRunsTable.createdAt })
    .from(kycVerificationRunsTable)
    .where(eq(kycVerificationRunsTable.sessionId, session.id))
    .orderBy(desc(kycVerificationRunsTable.createdAt))
    .limit(1);
  if (latestRun && Date.now() - latestRun.createdAt.getTime() < RERUN_COOLDOWN_MS) {
    res.status(429).json({ error: "Bitte einen Moment warten, bevor erneut geprüft wird." });
    return;
  }

  const actorIp =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
    req.ip ||
    null;

  const result = await runKycAiVerification(session.id, {
    triggeredBy: "admin_rerun",
    force: true,
    actorIp,
  });
  req.log.info(
    { userId: id, sessionId: session.id, runId: result.runId, decision: result.decision, actorIp },
    "admin.kyc.rerun",
  );
  res.json({ success: true, runId: result.runId ?? undefined, decision: result.decision });
});

// Suppress unused warning for sql import
void sql;

export default router;
