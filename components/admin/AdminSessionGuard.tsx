"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Clock, Loader2, LogOut } from "lucide-react";

const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;
const WARNING_LEAD_MS = 60 * 1000;
const ACTIVITY_SYNC_THROTTLE_MS = 30 * 1000;
const LOCAL_BROADCAST_THROTTLE_MS = 1500;

const STORAGE_ACTIVITY_KEY = "gdgc_admin_session_deadline";
const STORAGE_LOGOUT_KEY = "gdgc_admin_session_logout";
const CHANNEL_NAME = "gdgc_admin_session";

type SessionSyncMessage =
  | { type: "activity"; deadline: number }
  | { type: "extended"; deadline: number }
  | { type: "logout"; reason: "manual" | "inactivity" };

export function broadcastAdminLogout(reason: "manual" | "inactivity"): void
 {
    try
     {
        localStorage.removeItem(STORAGE_ACTIVITY_KEY);
        localStorage.setItem(
            STORAGE_LOGOUT_KEY,
            JSON.stringify({ reason, ts: Date.now() })
        );
     }
    catch
     {
     }

    if (typeof BroadcastChannel !== "undefined")
     {
        try
         {
            const channel = new BroadcastChannel(CHANNEL_NAME);
            channel.postMessage({ type: "logout", reason } satisfies SessionSyncMessage);
            channel.close();
         }
        catch
         {
         }
     }
 }

export function notifyAdminRequestStart(): void
 {
    if (typeof window !== "undefined")
     {
        window.dispatchEvent(new Event("gdgc:admin-api-start"));
     }
 }

export function notifyAdminRequestEnd(): void
 {
    if (typeof window !== "undefined")
     {
        window.dispatchEvent(new Event("gdgc:admin-api-end"));
     }
 }

export function notifyAdminSessionExpired(): void
 {
    if (typeof window !== "undefined")
     {
        window.dispatchEvent(new Event("gdgc:admin-session-expired"));
     }
 }

interface AdminSessionGuardProps {
  initialRemainingMs: number;
}

