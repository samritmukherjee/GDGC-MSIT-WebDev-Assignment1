"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Clock,
  GitBranch,
  GraduationCap,
  RefreshCw,
  Users,
} from "lucide-react";
import {
  notifyAdminRequestEnd,
  notifyAdminRequestStart,
  notifyAdminSessionExpired,
} from "@/components/admin/AdminSessionGuard";
import { ADMIN_DOMAIN_PALETTE, getDomainColor, getDomainTint } from "@/data/admin";
import { BRANCH_OPTIONS } from "@/lib/validation";
import type { AdminStatsSummary } from "@/types/admin";

type StatTone = "primary" | "success" | "warning" | "info";

interface AdminStatCardProps {
  title: string;
  value: number;
  subtext: string;
  badge: string;
  tone: StatTone;
  icon: ReactNode;
}

function AdminStatCard({
  title,
  value,
  subtext,
  badge,
  tone,
  icon,
}: AdminStatCardProps)
 {
    return (
        <article className={`sc sc--${tone}`}>
            <div className="sc-top">
                <p className="sc-title">{title}</p>
                <div className={`sc-icon sc-icon--${tone}`}>{icon}</div>
            </div>
            <div className="sc-val-row">
                <b>{value}</b>
                <span className="sc-badge">{badge}</span>
            </div>
            <p className="sc-subtext">{subtext}</p>
        </article>
    );
 }

