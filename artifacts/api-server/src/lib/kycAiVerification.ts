import { createHash } from "crypto";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import {
  db,
  kycSessionsTable,
  kycCapturesTable,
  kycVerificationRunsTable,
  usersTable,
  type KycSession,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ObjectStorageService } from "./objectStorage";
import { logger } from "./logger";
import { validateMrz } from "./mrz";
import { compareIdentity, strictestDecision } from "./identityConsistency";

const AI_MODEL = "claude-sonnet-4-6";

const objectStorage = new ObjectStorageService();

type ImagePart = {
  kind: "document_front" | "document_back" | "face" | "face_frame_1" | "face_frame_2" | "face_frame_3";
  challenge?: string | null;
  base64: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp";
};

async function loadCaptureBytes(objectPath: string, contentType: string): Promise<ImagePart["base64"] | null> {
  try {
    const file = await objectStorage.getObjectEntityFile(objectPath);
    const [buf] = await file.download();
    return buf.toString("base64");
  } catch (err) {
    logger.error({ err, objectPath, contentType }, "kyc.verify.loadCapture.failed");
    return null;
  }
}

function inferMediaType(contentType: string): ImagePart["mediaType"] {
  if (contentType === "image/png") return "image/png";
  if (contentType === "image/webp") return "image/webp";
  return "image/jpeg";
}

const VERIFICATION_PROMPT = `You are an automated eKYC (electronic Know-Your-Customer) verification engine for a BaFin-regulated financial platform. You receive a set of images submitted by a prospective customer:

1. An ID document FRONT (mandatory)
2. An ID document BACK (only present for national ID cards, not passports)
3. A SELFIE / face image (mandatory) – the primary face capture
4. UP TO THREE additional face FRAMES taken seconds apart while the user performed a randomized active-liveness challenge (e.g. neutral, smile, look_left, look_right, blink). Each frame is labelled with the challenge that was requested for it.

You must perform ALL of these tasks and return a single strict JSON response (no prose, no markdown):

A. OCR / DATA EXTRACTION from the ID document.
B. DOCUMENT AUTHENTICITY check (printed forgery, screen recapture, photoshop tampering, missing security features, expired).
C. FACE MATCH between the selfie/face frames and the photo on the ID document.
D. PASSIVE + ACTIVE LIVENESS analysis using the multiple face frames – does the person actually move/change expression as instructed, or is it a static photo / video replay / deepfake?
E. ANTI-SPOOFING / FRAUD-RISK scoring. Flag suspicious indicators (paper edges, screen moiré, hand visible holding a phone, identical frames, lighting mismatch, bezel reflection, mask artifacts, face-swap artifacts).
F. FINAL DECISION:
   - "approved" = high confidence the person is real, alive, and matches the genuine document
   - "review" = uncertain, requires human review
   - "rejected" = clear evidence of fraud, spoofing, mismatch, expired or invalid document

Return STRICT JSON with this exact shape:

{
  "extracted": {
    "firstName": string|null,
    "lastName": string|null,
    "dateOfBirth": "YYYY-MM-DD"|null,
    "documentNumber": string|null,
    "nationality": string|null,
    "expiryDate": "YYYY-MM-DD"|null,
    "sex": "M"|"F"|null,
    "mrz": string|null
  },
  "scores": {
    "documentAuthenticity": 0-100,
    "faceMatch": 0-100,
    "liveness": 0-100,
    "fraudRisk": 0-100
  },
  "flags": string[],   // short machine-readable codes, e.g. ["screen_recapture_suspected","face_match_low"]
  "summary": string,   // 2-4 sentences of human-readable reasoning, in German
  "decision": "approved"|"review"|"rejected"
}

Scoring guidance:
- documentAuthenticity: 100 = clearly genuine, 0 = clearly forged.
- faceMatch: 100 = obviously the same person, 0 = clearly different.
- liveness: 100 = strong evidence of a live human reacting to the requested challenges, 0 = static photo / replay / deepfake.
- fraudRisk: 0 = no risk, 100 = severe risk. HIGHER means MORE risk.

Decision rules:
- If documentAuthenticity < 60 OR faceMatch < 60 OR liveness < 55 OR fraudRisk > 60 -> at minimum "review".
- If documentAuthenticity < 35 OR faceMatch < 35 OR liveness < 30 OR fraudRisk > 80 OR the document is clearly expired OR clearly forged -> "rejected".
- Otherwise "approved".

The document images may be of imperfect quality; do your best with what is provided. Respond with the JSON only, nothing else.`;

