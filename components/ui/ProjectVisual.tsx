import type { CSSProperties } from "react";
import { GdgcChevrons } from "@/components/layout/BrandLogo";

interface ProjectVisualProps {
  id: string;
  image?: string;
  title: string;
  color?: string;
}

export default function ProjectVisual({
  id,
  image,
  title,
  color = "#1A56DB",
}: ProjectVisualProps)
 {
    const style = { "--pc": color } as CSSProperties;

    return (
        <div className="work-pv-art" style={style}>
            <div className="work-pv-top">
                <GdgcChevrons size={24} outline />
                <span className="work-pv-brace">
                    <i>{"{"}</i> {title} <i>{"}"}</i>
                </span>
            </div>
            <div className="work-pv-img-wrap">
                {image ? (
                    <img src={image} alt="" className="work-pv-img" />
                ) : id === "anuvaad" ? (
                    <div className="work-pv-specimen work-pv-anuvaad" aria-hidden="true">
                        <div className="anuvaad-pane">
                            <small>BN · বাংলা</small>
                            <span className="specimen-bn bn" lang="bn">
                                কোড নোটস
                            </span>
                        </div>
                        <span className="specimen-arrow">↔</span>
                        <div className="anuvaad-pane">
                            <small>EN · GLOSSARY</small>
                            <span className="specimen-en">Code Notes</span>
                        </div>
                    </div>
                ) : id === "bustrack" ? (
                    <div className="work-pv-specimen work-pv-bustrack" aria-hidden="true">
                        <svg viewBox="0 0 260 112" className="bustrack-svg">
                            <path
                                d="M22 86 C64 84, 78 34, 130 42 C178 48, 198 24, 238 28"
                                fill="none"
                                stroke="#0284C7"
                                strokeWidth="2.5"
                                strokeDasharray="5 5"
                                strokeLinecap="round"
                            />
                            <circle cx="22" cy="86" r="5" fill="#0D1321" />
                            <circle cx="130" cy="42" r="5.5" fill="#FBBC04" stroke="#0D1321" strokeWidth="1.5" />
                            <circle cx="238" cy="28" r="9" fill="rgba(5,150,105,0.18)" />
                            <circle cx="238" cy="28" r="4.5" fill="#059669" />
                            <text x="16" y="104" fontSize="9.5" fill="#475569" fontFamily="ui-monospace, monospace">
                                RUBY
                            </text>
                            <text x="114" y="60" fontSize="9.5" fill="#0D1321" fontFamily="ui-monospace, monospace" fontWeight="700">
                                SHUTTLE
                            </text>
                            <text x="206" y="17" fontSize="9.5" fill="#059669" fontFamily="ui-monospace, monospace" fontWeight="700">
                                MSIT
                            </text>
                        </svg>
                    </div>
                ) : (
                    <div className="work-pv-specimen work-pv-rangoli" aria-hidden="true">
                        <div className="rangoli-swatches">
                            <span className="swatch" style={{ background: "#4285F4" }} />
                            <span className="swatch" style={{ background: "#EA4335" }} />
                            <span className="swatch" style={{ background: "#FBBC04" }} />
                            <span className="swatch" style={{ background: "#34A853" }} />
                        </div>
                        <div className="rangoli-meta">
                            <span className="rangoli-type">Aa · ক</span>
                            <small>4 tokens · 8px grid</small>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
 }
