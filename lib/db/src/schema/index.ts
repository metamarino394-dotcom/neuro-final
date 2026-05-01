import { pgTable, text, serial, integer, numeric, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export * from "./conversations";
export * from "./messages";

export const contactLeadsTable = pgTable("contact_leads", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  country: varchar("country", { length: 100 }),
  investmentAmount: varchar("investment_amount", { length: 100 }),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContactLeadSchema = createInsertSchema(contactLeadsTable).omit({ id: true, createdAt: true });
export type InsertContactLead = z.infer<typeof insertContactLeadSchema>;
export type ContactLead = typeof contactLeadsTable.$inferSelect;

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  rating: integer("rating").notNull(),
  reviewText: text("review_text").notNull(),
  profitMade: numeric("profit_made", { precision: 12, scale: 2 }).notNull(),
  monthsUsing: integer("months_using").notNull(),
  verified: boolean("verified").default(true).notNull(),
  avatarInitials: varchar("avatar_initials", { length: 5 }).notNull(),
  reviewDate: varchar("review_date", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, createdAt: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviewsTable.$inferSelect;

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  dateOfBirth: varchar("date_of_birth", { length: 20 }),
  city: text("city"),
  address: text("address"),
  postalCode: varchar("postal_code", { length: 20 }),
  passwordHash: text("password_hash").notNull(),
  investmentAmount: varchar("investment_amount", { length: 50 }),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  rejectionReason: text("rejection_reason"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, approvedAt: true });
export type User = typeof usersTable.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const kycSessionsTable = pgTable("kyc_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 64 }).notNull().unique(),
  status: varchar("status", { length: 30 }).default("started").notNull(),
  documentType: varchar("document_type", { length: 20 }),
  startedOnDevice: varchar("started_on_device", { length: 20 }),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  // AI verification results
  verificationStartedAt: timestamp("verification_started_at"),
  verificationCompletedAt: timestamp("verification_completed_at"),
  verificationDecision: varchar("verification_decision", { length: 20 }),
  // Extracted ID data (OCR)
  extractedFirstName: text("extracted_first_name"),
  extractedLastName: text("extracted_last_name"),
  extractedDateOfBirth: varchar("extracted_date_of_birth", { length: 20 }),
  extractedDocumentNumber: varchar("extracted_document_number", { length: 60 }),
  extractedNationality: varchar("extracted_nationality", { length: 60 }),
  extractedExpiryDate: varchar("extracted_expiry_date", { length: 20 }),
  extractedSex: varchar("extracted_sex", { length: 4 }),
  extractedMrz: text("extracted_mrz"),
  // Risk scores 0-100
  documentAuthenticityScore: integer("document_authenticity_score"),
  faceMatchScore: integer("face_match_score"),
  livenessScore: integer("liveness_score"),
  fraudRiskScore: integer("fraud_risk_score"),
  verificationFlags: text("verification_flags"),
  verificationSummary: text("verification_summary"),
  verificationError: text("verification_error"),
});

export type KycSession = typeof kycSessionsTable.$inferSelect;

export const kycCapturesTable = pgTable("kyc_captures", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => kycSessionsTable.id, { onDelete: "cascade" }),
  captureType: varchar("capture_type", { length: 30 }).notNull(),
  objectPath: text("object_path").notNull(),
  contentType: varchar("content_type", { length: 100 }).notNull(),
  capturedAt: timestamp("captured_at").defaultNow().notNull(),
  livenessChallenge: varchar("liveness_challenge", { length: 30 }),
  frameIndex: integer("frame_index"),
});

export type KycCapture = typeof kycCapturesTable.$inferSelect;

// Append-only audit ledger of every AI verification run for a session.
// Required for BaFin/AML defensibility — overwriting the kyc_sessions row
// loses prior decisions and prompt/model context.
export const kycVerificationRunsTable = pgTable("kyc_verification_runs", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => kycSessionsTable.id, { onDelete: "cascade" }),
  model: varchar("model", { length: 100 }).notNull(),
  triggeredBy: varchar("triggered_by", { length: 30 }).notNull(),
  decision: varchar("decision", { length: 20 }),
  documentAuthenticityScore: integer("document_authenticity_score"),
  faceMatchScore: integer("face_match_score"),
  livenessScore: integer("liveness_score"),
  fraudRiskScore: integer("fraud_risk_score"),
  flags: text("flags"),
  summary: text("summary"),
  rawResponse: text("raw_response"),
  errorMessage: text("error_message"),
  durationMs: integer("duration_ms"),
  actorIp: varchar("actor_ip", { length: 64 }),
  promptHash: varchar("prompt_hash", { length: 16 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type KycVerificationRun = typeof kycVerificationRunsTable.$inferSelect;