export default function AdminSessionGuard({
  initialRemainingMs,
}: AdminSessionGuardProps)
 {
    const [warningOpen, setWarningOpen] = useState(false);
    const [countdownSeconds, setCountdownSeconds] = useState(60);
    const [extending, setExtending] = useState(false);
    const [guardError, setGuardError] = useState("");

    const deadlineRef = useRef<number>(
        Date.now() + Math.max(1000, initialRemainingMs)
    );
    const warningOpenRef = useRef(false);
    const loggingOutRef = useRef(false);
    const inFlightRef = useRef(0);
    const lastServerSyncRef = useRef(Date.now());
    const lastBroadcastRef = useRef(0);
    const syncPendingRef = useRef(false);
    const lastVisibilityCheckRef = useRef(Date.now());
    const channelRef = useRef<BroadcastChannel | null>(null);

    warningOpenRef.current = warningOpen;

    async function expireAndLogout(reason: "inactivity" | "manual")
     {
        if (loggingOutRef.current)
         {
            return;
         }

        loggingOutRef.current = true;
        broadcastAdminLogout(reason);

        try
         {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin",
                keepalive: true,
            });
         }
        catch
         {
         }

        const target = reason === "inactivity"
            ? "/?auth=admin&reason=inactivity"
            : "/";
        window.location.replace(target);
     }

    function postChannelMessage(message: SessionSyncMessage)
     {
        try
         {
            if (message.type === "activity" || message.type === "extended")
             {
                localStorage.setItem(
                    STORAGE_ACTIVITY_KEY,
                    JSON.stringify({ deadline: message.deadline, ts: Date.now() })
                );
             }
         }
        catch
         {
         }

        try
         {
            channelRef.current?.postMessage(message);
         }
        catch
         {
         }
     }

    async function syncActivityWithServer()
     {
        if (syncPendingRef.current || loggingOutRef.current || warningOpenRef.current)
         {
            return;
         }

        syncPendingRef.current = true;
        try
         {
            const response = await fetch("/api/auth/admin-session", {
                method: "POST",
                credentials: "same-origin",
            });

            if (response.status === 401)
             {
                await expireAndLogout("inactivity");
                return;
             }

            if (response.ok)
             {
                const data = (await response.json()) as { remainingMs?: number };
                lastServerSyncRef.current = Date.now();
                if (typeof data.remainingMs === "number")
                 {
                    const nextDeadline = Date.now() + Math.max(0, data.remainingMs);
                    deadlineRef.current = nextDeadline;
                    postChannelMessage({ type: "activity", deadline: nextDeadline });
                 }
             }
         }
        catch
         {
         }
        finally
         {
            syncPendingRef.current = false;
         }
     }

    async function verifySessionOnReturn()
     {
        if (loggingOutRef.current)
         {
            return;
         }

        const now = Date.now();
        if (deadlineRef.current - now <= 0 && inFlightRef.current === 0)
         {
            await expireAndLogout("inactivity");
            return;
         }

        try
         {
            const response = await fetch("/api/auth/admin-session", {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store",
            });
            if (response.status === 401)
             {
                await expireAndLogout("inactivity");
                return;
             }

            if (response.ok)
             {
                const data = (await response.json()) as {
                    remainingMs?: number;
                };
                if (typeof data.remainingMs === "number")
                 {
                    const remaining = Math.max(0, data.remainingMs);
                    deadlineRef.current = Date.now() + remaining;
                    if (remaining <= 0 && inFlightRef.current === 0)
                     {
                        await expireAndLogout("inactivity");
                     }
                    else if (remaining <= WARNING_LEAD_MS)
                     {
                        setWarningOpen(true);
                        setCountdownSeconds(Math.max(1, Math.ceil(remaining / 1000)));
                     }
                 }
             }
         }
        catch
         {
         }
     }

    useEffect(() =>
     {
        deadlineRef.current = Date.now() + Math.max(1000, initialRemainingMs);
        try
         {
            localStorage.removeItem(STORAGE_LOGOUT_KEY);
            localStorage.setItem(
                STORAGE_ACTIVITY_KEY,
                JSON.stringify({ deadline: deadlineRef.current, ts: Date.now() })
            );
         }
        catch
         {
         }

        if (typeof BroadcastChannel !== "undefined")
         {
            try
             {
                channelRef.current = new BroadcastChannel(CHANNEL_NAME);
                channelRef.current.onmessage = (event: MessageEvent<SessionSyncMessage>) =>
                 {
                    const msg = event.data;
                    if (!msg)
                     {
                        return;
                     }

                    if (msg.type === "logout")
                     {
                        loggingOutRef.current = true;
                        const dest = msg.reason === "inactivity"
                            ? "/?auth=admin&reason=inactivity"
                            : "/";
                        window.location.replace(dest);
                        return;
                     }

                    if (msg.type === "extended")
                     {
                        deadlineRef.current = msg.deadline;
                        lastServerSyncRef.current = Date.now();
                        setWarningOpen(false);
                        setGuardError("");
                        setCountdownSeconds(60);
                        return;
                     }

                    if (msg.type === "activity" && !warningOpenRef.current)
                     {
                        if (msg.deadline > deadlineRef.current)
                         {
                            deadlineRef.current = msg.deadline;
                         }
                     }
                 };
             }
            catch
             {
             }
         }

        function recordUserActivity()
         {
            if (loggingOutRef.current || warningOpenRef.current)
             {
                return;
             }

            const now = Date.now();
            deadlineRef.current = now + INACTIVITY_TIMEOUT_MS;

            if (now - lastBroadcastRef.current >= LOCAL_BROADCAST_THROTTLE_MS)
             {
                lastBroadcastRef.current = now;
                postChannelMessage({
                    type: "activity",
                    deadline: deadlineRef.current,
                });
             }

            if (now - lastServerSyncRef.current >= ACTIVITY_SYNC_THROTTLE_MS)
             {
                void syncActivityWithServer();
             }
         }

        function handleStorage(event: StorageEvent)
         {
            if (event.key === STORAGE_LOGOUT_KEY && event.newValue)
             {
                try
                 {
                    const parsed = JSON.parse(event.newValue) as {
                        reason?: "manual" | "inactivity";
                    };
                    loggingOutRef.current = true;
                    const dest = parsed.reason === "inactivity"
                        ? "/?auth=admin&reason=inactivity"
                        : "/";
                    window.location.replace(dest);
                 }
                catch
                 {
                    window.location.replace("/?auth=admin&reason=inactivity");
                 }
                return;
             }

            if (event.key === STORAGE_ACTIVITY_KEY && event.newValue)
             {
                try
                 {
                    const parsed = JSON.parse(event.newValue) as { deadline?: number };
                    if (
                        typeof parsed.deadline === "number" &&
                        parsed.deadline > deadlineRef.current
                    )
                     {
                        deadlineRef.current = parsed.deadline;
                        if (parsed.deadline - Date.now() > WARNING_LEAD_MS && warningOpenRef.current)
                         {
                            setWarningOpen(false);
                            setGuardError("");
                         }
                     }
                 }
                catch
                 {
                 }
             }
         }

        function handleApiStart()
         {
            inFlightRef.current += 1;
         }

        function handleApiEnd()
         {
            inFlightRef.current = Math.max(0, inFlightRef.current - 1);
            if (!warningOpenRef.current && !loggingOutRef.current)
             {
                deadlineRef.current = Date.now() + INACTIVITY_TIMEOUT_MS;
                lastServerSyncRef.current = Date.now();
             }
         }

        function handleForcedExpired()
         {
            void expireAndLogout("inactivity");
         }

        function handleVisibilityOrFocus()
         {
            if (document.visibilityState === "hidden")
             {
                return;
             }

            const now = Date.now();
            const remaining = deadlineRef.current - now;
            if (now - lastVisibilityCheckRef.current >= 10000 || remaining <= WARNING_LEAD_MS)
             {
                lastVisibilityCheckRef.current = now;
                void verifySessionOnReturn();
             }
         }

        const activityEvents = [
          "mousemove",
          "mousedown",
          "keydown",
          "scroll",
          "touchstart",
          "pointerdown",
        ] as const;

        activityEvents.forEach((eventName) =>
         {
            window.addEventListener(eventName, recordUserActivity, { passive: true });
         });
        window.addEventListener("storage", handleStorage);
        window.addEventListener("focus", handleVisibilityOrFocus);
        document.addEventListener("visibilitychange", handleVisibilityOrFocus);
        window.addEventListener("gdgc:admin-api-start", handleApiStart);
        window.addEventListener("gdgc:admin-api-end", handleApiEnd);
        window.addEventListener("gdgc:admin-session-expired", handleForcedExpired);

        const intervalId = window.setInterval(() =>
         {
            if (loggingOutRef.current)
             {
                return;
             }

            const remaining = deadlineRef.current - Date.now();
            if (remaining <= 0)
             {
                if (inFlightRef.current === 0)
                 {
                    void expireAndLogout("inactivity");
                 }
                return;
             }

            if (remaining <= WARNING_LEAD_MS)
             {
                setWarningOpen(true);
                setCountdownSeconds(Math.max(1, Math.ceil(remaining / 1000)));
             }
            else if (warningOpenRef.current)
             {
                setWarningOpen(false);
                setGuardError("");
             }
         }, 1000);

        return () =>
         {
            window.clearInterval(intervalId);
            activityEvents.forEach((eventName) =>
             {
                window.removeEventListener(eventName, recordUserActivity);
             });
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("focus", handleVisibilityOrFocus);
            document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
            window.removeEventListener("gdgc:admin-api-start", handleApiStart);
            window.removeEventListener("gdgc:admin-api-end", handleApiEnd);
            window.removeEventListener("gdgc:admin-session-expired", handleForcedExpired);
            channelRef.current?.close();
            channelRef.current = null;
         };
     }, [initialRemainingMs]);

    async function handleContinueSession()
     {
        if (extending || loggingOutRef.current)
         {
            return;
         }

        setExtending(true);
        setGuardError("");

        try
         {
            const response = await fetch("/api/auth/admin-session", {
                method: "POST",
                credentials: "same-origin",
            });

            if (response.status === 401)
             {
                await expireAndLogout("inactivity");
                return;
             }

            const data = (await response.json()) as {
                ok?: boolean;
                remainingMs?: number;
                error?: string;
            };

            if (!response.ok || !data.ok || typeof data.remainingMs !== "number")
             {
                setGuardError(data.error || "Unable to extend your session. Please log in again.");
                return;
             }

            const nextDeadline = Date.now() + Math.max(1000, data.remainingMs);
            deadlineRef.current = nextDeadline;
            lastServerSyncRef.current = Date.now();
            postChannelMessage({ type: "extended", deadline: nextDeadline });
            setWarningOpen(false);
            setCountdownSeconds(60);
         }
        catch
         {
            setGuardError("Network error while extending session. Please try again.");
         }
        finally
         {
            setExtending(false);
         }
     }

    if (!warningOpen)
     {
        return null;
     }

    return (
        <div className="overlay" role="presentation">
            <div
                className="modal admin-timeout-modal"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="admin-timeout-title"
                aria-describedby="admin-timeout-desc"
            >
                <div className="timeout-head">
                    <span className="timeout-icon" aria-hidden="true">
                        <AlertTriangle size={20} strokeWidth={2} />
                    </span>
                    <span className="timeout-pill">
                        <Clock size={14} strokeWidth={2.1} aria-hidden="true" />
                        <span>{countdownSeconds}s remaining</span>
                    </span>
                </div>

                <h3 id="admin-timeout-title">Session expiring soon</h3>
                <p id="admin-timeout-desc" className="timeout-desc">
                    Your session is about to expire due to inactivity.
                </p>

                {guardError ? <p className="err">{guardError}</p> : null}

                <div className="timeout-actions">
                    <button
                        type="button"
                        className="btn s full"
                        onClick={handleContinueSession}
                        disabled={extending}
                    >
                        {extending ? (
                            <span className="btn-inline-loader">
                                <Loader2 size={16} strokeWidth={2.2} className="spin" aria-hidden="true" />
                                <span>Extending...</span>
                            </span>
                        ) : (
                            "Continue Session"
                        )}
                    </button>
                    <button
                        type="button"
                        className="admin-reset-btn timeout-logout-btn"
                        onClick={() => void expireAndLogout("manual")}
                        disabled={extending}
                    >
                        <LogOut size={15} strokeWidth={2} aria-hidden="true" />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </div>
    );
 }
