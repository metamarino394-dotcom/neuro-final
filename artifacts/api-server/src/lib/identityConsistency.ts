/**
 * Compares the identity the user *claimed* at registration (firstName,
 * lastName, dateOfBirth) against what the AI extracted from their ID
 * document (and what the MRZ resolved to, if any). Produces machine-
 * readable flags + a recommended decision override.
 *
 * Why blocking pre-AI rules matter: Claude can occasionally return
 * `decision = "approved"` even when extracted data clearly disagrees
 * with the registration. Hard rules here turn that into an automatic
 * `rejected` (or `review` for soft mismatches), independent of how
 * confident the model is.
 */

export type IdentityComparison = {
  flags: string[];
  /**
   * Recommended override based on the comparison alone. If it's stricter
   * than the AI decision, the AI decision is overridden upstream.
   */
  override: "approved" | "review" | "rejected" | null;
};

const DROP_HONORIFICS = new Set([
  "dr", "prof", "mr", "mrs", "ms", "mx", "frau", "herr",
]);

/** Strip diacritics, hyphens, apostrophes, honorifics; lowercase; collapse whitespace. */
function normaliseName(input: string | null | undefined): string {
  if (!input) return "";
  let s = input.normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); // strip accents
  s = s.toLowerCase().replace(/[''`-]/g, " ").replace(/[^a-z\s]/g, " ");
  s = s.split(/\s+/).filter((tok) => tok && !DROP_HONORIFICS.has(tok)).join(" ");
  return s.trim();
}

/** Levenshtein distance, capped early to avoid pathological work. */
function levenshtein(a: string, b: string, cap = 4): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const prev: number[] = new Array(b.length + 1);
  const curr: number[] = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = curr[0]!;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
      if (curr[j]! < rowMin) rowMin = curr[j]!;
    }
    if (rowMin > cap) return cap + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]!;
  }
  return prev[b.length]!;
}

type NameMatch = "exact" | "typo" | "subset" | "mismatch";

function compareNames(claimed: string | null | undefined, extracted: string | null | undefined): NameMatch {
  const c = normaliseName(claimed);
  const e = normaliseName(extracted);
  if (!c || !e) return "mismatch";
  if (c === e) return "exact";
  // Subset: every claimed token appears in extracted, or vice versa
  // (covers middle-name truncation, "Anna Marie" vs "Anna").
  const cTokens = new Set(c.split(" "));
  const eTokens = new Set(e.split(" "));
  const claimedInExtracted = [...cTokens].every((t) => eTokens.has(t));
  const extractedInClaimed = [...eTokens].every((t) => cTokens.has(t));
  if (claimedInExtracted || extractedInClaimed) return "subset";
  // Levenshtein <= 2 across the combined string → typo (e.g. "Mueller" vs "Müller" already
  // accent-stripped above, but transcription quirks like "Hanns" vs "Hans" caught here).
  if (levenshtein(c, e, 3) <= 2) return "typo";
  return "mismatch";
}

function compareDates(claimed: string | null | undefined, extracted: string | null | undefined): "exact" | "missing" | "mismatch" {
  if (!claimed || !extracted) return "missing";
  // Both are expected as YYYY-MM-DD; compare as strings after trim.
  return claimed.trim() === extracted.trim() ? "exact" : "mismatch";
}

export type CompareIdentityInput = {
  claimed: {
    firstName: string | null;
    lastName: string | null;
    dateOfBirth: string | null;
  };
  extracted: {
    firstName: string | null;
    lastName: string | null;
    dateOfBirth: string | null;
  };
};

export function compareIdentity(input: CompareIdentityInput): IdentityComparison {
  const flags: string[] = [];
  const firstMatch = compareNames(input.claimed.firstName, input.extracted.firstName);
  const lastMatch = compareNames(input.claimed.lastName, input.extracted.lastName);
  const dobMatch = compareDates(input.claimed.dateOfBirth, input.extracted.dateOfBirth);

  if (firstMatch === "mismatch") flags.push("first_name_mismatch");
  else if (firstMatch === "typo") flags.push("first_name_typo");

  if (lastMatch === "mismatch") flags.push("last_name_mismatch");
  else if (lastMatch === "typo") flags.push("last_name_typo");

  if (dobMatch === "mismatch") flags.push("dob_mismatch");
  else if (dobMatch === "missing") flags.push("dob_missing_for_consistency_check");

  let override: IdentityComparison["override"] = null;

  // Hard rejects: clear identity substitution.
  if (firstMatch === "mismatch" && lastMatch === "mismatch") {
    override = "rejected";
    flags.push("identity_substitution_suspected");
  } else if (dobMatch === "mismatch") {
    // DOB is rarely typo'd by accident on a regulated form.
    override = "rejected";
  } else if (firstMatch === "mismatch" || lastMatch === "mismatch") {
    // Only one of the two names is wrong: still suspicious enough to require a human.
    override = "review";
  } else if (firstMatch === "typo" || lastMatch === "typo") {
    override = "review";
  }

  return { flags, override };
}

/**
 * Resolves the strictest decision among multiple sources. Order of
 * strictness: rejected > review > approved.
 */
export function strictestDecision(
  ...decisions: Array<"approved" | "review" | "rejected" | null | undefined>
): "approved" | "review" | "rejected" {
  if (decisions.includes("rejected")) return "rejected";
  if (decisions.includes("review")) return "review";
  return "approved";
}
