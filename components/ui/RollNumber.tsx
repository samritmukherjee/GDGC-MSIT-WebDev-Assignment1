"use client";

import { useEffect, useRef, useState } from "react";

interface RollNumberProps {
  to: number;
  suffix?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export default function RollNumber({ to, suffix = "" }: RollNumberProps)
 {
    const ref = useRef<HTMLSpanElement>(null);
    const [shown, setShown] = useState(false);
    const [reduced, setReduced] = useState(false);

    useEffect(() =>
     {
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (prefersReduced.matches)
         {
            setReduced(true);
            setShown(true);
            return;
         }

        const node = ref.current;
        if (!node || !("IntersectionObserver" in window))
         {
            setShown(true);
            return;
         }

        const observer = new IntersectionObserver(
            ([entry]) =>
             {
                if (entry?.isIntersecting)
                 {
                    setShown(true);
                    observer.disconnect();
                 }
             },
            { threshold: 0.35 }
        );
        observer.observe(node);

        return () => observer.disconnect();
     }, []);

    const chars = String(to).split("");

    return (
        <span ref={ref} className="roll-num" aria-label={`${to}${suffix}`}>
            <span className="roll-num-visual" aria-hidden="true">
                {chars.map((char, index) =>
                 {
                    const digit = Number(char);
                    const delayMs = index * 80;
                    const extraTurns = index === chars.length - 1 ? 10 : 0;
                    const targetIndex = shown ? digit + extraTurns : 0;
                    const reel = extraTurns ? [...DIGITS, ...DIGITS] : DIGITS;

                    return (
                        <span className="roll-col" key={`${index}-${char}`}>
                            <span
                                className="roll-strip"
                                style={{
                                    transform: `translateY(-${targetIndex}em)`,
                                    transition: reduced
                                        ? "none"
                                        : `transform ${1.05 + index * 0.14}s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
                                }}
                            >
                                {reel.map((numeral, cellIndex) => (
                                    <span className="roll-cell" key={cellIndex}>
                                        {numeral}
                                    </span>
                                ))}
                            </span>
                        </span>
                    );
                 })}
                {suffix ? <span className="roll-suffix">{suffix}</span> : null}
            </span>
        </span>
    );
 }
