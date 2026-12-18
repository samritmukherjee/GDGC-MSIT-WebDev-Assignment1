import type { CSSProperties } from "react";

interface GdgcChevronsProps {
  size?: number;
  outline?: boolean;
  className?: string;
}

export function GdgcChevrons({
  size = 28,
  outline = true,
  className = "",
}: GdgcChevronsProps)
 {
    return (
        <svg
            className={className}
            viewBox="0 0 64 40"
            width={size}
            height={Math.round((size * 40) / 64)}
            aria-hidden="true"
        >
            {outline && (
                <g
                    stroke="#FFFFFF"
                    strokeWidth="11.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                >
                    <path d="M26 9L10 20" />
                    <path d="M10 20L26 31" />
                    <path d="M38 9L54 20" />
                    <path d="M54 20L38 31" />
                </g>
            )}
            <path d="M26 9L10 20" stroke="#EA4335" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M10 20L26 31" stroke="#4285F4" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M38 9L54 20" stroke="#34A853" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M54 20L38 31" stroke="#FBBC04" strokeWidth="7" strokeLinecap="round" fill="none" />
        </svg>
    );
 }

export function Logo()
 {
    const style: CSSProperties = { display: "inline-flex", alignItems: "center" };

    return (
        <span className="logo" style={style}>
            <GdgcChevrons size={34} outline className="gdgc-mark" />
            <span>
                GDGC <i>MSIT</i>
            </span>
        </span>
    );
 }
