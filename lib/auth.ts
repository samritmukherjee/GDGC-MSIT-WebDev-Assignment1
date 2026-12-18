import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDatabase, stripSurroundingQuotes } from "@/lib/mongodb";
import type { AuthenticatedUser, UserRole } from "@/types/admin";

export const SESSION_COOKIE_NAME = "gdgc_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
export const ADMIN_INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;
export const ADMIN_WARNING_LEAD_MS = 60 * 1000;
const ADMIN_SESSION_TTL_SECONDS = Math.floor(ADMIN_INACTIVITY_TIMEOUT_MS / 1000);

interface SignedSessionPayload {
  sid: string;
  sub: string;
  name: string;
  email: string;
  role: UserRole;
  exp: number;
}

interface SessionDocument {
  sessionId: string;
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  lastActivityAt?: Date;
  expiresAt: Date;
}

export interface ServerSessionOptions {
  touchAdminActivity?: boolean;
}

export type AdminSessionStatusResult =
  | {
      active: true;
      user: AuthenticatedUser;
      expiresAtMs: number;
      remainingMs: number;
    }
  | {
      active: false;
      reason: "inactivity" | "unauthenticated";
    };

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$.{53}$/;

function normalizeBcryptHash(raw: string | undefined): {
  hash: string;
  hadEscapedDollars: boolean;
}
 {
    const unquoted = stripSurroundingQuotes(raw);
    const hadEscapedDollars = unquoted.includes("\\$");
    const hash = unquoted.replace(/\\\$/g, "$").trim();

    return { hash, hadEscapedDollars };
 }

function getAuthSecret(): string
 {
    const secret = stripSurroundingQuotes(process.env.AUTH_SECRET);
    if (!secret || secret.length < 16)
     {
        throw new Error("AUTH_SECRET environment variable must be at least 16 characters.");
     }

    return secret;
 }

export async function hashPassword(plainText: string): Promise<string>
 {
    return bcrypt.hash(plainText, 12);
 }

export async function verifyPassword(plainText: string, hash: string): Promise<boolean>
 {
    if (!plainText || !hash)
     {
        return false;
     }

    return bcrypt.compare(plainText, hash);
 }

function signPayload(payload: SignedSessionPayload): string
 {
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const sig = crypto
        .createHmac("sha256", getAuthSecret())
        .update(encoded)
        .digest("base64url");

    return `${encoded}.${sig}`;
 }

function verifyTokenSignature(
  token: string,
  allowExpired = false
): SignedSessionPayload | null
 {
    const parts = token.split(".");
    if (parts.length !== 2)
     {
        return null;
     }

    const [encoded, providedSig] = parts;
    if (!encoded || !providedSig)
     {
        return null;
     }

    const expectedSig = crypto
        .createHmac("sha256", getAuthSecret())
        .update(encoded)
        .digest("base64url");

    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (providedBuf.length !== expectedBuf.length)
     {
        return null;
     }
    if (!crypto.timingSafeEqual(providedBuf, expectedBuf))
     {
        return null;
     }

    try
     {
        const parsed = JSON.parse(
            Buffer.from(encoded, "base64url").toString("utf8")
        ) as SignedSessionPayload;

        const invalidRole = parsed.role !== "member" && parsed.role !== "admin";
        if (
            !parsed.sid ||
            !parsed.sub ||
            !parsed.email ||
            invalidRole ||
            typeof parsed.exp !== "number"
        )
         {
            return null;
         }

        if (!allowExpired && parsed.exp <= Date.now())
         {
            return null;
         }

        return parsed;
     }
    catch
     {
        return null;
     }
 }

function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAgeSeconds: number
): void
 {
    response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: maxAgeSeconds,
    });
 }

export async function issueSessionResponse(
  user: AuthenticatedUser,
  body: Record<string, unknown>,
  status = 200
): Promise<NextResponse>
 {
    const db = await getDatabase();
    const sessionId = crypto.randomUUID();
    const createdAt = new Date();
    const ttlSeconds = user.role === "admin"
        ? ADMIN_SESSION_TTL_SECONDS
        : SESSION_TTL_SECONDS;
    const ttlMs = ttlSeconds * 1000;
    const expiresAt = new Date(createdAt.getTime() + ttlMs);

    const sessionDoc: SessionDocument = {
        sessionId,
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt,
        lastActivityAt: createdAt,
        expiresAt,
    };

    await db.collection<SessionDocument>("sessions").insertOne(sessionDoc);

    const token = signPayload({
        sid: sessionId,
        sub: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        exp: expiresAt.getTime(),
    });

    const response = NextResponse.json(body, { status });
    setSessionCookie(response, token, ttlSeconds);

    return response;
 }

export function clearSessionCookie(response: NextResponse): void
 {
    setSessionCookie(response, "", 0);
 }

async function loadActiveSessionRecord(
  options: ServerSessionOptions = {}
): Promise<
  | { ok: true; user: AuthenticatedUser; expiresAtMs: number }
  | { ok: false; reason: "inactivity" | "unauthenticated" }
