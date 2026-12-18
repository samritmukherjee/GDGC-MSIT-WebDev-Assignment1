import { NextResponse } from "next/server";
import { MEMBER_TABLE_COLUMNS } from "@/data/admin";
import { requireAdminApi, serverErrorResponse } from "@/lib/api";
import { listMembers } from "@/lib/members";
import { escapeCsvCell } from "@/lib/validation";
import type { MemberSortKey } from "@/types/admin";

export const dynamic = "force-dynamic";

const VALID_SORT_KEYS = new Set<MemberSortKey>([
  "name",
  "email",
  "enroll",
  "year",
  "branch",
  "domain",
  "ts",
]);

export async function GET(request: Request)
 {
    const guard = await requireAdminApi();
    if (!guard.ok)
     {
        return guard.response;
     }

    const { searchParams } = new URL(request.url);
    const rawSort = searchParams.get("sort") as MemberSortKey | null;
    const sort: MemberSortKey = rawSort && VALID_SORT_KEYS.has(rawSort) ? rawSort : "ts";
    const dir = searchParams.get("dir") === "asc" ? "asc" : "desc";

    try
     {
        const members = await listMembers({
            search: searchParams.get("q") ?? undefined,
            domain: searchParams.get("domain") ?? undefined,
            branch: searchParams.get("branch") ?? undefined,
            year: searchParams.get("year") ?? undefined,
            sort,
            dir,
        });

        if (searchParams.get("format") === "csv")
         {
            const header = MEMBER_TABLE_COLUMNS.map((col) => escapeCsvCell(col[1])).join(",");
            const rows = members.map((member) =>
                [
                    member.name,
                    member.email,
                    member.enroll,
                    member.year,
                    member.branch,
                    member.domain,
                    member.joined,
                ]
                    .map((cell) => escapeCsvCell(cell))
                    .join(",")
            );
            const csv = [header, ...rows].join("\n");

            return new NextResponse(csv, {
                status: 200,
                headers: {
                    "Content-Type": "text/csv; charset=utf-8",
                    "Content-Disposition": 'attachment; filename="gdgc-msit-members.csv"',
                    "Cache-Control": "no-store",
                },
            });
         }

        return NextResponse.json({ members, total: members.length }, { status: 200 });
     }
    catch (err)
     {
        return serverErrorResponse("GET /api/admin/members", err);
     }
 }