/**
 * Stable, short fingerprint of the system prompt at build time. Persisted
 * with every audit row so a 2027 auditor can reproduce a 2025 decision
 * even after we tune the prompt — old runs remain attached to their
 * exact prompt version.
 */
const PROMPT_HASH = createHash("sha256").update(VERIFICATION_PROMPT).digest("hex").slice(0, 16);

export type VerificationOutcome = {
  extracted?: {
    firstName?: string | null;
    lastName?: string | null;
    dateOfBirth?: string | null;
    documentNumber?: string | null;
    nationality?: string | null;
    expiryDate?: string | null;
    sex?: string | null;
    mrz?: string | null;
  };
  scores?: {
    documentAuthenticity?: number;
    faceMatch?: number;
    liveness?: number;
    fraudRisk?: number;
  };
  flags?: string[];
  summary?: string;
  decision?: "approved" | "review" | "rejected";
};

function parseAiJson(raw: string): VerificationOutcome | null {
  // Strip code fences if present, find first { to last }
  const trimmed = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < 0) return null;
  try {
    return JSON.parse(trimmed.slice(start, end + 1)) as VerificationOutcome;
  } catch {
    return null;
  }
}

function rawScore(n: unknown): number | null {
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  return n;
}

/**
 * Defensive normalization: the prompt asks for 0-100 scores, but some model
 * drift returns 0-1. If every present score is <= 1, scale them all to 0-100.
 * This keeps the UI / decision logic robust to that drift pattern.
 */
function normalizeScores(raw: {
  documentAuthenticity: number | null;
  faceMatch: number | null;
  liveness: number | null;
  fraudRisk: number | null;
}) {
  const present = [raw.documentAuthenticity, raw.faceMatch, raw.liveness, raw.fraudRisk]
    .filter((v): v is number => v !== null);
  const allAreFractions = present.length > 0 && present.every((v) => v >= 0 && v <= 1);
  const scale = allAreFractions ? 100 : 1;
  const finalize = (v: number | null) =>
    v === null ? null : Math.max(0, Math.min(100, Math.round(v * scale)));
  return {
    documentAuthenticity: finalize(raw.documentAuthenticity),
    faceMatch: finalize(raw.faceMatch),
    liveness: finalize(raw.liveness),
    fraudRisk: finalize(raw.fraudRisk),
  };
}

export type RunKycAiVerificationOptions = {
  triggeredBy?: "system" | "admin_rerun";
  /**
   * If true (admin re-runs), bypasses the idempotency guard and overwrites the
   * previous decision on the session row. The previous decision is preserved
   * forever in kyc_verification_runs.
   */
  force?: boolean;
  /** Optional caller IP recorded in the audit ledger. */
  actorIp?: string | null;
};

