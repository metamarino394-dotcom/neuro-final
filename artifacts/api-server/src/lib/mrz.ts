/**
 * ICAO 9303 Machine-Readable-Zone (MRZ) parser + checksum validator.
 *
 * Supports the two formats actually issued in the EU/EEA today:
 *   - TD3 (passport):  2 lines × 44 chars
 *   - TD1 (ID card):   3 lines × 30 chars
 *
 * Reference: ICAO Doc 9303 Part 3 (TD1) and Part 4 (TD3).
 *
 * Why it matters: every check digit in an MRZ is computed from the
 * preceding characters using the weight pattern [7, 3, 1, 7, 3, 1, …].
 * A photoshopped or hand-typed forgery almost never produces a self-
 * consistent set of check digits. Validating them client-side BEFORE
 * trusting the AI decision catches a huge percentage of fakes
 * instantly and at zero cost.
 */

const CHECK_WEIGHTS = [7, 3, 1] as const;

function charValue(c: string): number {
  if (c === "<") return 0;
  if (c >= "0" && c <= "9") return c.charCodeAt(0) - "0".charCodeAt(0);
  if (c >= "A" && c <= "Z") return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
  // Lowercase tolerated (we uppercase upstream), anything else is invalid.
  return -1;
}

function computeCheckDigit(input: string): number | null {
  let sum = 0;
  for (let i = 0; i < input.length; i++) {
    const v = charValue(input[i]!);
    if (v < 0) return null;
    sum += v * CHECK_WEIGHTS[i % 3]!;
  }
  return sum % 10;
}

function checksumOk(input: string, expected: string): boolean {
  if (!/^[0-9]$/.test(expected)) return false;
  const computed = computeCheckDigit(input);
  return computed !== null && computed === parseInt(expected, 10);
}

