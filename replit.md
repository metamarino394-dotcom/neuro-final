# Neuro Trading Platform

## Overview

Full-stack pnpm monorepo — a premium AI trading platform landing page with registration, KYC, admin panel, AI chatbot, and all major visual "wow" features.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS v4 + Framer Motion + Three.js
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **AI**: Anthropic Claude via Replit AI Integrations
- **Build**: esbuild (CJS bundle)
- **Object Storage**: @google-cloud/storage (Replit Object Storage)

## Artifacts

- `artifacts/neuro-trading` — Main React frontend (port 21840, path `/`)
- `artifacts/api-server` — Express REST API server (path `/api`)
- `artifacts/mockup-sandbox` — Design mockup sandbox

## Key Frontend Components

All of these components are built and rendered in `artifacts/neuro-trading/src/pages/Home.tsx`:

### TIER 1 — Visual Wow Effects
- `AIBrainVisualization` — 3D neural network with animated synapses (Three.js)
- `OrderFlowHeatmap` — Smart money heatmap visualization
- `HolographicPortfolioCard` — Mouse-tracking 3D holographic portfolio card
- `MarketSentimentWheel` — Rotating compass with Fear/Greed index

### TIER 2 — Premium Features
- `AIDecisionLog` — Real-time AI decision stream
- `BacktestTimeMachine` — Historical portfolio slider
- `FoundersTradeWall` — Hall of fame best trades
- `RiskRadar` — 5-axis radar chart (cockpit style)

### TIER 3 — Conversion & Trust
- `LiveCounterBar` — Sticky top live stats bar
- `CountryFlagsFeed` — Live social proof feed
- `Chatbot` — Neuro Concierge AI chatbot (Anthropic-powered)

### TIER 4 — Technical
- `WebSocketStatus` — Floating badge (bottom-left, desktop only)
- `MarketTicker` — Live scrolling ticker (inside Hero)
- `PricingCalculator` — Interactive ROI calculator

### TIER 5 — Game Changers
- `AwardCarousel` — Auto-scroll award showcase
- `FoundersLetter` — Animated CEO letter
- `CompareTool` — Neuro vs competitors table
- `LimitedTimeOffer` — FOMO countdown banner

### Always Present
- `NeuralNetworkBackground` — Particle background (inside Hero)
- `AITradingGlobe` — 3D trading globe (Three.js, with error boundary)

## Pages

- `/` — Home (main landing page)
- `/register` — Registration flow
- `/kyc/:token` — KYC verification (camera-based)
- `/admin` — Admin panel (user management)

## API Routes (api-server)

- `GET /api/healthz` — Health check
- `POST /api/chatbot/message` — AI chatbot (streaming SSE)
- `POST /api/registration/start` — User registration
- `/api/kyc/*` — KYC session management
- `/api/admin/*` — Admin endpoints (login, users, approve/reject)
- `/api/trading/*` — Trading data (signals, performance, portfolio, reviews)
- `/api/monitors/*` — Live monitors (AI pulse, heatmap, order book, whale tracker, leaderboard)
- `/api/storage/*` — Object storage

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## eKYC Verification System

Real biometric KYC pipeline implemented end-to-end. Designed for BaFin/AML defensibility with anti-spoofing gates and idempotent state machine.

### Flow (frontend, `artifacts/neuro-trading/src/pages/Kyc.tsx`)

`ready` → `doc_type` (ID card / passport) → `capture_doc` (front, optionally back, golden frame overlay + scan sweep) → `liveness` (3 frames: 1 neutral baseline + 2 random active challenges from {smile, look_left, look_right, blink}, with countdown, recording indicator, white-flash capture animation, frame strip preview) → `verifying` (animated 4-step checklist, polls `/verification` every 2s) → `result` (decision + score bars + extracted OCR fields + flags).

### Backend AI verification (`artifacts/api-server/src/lib/kycAiVerification.ts`)

Single multi-image Anthropic Claude call (`claude-sonnet-4-6`, max 8192 tokens) that performs OCR, document authenticity, face match (ID portrait vs. selfie frames), per-frame active liveness validation against the requested challenge, anti-deepfake heuristics, and overall fraud risk + decision (`approved` / `review` / `rejected`). Results persisted on the `kyc_sessions` row. Errors degrade to `decision=review` so a human can adjudicate.

