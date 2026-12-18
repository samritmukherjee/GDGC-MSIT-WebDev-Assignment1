import type { ReactNode } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getAdminSessionStatus } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/members";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GDGC MSIT — Admin Dashboard",
  description: "Organizer overview and member management console for GDGC MSIT.",
};

export default async function AdminLayout({ children }: { children: ReactNode })
 {
    const status = await getAdminSessionStatus();
    if (!status.active)
     {
        if (status.reason === "inactivity")
         {
            redirect("/?auth=admin&reason=inactivity");
         }

        redirect("/");
     }

    let memberCount: number | undefined;
    try
     {
        const stats = await getAdminDashboardStats();
        memberCount = stats.totalMembers;
     }
    catch
     {
        memberCount = undefined;
     }

    return (
        <AdminShell
            adminEmail={status.user.email}
            initialRemainingMs={status.remainingMs}
            memberCount={memberCount}
        >
            {children}
        </AdminShell>
    );
 }
