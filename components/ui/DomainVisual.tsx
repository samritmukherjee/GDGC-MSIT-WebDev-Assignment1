import type { CSSProperties, ReactNode } from "react";
import type { DomainId } from "@/types/chapter";

interface DomainVisualProps {
  id: DomainId;
  color?: string;
}

export default function DomainVisual({
  id,
  color = "#1A56DB",
}: DomainVisualProps)
 {
    const scenes: Record<DomainId, ReactNode> = {
        web: (
            <g transform="translate(20, 18)">
                <circle cx="52" cy="46" r="34" fill="#FBBC04" fillOpacity="0.22" />
                <circle cx="204" cy="144" r="28" fill="#4285F4" fillOpacity="0.16" />
                <rect
                    x="22"
                    y="28"
                    width="196"
                    height="136"
                    rx="14"
                    fill="#FFFFFF"
                    stroke="#0D1321"
                    strokeWidth="3"
                />
                <line x1="22" y1="54" x2="218" y2="54" stroke="#0D1321" strokeWidth="2.2" />
                <circle cx="38" cy="41" r="4" fill="#EA4335" />
                <circle cx="51" cy="41" r="4" fill="#FBBC04" />
                <circle cx="64" cy="41" r="4" fill="#34A853" />
                <rect x="38" y="68" width="94" height="54" rx="8" fill="#EEF4FF" stroke="#1A56DB" strokeWidth="2" />
                <path
                    d="M72 86 L60 95 L72 104 M98 86 L110 95 L98 104 M89 82 L81 108"
                    stroke="#1A56DB"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />
                <rect x="144" y="68" width="58" height="14" rx="5" fill="#4285F4" fillOpacity="0.85" />
                <rect x="144" y="90" width="58" height="14" rx="5" fill="#34A853" fillOpacity="0.85" />
                <rect x="144" y="112" width="44" height="14" rx="5" fill="#FBBC04" fillOpacity="0.9" />
                <rect x="38" y="132" width="164" height="18" rx="6" fill="#F8FAFC" stroke="#0D1321" strokeOpacity="0.2" strokeWidth="1.5" />
                <circle cx="52" cy="141" r="4" fill="#EA4335" />
                <rect x="64" y="138" width="72" height="6" rx="3" fill="#0D1321" fillOpacity="0.22" />
            </g>
        ),
        app: (
            <g transform="translate(26, 14)">
                <circle cx="176" cy="52" r="34" fill="#34A853" fillOpacity="0.2" />
                <circle cx="52" cy="138" r="26" fill="#FBBC04" fillOpacity="0.22" />
                <rect x="64" y="14" width="104" height="168" rx="18" fill="#FFFFFF" stroke="#0D1321" strokeWidth="3" />
                <rect x="102" y="23" width="28" height="4" rx="2" fill="#0D1321" fillOpacity="0.3" />
                <rect x="76" y="36" width="80" height="42" rx="9" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
                <rect x="86" y="47" width="38" height="7" rx="3.5" fill="#059669" />
                <rect x="86" y="59" width="56" height="6" rx="3" fill="#0D1321" fillOpacity="0.25" />
                <rect x="76" y="88" width="36" height="36" rx="9" fill="#4285F4" fillOpacity="0.88" />
                <rect x="120" y="88" width="36" height="36" rx="9" fill="#FBBC04" fillOpacity="0.92" />
                <rect x="76" y="134" width="80" height="28" rx="9" fill="#0D1321" />
                <circle cx="92" cy="148" r="5" fill="#34A853" />
                <rect x="105" y="145" width="38" height="6" rx="3" fill="#FFFFFF" />
                <path d="M40 62 L24 76 L40 90 M192 106 L208 120 L192 134" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
        ),
        ai: (
            <g transform="translate(18, 16)">
                <circle cx="122" cy="96" r="54" fill="#EA4335" fillOpacity="0.12" />
                <circle cx="192" cy="54" r="24" fill="#FBBC04" fillOpacity="0.24" />
                <g stroke="#0D1321" strokeOpacity="0.28" strokeWidth="2">
                    <line x1="48" y1="48" x2="122" y2="96" />
                    <line x1="48" y1="96" x2="122" y2="96" />
                    <line x1="48" y1="144" x2="122" y2="96" />
                    <line x1="48" y1="48" x2="122" y2="42" />
                    <line x1="48" y1="144" x2="122" y2="150" />
                    <line x1="122" y1="42" x2="198" y2="68" />
                    <line x1="122" y1="96" x2="198" y2="68" />
                    <line x1="122" y1="96" x2="198" y2="124" />
                    <line x1="122" y1="150" x2="198" y2="124" />
                </g>
                <circle cx="48" cy="48" r="11" fill="#4285F4" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="48" cy="96" r="11" fill="#34A853" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="48" cy="144" r="11" fill="#FBBC04" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="122" cy="42" r="10" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="122" cy="150" r="10" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="198" cy="68" r="12" fill="#EA4335" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="198" cy="124" r="12" fill="#4285F4" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="122" cy="96" r="26" fill="#FFFFFF" stroke="#0D1321" strokeWidth="3" />
                <path
                    d="M122 76 L128 90 L142 96 L128 102 L122 116 L116 102 L102 96 L116 90 Z"
                    fill="#FBBC04"
                    stroke="#0D1321"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
            </g>
        ),
        cloud: (
            <g transform="translate(18, 18)">
                <circle cx="176" cy="56" r="34" fill="#0284C7" fillOpacity="0.16" />
                <circle cx="62" cy="144" r="24" fill="#34A853" fillOpacity="0.18" />
                <path
                    d="M66 106 H184 A26 26 0 0 0 188 55 A38 38 0 0 0 114 42 A30 30 0 0 0 66 106 Z"
                    fill="#FFFFFF"
                    stroke="#0D1321"
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                <path d="M98 106 V134 M124 106 V134 M150 106 V134" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="3 3" />
                <rect x="44" y="134" width="60" height="32" rx="8" fill="#EEF4FF" stroke="#0D1321" strokeWidth="2.4" />
                <rect x="112" y="134" width="44" height="32" rx="8" fill="#FEFCE8" stroke="#0D1321" strokeWidth="2.4" />
                <rect x="164" y="134" width="46" height="32" rx="8" fill="#ECFDF5" stroke="#0D1321" strokeWidth="2.4" />
                <circle cx="58" cy="150" r="5" fill="#4285F4" />
                <circle cx="126" cy="150" r="5" fill="#FBBC04" />
                <circle cx="178" cy="150" r="5" fill="#34A853" />
                <rect x="92" y="64" width="64" height="20" rx="10" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
                <circle cx="106" cy="74" r="4" fill="#34A853" />
                <rect x="116" y="71" width="28" height="6" rx="3" fill="#0284C7" />
            </g>
        ),
        design: (
            <g transform="translate(20, 18)">
                <circle cx="62" cy="54" r="30" fill="#4F46E5" fillOpacity="0.16" />
                <circle cx="186" cy="142" r="28" fill="#EA4335" fillOpacity="0.16" />
                <rect x="30" y="24" width="178" height="136" rx="14" fill="#FFFFFF" stroke="#0D1321" strokeWidth="3" />
                <path d="M52 126 C92 42, 146 138, 186 58" stroke="#4F46E5" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                <line x1="52" y1="126" x2="96" y2="54" stroke="#0D1321" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1="186" y1="58" x2="144" y2="128" stroke="#0D1321" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="96" cy="54" r="4.5" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2" />
                <circle cx="144" cy="128" r="4.5" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2" />
                <rect x="45" y="119" width="14" height="14" rx="3" fill="#EA4335" stroke="#0D1321" strokeWidth="2" />
                <rect x="179" y="51" width="14" height="14" rx="3" fill="#34A853" stroke="#0D1321" strokeWidth="2" />
                <circle cx="119" cy="91" r="8" fill="#FBBC04" stroke="#0D1321" strokeWidth="2" />
                <rect x="46" y="40" width="38" height="22" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.8" />
                <text x="55" y="55" fontSize="12" fontWeight="700" fill="#4F46E5" fontFamily="serif">
                    Aa
                </text>
                <g transform="translate(114, 142)">
                    <circle cx="12" cy="8" r="6" fill="#4285F4" stroke="#0D1321" strokeWidth="1.5" />
                    <circle cx="30" cy="8" r="6" fill="#EA4335" stroke="#0D1321" strokeWidth="1.5" />
                    <circle cx="48" cy="8" r="6" fill="#FBBC04" stroke="#0D1321" strokeWidth="1.5" />
                    <circle cx="66" cy="8" r="6" fill="#34A853" stroke="#0D1321" strokeWidth="1.5" />
                </g>
            </g>
        ),
        dsa: (
            <g transform="translate(18, 16)">
                <circle cx="120" cy="92" r="52" fill="#0D9488" fillOpacity="0.14" />
                <g stroke="#0D1321" strokeWidth="2.4" strokeLinecap="round">
                    <line x1="120" y1="42" x2="74" y2="86" />
                    <line x1="120" y1="42" x2="166" y2="86" />
                    <line x1="74" y1="86" x2="50" y2="128" />
                    <line x1="74" y1="86" x2="98" y2="128" />
                    <line x1="166" y1="86" x2="142" y2="128" />
                    <line x1="166" y1="86" x2="190" y2="128" />
                </g>
                <circle cx="120" cy="42" r="14" fill="#4285F4" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="74" cy="86" r="12" fill="#34A853" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="166" cy="86" r="12" fill="#FBBC04" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="50" cy="128" r="10" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="98" cy="128" r="10" fill="#EA4335" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="142" cy="128" r="10" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2.5" />
                <circle cx="190" cy="128" r="10" fill="#0D9488" stroke="#0D1321" strokeWidth="2.5" />
                <rect x="44" y="152" width="152" height="22" rx="7" fill="#FFFFFF" stroke="#0D1321" strokeWidth="2.2" />
                <line x1="82" y1="152" x2="82" y2="174" stroke="#0D1321" strokeWidth="1.8" />
                <line x1="120" y1="152" x2="120" y2="174" stroke="#0D1321" strokeWidth="1.8" />
                <line x1="158" y1="152" x2="158" y2="174" stroke="#0D1321" strokeWidth="1.8" />
                <circle cx="63" cy="163" r="4" fill="#4285F4" />
                <circle cx="101" cy="163" r="4" fill="#FBBC04" />
                <circle cx="139" cy="163" r="4" fill="#34A853" />
                <circle cx="177" cy="163" r="4" fill="#EA4335" />
            </g>
        ),
    };

    const style: CSSProperties = { display: "block" };

    return (
        <svg viewBox="0 0 280 220" className="domain-svg" style={style} aria-hidden="true">
            <circle cx="140" cy="112" r="92" fill="#FFFFFF" fillOpacity="0.62" />
            <circle cx="140" cy="112" r="76" fill={color} fillOpacity="0.06" />
            {scenes[id]}
        </svg>
    );
 }
