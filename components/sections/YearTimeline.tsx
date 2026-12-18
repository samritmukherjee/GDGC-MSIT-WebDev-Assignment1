"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { YEAR_MILESTONES } from "@/data/chapter";

if (typeof window !== "undefined")
 {
    gsap.registerPlugin(ScrollTrigger);
 }

export default function YearTimeline()
 {
    const secRef = useRef<HTMLElement>(null);
    const trackStageRef = useRef<HTMLDivElement>(null);
    const tramRef = useRef<HTMLDivElement>(null);
    const railFillRef = useRef<HTMLElement>(null);
    const [litCount, setLitCount] = useState(1);
    const [activeIdx, setActiveIdx] = useState(0);

    useEffect(() =>
     {
        const sectionEl = secRef.current;
        const stageEl = trackStageRef.current;
        const tramEl = tramRef.current;
        if (!sectionEl || !stageEl || !tramEl)
         {
            return;
         }

        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        function applyProgress(progress: number)
         {
            const clamped = Math.max(0, Math.min(1, progress));
            const stageWidth = stageEl?.clientWidth || 1;
            const tramWidth = tramEl?.clientWidth || 240;
            const maxTravel = Math.max(0, stageWidth - tramWidth);
            const offsetX = clamped * maxTravel;

            if (tramEl)
             {
                tramEl.style.transform = `translate3d(${offsetX.toFixed(1)}px, 0, 0)`;
             }

            const tramCenter = Math.min(1, Math.max(0, (offsetX + tramWidth * 0.52) / stageWidth));
            if (railFillRef.current)
             {
                railFillRef.current.style.transform = `scaleX(${tramCenter.toFixed(3)})`;
             }

            const stepCount = YEAR_MILESTONES.length;
            const reached = Math.max(
                1,
                Math.min(stepCount, Math.floor(clamped * (stepCount - 0.001) + 0.08) + 1)
            );
            setLitCount(reached);
            setActiveIdx(reached - 1);
         }

        if (prefersReduced)
         {
            applyProgress(1);
            setLitCount(YEAR_MILESTONES.length);
            return;
         }

        applyProgress(0);

        const media = gsap.matchMedia();

        media.add("(min-width: 861px)", () =>
         {
            const trigger = ScrollTrigger.create({
                trigger: sectionEl,
                start: "top top",
                end: () => `+=${Math.max(1500, Math.round(window.innerHeight * 2.1))}`,
                pin: true,
                pinSpacing: true,
                scrub: 0.3,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                refreshPriority: -2,
                onUpdate: (self) => applyProgress(self.progress),
                onRefresh: (self) => applyProgress(self.progress),
            });

            return () => trigger.kill();
         });

        media.add("(max-width: 860px)", () =>
         {
            const trigger = ScrollTrigger.create({
                trigger: sectionEl,
                start: "top 68%",
                end: "bottom 58%",
                scrub: 0.25,
                invalidateOnRefresh: true,
                refreshPriority: -2,
                onUpdate: (self) => applyProgress(self.progress),
                onRefresh: (self) => applyProgress(self.progress),
            });

            return () => trigger.kill();
         });

        return () => media.revert();
     }, []);

    return (
        <section
            id="journey"
            ref={secRef}
            className="sec yr-sec"
            aria-labelledby="journey-heading"
        >
            <div className="tag">
                <span>04 / The year · Start to ship</span>
                <span className="bn" lang="bn">
                    যাত্রাপথ
                </span>
            </div>

            <div className="yr-head">
                <h2 id="journey-heading" className="h2 words-h" data-words>
                    <span className="word-mask">
                        <span>Six steps from</span>
                    </span>{" "}
                    <span className="word-mask it">
                        <span>hello to shipped.</span>
                    </span>
                </h2>
                <span className="yr-meta">
                    <span className="yr-brace">{"{"}</span>{" "}
                    {String(activeIdx + 1).padStart(2, "0")} / 0{YEAR_MILESTONES.length} ·{" "}
                    {YEAR_MILESTONES[activeIdx]?.month}{" "}
                    <span className="yr-brace">{"}"}</span>
                </span>
            </div>

            <div className="tram-stage" ref={trackStageRef} aria-hidden="true">
                <div className="tram-wire" />
                <div className="tram-sprite-wrap" ref={tramRef}>
                    <img
                        src="/images/kolkata-tram.png"
                        alt=""
                        className="tram-sprite"
                        loading="eager"
                    />
                </div>
                <div className="tram-rail">
                    <i ref={railFillRef} />
                </div>
            </div>

            <div className="yr-stations" aria-hidden="true">
                {YEAR_MILESTONES.map((milestone, index) =>
                 {
                    const isLit = index < litCount;
                    const isCurrent = index === activeIdx;
                    const style = { "--sc": milestone.color } as CSSProperties;

                    return (
                        <div
                            key={milestone.step}
                            className={`yr-station ${isLit ? "lit" : ""} ${isCurrent ? "cur" : ""}`}
                            style={style}
                        >
                            <span className="yr-stem" />
                            <span className="yr-node" />
                            <small>{milestone.month}</small>
                        </div>
                    );
                 })}
            </div>

            <ol className="yr-grid">
                {YEAR_MILESTONES.map((milestone, index) =>
                 {
                    const isLit = index < litCount;
                    const isCurrent = index === activeIdx;
                    const style = { "--sc": milestone.color } as CSSProperties;

                    return (
                        <li
                            key={milestone.step}
                            className={`yr-card ${isLit ? "lit" : ""} ${isCurrent ? "cur" : ""}`}
                            style={style}
                            onMouseEnter={() =>
                             {
                                if (isLit)
                                 {
                                    setActiveIdx(index);
                                 }
                             }}
                        >
                            <div className="yr-top">
                                <span>
                                    {"{"} {milestone.step} {"}"}
                                </span>
                                <span>{milestone.month}</span>
                            </div>
                            <h3>{milestone.title}</h3>
                            <p>{milestone.desc}</p>
                        </li>
                    );
                 })}
            </ol>
        </section>
    );
 }
