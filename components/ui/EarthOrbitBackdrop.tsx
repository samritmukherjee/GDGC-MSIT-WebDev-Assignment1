export default function EarthOrbitBackdrop()
 {
    return (
        <svg
            className="earth-orbit-svg"
            viewBox="0 0 420 420"
            aria-hidden="true"
        >
            <defs>
                <radialGradient id="earthGlow" cx="50%" cy="46%" r="50%">
                    <stop offset="0%" stopColor="#1A56DB" stopOpacity="0.16" />
                    <stop offset="68%" stopColor="#0284C7" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#F6F8FC" stopOpacity="0" />
                </radialGradient>
            </defs>
            <circle cx="210" cy="210" r="196" fill="url(#earthGlow)" />
            <g className="earth-spin">
                <circle
                    cx="210"
                    cy="210"
                    r="164"
                    fill="none"
                    stroke="#1A56DB"
                    strokeOpacity="0.18"
                    strokeWidth="1.2"
                />
                <ellipse
                    cx="210"
                    cy="210"
                    rx="116"
                    ry="164"
                    fill="none"
                    stroke="#1A56DB"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                />
                <ellipse
                    cx="210"
                    cy="210"
                    rx="62"
                    ry="164"
                    fill="none"
                    stroke="#0284C7"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                />
                <ellipse
                    cx="210"
                    cy="210"
                    rx="164"
                    ry="62"
                    fill="none"
                    stroke="#1A56DB"
                    strokeOpacity="0.13"
                    strokeWidth="1"
                />
                <ellipse
                    cx="210"
                    cy="210"
                    rx="164"
                    ry="118"
                    fill="none"
                    stroke="#0D1321"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                />
                <line
                    x1="46"
                    y1="210"
                    x2="374"
                    y2="210"
                    stroke="#1A56DB"
                    strokeOpacity="0.15"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                />
                <line
                    x1="210"
                    y1="46"
                    x2="210"
                    y2="374"
                    stroke="#1A56DB"
                    strokeOpacity="0.15"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                />
                <circle cx="210" cy="46" r="4.5" fill="#4285F4" />
                <circle cx="374" cy="210" r="4.5" fill="#EA4335" />
                <circle cx="210" cy="374" r="4.5" fill="#34A853" />
                <circle cx="46" cy="210" r="4.5" fill="#FBBC04" />
            </g>
        </svg>
    );
 }
