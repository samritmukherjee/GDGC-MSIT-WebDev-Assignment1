import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  getServerSession,
  wasExpiredAdminSession,
} from "@/lib/auth";
import type { AuthenticatedUser } from "@/types/admin";

export async function readJsonBody(
  request: Request
): Promise<Record<string, unknown> | null>
 {
    try
     {
        const parsed: unknown = await request.json();
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
         {
            return null;
         }

        return parsed as Record<string, unknown>;
     }
    catch
     {
        return null;
     }
 }

export async function requireAdminApi(): Promise<
  { ok: true; session: AuthenticatedUser } | { ok: false; response: NextResponse }
>
 {
    const session = await getServerSession({ touchAdminActivity: true });
    if (!session)
     {
        const expired = await wasExpiredAdminSession();
        const response = NextResponse.json(
            expired
                ? {
                    error: "You have been logged out due to inactivity. Please log in again.",
                    reason: "inactivity",
                }
                : { error: "Authentication required." },
            { status: 401 }
        );
        if (expired)
         {
            clearSessionCookie(response);
         }

        return { ok: false, response };
     }
    if (session.role !== "admin")
     {
        return {
            ok: false,
            response: NextResponse.json({ error: "Administrator privileges required." }, { status: 403 }),
        };
     }

    return { ok: true, session };
 }

export function serverErrorResponse(context: string, err: unknown): NextResponse
 {
    console.error(`[GDGC MSIT API] ${context}:`, err instanceof Error ? err.message : "Unknown error");

    return NextResponse.json(
        { error: "Database or server service is currently unavailable. Please try again." },
        { status: 500 }
    );
 }
