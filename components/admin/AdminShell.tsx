"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import AdminSessionGuard, {
  broadcastAdminLogout,
} from "@/components/admin/AdminSessionGuard";
import { GdgcChevrons, Logo } from "@/components/layout/BrandLogo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { getAdminNavGroups } from "@/data/admin";
import type { AdminNavIcon } from "@/types/admin";

interface AdminShellProps {
  children: ReactNode;
  adminEmail: string;
  initialRemainingMs: number;
  memberCount?: number;
}

function NavIcon({ icon }: { icon: AdminNavIcon })
 {
    if (icon === "members")
     {
        return <Users size={17} strokeWidth={1.9} aria-hidden="true" />;
     }

    return <LayoutDashboard size={17} strokeWidth={1.9} aria-hidden="true" />;
 }

export default function AdminShell({
  children,
  adminEmail,
  initialRemainingMs,
  memberCount,
}: AdminShellProps)
 {
    const router = useRouter();
    const pathname = usePathname();
    const [todayLabel, setTodayLabel] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() =>
     {
        try
         {
            const formatted = new Date().toLocaleDateString("en-IN", {
                timeZone: "Asia/Kolkata",
                weekday: "short",
                day: "numeric",
                month: "short",
            });
            setTodayLabel(formatted);
         }
        catch
         {
            setTodayLabel("");
         }
     }, []);

    async function handleLogout()
     {
        if (loggingOut)
         {
            return;
         }

        setLoggingOut(true);
        broadcastAdminLogout("manual");
        try
         {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin",
            });
         }
        finally
         {
            router.replace("/");
            router.refresh();
         }
     }

    function isRouteActive(href: string): boolean
     {
        if (href === "/admin")
         {
            return pathname === "/admin";
         }

        return pathname === href || pathname.startsWith(`${href}/`);
     }

    const activeTitle = pathname.startsWith("/admin/members")
        ? "Members Directory"
        : "Dashboard";

    const navGroups = getAdminNavGroups(memberCount);
    const flatItems = navGroups.flatMap((group) => group.items);

    return (
        <div className="admin-shell">
            <aside className="admin-sidebar" aria-label="Admin sidebar navigation">
                <div className="admin-side-header">
                    <Link
                        href="/admin"
                        className="admin-side-brand-row"
                        aria-label="GDGC MSIT Admin Dashboard"
                    >
                        <div className="admin-brand-emblem">
                            <GdgcChevrons size={26} outline className="gdgc-mark" />
                        </div>
                        <div className="admin-side-brand-text">
                            <strong>
                                GDGC <i>MSIT</i>
                            </strong>
                            <span>Meghnad Saha Institute</span>
                        </div>
                    </Link>

                    <div className="admin-session-pill" title={adminEmail}>
                        <div className="admin-session-id">
                            <UserCheck size={15} strokeWidth={2} aria-hidden="true" />
                            <span>Organizer Session</span>
                        </div>
                        <span className="admin-session-badge">Active</span>
                    </div>
                </div>

                <nav className="admin-side-nav">
                    {navGroups.map((group, idx) =>
                     {
                        const groupClass = `admin-nav-group ${idx > 0 ? "has-divider" : ""}`;

                        return (
                            <div key={group.heading} className={groupClass}>
                                <div className="admin-nav-heading">{group.heading}</div>
                                <div className="admin-nav-items">
                                    {group.items.map((item) =>
                                     {
                                        const active = isRouteActive(item.href);

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={`admin-nav-link ${active ? "active" : ""}`}
                                                aria-current={active ? "page" : undefined}
                                            >
                                                <NavIcon icon={item.icon} />
                                                <span>{item.label}</span>
                                                {typeof item.badge === "number" ? (
                                                    <small className="admin-nav-badge">{item.badge}</small>
                                                ) : null}
                                            </Link>
                                        );
                                     })}
                                </div>
                            </div>
                        );
                     })}
                </nav>

                <div className="admin-side-foot">
                    <button
                        type="button"
                        className="admin-logout-btn admin-logout-side"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        <LogOut size={15} strokeWidth={2} aria-hidden="true" />
                        <span>{loggingOut ? "Logging out…" : "Logout"}</span>
                    </button>
                    <div className="admin-side-sec">
                        <ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" />
                        <span>{adminEmail}</span>
                    </div>
                </div>
            </aside>

            <div className="admin-workspace">
                <header className="admin-topbar">
                    <div className="admin-top-left">
                        <div className="admin-top-mobile-brand">
                            <Link
                                href="/admin"
                                className="admin-brand-link"
                                aria-label="GDGC MSIT Admin Dashboard"
                            >
                                <Logo />
                            </Link>
                            <span className="admin-top-badge">Admin</span>
                        </div>

                        <div className="admin-breadcrumb" aria-label="Breadcrumb">
                            <Link href="/admin" className="admin-crumb-root">
                                Console
                            </Link>
                            <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                            <span className="admin-crumb-current">{activeTitle}</span>
                        </div>
                    </div>

                    <div className="admin-top-right">
                        {todayLabel ? (
                            <div className="admin-date-pill" aria-label="Current date">
                                <Calendar size={14} strokeWidth={2} aria-hidden="true" />
                                <span>{todayLabel}</span>
                            </div>
                        ) : null}
                        <ThemeToggle variant="admin" />
                        <button
                            type="button"
                            className="admin-logout-btn"
                            onClick={handleLogout}
                            disabled={loggingOut}
                        >
                            <LogOut size={15} strokeWidth={2} aria-hidden="true" />
                            <span>{loggingOut ? "Logging out…" : "Logout"}</span>
                        </button>
                    </div>
                </header>

                <nav className="admin-mobile-nav" aria-label="Admin section navigation">
                    {flatItems.map((item) =>
                     {
                        const active = isRouteActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`admin-mob-link ${active ? "active" : ""}`}
                                aria-current={active ? "page" : undefined}
                            >
                                <NavIcon icon={item.icon} />
                                <span>{item.label}</span>
                                {typeof item.badge === "number" ? (
                                    <small className="admin-nav-badge">{item.badge}</small>
                                ) : null}
                            </Link>
                        );
                     })}
                </nav>

                <main className="admin-main">{children}</main>
            </div>

            <AdminSessionGuard initialRemainingMs={initialRemainingMs} />
        </div>
    );
 }
