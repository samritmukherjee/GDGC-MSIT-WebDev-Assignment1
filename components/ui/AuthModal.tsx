"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { DOMAINS } from "@/data/chapter";
import { BRANCH_OPTIONS, YEAR_OPTIONS } from "@/lib/validation";
import type { AuthenticatedUser } from "@/types/admin";
import type { AuthModalTab } from "@/types/chapter";

interface AuthModalProps {
  initialTab?: AuthModalTab;
  initialNotice?: string;
  eventName?: string;
  onClose: () => void;
}

const MODAL_TABS: readonly (readonly [AuthModalTab, string])[] = [
  ["join", "Join"],
  ["login", "Member login"],
  ["admin", "Admin"],
];

export default function AuthModal({
  initialTab = "join",
  initialNotice = "",
  eventName = "",
  onClose,
}: AuthModalProps)
 {
    const router = useRouter();
    const [tab, setTab] = useState<AuthModalTab>(initialTab);
    const [msg, setMsg] = useState("");
    const [err, setErr] = useState("");
    const [notice, setNotice] = useState(initialNotice);
    const [submitting, setSubmitting] = useState(false);
    const [redirecting, setRedirecting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [sessionUser, setSessionUser] = useState<AuthenticatedUser | null>(null);

    const isBusyAdminAuth = (submitting && tab === "admin") || redirecting;

    useEffect(() =>
     {
        function onKey(event: KeyboardEvent)
         {
            if (event.key === "Escape" && !isBusyAdminAuth)
             {
                onClose();
             }
         }

        window.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () =>
         {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
         };
     }, [isBusyAdminAuth, onClose]);

    useEffect(() =>
     {
        let active = true;

        fetch("/api/auth/me", { credentials: "same-origin" })
            .then((res) => (res.ok ? res.json() : null))
            .then((data: { authenticated?: boolean; user?: AuthenticatedUser | null } | null) =>
             {
                if (active && data?.authenticated && data.user)
                 {
                    setSessionUser(data.user);
                 }
             })
            .catch(() =>
             {
             });

        return () =>
         {
            active = false;
         };
     }, []);

    function switchTab(next: AuthModalTab)
     {
        if (isBusyAdminAuth)
         {
            return;
         }

        setTab(next);
        setMsg("");
        setErr("");
        setNotice("");
        setShowPassword(false);
     }

    async function handleJoin(event: FormEvent<HTMLFormElement>)
     {
        event.preventDefault();
        if (submitting)
         {
            return;
         }

        setErr("");
        setMsg("");
        setSubmitting(true);

        const formData = new FormData(event.currentTarget);
        const payload = {
            name: String(formData.get("name") || "").trim(),
            email: String(formData.get("email") || "").trim(),
            enroll: String(formData.get("enroll") || "").trim(),
            year: String(formData.get("year") || ""),
            branch: String(formData.get("branch") || ""),
            domain: String(formData.get("domain") || ""),
            password: String(formData.get("pw") || ""),
        };

        try
         {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify(payload),
            });
            const data = (await response.json()) as {
                error?: string;
                user?: AuthenticatedUser;
            };

            if (!response.ok || !data.user)
             {
                setErr(data.error || "Unable to complete registration. Please check your entries.");
                return;
             }

            setSessionUser(data.user);
            const first = data.user.name.split(" ")[0] || "there";
            const extra = eventName ? ` Your seat for ${eventName} is noted.` : "";
            setMsg(`Welcome aboard, ${first}.${extra} Your chapter profile (${data.user.email}) is now active.`);
         }
        catch
         {
            setErr("Network error while creating your account. Please try again.");
         }
        finally
         {
            setSubmitting(false);
         }
     }

    async function handleMemberLogin(event: FormEvent<HTMLFormElement>)
     {
        event.preventDefault();
        if (submitting)
         {
            return;
         }

        setErr("");
        setMsg("");
        setSubmitting(true);

        const formData = new FormData(event.currentTarget);
        const payload = {
            email: String(formData.get("email") || "").trim(),
            password: String(formData.get("password") || ""),
        };

        try
         {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify(payload),
            });
            const data = (await response.json()) as {
                error?: string;
                user?: AuthenticatedUser;
            };

            if (!response.ok || !data.user)
             {
                setErr(data.error || "Invalid college email or password.");
                return;
             }

            setSessionUser(data.user);
            setMsg(`Welcome back, ${data.user.name}. You are signed in as a GDGC MSIT member.`);
         }
        catch
         {
            setErr("Network error while signing in. Please try again.");
         }
        finally
         {
            setSubmitting(false);
         }
     }

    async function handleAdminLogin(event: FormEvent<HTMLFormElement>)
     {
        event.preventDefault();
        if (submitting || redirecting)
         {
            return;
         }

        setErr("");
        setMsg("");
        setNotice("");
        setSubmitting(true);

        const formData = new FormData(event.currentTarget);
        const payload = {
            email: String(formData.get("email") || "").trim(),
            password: String(formData.get("password") || ""),
        };

        let succeeded = false;
        try
         {
            const response = await fetch("/api/auth/admin-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify(payload),
            });
            const data = (await response.json()) as {
                error?: string;
                user?: AuthenticatedUser;
            };

            if (!response.ok || !data.user)
             {
                setErr(data.error || "Invalid administrator credentials.");
                return;
             }

            succeeded = true;
            setRedirecting(true);
            setSubmitting(false);
            setMsg("Login successful! Redirecting to Admin Dashboard...");

            window.setTimeout(() =>
             {
                router.replace("/admin");
                router.refresh();
             }, 450);
         }
        catch
         {
            setErr("Network error while signing in. Please try again.");
         }
        finally
         {
            if (!succeeded)
             {
                setSubmitting(false);
             }
         }
     }

    async function handleLogout()
     {
        if (submitting)
         {
            return;
         }

        setSubmitting(true);
        setErr("");

        try
         {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin",
            });
            setSessionUser(null);
            setMsg("");
            router.refresh();
         }
        catch
         {
            setErr("Unable to sign out cleanly. Please try again.");
         }
        finally
         {
            setSubmitting(false);
         }
     }

    let heading = "Admin access.";
    if (tab === "join")
     {
        heading = eventName ? "Save your seat." : "Join the chapter.";
     }
    else if (tab === "login")
     {
        heading = "Welcome back.";
     }

    const showActiveMemberCard = Boolean(
        sessionUser &&
        sessionUser.role === "member" &&
        (tab === "login" || tab === "join") &&
        !msg
    );

    function renderSubmitContent()
     {
        if (tab === "admin")
         {
            if (submitting)
             {
                return (
                    <span className="btn-inline-loader">
                        <Loader2 size={16} strokeWidth={2.2} className="spin" aria-hidden="true" />
                        <span>Authenticating...</span>
                    </span>
                );
             }

            return "Open dashboard";
         }

        return submitting ? "Verifying…" : "Log in";
     }

    return (
        <div
            className="overlay"
            onClick={() =>
             {
                if (!isBusyAdminAuth)
                 {
                    onClose();
                 }
             }}
        >
            <div
                className="modal"
                data-lenis-prevent
                role="dialog"
                aria-modal="true"
                aria-busy={isBusyAdminAuth}
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    className="mx"
                    onClick={() =>
                     {
                        if (!isBusyAdminAuth)
                         {
                            onClose();
                         }
                     }}
                    disabled={isBusyAdminAuth}
                    aria-label="Close"
                >
                    ×
                </button>
                <h3>{heading}</h3>
                <div className="tabs">
                    {MODAL_TABS.map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            className={tab === key ? "on" : ""}
                            disabled={isBusyAdminAuth}
                            onClick={() => switchTab(key)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {redirecting ? (
                    <div className="modal-state modal-success-state" role="status" aria-live="polite">
                        <div className="modal-success-badge">
                            <CheckCircle2 size={20} strokeWidth={2.1} aria-hidden="true" />
                            <span>Authenticated</span>
                        </div>
                        <p className="ok">{msg}</p>
                        <div className="modal-redirect-track" aria-hidden="true">
                            <span />
                        </div>
                    </div>
                ) : msg ? (
                    <div className="modal-state">
                        <p className="ok">{msg}</p>
                        {sessionUser ? (
                            <div className="modal-session-actions">
                                <button
                                    type="button"
                                    className="admin-reset-btn"
                                    onClick={handleLogout}
                                    disabled={submitting}
                                >
                                    Log out
                                </button>
                            </div>
                        ) : null}
                    </div>
                ) : showActiveMemberCard && sessionUser ? (
                    <div className="modal-state">
                        <p className="ok">
                            Signed in as {sessionUser.name} ({sessionUser.email}).
                        </p>
                        <div className="modal-session-actions">
                            <button
                                type="button"
                                className="btn s full"
                                onClick={handleLogout}
                                disabled={submitting}
                            >
                                {submitting ? "Signing out…" : "Log out"}
                            </button>
                        </div>
                    </div>
                ) : tab === "join" ? (
                    <form onSubmit={handleJoin}>
                        <input name="name" placeholder="Full name" required maxLength={80} />
                        <input name="email" type="email" placeholder="College email" required />
                        <input
                            name="enroll"
                            placeholder="Enrollment no. (e.g. MSIT2401)"
                            required
                            minLength={4}
                            maxLength={24}
                        />
                        <div className="two">
                            <select name="year" defaultValue="" required aria-label="Academic year">
                                <option value="" disabled>
                                    Year
                                </option>
                                {YEAR_OPTIONS.map((year) => (
                                    <option key={year} value={year}>
                                        {year} Year
                                    </option>
                                ))}
                            </select>
                            <select name="branch" defaultValue="" required aria-label="Branch">
                                <option value="" disabled>
                                    Branch
                                </option>
                                {BRANCH_OPTIONS.map((branch) => (
                                    <option key={branch} value={branch}>
                                        {branch}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <select name="domain" defaultValue="" required aria-label="Preferred domain">
                            <option value="" disabled>
                                Preferred domain
                            </option>
                            {DOMAINS.map((domain) => (
                                <option key={domain.t} value={domain.t}>
                                    {domain.t}
                                </option>
                            ))}
                        </select>
                        <div className="pw-field">
                            <input
                                name="pw"
                                type={showPassword ? "text" : "password"}
                                placeholder="Create password (6+ characters)"
                                minLength={6}
                                maxLength={128}
                                required
                            />
                            <button
                                type="button"
                                className="pw-toggle"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                            >
                                {showPassword ? (
                                    <EyeOff size={17} strokeWidth={1.9} aria-hidden="true" />
                                ) : (
                                    <Eye size={17} strokeWidth={1.9} aria-hidden="true" />
                                )}
                            </button>
                        </div>
                        {err ? <p className="err">{err}</p> : null}
                        <button type="submit" className="btn s full" disabled={submitting}>
                            {submitting ? "Creating account…" : "Create my account"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={tab === "login" ? handleMemberLogin : handleAdminLogin}>
                        {tab === "admin" && notice ? (
                            <div className="modal-notice" role="status" aria-live="polite">
                                {notice}
                            </div>
                        ) : null}
                        <input
                            name="email"
                            type="email"
                            placeholder={tab === "admin" ? "Admin email" : "College email"}
                            disabled={isBusyAdminAuth}
                            required
                        />
                        <div className="pw-field">
                            <input
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                disabled={isBusyAdminAuth}
                                required
                            />
                            <button
                                type="button"
                                className="pw-toggle"
                                disabled={isBusyAdminAuth}
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                            >
                                {showPassword ? (
                                    <EyeOff size={17} strokeWidth={1.9} aria-hidden="true" />
                                ) : (
                                    <Eye size={17} strokeWidth={1.9} aria-hidden="true" />
                                )}
                            </button>
                        </div>
                        {err ? <p className="err">{err}</p> : null}
                        <button type="submit" className="btn s full" disabled={submitting || redirecting}>
                            {renderSubmitContent()}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
 }
