import { NextResponse } from "next/server";
import { requireAdminApi, serverErrorResponse } from "@/lib/api";
import { getAdminDashboardStats } from "@/lib/members";

export const dynamic = "force-dynamic";

export async function GET()
 {
    const guard = await requireAdminApi();
    if (!guard.ok)
     {
        return guard.response;
     }

    try
     {
        const stats = await getAdminDashboardStats();

        return NextResponse.json(stats, { status: 200 });
     }
    catch (err)
     {
        return serverErrorResponse("GET /api/admin/stats", err);
     }
 }
