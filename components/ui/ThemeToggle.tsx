"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "dark";

interface ThemeToggleProps {
  variant?: "nav" | "admin" | "menu";
}

const STORAGE_KEY = "gdgc-theme";

function readInitialTheme(): ThemeMode
 {
    if (typeof document === "undefined")
     {
        return "light";
     }

    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
 }

export default function ThemeToggle({ variant = "nav" }: ThemeToggleProps)
 {
    const [theme, setTheme] = useState<ThemeMode>("light");

    useEffect(() =>
     {
        setTheme(readInitialTheme());

        function syncTheme()
         {
            setTheme(readInitialTheme());
         }

        window.addEventListener("gdgc:theme-change", syncTheme);

        return () =>
         {
            window.removeEventListener("gdgc:theme-change", syncTheme);
         };
     }, []);

    function toggleTheme()
     {
        const next: ThemeMode = theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;

        try
         {
            localStorage.setItem(STORAGE_KEY, next);
         }
        catch
         {
         }

        setTheme(next);
        window.dispatchEvent(new Event("gdgc:theme-change"));
     }

    const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

    return (
        <button
            type="button"
            className={`theme-toggle theme-toggle--${variant}`}
            onClick={toggleTheme}
            aria-label={label}
            aria-pressed={theme === "dark"}
            title={label}
        >
            {theme === "dark" ? (
                <Sun size={16} strokeWidth={2} aria-hidden="true" />
            ) : (
                <Moon size={16} strokeWidth={2} aria-hidden="true" />
            )}
            {variant === "menu" ? (
                <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            ) : null}
        </button>
    );
 }