export async function runKycAiVerification(
  sessionId: number,
  options: RunKycAiVerificationOptions = {},
): Promise<{ runId: number | null; decision: string | null }> {
  const triggeredBy = options.triggeredBy ?? "system";
  const force = options.force === true;
  const actorIp = options.actorIp ?? null;

  const [session] = await db
    .select()
    .from(kycSessionsTable)
    .where(eq(kycSessionsTable.id, sessionId))
    .limit(1);
  if (!session) {
    logger.warn({ sessionId }, "kyc.verify.session.missing");
    return { runId: null, decision: null };
  }

  // Idempotent guard: if verification already completed, do not re-run unless forced.
  if (session.verificationCompletedAt && !force) {
    logger.info({ sessionId }, "kyc.verify.already_completed");
    return { runId: null, decision: session.verificationDecision ?? null };
  }

  // /complete already atomically set status="verifying" + verificationStartedAt
  // for the system trigger path. For admin re-runs we always (re)set them.
  if (!session.verificationStartedAt || force) {
    await db
      .update(kycSessionsTable)
      .set({ verificationStartedAt: new Date(), status: "verifying" })
      .where(eq(kycSessionsTable.id, sessionId));
  }

  const runStartedAt = Date.now();
  try {
    const captures = await db
      .select()
      .from(kycCapturesTable)
      .where(eq(kycCapturesTable.sessionId, sessionId));

    // Load images in parallel
    const partsRaw = await Promise.all(
      captures.map(async (c): Promise<ImagePart | null> => {
        const base64 = await loadCaptureBytes(c.objectPath, c.contentType);
        if (!base64) return null;
        return {
          kind: c.captureType as ImagePart["kind"],
          challenge: c.livenessChallenge ?? null,
          base64,
          mediaType: inferMediaType(c.contentType),
        };
      }),
    );
    const parts: ImagePart[] = partsRaw.filter((p): p is ImagePart => p !== null);

    const hasFront = parts.some((p) => p.kind === "document_front");
    const hasFace = parts.some((p) => p.kind === "face");
    if (!hasFront || !hasFace) {
      throw new Error("missing_required_captures");
    }

    // Build Anthropic content blocks
    const orderedKinds: ImagePart["kind"][] = [
      "document_front",
      "document_back",
      "face",
      "face_frame_1",
      "face_frame_2",
      "face_frame_3",
    ];
    const orderedParts = orderedKinds
      .map((k) => parts.find((p) => p.kind === k))
      .filter((p): p is ImagePart => !!p);

    const userBlocks: Array<
      | { type: "text"; text: string }
      | { type: "image"; source: { type: "base64"; media_type: ImagePart["mediaType"]; data: string } }
    > = [
      {
        type: "text",
        text: `Document type chosen by the user: ${session.documentType ?? "unknown"}.\nThe images below are provided in this exact order:\n${orderedParts
          .map(
            (p, i) =>
              `${i + 1}. ${p.kind}${p.challenge ? ` (active-liveness challenge: ${p.challenge})` : ""}`,
          )
          .join("\n")}\n\nPerform the eKYC verification and return JSON only.`,
      },
    ];
    for (const p of orderedParts) {
      userBlocks.push({
        type: "image",
        source: { type: "base64", media_type: p.mediaType, data: p.base64 },
      });
    }

    const completion = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: VERIFICATION_PROMPT,
      messages: [{ role: "user", content: userBlocks }],
    });

    const textBlock = completion.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("ai_no_text_response");
    }

    const parsed = parseAiJson(textBlock.text);
    if (!parsed) {
      throw new Error("ai_invalid_json_response");
    }

    const aiDecision: "approved" | "review" | "rejected" =
      parsed.decision === "approved" || parsed.decision === "rejected"
        ? parsed.decision
        : "review";

    const { documentAuthenticity: docScore, faceMatch: faceScore, liveness: liveScore, fraudRisk: fraudScore } =
      normalizeScores({
        documentAuthenticity: rawScore(parsed.scores?.documentAuthenticity),
        faceMatch: rawScore(parsed.scores?.faceMatch),
        liveness: rawScore(parsed.scores?.liveness),
        fraudRisk: rawScore(parsed.scores?.fraudRisk),
      });

    const aiFlags = Array.isArray(parsed.flags) ? parsed.flags.map((f) => String(f)) : [];

    // ─────────────────────────────────────────────────────────────────
    // Hard rules layered ON TOP of the AI decision (BaFin defensibility):
    //   1. MRZ checksum: any failure on a present MRZ → reject.
    //   2. Identity consistency: claimed (registration) vs extracted (OCR).
    //      Hard mismatches (different name + surname, or DOB) → reject.
    //   3. Document expiry passed → at minimum review.
    // The final decision is the STRICTEST of the AI decision and the
    // rule outcomes — Claude can never up-grade a hard-fail to approved.
    // ─────────────────────────────────────────────────────────────────

    const ruleFlags: string[] = [];
    let ruleOverride: "approved" | "review" | "rejected" | null = null;

    // 1. MRZ checksum
    let mrzOverride: "approved" | "review" | "rejected" | null = null;
    if (parsed.extracted?.mrz) {
      const mrzResult = validateMrz(parsed.extracted.mrz);
      if (mrzResult.format !== "unknown" && !mrzResult.valid) {
        ruleFlags.push(...mrzResult.failures);
        mrzOverride = "rejected";
      } else if (mrzResult.format !== "unknown" && mrzResult.valid) {
        ruleFlags.push("mrz_checksum_ok");
      }
    } else if (session.documentType === "passport") {
      // Passports legally must have an MRZ. Missing → suspect.
      ruleFlags.push("mrz_missing_on_passport");
      mrzOverride = "review";
    }

    // 2. Identity consistency vs the user's registration data.
    const [user] = await db
      .select({
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        dateOfBirth: usersTable.dateOfBirth,
      })
      .from(usersTable)
      .where(eq(usersTable.id, session.userId))
      .limit(1);
    let identityOverride: "approved" | "review" | "rejected" | null = null;
    if (user) {
      const cmp = compareIdentity({
        claimed: {
          firstName: user.firstName,
          lastName: user.lastName,
          dateOfBirth: user.dateOfBirth,
        },
        extracted: {
          firstName: parsed.extracted?.firstName ?? null,
          lastName: parsed.extracted?.lastName ?? null,
          dateOfBirth: parsed.extracted?.dateOfBirth ?? null,
        },
      });
      ruleFlags.push(...cmp.flags);
      identityOverride = cmp.override;
    }

    // 3. Document expiry passed (hard reject).
    let expiryOverride: "approved" | "review" | "rejected" | null = null;
    if (parsed.extracted?.expiryDate) {
      const exp = new Date(parsed.extracted.expiryDate);
      if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now()) {
        ruleFlags.push("document_expired");
        expiryOverride = "rejected";
      }
    }

    ruleOverride = strictestDecision(mrzOverride, identityOverride, expiryOverride);
    const decision = strictestDecision(aiDecision, ruleOverride);
    if (decision !== aiDecision) {
      ruleFlags.push(`rule_override:${aiDecision}->${decision}`);
    }

    const flagsArr = [...aiFlags, ...ruleFlags];

    // Persist session decision and audit-ledger row atomically: either both
    // land or neither does, so we never end up with an "approved" session
    // that has no immutable evidence row, or vice versa.
    const runId = await db.transaction(async (tx) => {
      await tx
        .update(kycSessionsTable)
        .set({
          verificationCompletedAt: new Date(),
          verificationDecision: decision,
          status: decision === "approved" ? "approved" : decision === "rejected" ? "rejected" : "submitted",
          extractedFirstName: parsed.extracted?.firstName ?? null,
          extractedLastName: parsed.extracted?.lastName ?? null,
          extractedDateOfBirth: parsed.extracted?.dateOfBirth ?? null,
          extractedDocumentNumber: parsed.extracted?.documentNumber ?? null,
          extractedNationality: parsed.extracted?.nationality ?? null,
          extractedExpiryDate: parsed.extracted?.expiryDate ?? null,
          extractedSex: parsed.extracted?.sex ?? null,
          extractedMrz: parsed.extracted?.mrz ?? null,
          documentAuthenticityScore: docScore,
          faceMatchScore: faceScore,
          livenessScore: liveScore,
          fraudRiskScore: fraudScore,
          verificationFlags: JSON.stringify(flagsArr),
          verificationSummary: parsed.summary ?? null,
          verificationError: null,
        })
        .where(eq(kycSessionsTable.id, sessionId));

      const [run] = await tx
        .insert(kycVerificationRunsTable)
        .values({
          sessionId,
          model: AI_MODEL,
          triggeredBy,
          decision,
          documentAuthenticityScore: docScore,
          faceMatchScore: faceScore,
          livenessScore: liveScore,
          fraudRiskScore: fraudScore,
          flags: JSON.stringify(flagsArr),
          summary: parsed.summary ?? null,
          // Generous cap: typical responses are < 5 KB. We allow up to
          // 200 KB so that even an unusually verbose model output is
          // captured for BaFin dispute defensibility, while still
          // protecting the row from pathological payloads.
          rawResponse: textBlock.text.slice(0, 200_000),
          errorMessage: null,
          durationMs: Date.now() - runStartedAt,
          actorIp,
          promptHash: PROMPT_HASH,
        })
        .returning({ id: kycVerificationRunsTable.id });
      return run?.id ?? null;
    });

    logger.info(
      {
        sessionId,
        runId,
        triggeredBy,
        decision,
        docScore,
        faceScore,
        liveScore,
        fraudScore,
      },
      "kyc.verify.completed",
    );
    return { runId, decision };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown_error";
    logger.error({ err, sessionId }, "kyc.verify.failed");
    let errorRunId: number | null = null;
    try {
      errorRunId = await db.transaction(async (tx) => {
        await tx
          .update(kycSessionsTable)
          .set({
            verificationCompletedAt: new Date(),
            verificationDecision: "review",
            status: "submitted",
            verificationError: msg,
            verificationSummary:
              "Automatische Prüfung konnte nicht abgeschlossen werden – das Compliance-Team prüft den Vorgang manuell innerhalb von 24 Stunden.",
            verificationFlags: JSON.stringify(["ai_verification_error", msg]),
          })
          .where(eq(kycSessionsTable.id, sessionId));

        const [run] = await tx
          .insert(kycVerificationRunsTable)
          .values({
            sessionId,
            model: AI_MODEL,
            triggeredBy,
            decision: "review",
            flags: JSON.stringify(["ai_verification_error", msg]),
            errorMessage: msg,
            durationMs: Date.now() - runStartedAt,
            actorIp,
            promptHash: PROMPT_HASH,
          })
          .returning({ id: kycVerificationRunsTable.id });
        return run?.id ?? null;
      });
    } catch (writeErr) {
      logger.error({ err: writeErr, sessionId }, "kyc.verify.error_persist_failed");
    }

    return { runId: errorRunId, decision: "review" };
  }
}