export default function AdminDashboardPage()
 {
    const [stats, setStats] = useState<AdminStatsSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() =>
     {
        let cancelled = false;

        async function loadStats()
         {
            setLoading(true);
            setError("");
            notifyAdminRequestStart();

            try
             {
                const response = await fetch("/api/admin/stats", {
                    credentials: "same-origin",
                    cache: "no-store",
                });
                const data = (await response.json()) as AdminStatsSummary & { error?: string };

                if (cancelled)
                 {
                    return;
                 }

                if (response.status === 401)
                 {
                    notifyAdminSessionExpired();
                    return;
                 }

                if (!response.ok)
                 {
                    setStats(null);
                    setError(data.error || "Unable to load member statistics.");
                    return;
                 }

                setStats(data);
             }
            catch
             {
                if (!cancelled)
                 {
                    setStats(null);
                    setError("Failed to connect to the database. Please try again.");
                 }
             }
            finally
             {
                notifyAdminRequestEnd();
                if (!cancelled)
                 {
                    setLoading(false);
                 }
             }
         }

        void loadStats();

        return () =>
         {
            cancelled = true;
         };
     }, [reloadTick]);

    const totalMembers = stats?.totalMembers ?? 0;
    const firstYearCount = stats?.firstYearCount ?? 0;
    const activeDomains = stats?.activeDomains ?? 0;
    const branchCount = stats?.branchCount ?? 0;
    const firstYearShare = totalMembers > 0
        ? Math.round((firstYearCount / totalMembers) * 100)
        : 0;

    const domainCounts = stats?.domainCounts ?? [];
    const maxDomainCount = Math.max(1, ...domainCounts.map((entry) => entry.count));
    const topDomain = domainCounts.reduce(
        (best, entry) => (entry.count > best.count ? entry : best),
        { label: "", count: 0 }
    );
    const branchCounts = stats?.branchCounts ?? [];
    const maxBranchCount = Math.max(1, ...branchCounts.map((entry) => entry.count));
    const yearCounts = stats?.yearCounts ?? [];
    const maxYearCount = Math.max(1, ...yearCounts.map((entry) => entry.count));
    const recentRegistrations = stats?.recentRegistrations ?? [];

    const activeBranches = branchCounts
        .filter((entry) => entry.count > 0)
        .map((entry) => entry.label);
    const activeBranchesText = activeBranches.length > 0
        ? activeBranches.join(" · ")
        : "No branches yet";

    return (
        <div className="admin-page">
            <div className="admin-page-head">
                <div>
                    <h1>GDGC MSIT — Admin Dashboard</h1>
                    <p className="asub">Live Member Management &amp; Registration Overview</p>
                </div>
            </div>

            {error ? (
                <div className="admin-error-box" role="alert">
                    <div className="admin-error-msg">
                        <AlertCircle size={18} strokeWidth={2} aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        className="admin-reset-btn"
                        onClick={() => setReloadTick((prev) => prev + 1)}
                    >
                        <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
                        <span>Retry</span>
                    </button>
                </div>
            ) : loading ? (
                <div className="admin-loading-box" aria-live="polite">
                    Loading live MongoDB member statistics…
                </div>
            ) : (
                <>
                    <div className="acards">
                        <AdminStatCard
                            title="Registered Members"
                            value={totalMembers}
                            badge={totalMembers > 0 ? "Live database" : "Empty collection"}
                            subtext="Verified students enrolled across years"
                            tone="primary"
                            icon={<Users size={17} strokeWidth={2} aria-hidden="true" />}
                        />
                        <AdminStatCard
                            title="First-Year Intake"
                            value={firstYearCount}
                            badge={`${firstYearShare}% share`}
                            subtext="Freshers onboarded into chapter"
                            tone="success"
                            icon={<GraduationCap size={17} strokeWidth={2} aria-hidden="true" />}
                        />
                        <AdminStatCard
                            title="Domains With Members"
                            value={activeDomains}
                            badge={`of ${ADMIN_DOMAIN_PALETTE.length} tracks`}
                            subtext={
                                topDomain.count > 0
                                    ? `Top: ${topDomain.label} (${topDomain.count})`
                                    : `Across ${ADMIN_DOMAIN_PALETTE.length} chapter tracks`
                            }
                            tone="warning"
                            icon={<BarChart3 size={17} strokeWidth={2} aria-hidden="true" />}
                        />
                        <AdminStatCard
                            title="Campus Branches"
                            value={branchCount}
                            badge={activeBranchesText}
                            subtext={
                                branchCount > 0
                                    ? `${branchCount} of ${BRANCH_OPTIONS.length} departments represented`
                                    : `0 of ${BRANCH_OPTIONS.length} departments represented`
                            }
                            tone="info"
                            icon={<GitBranch size={17} strokeWidth={2} aria-hidden="true" />}
                        />
                    </div>

                    <div className="admin-dash-grid">
                        <div className="admin-dash-col">
                            <section className="achart" aria-labelledby="domain-chart-heading">
                                <div className="admin-panel-head">
                                    <div className="admin-panel-title">
                                        <span className="admin-panel-icon admin-panel-icon--blue">
                                            <BarChart3 size={16} strokeWidth={2} aria-hidden="true" />
                                        </span>
                                        <h2 id="domain-chart-heading">Members by domain</h2>
                                    </div>
                                    <span className="admin-card-meta">
                                        {ADMIN_DOMAIN_PALETTE.length} tracks
                                    </span>
                                </div>

                                <div className="admin-chart-rows">
                                    {domainCounts.map(({ label: domain, count }) =>
                                     {
                                        const barStyle = {
                                            "--c": getDomainColor(domain),
                                            "--w": `${count === 0 ? 0 : (count / maxDomainCount) * 100}%`,
                                        } as CSSProperties;
                                        const share = totalMembers > 0
                                            ? Math.round((count / totalMembers) * 100)
                                            : 0;

                                        return (
                                            <div className="abar" key={domain}>
                                                <span className="abar-label">{domain}</span>
                                                <div className="abar-track">
                                                    <i style={barStyle} />
                                                </div>
                                                <span className="abar-num">
                                                    {count} <small>({share}%)</small>
                                                </span>
                                            </div>
                                        );
                                     })}
                                </div>
                            </section>

                            <section className="achart" aria-labelledby="demographics-heading">
                                <div className="admin-panel-head">
                                    <div className="admin-panel-title">
                                        <span className="admin-panel-icon admin-panel-icon--blue">
                                            <GitBranch size={16} strokeWidth={2} aria-hidden="true" />
                                        </span>
                                        <h2 id="demographics-heading">Members by branch &amp; year</h2>
                                    </div>
                                    <span className="admin-card-meta">{totalMembers} total</span>
                                </div>

                                <div className="admin-split-metrics">
                                    <div className="admin-chart-rows">
                                        {branchCounts.map(({ label, count }) =>
                                         {
                                            const barStyle = {
                                                "--c": "var(--b)",
                                                "--w": `${count === 0 ? 0 : (count / maxBranchCount) * 100}%`,
                                            } as CSSProperties;

                                            return (
                                                <div className="abar abar--compact" key={label}>
                                                    <span className="abar-label">{label}</span>
                                                    <div className="abar-track">
                                                        <i style={barStyle} />
                                                    </div>
                                                    <span className="abar-num">{count}</span>
                                                </div>
                                            );
                                         })}
                                    </div>

                                    <div className="admin-chart-rows">
                                        {yearCounts.map(({ label, count }) =>
                                         {
                                            const barStyle = {
                                                "--c": "var(--g)",
                                                "--w": `${count === 0 ? 0 : (count / maxYearCount) * 100}%`,
                                            } as CSSProperties;

                                            return (
                                                <div className="abar abar--compact" key={label}>
                                                    <span className="abar-label">{label}</span>
                                                    <div className="abar-track">
                                                        <i style={barStyle} />
                                                    </div>
                                                    <span className="abar-num">{count}</span>
                                                </div>
                                            );
                                         })}
                                    </div>
                                </div>
                            </section>
                        </div>

                        <section className="admin-recent" aria-labelledby="recent-reg-heading">
                            <div className="admin-panel-head">
                                <div className="admin-panel-title">
                                    <span className="admin-panel-icon admin-panel-icon--amber">
                                        <Clock size={16} strokeWidth={2} aria-hidden="true" />
                                    </span>
                                    <h2 id="recent-reg-heading">Recent registrations</h2>
                                </div>
                                <Link href="/admin/members" className="admin-inline-link">
                                    <span>View all</span>
                                    <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
                                </Link>
                            </div>

                            {recentRegistrations.length === 0 ? (
                                <div className="admin-empty-box">
                                    No member registrations recorded in MongoDB yet.
                                </div>
                            ) : (
                                <ul className="admin-recent-list">
                                    {recentRegistrations.map((member) =>
                                     {
                                        const badgeStyle = {
                                            "--c": getDomainTint(member.domain),
                                        } as CSSProperties;

                                        return (
                                            <li key={member.id} className="admin-recent-item">
                                                <div className="admin-recent-top">
                                                    <div className="admin-recent-id">
                                                        <strong>{member.name}</strong>
                                                        <span title={member.email}>{member.email}</span>
                                                    </div>
                                                    <time className="amember-date">{member.joined}</time>
                                                </div>
                                                <div className="admin-recent-meta">
                                                    <span>
                                                        {member.enroll} · {member.year} Year · {member.branch}
                                                    </span>
                                                    <span className="dtag" style={badgeStyle}>
                                                        {member.domain}
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                     })}
                                </ul>
                            )}
                        </section>
                    </div>
                </>
            )}
        </div>
    );
 }
