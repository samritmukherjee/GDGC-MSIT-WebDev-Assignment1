import { DOMAINS } from "@/data/chapter";
import type { BranchCode, YearLevel } from "@/types/admin";

export const YEAR_OPTIONS: readonly YearLevel[] = ["1st", "2nd", "3rd", "4th"];
export const BRANCH_OPTIONS: readonly BranchCode[] = ["CSE", "IT", "ECE", "EE"];
export const ALLOWED_DOMAINS: readonly string[] = DOMAINS.map((item) => item.t);

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
const ENROLL_PATTERN = /^[A-Z0-9][A-Z0-9/-]{3,23}$/;

export interface ValidatedRegistration {
  name: string;
  email: string;
  enroll: string;
  year: YearLevel;
  branch: BranchCode;
  domain: string;
  password: string;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function normalizeEmail(raw: unknown): string
 {
    if (typeof raw !== "string")
     {
        return "";
     }

    return raw.trim().toLowerCase();
 }

export function normalizeEnroll(raw: unknown): string
 {
    if (typeof raw !== "string")
     {
        return "";
     }

    return raw.trim().toUpperCase();
 }

export function validateRegistrationInput(
  body: Record<string, unknown>
): ValidationResult<ValidatedRegistration>
 {
    const name = typeof body.name === "string"
        ? body.name.trim().replace(/\s+/g, " ")
        : "";
    const email = normalizeEmail(body.email);
    const enroll = normalizeEnroll(body.enroll);
    const year = typeof body.year === "string"
        ? (body.year.trim() as YearLevel)
        : ("" as YearLevel);
    const branch = typeof body.branch === "string"
        ? (body.branch.trim().toUpperCase() as BranchCode)
        : ("" as BranchCode);
    const domain = typeof body.domain === "string" ? body.domain.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (name.length < 2 || name.length > 80)
     {
        return { ok: false, error: "Full name must be between 2 and 80 characters." };
     }
    if (!EMAIL_PATTERN.test(email) || email.length > 160)
     {
        return { ok: false, error: "Please enter a valid college email address." };
     }
    if (!ENROLL_PATTERN.test(enroll))
     {
        return {
            ok: false,
            error: "Enrollment number must be 4–24 characters using letters, digits, '-' or '/'.",
        };
     }
    if (!YEAR_OPTIONS.includes(year))
     {
        return { ok: false, error: "Please select a valid academic year." };
     }
    if (!BRANCH_OPTIONS.includes(branch))
     {
        return { ok: false, error: "Please select a valid department branch (CSE, IT, ECE, EE)." };
     }
    if (!ALLOWED_DOMAINS.includes(domain))
     {
        return { ok: false, error: "Please select a valid chapter domain." };
     }
    if (password.length < 6 || password.length > 128)
     {
        return { ok: false, error: "Password must be between 6 and 128 characters." };
     }

    return {
        ok: true,
        data: { name, email, enroll, year, branch, domain, password },
    };
 }

export function validateLoginInput(
  body: Record<string, unknown>
): ValidationResult<{ email: string; password: string }>
 {
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";

    if (!EMAIL_PATTERN.test(email) || password.length === 0 || password.length > 128)
     {
        return { ok: false, error: "Please enter a valid email address and password." };
     }

    return { ok: true, data: { email, password } };
 }

export function escapeCsvCell(value: unknown): string
 {
    const str = String(value ?? "");
    // Prefix formula triggers so spreadsheets treat exported cells strictly as plain text.
    const safeText = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;

    if (/[",\n\r]/.test(safeText))
     {
        return `"${safeText.replace(/"/g, '""')}"`;
     }

    return safeText;
 }

export function escapeRegExp(value: string): string
 {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
 }