/**
 * Fetches the audit-ledger history for a session, newest first.
 */
export async function getVerificationRuns(sessionId: number) {
  const rows = await db
    .select()
    .from(kycVerificationRunsTable)
    .where(eq(kycVerificationRunsTable.sessionId, sessionId))
    .orderBy(desc(kycVerificationRunsTable.createdAt));
  return rows.map((r) => {
    let flags: string[] = [];
    if (r.flags) {
      try {
        const p = JSON.parse(r.flags);
        if (Array.isArray(p)) flags = p.map((x) => String(x));
      } catch {
        flags = [];
      }
    }
    return {
      id: r.id,
      model: r.model,
      triggeredBy: r.triggeredBy,
      decision: r.decision,
      documentAuthenticityScore: r.documentAuthenticityScore,
      faceMatchScore: r.faceMatchScore,
      livenessScore: r.livenessScore,
      fraudRiskScore: r.fraudRiskScore,
      summary: r.summary,
      flags,
      errorMessage: r.errorMessage,
      durationMs: r.durationMs,
      createdAt: r.createdAt.toISOString(),
    };
  });
}

export function buildVerificationResponse(session: KycSession) {
  const status: "pending" | "processing" | "approved" | "review" | "rejected" | "error" = (() => {
    if (!session.verificationStartedAt) return "pending";
    if (!session.verificationCompletedAt) return "processing";
    if (session.verificationError) return "error";
    if (session.verificationDecision === "approved") return "approved";
    if (session.verificationDecision === "rejected") return "rejected";
    return "review";
  })();

  let flags: string[] = [];
  if (session.verificationFlags) {
    try {
      const parsed = JSON.parse(session.verificationFlags);
      if (Array.isArray(parsed)) flags = parsed.map((f) => String(f));
    } catch {
      flags = [];
    }
  }

  return {
    status,
    decision: session.verificationDecision ?? null,
    summary: session.verificationSummary ?? null,
    flags,
    scores: session.verificationCompletedAt
      ? {
          documentAuthenticity: session.documentAuthenticityScore ?? null,
          faceMatch: session.faceMatchScore ?? null,
          liveness: session.livenessScore ?? null,
          fraudRisk: session.fraudRiskScore ?? null,
        }
      : null,
    extracted: session.verificationCompletedAt
      ? {
          firstName: session.extractedFirstName ?? null,
          lastName: session.extractedLastName ?? null,
          dateOfBirth: session.extractedDateOfBirth ?? null,
          documentNumber: session.extractedDocumentNumber ?? null,
          nationality: session.extractedNationality ?? null,
          expiryDate: session.extractedExpiryDate ?? null,
          sex: session.extractedSex ?? null,
          mrz: session.extractedMrz ?? null,
        }
      : null,
    completedAt: session.verificationCompletedAt
      ? session.verificationCompletedAt.toISOString()
      : null,
    errorMessage: session.verificationError ?? null,
  };
}
