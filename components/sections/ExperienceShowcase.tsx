"use client";

import type { CSSProperties } from "react";
import { GdgcChevrons } from "@/components/layout/BrandLogo";
import { PATHWAYS } from "@/data/chapter";

interface ExperienceShowcaseProps {
  onJoin: (audience: string) => void;
}

const KOLKATA_MOTIFS: Record<
  string,
  { stop: string; stopBn: string; sticker: string }
> = {
  "01": {
    stop: "ESPLANADE · STOP 01",
    stopBn: "এসপ্ল্যানেড",
    sticker: "/images/stickers/taxi.png",
  },
  "02": {
    stop: "COLLEGE ST · STOP 02",
    stopBn: "কলেজ স্ট্রিট",
    sticker: "/images/stickers/bridge.png",
  },
  "03": {
    stop: "SECTOR V · STOP 03",
    stopBn: "সেক্টর ফাইভ",
    sticker: "/images/stickers/tram.png",
  },
};

export default function ExperienceShowcase({ onJoin }: ExperienceShowcaseProps)
 {
    return (
        <section
            className="sec path-sec"
            id="experience"
            aria-labelledby="exp-heading"
        >
            <div className="tag">
                <span>05 / Campus pathways</span>
                <span className="bn" lang="bn">
                    ক্যাম্পাস থেকে ক্যারিয়ার
                </span>
            </div>

            <div className="path-head">
                <h2 id="exp-heading" className="h2 words-h" data-words>
                    <span className="word-mask">
                        <span>Built for every</span>
                    </span>{" "}
                    <span className="word-mask it">
                        <span>year on campus.</span>
                    </span>
                </h2>

                <div className="path-head-aside">
                    <div className="path-enamel-sign" aria-hidden="true">
                        <span className="enamel-pin" />
                        <div className="enamel-text">
                            <strong lang="bn" className="bn">
                                রবি টেগোর রোড · এমএসআইটি
                            </strong>
                            <small>EAST KOLKATA · CAMPUS CORRIDOR</small>
                        </div>
                        <span className="enamel-pin" />
                    </div>
                    <p className="path-lead">
                        Whether you are opening your editor for the first time or mentoring a
                        squad, there is a dedicated GDGC MSIT track ready for you.
                    </p>
                </div>
            </div>

            <div className="path-grid">
                {PATHWAYS.map((pathway) =>
                 {
                    const style = {
                        "--pc": pathway.color,
                        "--pt": pathway.tint,
                    } as CSSProperties;
                    const motif = KOLKATA_MOTIFS[pathway.step] ?? KOLKATA_MOTIFS["01"];

                    return (
                        <article key={pathway.step} className="path-card" style={style}>
                            <img
                                src={motif.sticker}
                                alt=""
                                aria-hidden="true"
                                className="path-wc-motif"
                                loading="lazy"
                            />
                            <span className="path-watermark" aria-hidden="true">
                                {pathway.open}
                                {pathway.close}
                            </span>

                            <div className="path-card-top">
                                <div className="path-code-id">
                                    <GdgcChevrons size={20} outline={false} />
                                    <span>
                                        <b>{pathway.open}</b> {pathway.step} · {pathway.tag}{" "}
                                        <b>{pathway.close}</b>
                                    </span>
                                </div>
                                <span className="path-badge">{pathway.audience}</span>
                            </div>

                            <div className="path-stop-plaque">
                                <span className="stop-dot" aria-hidden="true" />
                                <span>{motif.stop}</span>
                                <em className="bn" lang="bn">
                                    {motif.stopBn}
                                </em>
                            </div>

                            <h3>{pathway.title}</h3>
                            <p className="path-summary">{pathway.summary}</p>

                            <ol className="path-list">
                                {pathway.points.map((point, index) => (
                                    <li key={point}>
                                        <span className="path-pt-idx">0{index + 1}</span>
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ol>

                            <div className="path-foot">
                                <button
                                    type="button"
                                    className="btn l path-btn"
                                    data-c="Join"
                                    onClick={() => onJoin(pathway.audience)}
                                >
                                    <span>{pathway.cta}</span>
                                    <span aria-hidden="true">→</span>
                                </button>
                                <span className="path-dots" aria-hidden="true">
                                    <i style={{ background: "#4285F4" }} />
                                    <i style={{ background: "#EA4335" }} />
                                    <i style={{ background: "#FBBC04" }} />
                                    <i style={{ background: "#34A853" }} />
                                </span>
                            </div>
                        </article>
                    );
                 })}
            </div>
        </section>
    );
 }
