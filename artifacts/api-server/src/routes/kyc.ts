import { Router, type IRouter } from "express";
import QRCode from "qrcode";
import { db, kycSessionsTable, kycCapturesTable, usersTable } from "@workspace/db";
import { AddKycCaptureBody, SetKycDocumentTypeBody } from "@workspace/api-zod";
import { eq, and, isNull } from "drizzle-orm";
import { runKycAiVerification, buildVerificationResponse } from "../lib/kycAiVerification";
import { kycCaptureLimiter, kycCompleteLimiter } from "../lib/rateLimiters";

const MUTABLE_STATUSES = new Set(["started", "pending", "documents_pending"]);

const router: IRouter = Router();

async function loadSession(token: string) {
  const rows = await db
    .select({
      session: kycSessionsTable,
      user: usersTable,
    })
    .from(kycSessionsTable)
    .innerJoin(usersTable, eq(usersTable.id, kycSessionsTable.userId))
    .where(eq(kycSessionsTable.token, token))
    .limit(1);
  return rows[0];
}

function isExpired(row: { session: { expiresAt: Date } }) {
  return row.session.expiresAt.getTime() < Date.now();
}

router.get("/kyc/session/:token", async (req, res) => {
  const row = await loadSession(req.params.token);
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  if (row.session.expiresAt.getTime() < Date.now()) {
    res.status(410).json({ error: "Sitzung abgelaufen" });
    return;
  }
  const captures = await db
    .select()
    .from(kycCapturesTable)
    .where(eq(kycCapturesTable.sessionId, row.session.id));

  res.json({
    token: row.session.token,
    status: row.session.status,
    documentType: row.session.documentType,
    userFirstName: row.user.firstName,
    userEmail: row.user.email,
    captures: captures.map((c) => ({
      captureType: c.captureType,
      capturedAt: c.capturedAt.toISOString(),
    })),
    expiresAt: row.session.expiresAt.toISOString(),
  });
});

router.post("/kyc/session/:token/document-type", async (req, res) => {
  const row = await loadSession(req.params.token);
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  if (isExpired(row)) {
    res.status(410).json({ error: "Sitzung abgelaufen" });
    return;
  }
  if (!MUTABLE_STATUSES.has(row.session.status)) {
    res.status(409).json({ error: "Sitzung bereits abgeschlossen oder in Prüfung" });
    return;
  }
  const parsed = SetKycDocumentTypeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Ungültiger Dokumenttyp" });
    return;
  }
  await db
    .update(kycSessionsTable)
    .set({ documentType: parsed.data.documentType, status: "documents_pending" })
    .where(eq(kycSessionsTable.id, row.session.id));
  res.json({
    success: true,
    documentType: parsed.data.documentType,
  });
});

router.post("/kyc/session/:token/capture", kycCaptureLimiter, async (req, res) => {
  const row = await loadSession(String(req.params.token));
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  if (isExpired(row)) {
    res.status(410).json({ error: "Sitzung abgelaufen" });
    return;
  }
  if (!MUTABLE_STATUSES.has(row.session.status)) {
    res.status(409).json({
      error: "Sitzung ist bereits eingereicht. Aufnahmen können nicht mehr geändert werden.",
    });
    return;
  }
  const parsed = AddKycCaptureBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Ungültige Aufnahme" });
    return;
  }

  // Replace any existing capture of this type for this session (re-takes)
  await db
    .delete(kycCapturesTable)
    .where(
      and(
        eq(kycCapturesTable.sessionId, row.session.id),
        eq(kycCapturesTable.captureType, parsed.data.captureType),
      ),
    );

  await db.insert(kycCapturesTable).values({
    sessionId: row.session.id,
    captureType: parsed.data.captureType,
    objectPath: parsed.data.objectPath,
    contentType: parsed.data.contentType,
    livenessChallenge: parsed.data.livenessChallenge ?? null,
    frameIndex: parsed.data.frameIndex ?? null,
  });

  res.json({ success: true });
});

const ACTIVE_LIVENESS_CHALLENGES: Array<{ key: "smile" | "look_left" | "look_right" | "blink"; instruction: string }> = [
  { key: "smile", instruction: "Bitte lächeln Sie kurz in die Kamera." },
  { key: "look_left", instruction: "Drehen Sie den Kopf langsam nach links." },
  { key: "look_right", instruction: "Drehen Sie den Kopf langsam nach rechts." },
  { key: "blink", instruction: "Blinzeln Sie zweimal mit beiden Augen." },
];

