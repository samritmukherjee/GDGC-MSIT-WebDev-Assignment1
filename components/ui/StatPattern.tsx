import type { CSSProperties } from "react";
import type { StatPatternKind } from "@/types/chapter";

interface StatPatternProps {
  pattern?: StatPatternKind;
  accent?: string;
}

const BAR_HEIGHTS = [26, 42, 34, 58, 48, 72, 60, 82] as const;

const GRAPH_NODES: readonly (readonly [number, number])[] = [
  [44, 28],
  [110, 22],
  [176, 32],
  [56, 68],
  [118, 72],
  [172, 66],
];

const GRAPH_LINKS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [2, 5],
  [3, 4],
  [4, 5],
  [1, 3],
];

const NODE_COLORS = ["#4285F4", "#FBBC04", "#34A853", "#EA4335", "#4285F4", "#34A853"] as const;

function delayStyle(ms: number): CSSProperties
 {
    return { "--delay": `${ms}ms` } as CSSProperties;
 }

export default function StatPattern({
  pattern = "curve",
  accent = "#4285F4",
}: StatPatternProps)
 {
    if (pattern === "bars")
     {
        return (
            <svg viewBox="0 0 220 96" className="stat-svg stat-svg-bars" aria-hidden="true">
                <line x1="12" y1="84" x2="208" y2="84" stroke="currentColor" strokeOpacity="0.16" />
                {BAR_HEIGHTS.map((height, i) => (
                    <rect
                        key={i}
                        className="stat-bar"
                        style={delayStyle(i * 25)}
                        x={18 + i * 24}
                        y={84 - height}
                        width="14"
                        height={height}
                        rx="4"
                        fill={i === BAR_HEIGHTS.length - 1 ? accent : "currentColor"}
                        fillOpacity={i === BAR_HEIGHTS.length - 1 ? 0.95 : 0.14 + i * 0.05}
                    />
                ))}
            </svg>
        );
     }

    if (pattern === "grid")
     {
        return (
            <svg viewBox="0 0 220 96" className="stat-svg stat-svg-grid" aria-hidden="true">
                {GRAPH_LINKS.map(([startIdx, endIdx], i) => (
                    <line
                        key={i}
                        x1={GRAPH_NODES[startIdx][0]}
                        y1={GRAPH_NODES[startIdx][1]}
                        x2={GRAPH_NODES[endIdx][0]}
                        y2={GRAPH_NODES[endIdx][1]}
                        stroke="currentColor"
                        strokeOpacity="0.22"
                        strokeWidth="1.4"
                    />
                ))}
                {GRAPH_NODES.map(([cx, cy], i) => (
                    <rect
                        key={i}
                        className="stat-node"
                        style={delayStyle(i * 35)}
                        x={cx - 7}
                        y={cy - 7}
                        width="14"
                        height="14"
                        rx="4.5"
                        fill={i === 1 ? accent : "#fff"}
                        stroke={i === 1 ? accent : NODE_COLORS[i]}
                        strokeOpacity={i === 1 ? 1 : 0.65}
                        strokeWidth="1.6"
                    />
                ))}
            </svg>
        );
     }

    if (pattern === "steps")
     {
        return (
            <svg viewBox="0 0 220 96" className="stat-svg stat-svg-steps" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                    <line
                        key={i}
                        className="stat-step-line"
                        style={delayStyle(i * 35)}
                        x1="16"
                        y1={20 + i * 15}
                        x2={70 + i * 32}
                        y2={20 + i * 15}
                        stroke={i === 4 ? accent : "currentColor"}
                        strokeOpacity={i === 4 ? 0.95 : 0.18 + i * 0.1}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                    />
                ))}
            </svg>
        );
     }

    return (
        <svg viewBox="0 0 220 96" className="stat-svg stat-svg-curve" aria-hidden="true">
            <line x1="12" y1="78" x2="208" y2="78" stroke="currentColor" strokeOpacity="0.12" />
            <line x1="12" y1="50" x2="208" y2="50" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
            <line x1="12" y1="22" x2="208" y2="22" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
            <path
                className="stat-curve-area"
                d="M16 74 C52 72, 74 56, 106 50 C138 44, 162 24, 198 16 L198 78 L16 78 Z"
                fill={accent}
                fillOpacity="0.11"
            />
            <path
                className="stat-curve-line"
                d="M16 74 C52 72, 74 56, 106 50 C138 44, 162 24, 198 16"
                fill="none"
                stroke={accent}
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            <rect className="stat-curve-dot" x="193" y="11" width="10" height="10" rx="3.5" fill={accent} />
        </svg>
    );
 }
