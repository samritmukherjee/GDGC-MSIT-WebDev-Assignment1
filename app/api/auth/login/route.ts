import { NextResponse } from "next/server";
import { readJsonBody, serverErrorResponse } from "@/lib/api";
import { issueSessionResponse, verifyPassword } from "@/lib/auth";
import { findMemberForAuth } from "@/lib/members";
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
        const member = await findMemberForAuth(validated.data.email);
        const passwordValid = member
            ? await verifyPassword(validated.data.password, member.passwordHash)
            : false;

        if (!member || !passwordValid)
         {
            return NextResponse.json(
                { error: "Invalid college email or password." },
                { status: 401 }
            );
         }

        const user = {
            id: member.id,
            name: member.name,
            email: member.email,
            role: "member" as const,
        };

        return await issueSessionResponse(user, { user }, 200);
     }
    catch (err)
     {
        return serverErrorResponse("POST /api/auth/login", err);
     }
 }
