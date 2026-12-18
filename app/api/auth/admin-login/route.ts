import { NextResponse } from "next/server";
import { readJsonBody, serverErrorResponse } from "@/lib/api";
import { issueSessionResponse, verifyAdminCredentials } from "@/lib/auth";
import { validateLoginInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request)
 {
    const body = await readJsonBody(request);
    if (!body)
     {
        return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
     }

    const validated = validateLoginInput(body);
    if (!validated.ok)
     {
        return NextResponse.json({ error: validated.error }, { status: 400 });
     }

    try
     {
        const result = await verifyAdminCredentials(
            validated.data.email,
            validated.data.password
        );
        if (!result.ok)
         {
            return NextResponse.json({ error: result.error }, { status: result.status });
         }

        const response = await issueSessionResponse(result.user, { user: result.user }, 200);
        console.info("[admin-login] session stage", {
            sessionCreated: true,
            cookieSet: true,
        });

        return response;
     }
    catch (err)
     {
        return serverErrorResponse("POST /api/auth/admin-login", err);
     }
 }