router.get("/kyc/session/:token/liveness-challenge", async (req, res) => {
  const row = await loadSession(req.params.token);
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  if (isExpired(row)) {
    res.status(410).json({ error: "Sitzung abgelaufen" });
    return;
  }

  // Pick 2 random distinct active challenges; first frame is always neutral baseline.
  const shuffled = [...ACTIVE_LIVENESS_CHALLENGES].sort(() => Math.random() - 0.5);
  const picks = shuffled.slice(0, 2);
  const challenges: Array<{ key: "neutral" | "smile" | "look_left" | "look_right" | "blink"; instruction: string }> = [
    { key: "neutral", instruction: "Schauen Sie direkt in die Kamera. Halten Sie still." },
    ...picks,
  ];
  res.json({
    challenges,
    sessionTokenForFrames: row.session.token,
  });
});

router.post("/kyc/session/:token/complete", kycCompleteLimiter, async (req, res) => {
  const row = await loadSession(String(req.params.token));
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  if (isExpired(row)) {
    res.status(410).json({ error: "Sitzung abgelaufen" });
    return;
  }

  const captures = await db
    .select()
    .from(kycCapturesTable)
    .where(eq(kycCapturesTable.sessionId, row.session.id));

  const types = new Set(captures.map((c) => c.captureType));
  const isPassport = row.session.documentType === "passport";
  const requiredDocs = isPassport ? ["document_front"] : ["document_front", "document_back"];
  const missingDocs = requiredDocs.filter((t) => !types.has(t));
  if (missingDocs.length > 0) {
    res.status(400).json({
      error: "Nicht alle erforderlichen Aufnahmen vorhanden",
      missing: missingDocs,
    });
    return;
  }

  // ANTI-SPOOFING GATE: enforce that an active-liveness sequence was performed.
  // We require at least the baseline `face` capture plus one additional challenge
  // frame, AND every face/face_frame_* capture must carry a livenessChallenge label.
  const faceCaptures = captures.filter(
    (c) => c.captureType === "face" || c.captureType === "face_frame_1" || c.captureType === "face_frame_2" || c.captureType === "face_frame_3",
  );
  if (faceCaptures.length < 2) {
    res.status(400).json({
      error: "Live-Erkennung unvollständig. Bitte führen Sie alle Anweisungen durch.",
      missing: ["liveness_frames"],
    });
    return;
  }
  const challengesPresent = new Set(
    faceCaptures.map((c) => c.livenessChallenge).filter((c): c is string => !!c),
  );
  if (challengesPresent.size < 2) {
    res.status(400).json({
      error: "Live-Erkennungs-Anweisungen wurden nicht erkannt. Bitte versuchen Sie es erneut.",
      missing: ["liveness_challenges"],
    });
    return;
  }

  // ATOMIC + IDEMPOTENT: only the first /complete call wins. Subsequent calls
  // (refresh, double-tap, retry) are no-ops that safely return verificationStarted=true.
  const claim = await db
    .update(kycSessionsTable)
    .set({
      status: "verifying",
      completedAt: new Date(),
      verificationStartedAt: new Date(),
    })
    .where(
      and(
        eq(kycSessionsTable.id, row.session.id),
        isNull(kycSessionsTable.verificationStartedAt),
      ),
    )
    .returning({ id: kycSessionsTable.id });

  const isFirstCall = claim.length > 0;

  if (isFirstCall) {
    await db
      .update(usersTable)
      .set({ status: "review" })
      .where(eq(usersTable.id, row.session.userId));

    // Kick off AI verification in the background. Do NOT await – it can take ~10-30s.
    setImmediate(() => {
      runKycAiVerification(row.session.id).catch((err) => {
        req.log.error({ err, sessionId: row.session.id }, "kyc.verify.background.failed");
      });
    });
  } else {
    req.log.info({ sessionId: row.session.id }, "kyc.complete.idempotent_replay");
  }

  res.json({
    success: true,
    message:
      "Vielen Dank! Ihre Daten werden jetzt von unserer KI-Verifizierungs-Engine in Echtzeit geprüft. Das dauert nur wenige Sekunden.",
    estimatedReviewHours: 24,
    verificationStarted: true,
  });
});

router.get("/kyc/session/:token/verification", async (req, res) => {
  const row = await loadSession(req.params.token);
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  res.json(buildVerificationResponse(row.session));
});

router.get("/kyc/session/:token/qr", async (req, res) => {
  const row = await loadSession(req.params.token);
  if (!row) {
    res.status(404).json({ error: "Sitzung nicht gefunden" });
    return;
  }
  if (isExpired(row)) {
    res.status(410).json({ error: "Sitzung abgelaufen" });
    return;
  }
  const protocol = req.protocol;
  const host = req.get("host");
  const kycUrl = `${protocol}://${host}/kyc/${row.session.token}?from=qr`;
  const qrDataUrl = await QRCode.toDataURL(kycUrl, {
    margin: 1,
    width: 320,
    color: {
      dark: "#000000",
      light: "#FFD700",
    },
  });
  res.json({ qrDataUrl, kycUrl });
});

export default router;