### Security gates (`artifacts/api-server/src/routes/kyc.ts`)

- **Anti-spoofing gate** at `/complete`: requires ≥ 2 face captures **and** ≥ 2 distinct `livenessChallenge` labels among them — refuses to submit if the active-liveness sequence was skipped.
- **Idempotent + atomic submission**: `/complete` does an `UPDATE … WHERE verificationStartedAt IS NULL RETURNING id` claim. Only the first call starts the AI verification; replays return 200 but log `kyc.complete.idempotent_replay`.
- **Tamper window closed**: `/capture` and `/document-type` return 409 once the session leaves the mutable states (`started`, `pending`, `documents_pending`).
- **Storage isolation**: capture uploads go through presigned PUT URLs (`/api/storage/uploads/request-url`) gated by an `X-KYC-Token` header.

### Data model (`lib/db/src/schema/index.ts`)

`kyc_sessions` carries: `verificationStartedAt`, `verificationCompletedAt`, `verificationDecision`, `documentAuthenticityScore`, `faceMatchScore`, `livenessScore`, `fraudRiskScore`, `verificationFlags` (jsonb), `verificationSummary`, `verificationError`, plus extracted OCR fields (`extractedFirstName`, `extractedLastName`, `extractedDateOfBirth`, `extractedDocumentNumber`, `extractedNationality`, `extractedExpiryDate`, `extractedSex`, `extractedMrz`). `kyc_captures` carries `livenessChallenge` and `frameIndex`.

### Admin Compliance Panel (`artifacts/neuro-trading/src/pages/Admin.tsx`)

- Login screen (admin password via `ADMIN_PASSWORD` env var/secret) → user list with status filter → user detail.
- User detail surfaces: personal data, KYC captures (document front/back + selfie + liveness frame strip with challenge labels), full **AI verification card** (decision pill, 4 score bars, AI summary, flag chips, OCR-extracted fields with mismatch highlighting vs. user-provided data), **audit log card** (collapsible per-run history of every verification attempt), and a "KI-Prüfung erneut starten" button that re-triggers the AI pipeline (force=true, bypasses idempotency, attributed to `admin_rerun`).
- Approve / Reject buttons remain unchanged.

### Audit ledger (`kyc_verification_runs`)

Append-only table — one row per AI verification attempt (initial submission, replay, or admin rerun). Columns: `id`, `sessionId`, `model`, `triggeredBy` (`system` | `admin_rerun`), `decision`, the 4 scores, `flags`, `summary`, `rawResponse` (cap 200 KB), `errorMessage`, `durationMs`, `actorIp`, `createdAt`. Inserted from `runKycAiVerification` on both success and error paths. Provides BaFin dispute defensibility: every model decision is permanently retrievable with model name, raw response, trigger, and caller IP.

### Verification consistency & abuse guards

- **Atomic writes**: session decision update + ledger insert run inside a single `db.transaction` on both success and error paths — never leaves the system with a session decision that has no audit row, or vice versa.
- **Score normalization**: defensive 0–1 → 0–100 rescale if the model drifts and returns fractions instead of percentages.
- **Rerun in-flight guard**: 409 if a verification was started < 2 min ago and has not yet completed (avoids concurrent Claude calls + last-writer-wins on the session row).
- **Rerun cooldown**: 429 within 10 s of the previous run on the same session (cost amplification & abuse mitigation).

### API additions

- `GET /api/admin/users/:id` now returns `verification` (decision, scores, flags, summary, extracted OCR, error) and `verificationRuns[]`. Captures include `contentType`, `livenessChallenge`, `frameIndex`.
- `POST /api/admin/users/:id/rerun-verification` — triggers a forced AI re-run, writes a new audit-ledger row, returns the new `runId` and `decision`.

## Lib Packages

- `lib/db` — PostgreSQL schema + Drizzle config
- `lib/api-spec` — OpenAPI spec (source of truth)
- `lib/api-zod` — Generated Zod schemas for server validation
- `lib/api-client-react` — Generated React Query hooks for frontend
- `lib/integrations-anthropic-ai` — Anthropic SDK client + batch utilities