/** Convert YYMMDD into ISO YYYY-MM-DD, picking the century with a 60-year window. */
function expandDate(yymmdd: string, kind: "birth" | "expiry"): string | null {
  if (!/^[0-9]{6}$/.test(yymmdd)) return null;
  const yy = parseInt(yymmdd.slice(0, 2), 10);
  const mm = parseInt(yymmdd.slice(2, 4), 10);
  const dd = parseInt(yymmdd.slice(4, 6), 10);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
  const nowYear = new Date().getUTCFullYear();
  // Births: a 2-digit year ≤ now → 20YY, else 19YY.
  // Expiries: a 2-digit year ≤ now+1 → 19YY (already past), else 20YY.
  let yyyy: number;
  if (kind === "birth") {
    yyyy = yy + 2000 <= nowYear ? 2000 + yy : 1900 + yy;
  } else {
    yyyy = yy + 2000 < nowYear - 1 ? 1900 + yy : 2000 + yy;
  }
  const iso = `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  return iso;
}

function parseNameField(field: string): { surname: string; given: string } {
  // Names are <<-separated: SURNAME<<GIVEN<NAMES, padding < at end.
  const cleaned = field.replace(/<+$/g, "");
  const [surnameRaw = "", givenRaw = ""] = cleaned.split("<<");
  const surname = surnameRaw.replace(/</g, " ").trim();
  const given = givenRaw.replace(/</g, " ").trim();
  return { surname, given };
}

function parseSex(c: string): "M" | "F" | null {
  if (c === "M") return "M";
  if (c === "F") return "F";
  return null;
}

export type MrzFields = {
  documentNumber: string | null;
  surname: string | null;
  givenNames: string | null;
  nationality: string | null;
  issuingCountry: string | null;
  dateOfBirth: string | null;
  expiryDate: string | null;
  sex: "M" | "F" | null;
};

export type MrzValidationResult = {
  format: "TD1" | "TD3" | "unknown";
  /** True iff every check digit (and the composite where applicable) matches. */
  valid: boolean;
  /** Machine-readable codes describing each individual check failure. */
  failures: string[];
  fields: MrzFields;
};

const EMPTY_FIELDS: MrzFields = {
  documentNumber: null,
  surname: null,
  givenNames: null,
  nationality: null,
  issuingCountry: null,
  dateOfBirth: null,
  expiryDate: null,
  sex: null,
};

/**
 * Validate an MRZ string. The input may include literal newlines, spaces,
 * or be one continuous run; this function attempts to split it back into
 * the canonical line layout before validating.
 */
export function validateMrz(rawInput: string | null | undefined): MrzValidationResult {
  if (!rawInput) {
    return { format: "unknown", valid: false, failures: ["mrz_missing"], fields: EMPTY_FIELDS };
  }

  // Normalise: uppercase, strip everything except A-Z, 0-9 and <.
  const cleaned = rawInput.toUpperCase().replace(/[^A-Z0-9<]/g, "");
  let lines: string[];

  if (cleaned.length === 88) {
    lines = [cleaned.slice(0, 44), cleaned.slice(44, 88)];
    return validateTd3(lines);
  }
  if (cleaned.length === 90) {
    lines = [cleaned.slice(0, 30), cleaned.slice(30, 60), cleaned.slice(60, 90)];
    return validateTd1(lines);
  }

  // Try splitting by newlines and using whichever yields a known shape.
  const byLine = rawInput
    .split(/\r?\n/)
    .map((l) => l.toUpperCase().replace(/[^A-Z0-9<]/g, ""))
    .filter((l) => l.length > 0);
  if (byLine.length === 2 && byLine.every((l) => l.length === 44)) {
    return validateTd3(byLine);
  }
  if (byLine.length === 3 && byLine.every((l) => l.length === 30)) {
    return validateTd1(byLine);
  }

  return {
    format: "unknown",
    valid: false,
    failures: ["mrz_unrecognised_format"],
    fields: EMPTY_FIELDS,
  };
}

function validateTd3(lines: string[]): MrzValidationResult {
  const [l1, l2] = lines as [string, string];
  const failures: string[] = [];

  // Line 1: P<ISSUE NAME<<GIVEN<NAMES<<<...
  if (l1[0] !== "P") failures.push("td3_not_passport");
  const issuingCountry = l1.slice(2, 5);
  const nameField = l1.slice(5);
  const { surname, given } = parseNameField(nameField);

  // Line 2: documentNumber(9) + check + nationality(3) + DOB(6) + check + sex + expiry(6) + check + personalNumber(14) + check + composite check
  const documentNumber = l2.slice(0, 9).replace(/<+$/g, "");
  const documentNumberCheck = l2.slice(9, 10);
  const nationality = l2.slice(10, 13);
  const dob = l2.slice(13, 19);
  const dobCheck = l2.slice(19, 20);
  const sexChar = l2.slice(20, 21);
  const expiry = l2.slice(21, 27);
  const expiryCheck = l2.slice(27, 28);
  const personalNumber = l2.slice(28, 42);
  const personalNumberCheck = l2.slice(42, 43);
  const compositeCheck = l2.slice(43, 44);

  if (!checksumOk(l2.slice(0, 9), documentNumberCheck)) failures.push("mrz_doc_number_check_failed");
  if (!checksumOk(dob, dobCheck)) failures.push("mrz_dob_check_failed");
  if (!checksumOk(expiry, expiryCheck)) failures.push("mrz_expiry_check_failed");
  // Personal number field can be all <; in that case its check digit is 0.
  const personalForCheck = /^<+$/.test(personalNumber + personalNumberCheck) ? "" : personalNumber;
  if (personalForCheck && !checksumOk(personalForCheck, personalNumberCheck)) {
    failures.push("mrz_personal_number_check_failed");
  }
  // Composite check covers: docNum+check + DOB+check + expiry+check + personalNumber+check
  const compositeInput =
    l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, 28) + l2.slice(28, 43);
  if (!checksumOk(compositeInput, compositeCheck)) failures.push("mrz_composite_check_failed");

  return {
    format: "TD3",
    valid: failures.length === 0,
    failures,
    fields: {
      documentNumber: documentNumber || null,
      surname: surname || null,
      givenNames: given || null,
      nationality: nationality.replace(/</g, "") || null,
      issuingCountry: issuingCountry.replace(/</g, "") || null,
      dateOfBirth: expandDate(dob, "birth"),
      expiryDate: expandDate(expiry, "expiry"),
      sex: parseSex(sexChar),
    },
  };
}

function validateTd1(lines: string[]): MrzValidationResult {
  const [l1, l2, l3] = lines as [string, string, string];
  const failures: string[] = [];

  // Line 1: docCode(2) + issuingCountry(3) + documentNumber(9) + check + optional(15)
  const issuingCountry = l1.slice(2, 5);
  const documentNumber = l1.slice(5, 14).replace(/<+$/g, "");
  const documentNumberCheck = l1.slice(14, 15);
  if (!checksumOk(l1.slice(5, 14), documentNumberCheck)) failures.push("mrz_doc_number_check_failed");

  // Line 2: DOB(6) + check + sex + expiry(6) + check + nationality(3) + optional(11) + composite check
  const dob = l2.slice(0, 6);
  const dobCheck = l2.slice(6, 7);
  const sexChar = l2.slice(7, 8);
  const expiry = l2.slice(8, 14);
  const expiryCheck = l2.slice(14, 15);
  const nationality = l2.slice(15, 18);
  const compositeCheck = l2.slice(29, 30);
  if (!checksumOk(dob, dobCheck)) failures.push("mrz_dob_check_failed");
  if (!checksumOk(expiry, expiryCheck)) failures.push("mrz_expiry_check_failed");
  // Composite covers char 6-30 of L1 + char 1-7 + 9-15 + 19-29 of L2 (per spec).
  const compositeInput = l1.slice(5, 30) + l2.slice(0, 7) + l2.slice(8, 15) + l2.slice(18, 29);
  if (!checksumOk(compositeInput, compositeCheck)) failures.push("mrz_composite_check_failed");

  // Line 3: NAMES (surname<<given), padded with <
  const { surname, given } = parseNameField(l3);

  return {
    format: "TD1",
    valid: failures.length === 0,
    failures,
    fields: {
      documentNumber: documentNumber || null,
      surname: surname || null,
      givenNames: given || null,
      nationality: nationality.replace(/</g, "") || null,
      issuingCountry: issuingCountry.replace(/</g, "") || null,
      dateOfBirth: expandDate(dob, "birth"),
      expiryDate: expandDate(expiry, "expiry"),
      sex: parseSex(sexChar),
    },
  };
}
