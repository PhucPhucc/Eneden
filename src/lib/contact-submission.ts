export const CONTACT_REQUEST_MAX_BYTES = 16 * 1024;

export const CONTACT_FIELD_LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  organization: 120,
  topic: 100,
  message: 2_000,
} as const;

export const CONTACT_MESSAGE_MIN_LENGTH = 10;

export const CONTACT_TOPICS = [
  "feedback",
  "partnership",
  "education",
  "media",
  "other",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export type ContactFormField =
  | "name"
  | "email"
  | "phone"
  | "organization"
  | "topic"
  | "message";

export type ContactFieldErrorCode =
  | "required"
  | "invalid_type"
  | "invalid_email"
  | "invalid_option"
  | "too_short"
  | "too_long";

export type ContactFieldErrors = Partial<
  Record<ContactFormField, ContactFieldErrorCode>
>;

export interface ContactSubmissionInput {
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  topic: ContactTopic;
  message: string;
}

export type ContactSubmissionValidation =
  | { ok: true; value: ContactSubmissionInput }
  | { ok: false; reason: "spam" }
  | {
      ok: false;
      reason: "invalid_payload";
      fieldErrors: ContactFieldErrors;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readTextField(
  payload: Record<string, unknown>,
  field: ContactFormField,
  required: boolean,
  maxLength: number,
  fieldErrors: ContactFieldErrors,
): string | undefined {
  const rawValue = payload[field];

  if (rawValue === undefined || rawValue === null) {
    if (required) fieldErrors[field] = "required";
    return undefined;
  }

  if (typeof rawValue !== "string") {
    fieldErrors[field] = "invalid_type";
    return undefined;
  }

  const value = rawValue.trim();
  if (value.length === 0) {
    if (required) fieldErrors[field] = "required";
    return undefined;
  }

  if (value.length > maxLength) {
    fieldErrors[field] = "too_long";
    return undefined;
  }

  return value;
}

function isValidEmail(value: string): boolean {
  // Deliberately pragmatic: detailed mailbox validation belongs to the mail
  // provider, while this catches malformed values without rejecting valid
  // international or uncommon addresses unnecessarily.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value);
}

function isContactTopic(value: string): value is ContactTopic {
  return (CONTACT_TOPICS as readonly string[]).includes(value);
}

/**
 * Validates and normalizes the public contact form payload.
 *
 * `website` is a honeypot field. The real form must leave it empty. Any value
 * in that field is treated as spam before the submission can reach Firestore.
 */
export function validateContactSubmission(
  payload: unknown,
): ContactSubmissionValidation {
  if (!isRecord(payload)) {
    return {
      ok: false,
      reason: "invalid_payload",
      fieldErrors: {
        name: "required",
        email: "required",
        topic: "required",
        message: "required",
      },
    };
  }

  const honeypot = payload.website;
  if (
    honeypot !== undefined &&
    honeypot !== null &&
    (typeof honeypot !== "string" || honeypot.trim().length > 0)
  ) {
    return { ok: false, reason: "spam" };
  }

  const fieldErrors: ContactFieldErrors = {};
  const name = readTextField(
    payload,
    "name",
    true,
    CONTACT_FIELD_LIMITS.name,
    fieldErrors,
  );
  const email = readTextField(
    payload,
    "email",
    true,
    CONTACT_FIELD_LIMITS.email,
    fieldErrors,
  );
  const phone = readTextField(
    payload,
    "phone",
    false,
    CONTACT_FIELD_LIMITS.phone,
    fieldErrors,
  );
  const organization = readTextField(
    payload,
    "organization",
    false,
    CONTACT_FIELD_LIMITS.organization,
    fieldErrors,
  );
  const topic = readTextField(
    payload,
    "topic",
    true,
    CONTACT_FIELD_LIMITS.topic,
    fieldErrors,
  );
  const message = readTextField(
    payload,
    "message",
    true,
    CONTACT_FIELD_LIMITS.message,
    fieldErrors,
  );

  if (email && !isValidEmail(email)) {
    fieldErrors.email = "invalid_email";
  }

  if (message && message.length < CONTACT_MESSAGE_MIN_LENGTH) {
    fieldErrors.message = "too_short";
  }

  const validatedTopic = topic && isContactTopic(topic) ? topic : undefined;
  if (topic && !validatedTopic) {
    fieldErrors.topic = "invalid_option";
  }

  if (
    Object.keys(fieldErrors).length > 0 ||
    !name ||
    !email ||
    !validatedTopic ||
    !message
  ) {
    return { ok: false, reason: "invalid_payload", fieldErrors };
  }

  return {
    ok: true,
    value: {
      name,
      email: email.toLocaleLowerCase("en-US"),
      phone: phone ?? null,
      organization: organization ?? null,
      topic: validatedTopic,
      message,
    },
  };
}
