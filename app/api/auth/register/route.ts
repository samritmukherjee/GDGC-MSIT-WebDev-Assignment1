import { NextResponse } from "next/server";
import { readJsonBody, serverErrorResponse } from "@/lib/api";
import { issueSessionResponse } from "@/lib/auth";
import { createMember } from "@/lib/members";
import { validateRegistrationInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request)
 {
    const body = await readJsonBody(request);
    if (!body)
     {
        return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
     }

    const validated = validateRegistrationInput(body);
    if (!validated.ok)
     {
        return NextResponse.json({ error: validated.error }, { status: 400 });
     }

    try
     {
        const created = await createMember(validated.data);
        if (!created.ok)
         {
            return NextResponse.json({ error: created.error }, { status: created.status });
         }

        const user = {
            id: created.member.id,
            name: created.member.name,
            email: created.member.email,
            role: "member" as const,
        };

        return await issueSessionResponse(user, { user, member: created.member }, 201);
     }
    catch (err)
     {
        return serverErrorResponse("POST /api/auth/register", err);
     }
 }