>
 {
    let hasCookie = false;
    let signatureValid = false;

    try
     {
        const token = cookies().get(SESSION_COOKIE_NAME)?.value;
        hasCookie = Boolean(token);
        if (!token)
         {
            return { ok: false, reason: "unauthenticated" };
         }

        const payload = verifyTokenSignature(token);
        signatureValid = Boolean(payload);
        if (!payload)
         {
            const expiredPayload = verifyTokenSignature(token, true);
            const reason = expiredPayload?.role === "admin"
                ? "inactivity"
                : "unauthenticated";

            console.warn("[session] signature check failed", {
                hasCookie: true,
                signatureValid: false,
                expiredAdminToken: expiredPayload?.role === "admin",
            });
            return { ok: false, reason };
         }

        const now = new Date();
        const db = await getDatabase();
        const sessions = db.collection<SessionDocument>("sessions");
        const active = await sessions.findOne({
            sessionId: payload.sid,
            expiresAt: { $gt: now },
        });

        if (!active)
         {
            console.warn("[session] database lookup missed", {
                hasCookie: true,
                signatureValid: true,
                sessionRecordFound: false,
            });
            return {
                ok: false,
                reason: payload.role === "admin" ? "inactivity" : "unauthenticated",
            };
         }

        if (active.role === "admin")
         {
            const lastActiveAt = active.lastActivityAt ?? active.createdAt;
            const inactivityElapsedMs = now.getTime() - lastActiveAt.getTime();
            if (inactivityElapsedMs > ADMIN_INACTIVITY_TIMEOUT_MS)
             {
                await sessions.deleteOne({ sessionId: payload.sid });
                return { ok: false, reason: "inactivity" };
             }

            if (options.touchAdminActivity)
             {
                const cutoff = new Date(now.getTime() - ADMIN_INACTIVITY_TIMEOUT_MS);
                const nextExpiry = new Date(now.getTime() + ADMIN_INACTIVITY_TIMEOUT_MS);
                const updated = await sessions.findOneAndUpdate(
                    {
                        sessionId: payload.sid,
                        role: "admin",
                        expiresAt: { $gt: now },
                        $or: [
                            { lastActivityAt: { $gt: cutoff } },
                            {
                                lastActivityAt: { $exists: false },
                                createdAt: { $gt: cutoff },
                            },
                        ],
                    },
                    {
                        $set: {
                            lastActivityAt: now,
                            expiresAt: nextExpiry,
                        },
                    },
                    { returnDocument: "after" }
                );

                if (!updated)
                 {
                    return { ok: false, reason: "inactivity" };
                 }

                return {
                    ok: true,
                    user: {
                        id: updated.userId,
                        name: updated.name,
                        email: updated.email,
                        role: updated.role,
                    },
                    expiresAtMs: updated.expiresAt.getTime(),
                };
             }
         }

        return {
            ok: true,
            user: {
                id: active.userId,
                name: active.name,
                email: active.email,
                role: active.role,
            },
            expiresAtMs: active.expiresAt.getTime(),
        };
     }
    catch (err)
     {
        console.error("[session] verification error", {
            hasCookie,
            signatureValid,
            message: err instanceof Error ? err.message : "Unknown session error",
        });
        return { ok: false, reason: "unauthenticated" };
     }
 }

export async function getServerSession(
  options: ServerSessionOptions = {}
): Promise<AuthenticatedUser | null>
 {
    const result = await loadActiveSessionRecord(options);
    if (!result.ok)
     {
        return null;
     }

    return result.user;
 }

export async function getAdminSessionStatus(): Promise<AdminSessionStatusResult>
 {
    const result = await loadActiveSessionRecord({ touchAdminActivity: false });
    if (!result.ok)
     {
        return { active: false, reason: result.reason };
     }

    if (result.user.role !== "admin")
     {
        return { active: false, reason: "unauthenticated" };
     }

    const remainingMs = Math.max(0, result.expiresAtMs - Date.now());
    return {
        active: true,
        user: result.user,
        expiresAtMs: result.expiresAtMs,
        remainingMs,
    };
 }

export async function wasExpiredAdminSession(): Promise<boolean>
 {
    try
     {
        const token = cookies().get(SESSION_COOKIE_NAME)?.value;
        if (!token)
         {
            return false;
         }

        const payload = verifyTokenSignature(token, true);
        if (!payload || payload.role !== "admin")
         {
            return false;
         }

        if (payload.exp <= Date.now())
         {
            return true;
         }

        const now = new Date();
        const db = await getDatabase();
        const doc = await db.collection<SessionDocument>("sessions").findOne({
            sessionId: payload.sid,
            role: "admin",
        });
        if (!doc)
         {
            return true;
         }

        const lastActiveAt = doc.lastActivityAt ?? doc.createdAt;
        const inactiveTooLong =
            now.getTime() - lastActiveAt.getTime() > ADMIN_INACTIVITY_TIMEOUT_MS;
        return doc.expiresAt.getTime() <= now.getTime() || inactiveTooLong;
     }
    catch
     {
        return false;
     }
 }

