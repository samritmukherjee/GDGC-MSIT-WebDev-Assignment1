"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Filter,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  notifyAdminRequestEnd,
  notifyAdminRequestStart,
  notifyAdminSessionExpired,
} from "@/components/admin/AdminSessionGuard";
import {
  ADMIN_DOMAIN_PALETTE,
  MEMBER_TABLE_COLUMNS,
  getDomainTint,
} from "@/data/admin";
import { BRANCH_OPTIONS, YEAR_OPTIONS, escapeCsvCell } from "@/lib/validation";
import type { MemberRecord, MemberSortKey } from "@/types/admin";

export default function AdminMembersPage()
 {
    const [query, setQuery] = useState("");
    const [selectedDomain, setSelectedDomain] = useState("");
    const [selectedBranch, setSelectedBranch] = useState("");
    const [selectedYear, setSelectedYear] = useState("");
    const [sort, setSort] = useState<readonly [MemberSortKey, "asc" | "desc"]>([
        "ts",
        "desc",
    ]);
    const [rows, setRows] = useState<MemberRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() =>
     {
        let cancelled = false;
        const params = new URLSearchParams();
        if (query.trim())
         {
            params.set("q", query.trim());
         }
        if (selectedDomain)
         {
            params.set("domain", selectedDomain);
         }
        if (selectedBranch)
         {
            params.set("branch", selectedBranch);
         }
        if (selectedYear)
         {
            params.set("year", selectedYear);
         }
        params.set("sort", sort[0]);
        params.set("dir", sort[1]);

        async function loadMembers()
         {
            setLoading(true);
            setError("");
            notifyAdminRequestStart();

            try
             {
                const response = await fetch(`/api/admin/members?${params.toString()}`, {
                    credentials: "same-origin",
                    cache: "no-store",
                });
                const data = (await response.json()) as {
                    members?: MemberRecord[];
                    error?: string;
                };

                if (cancelled)
                 {
                    return;
                 }

                if (response.status === 401)
                 {
                    notifyAdminSessionExpired();
                    return;
                 }

                if (!response.ok || !Array.isArray(data.members))
                 {
                    setRows([]);
                    setError(data.error || "Unable to fetch member records.");
                    return;
                 }

                setRows(data.members);
             }
            catch
             {
                if (!cancelled)
                 {
                    setRows([]);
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

        const timer = window.setTimeout(() =>
         {
            void loadMembers();
         }, 120);

        return () =>
         {
            cancelled = true;
            window.clearTimeout(timer);
         };
     }, [query, selectedDomain, selectedBranch, selectedYear, sort, reloadTick]);

    const hasFilters = Boolean(
        query.trim() || selectedDomain || selectedBranch || selectedYear
    );

    function clearFilters()
     {
        setQuery("");
        setSelectedDomain("");
        setSelectedBranch("");
        setSelectedYear("");
     }

    function handleExportCsv()
     {
        if (!rows.length)
         {
            return;
         }

        const header = MEMBER_TABLE_COLUMNS.map((col) => escapeCsvCell(col[1])).join(",");
        const csvRows = rows.map((member) =>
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
        const csvContent = [header, ...csvRows].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "gdgc-msit-members.csv";
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
     }

    function renderSortIcon(key: MemberSortKey)
     {
        if (sort[0] !== key)
         {
            return (
                <ArrowUpDown size={13} strokeWidth={2} className="sort-ic muted" aria-hidden="true" />
            );
         }

        if (sort[1] === "asc")
         {
            return (
                <ArrowUp size={13} strokeWidth={2.3} className="sort-ic active" aria-hidden="true" />
            );
         }

        return (
            <ArrowDown size={13} strokeWidth={2.3} className="sort-ic active" aria-hidden="true" />
        );
     }

    function toggleColumnSort(key: MemberSortKey)
     {
        if (sort[0] === key)
         {
            const nextDir = sort[1] === "asc" ? "desc" : "asc";
            setSort([key, nextDir]);
            return;
         }

        setSort([key, "asc"]);
     }

    const emptyLabel = hasFilters
        ? "No registered member matches those filters."
        : "No members have registered in MongoDB yet.";

    return (
        <div className="admin-page">
            <div className="admin-page-head">
                <div>
                    <h1>Members Directory</h1>
                    <p className="asub">
                        Registered GDGC MSIT members · Search, filter by track, branch, or year, sort, and export CSV records.
                    </p>
                </div>
                <span className="admin-count-pill">
                    <Users size={14} strokeWidth={2} aria-hidden="true" />
                    <span>
                        {rows.length} {rows.length === 1 ? "member" : "members"} shown
                    </span>
                </span>
            </div>

            <div className="admin-toolbar-card">
                <div className="afilters">
                    <div className="afield asearch">
                        <Search size={15} strokeWidth={2} className="afield-icon" aria-hidden="true" />
                        <input
                            placeholder="Search name, email, branch…"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            aria-label="Search members"
                        />
                        {query ? (
                            <button
                                type="button"
                                className="asearch-clear"
                                onClick={() => setQuery("")}
                                aria-label="Clear search query"
                            >
                                <X size={14} strokeWidth={2.2} aria-hidden="true" />
                            </button>
                        ) : null}
                    </div>

                    <div className="afield aselect">
                        <Filter size={15} strokeWidth={2} className="afield-icon" aria-hidden="true" />
                        <select
                            value={selectedDomain}
                            onChange={(e) => setSelectedDomain(e.target.value)}
                            aria-label="Filter by domain"
                        >
                            <option value="">All domains</option>
                            {ADMIN_DOMAIN_PALETTE.map(([domain]) => (
                                <option key={domain} value={domain}>
                                    {domain}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="afield aselect-sm">
                        <select
                            value={selectedBranch}
                            onChange={(e) => setSelectedBranch(e.target.value)}
                            aria-label="Filter by branch"
                        >
                            <option value="">All branches</option>
                            {BRANCH_OPTIONS.map((branch) => (
                                <option key={branch} value={branch}>
                                    {branch}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="afield aselect-sm">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            aria-label="Filter by year"
                        >
                            <option value="">All years</option>
                            {YEAR_OPTIONS.map((year) => (
                                <option key={year} value={year}>
                                    {year} Year
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="admin-mobile-sort">
                        <div className="afield aselect-sort">
                            <select
                                value={sort[0]}
                                onChange={(e) => setSort([e.target.value as MemberSortKey, sort[1]])}
                                aria-label="Sort members by"
                            >
                                {MEMBER_TABLE_COLUMNS.map(([key, label]) => (
                                    <option key={key} value={key}>
                                        Sort: {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="button"
                            className="admin-reset-btn admin-sort-dir-btn"
                            onClick={() => setSort([sort[0], sort[1] === "asc" ? "desc" : "asc"])}
                            aria-label={`Sort direction: ${sort[1] === "asc" ? "ascending" : "descending"}`}
                        >
                            {sort[1] === "asc" ? (
                                <ArrowUp size={14} strokeWidth={2.2} aria-hidden="true" />
                            ) : (
                                <ArrowDown size={14} strokeWidth={2.2} aria-hidden="true" />
                            )}
                            <span>{sort[1] === "asc" ? "Asc" : "Desc"}</span>
                        </button>
                    </div>

                    <div className="afilter-actions">
                        {hasFilters ? (
                            <button
                                type="button"
                                className="admin-reset-btn"
                                onClick={clearFilters}
                            >
                                Reset
                            </button>
                        ) : null}
                        <button
                            type="button"
                            className="btn l admin-export-btn"
                            onClick={handleExportCsv}
                            disabled={loading || rows.length === 0}
                        >
                            <Download size={15} strokeWidth={2} aria-hidden="true" />
                            <span>Export CSV</span>
                        </button>
                    </div>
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
                    Loading member records from MongoDB…
                </div>
            ) : (
                <>
                    <div className="atw">
                        <table>
                            <thead>
                                <tr>
                                    {MEMBER_TABLE_COLUMNS.map(([key, label]) => (
                                        <th
                                            key={key}
                                            className={`s ${sort[0] === key ? "sorted" : ""}`}
                                            onClick={() => toggleColumnSort(key)}
                                        >
                                            <span className="th-inner">
                                                <span>{label}</span>
                                                {renderSortIcon(key)}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((member) =>
                                 {
                                    const badgeStyle = {
                                        "--c": getDomainTint(member.domain),
                                    } as CSSProperties;

                                    return (
                                        <tr key={member.id}>
                                            <td className="td-name">{member.name}</td>
                                            <td className="td-email" title={member.email}>
                                                {member.email}
                                            </td>
                                            <td className="td-enroll">{member.enroll}</td>
                                            <td>{member.year}</td>
                                            <td>
                                                <span className="td-branch">{member.branch}</span>
                                            </td>
                                            <td>
                                                <span className="dtag" style={badgeStyle}>
                                                    {member.domain}
                                                </span>
                                            </td>
                                            <td className="td-joined">{member.joined}</td>
                                        </tr>
                                    );
                                 })}
                                {!rows.length && (
                                    <tr>
                                        <td colSpan={7}>
                                            <div className="admin-empty-box">
                                                <p>{emptyLabel}</p>
                                                {hasFilters ? (
                                                    <button
                                                        type="button"
                                                        className="admin-reset-btn"
                                                        onClick={clearFilters}
                                                    >
                                                        Clear search &amp; filters
                                                    </button>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="amembers-cards" aria-label="Registered member records">
                        {rows.map((member) =>
                         {
                            const badgeStyle = {
                                "--c": getDomainTint(member.domain),
                            } as CSSProperties;

                            return (
                                <article className="amember-card" key={member.id}>
                                    <div className="amember-top">
                                        <div>
                                            <h2>{member.name}</h2>
                                            <p className="amember-email" title={member.email}>
                                                {member.email}
                                            </p>
                                        </div>
                                        <span className="amember-date">{member.joined}</span>
                                    </div>
                                    <div className="amember-meta">
                                        <span>{member.enroll}</span>
                                        <span>{member.year} Year</span>
                                        <span>{member.branch}</span>
                                        <span className="dtag" style={badgeStyle}>
                                            {member.domain}
                                        </span>
                                    </div>
                                </article>
                            );
                         })}
                        {!rows.length && (
                            <div className="admin-empty-box">
                                <p>{emptyLabel}</p>
                                {hasFilters ? (
                                    <button
                                        type="button"
                                        className="admin-reset-btn"
                                        onClick={clearFilters}
                                    >
                                        Clear search &amp; filters
                                    </button>
                                ) : null}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
 }
