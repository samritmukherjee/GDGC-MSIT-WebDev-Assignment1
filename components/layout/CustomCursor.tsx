"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface CustomCursorProps {
  disabled?: boolean;
}

export default function CustomCursor({ disabled = false }: CustomCursorProps)
 {
    const ringRef = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    const pointerPosRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() =>
     {
        const ring = ringRef.current;
        const labelEl = labelRef.current;
        if (!ring || !labelEl)
         {
            return;
         }

        function resetLabel()
         {
            ring?.classList.remove("big", "visible");
            if (labelEl)
             {
                labelEl.textContent = "";
             }
         }

        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isHoverDevice =
            window.matchMedia("(hover: hover)").matches &&
            window.matchMedia("(pointer: fine)").matches;

        if (disabled || prefersReduced || !isHoverDevice)
         {
            resetLabel();
            return;
         }

        gsap.set(ring, { xPercent: -50, yPercent: -50 });
        const moveRingX = gsap.quickTo(ring, "x", { duration: 0.24, ease: "power3.out" });
        const moveRingY = gsap.quickTo(ring, "y", { duration: 0.24, ease: "power3.out" });

        function syncAtPoint(clientX: number, clientY: number)
         {
            if (document.querySelector(".overlay"))
             {
                resetLabel();
                return;
             }

            const under = document.elementFromPoint(clientX, clientY);
            const target = under?.closest<HTMLElement>("[data-c]");
            const text = target?.dataset.c?.trim() ?? "";

            if (target && text)
             {
                ring?.classList.add("big", "visible");
                if (labelEl && labelEl.textContent !== text)
                 {
                    labelEl.textContent = text;
                 }
             }
            else
             {
                ring?.classList.remove("big");
                if (labelEl)
                 {
                    labelEl.textContent = "";
                 }
                ring?.classList.add("visible");
             }
         }

        function onPointerMove(event: PointerEvent)
         {
            pointerPosRef.current = { x: event.clientX, y: event.clientY };
            moveRingX(event.clientX);
            moveRingY(event.clientY);
            syncAtPoint(event.clientX, event.clientY);
         }

        function onMouseOver(event: MouseEvent)
         {
            pointerPosRef.current = { x: event.clientX, y: event.clientY };
            syncAtPoint(event.clientX, event.clientY);
         }

        function onMouseOut(event: MouseEvent)
         {
            if (!event.relatedTarget)
             {
                resetLabel();
                return;
             }

            syncAtPoint(event.clientX, event.clientY);
         }

        function onScrollSync()
         {
            const pos = pointerPosRef.current;
            if (!pos)
             {
                return;
             }

            syncAtPoint(pos.x, pos.y);
         }

        function onWindowLeave()
         {
            pointerPosRef.current = null;
            resetLabel();
         }

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("mouseover", onMouseOver, { passive: true });
        window.addEventListener("mouseout", onMouseOut, { passive: true });
        window.addEventListener("scroll", onScrollSync, { capture: true, passive: true });
        window.addEventListener("gdgc:scroll-sync", onScrollSync);
        document.addEventListener("mouseleave", onWindowLeave);
        window.addEventListener("blur", onWindowLeave);

        return () =>
         {
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("mouseover", onMouseOver);
            window.removeEventListener("mouseout", onMouseOut);
            window.removeEventListener("scroll", onScrollSync, { capture: true });
            window.removeEventListener("gdgc:scroll-sync", onScrollSync);
            document.removeEventListener("mouseleave", onWindowLeave);
            window.removeEventListener("blur", onWindowLeave);
            resetLabel();
         };
     }, [disabled]);

    return (
        <div className="cr" ref={ringRef} aria-hidden="true">
            <span ref={labelRef} />
        </div>
    );
 }