export async function refreshAdminSessionResponse(): Promise<NextResponse>
 {
    const token = cookies().get(SESSION_COOKIE_NAME)?.value;
    if (!token)
     {
        const response = NextResponse.json(
            {
                ok: false,
                reason: "inactivity",
                error: "You have been logged out due to inactivity. Please log in again.",
            },
            { status: 401 }
        );
        clearSessionCookie(response);
        return response;
     }

    const payload = verifyTokenSignature(token);
    if (!payload || payload.role !== "admin")
     {
        const expiredPayload = verifyTokenSignature(token, true);
        const reason = expiredPayload?.role === "admin"
            ? "inactivity"
            : "unauthenticated";
        const response = NextResponse.json(
            {
                ok: false,
                reason,
                error: "You have been logged out due to inactivity. Please log in again.",
            },
            { status: 401 }
        );
        clearSessionCookie(response);
        return response;
     }

    const now = new Date();
    const cutoff = new Date(now.getTime() - ADMIN_INACTIVITY_TIMEOUT_MS);
    const nextExpiry = new Date(now.getTime() + ADMIN_INACTIVITY_TIMEOUT_MS);

    const db = await getDatabase();
    const sessions = db.collection<SessionDocument>("sessions");
    const updated = await sessions.findOneAndUpdate(
        {
            sessionId: payload.sid,
            role: "admin",
            expiresAt: { $gt: now },
            $or: [
                { lastActivityAt: { $gt: cutoff } },
                {
                    lastActivityAt: { $exists: false },
                    createdAt: { $gt: cutoff },
                },
            ],
        },
        {
            $set: {
                lastActivityAt: now,
                expiresAt: nextExpiry,
            },
        },
        { returnDocument: "after" }
    );

    if (!updated)
     {
        await sessions.deleteOne({ sessionId: payload.sid });
        const response = NextResponse.json(
            {
                ok: false,
                reason: "inactivity",
                error: "You have been logged out due to inactivity. Please log in again.",
            },
            { status: 401 }
        );
        clearSessionCookie(response);
        return response;
     }

    const nextToken = signPayload({
        sid: updated.sessionId,
        sub: updated.userId,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        exp: nextExpiry.getTime(),
    });

    const response = NextResponse.json(
        {
            ok: true,
            expiresAt: nextExpiry.getTime(),
            remainingMs: ADMIN_INACTIVITY_TIMEOUT_MS,
        },
        { status: 200 }
    );
    setSessionCookie(response, nextToken, ADMIN_SESSION_TTL_SECONDS);

    return response;
 }

export async function revokeCurrentSession(): Promise<void>
 {
    try
     {
        const token = cookies().get(SESSION_COOKIE_NAME)?.value;
        if (!token)
         {
            return;
         }

        const payload = verifyTokenSignature(token);
        if (!payload)
         {
            return;
         }

        const db = await getDatabase();
        await db.collection("sessions").deleteOne({ sessionId: payload.sid });
     }
    catch
     {
     }
 }

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ ok: true; user: AuthenticatedUser } | { ok: false; status: number; error: string }>
 {
    const configuredEmail = stripSurroundingQuotes(process.env.ADMIN_EMAIL).toLowerCase();
    const { hash: configuredHash, hadEscapedDollars } = normalizeBcryptHash(
        process.env.ADMIN_PASSWORD_HASH
    );
    const envPresent = Boolean(configuredEmail && configuredHash);

    if (!envPresent)
     {
        console.warn("[admin-login] config check", {
            envPresent: false,
            hasAdminEmail: Boolean(configuredEmail),
            hasAdminPasswordHash: Boolean(configuredHash),
        });
        return {
            ok: false,
            status: 500,
            error: "Administrator authentication is not configured on this server.",
        };
     }

    const hashFormatValid = BCRYPT_HASH_PATTERN.test(configuredHash);
    if (!hashFormatValid)
     {
        console.error("[admin-login] hash format check failed", {
            envPresent: true,
            hashFormatValid: false,
            hadEscapedDollars,
        });
        return {
            ok: false,
            status: 500,
            error: "Administrator authentication configuration is invalid.",
        };
     }

    const emailMatched = email.trim().toLowerCase() === configuredEmail;
    const passwordMatched = emailMatched
        ? await verifyPassword(password, configuredHash)
        : false;

    console.info("[admin-login] verification stage", {
        envPresent: true,
        hashFormatValid: true,
        hadEscapedDollars,
        emailMatched,
        passwordMatched,
    });

    if (!emailMatched || !passwordMatched)
     {
        return {
            ok: false,
            status: 401,
            error: "Invalid administrator email or password.",
        };
     }

    return {
        ok: true,
        user: {
            id: "admin",
            name: "GDGC MSIT Organizer",
            email: configuredEmail,
            role: "admin",
        },
    };
 }
