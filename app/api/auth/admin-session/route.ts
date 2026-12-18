import { NextResponse } from "next/server";
import { serverErrorResponse } from "@/lib/api";
import {
  clearSessionCookie,
  getAdminSessionStatus,
  refreshAdminSessionResponse,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET()
 {
    try
     {
        const status = await getAdminSessionStatus();
        if (!status.active)
         {
            const response = NextResponse.json(
                { active: false, reason: status.reason },
                { status: 401 }
            );
            if (status.reason === "inactivity")
             {
                clearSessionCookie(response);
             }

            return response;
         }

        return NextResponse.json(
            {
                active: true,
                expiresAt: status.expiresAtMs,
                remainingMs: status.remainingMs,
            },
            { status: 200 }
        );
     }
    catch (err)
     {
        return serverErrorResponse("GET /api/auth/admin-session", err);
     }
 }

export async function POST()
 {
    try
     {
        return await refreshAdminSessionResponse();
     }
    catch (err)
     {
        return serverErrorResponse("POST /api/auth/admin-session", err);
     }
 }
