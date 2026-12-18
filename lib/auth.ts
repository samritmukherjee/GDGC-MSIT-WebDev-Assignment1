import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDatabase, stripSurroundingQuotes } from "@/lib/mongodb";
import type { AuthenticatedUser, UserRole } from "@/types/admin";

export const SESSION_COOKIE_NAME = "gdgc_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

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
  expiresAt: Date;
}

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

function verifyTokenSignature(token: string): SignedSessionPayload | null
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
            typeof parsed.exp !== "number" ||
            parsed.exp <= Date.now()
        )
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

export async function issueSessionResponse(
  user: AuthenticatedUser,
  body: Record<string, unknown>,
  status = 200
): Promise<NextResponse>
 {
    const db = await getDatabase();
    const sessionId = crypto.randomUUID();
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + SESSION_TTL_SECONDS * 1000);

    const sessionDoc: SessionDocument = {
        sessionId,
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt,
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
    response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: SESSION_TTL_SECONDS,
    });

    return response;
 }

export function clearSessionCookie(response: NextResponse): void
 {
    response.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
    });
 }

export async function getServerSession(): Promise<AuthenticatedUser | null>
 {
    let hasCookie = false;
    let signatureValid = false;

    try
     {
        const token = cookies().get(SESSION_COOKIE_NAME)?.value;
        hasCookie = Boolean(token);
        if (!token)
         {
            return null;
         }

        const payload = verifyTokenSignature(token);
        signatureValid = Boolean(payload);
        if (!payload)
         {
            console.warn("[session] signature check failed", {
                hasCookie: true,
                signatureValid: false,
            });
            return null;
         }

        const db = await getDatabase();
        const active = await db.collection<SessionDocument>("sessions").findOne({
            sessionId: payload.sid,
            expiresAt: { $gt: new Date() },
        });

        if (!active)
         {
            console.warn("[session] database lookup missed", {
                hasCookie: true,
                signatureValid: true,
                sessionRecordFound: false,
            });
            return null;
         }

        return {
            id: active.userId,
            name: active.name,
            email: active.email,
            role: active.role,
        };
     }
    catch (err)
     {
        console.error("[session] verification error", {
            hasCookie,
            signatureValid,
            message: err instanceof Error ? err.message : "Unknown session error",
        });
        return null;
     }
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
