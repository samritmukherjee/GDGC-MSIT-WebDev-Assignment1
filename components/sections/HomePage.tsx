"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  DOMAINS,
  EVENTS,
  FAQ,
  MANIFESTO_WORDS,
  MARQUEE_ITEMS,
  PROJECTS,
  QUOTES,
  STATS,
  TEAM,
} from "@/data/chapter";
import type { AuthModalState, ShippedProject } from "@/types/chapter";
import { GdgcChevrons, Logo } from "@/components/layout/BrandLogo";
import CustomCursor from "@/components/layout/CustomCursor";
import KolkataBackdrop from "@/components/layout/KolkataBackdrop";
import AuthModal from "@/components/ui/AuthModal";
import DomainVisual from "@/components/ui/DomainVisual";
import EarthOrbitBackdrop from "@/components/ui/EarthOrbitBackdrop";
import ProjectVisual from "@/components/ui/ProjectVisual";
import RollNumber from "@/components/ui/RollNumber";
import StatPattern from "@/components/ui/StatPattern";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ExperienceShowcase from "./ExperienceShowcase";
import HalftoneWordmark from "./HalftoneWordmark";
import YearTimeline from "./YearTimeline";

if (typeof window !== "undefined")
 {
    gsap.registerPlugin(ScrollTrigger);
 }

const NAV_ITEMS: readonly (readonly [string, string])[] = [
  ["#about", "About"],
  ["#domains", "Domains"],
  ["#events", "Events"],
  ["#journey", "Timeline"],
  ["#work", "Work"],
  ["#faq", "FAQ"],
];

function RollLabel({ children }: { children: ReactNode })
 {
    return (
        <span className="cta-roll">
            <span>{children}</span>
            <span aria-hidden="true">{children}</span>
        </span>
    );
 }

interface SplitHeadingProps {
  id?: string;
  strong: string;
  italic?: string;
  className?: string;
}

function SplitHeading({
  id,
  strong,
  italic,
  className = "h2",
}: SplitHeadingProps)
 {
    const strongWords = strong.split(" ");
    const italicWords = italic ? italic.split(" ") : [];
    const tokens = [
        ...strongWords.map((word) => ({ word, italic: false })),
        ...italicWords.map((word) => ({ word, italic: true })),
    ];

    return (
        <h2 id={id} className={`${className} words-h`} data-words>
            {tokens.map((item, idx) => (
                <span key={idx} className={`word-mask ${item.italic ? "it" : ""}`}>
                    <span style={{ transitionDelay: `${idx * 55}ms` }}>{item.word}</span>
                    {idx < tokens.length - 1 ? " " : ""}
                </span>
            ))}
        </h2>
    );
 }

interface StretchPillProps {
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  variant?: "primary" | "ink";
  dataC?: string;
  children: ReactNode;
}

function StretchPill({
  href,
  onClick,
  variant = "primary",
  dataC,
  children,
}: StretchPillProps)
 {
    const className = `pill-btn pill-btn--${variant}`;
    const inner = (
        <>
            <span className="pill-btn__dot" aria-hidden="true">
                <span>→</span>
            </span>
            <span className="pill-btn__text">{children}</span>
        </>
    );

    if (href)
     {
        return (
            <a href={href} className={className} data-c={dataC} onClick={onClick}>
                {inner}
            </a>
        );
     }

    return (
        <button type="button" className={className} data-c={dataC} onClick={onClick}>
            {inner}
        </button>
    );
 }

export default function HomePage()
 {
    const rootRef = useRef<HTMLDivElement>(null);
    const navRef = useRef<HTMLElement>(null);
    const heroRef = useRef<HTMLElement>(null);
    const preRef = useRef<HTMLDivElement>(null);
    const preRoadRef = useRef<HTMLDivElement>(null);
    const preTaxiRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const trkRef = useRef<HTMLDivElement>(null);
    const tmRef = useRef<HTMLDivElement>(null);
    const hnRef = useRef<HTMLSpanElement>(null);
    const hbRef = useRef<HTMLElement>(null);
    const workPreviewRef = useRef<HTMLDivElement>(null);
    const lenisRef = useRef<Lenis | null>(null);
    const rsvpTimersRef = useRef<Record<string, number>>({});

    const [preDone, setPreDone] = useState(false);
    const [activeNav, setActiveNav] = useState("#about");
    const [clock, setClock] = useState("");
    const [hoveredWork, setHoveredWork] = useState<ShippedProject | null>(null);
    const [selectedWork, setSelectedWork] = useState<ShippedProject | null>(null);
    const [rsvpNotices, setRsvpNotices] = useState<Record<string, boolean>>({});
    const [quoteIdx, setQuoteIdx] = useState(0);
    const [openFaq, setOpenFaq] = useState(-1);
    const [menuOpen, setMenuOpen] = useState(false);
    const [modal, setModal] = useState<AuthModalState | null>(null);
    const [toast, setToast] = useState("");

    useEffect(() =>
     {
        function updateClock()
         {
            try
             {
                const formatted = new Date().toLocaleTimeString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                });
                setClock(formatted);
             }
            catch
             {
                setClock("");
             }
         }

        updateClock();
        const timer = setInterval(updateClock, 20000);

        return () => clearInterval(timer);
     }, []);

    useEffect(() =>
     {
        const timer = setTimeout(() =>
         {
            setQuoteIdx((prev) => (prev + 1) % QUOTES.length);
         }, 7000);

        return () => clearTimeout(timer);
     }, [quoteIdx]);

    useEffect(() =>
     {
        if (!toast)
         {
            return;
         }

        const timer = setTimeout(() => setToast(""), 3500);

        return () => clearTimeout(timer);
     }, [toast]);

    useEffect(() =>
     {
        const timers = rsvpTimersRef.current;

        return () =>
         {
            Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
         };
     }, []);

    useEffect(() =>
     {
        if (!selectedWork)
         {
            return;
         }

        function onKey(event: KeyboardEvent)
         {
            if (event.key === "Escape")
             {
                setSelectedWork(null);
             }
         }

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
     }, [selectedWork]);

    useEffect(() =>
     {
        const lenis = lenisRef.current;
        if (!lenis)
         {
            return;
         }

        if (menuOpen || modal || selectedWork)
         {
            lenis.stop();
         }
        else if (preDone)
         {
            lenis.start();
         }
     }, [menuOpen, modal, selectedWork, preDone]);

    useEffect(() =>
     {
        const root = rootRef.current;
        if (!root)
         {
            return;
         }

        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const isHoverDevice = !window.matchMedia("(hover: none)").matches;

        const lenis = new Lenis({ lerp: 0.1 });
        lenisRef.current = lenis;
        lenis.stop();

        lenis.on("scroll", (scrollState) =>
         {
            ScrollTrigger.update();
            window.dispatchEvent(new Event("gdgc:scroll-sync"));

            if (navRef.current)
             {
                let navScale = Math.min(1, Math.max(0, (scrollState.scroll - 40) / 360));
                if (prefersReduced)
                 {
                    navScale = scrollState.scroll > 120 ? 1 : 0;
                 }

                navRef.current.style.setProperty("--ns", navScale.toFixed(3));
                navRef.current.classList.toggle("compact", navScale > 0.55);
             }

            if (heroRef.current && !prefersReduced)
             {
                const heroScroll = Math.min(1, Math.max(0, scrollState.scroll / window.innerHeight));
                heroRef.current.style.setProperty("--hs", heroScroll.toFixed(3));
             }
         });

        const rafTick = (timeSeconds: number) => lenis.raf(timeSeconds * 1000);
        gsap.ticker.add(rafTick);
        gsap.ticker.lagSmoothing(0);

        const wordTargets = root.querySelectorAll("[data-words]");
        let wordObserver: IntersectionObserver | null = null;

        if (prefersReduced || !("IntersectionObserver" in window))
         {
            wordTargets.forEach((element) => element.classList.add("is-in"));
         }
        else
         {
            wordObserver = new IntersectionObserver(
                (entries) =>
                 {
                    entries.forEach((entry) =>
                     {
                        if (!entry.isIntersecting)
                         {
                            return;
                         }

                        entry.target.classList.add("is-in");
                        wordObserver?.unobserve(entry.target);
                     });
                 },
                { rootMargin: "0px 0px -8% 0px" }
            );
            wordTargets.forEach((element) => wordObserver?.observe(element));
         }

        let sectionObserver: IntersectionObserver | null = null;
        if ("IntersectionObserver" in window)
         {
            const sectionIds = NAV_ITEMS.map(([href]) => href.slice(1));
            sectionObserver = new IntersectionObserver(
                (entries) =>
                 {
                    entries.forEach((entry) =>
                     {
                        if (entry.isIntersecting)
                         {
                            setActiveNav(`#${entry.target.id}`);
                         }
                     });
                 },
                { rootMargin: "-38% 0px -48% 0px" }
            );
            sectionIds.forEach((id) =>
             {
                const element = document.getElementById(id);
                if (element)
                 {
                    sectionObserver?.observe(element);
                 }
             });
         }

        const params = new URLSearchParams(window.location.search);
        const isAdminRedirect = params.get("auth") === "admin";
        if (isAdminRedirect)
         {
            const reason = params.get("reason");
            setModal({
                eventName: "",
                initialTab: "admin",
                notice: reason === "inactivity"
                    ? "You have been logged out due to inactivity. Please log in again."
                    : undefined,
            });
            window.history.replaceState(null, "", "/");
         }

        const ctx = gsap.context(() =>
         {
            if (prefersReduced || isAdminRedirect)
             {
                gsap.set(".hero .ln>span", { y: 0, yPercent: 0 });
                gsap.set(".mw", { opacity: 1 });
                heroRef.current?.classList.add("hero-ready");
                setPreDone(true);
                lenis.start();
             }
            else
             {
                const progressState = { value: 0 };
                gsap.set(".hero .ln>span", { yPercent: 108 });
                gsap
                    .timeline({
                        onComplete: () =>
                         {
                            setPreDone(true);
                            lenis.start();
                            ScrollTrigger.refresh();
                         },
                    })
                    .to(progressState, {
                        value: 1,
                        duration: 1.45,
                        ease: "power2.inOut",
                        onUpdate: () =>
                         {
                            const roadWidth = preRoadRef.current?.clientWidth ?? 280;
                            const taxiWidth = preTaxiRef.current?.clientWidth ?? 78;
                            const maxTravel = Math.max(0, roadWidth - taxiWidth);

                            if (preTaxiRef.current)
                             {
                                const shiftX = (progressState.value * maxTravel).toFixed(1);
                                preTaxiRef.current.style.transform = `translate3d(${shiftX}px, 0, 0)`;
                             }
                         },
                    })
                    .to(preRef.current, {
                        yPercent: -101,
                        duration: 0.9,
                        ease: "expo.inOut",
                        onStart: () =>
                         {
                            heroRef.current?.classList.add("hero-ready");
                         },
                    })
                    .to(
                        ".hero .ln>span",
                        {
                            y: 0,
                            yPercent: 0,
                            duration: 1.2,
                            ease: "expo.out",
                            stagger: 0.1,
                        },
                        "-=.4"
                    )
                    .from(
                        ".hero .top,.hero .sub,.hero .cta",
                        {
                            opacity: 0,
                            y: 24,
                            duration: 0.9,
                            stagger: 0.12,
                            ease: "power3.out",
                        },
                        "-=.8"
                    )
                    .from(
                        ".cd1,.cd2,.cd3",
                        {
                            scale: 0.72,
                            opacity: 0,
                            y: 18,
                            duration: 1.05,
                            ease: "back.out(1.5)",
                            stagger: 0.11,
                        },
                        "-=0.85"
                    );
             }

            gsap.to(barRef.current, {
                scaleX: 1,
                ease: "none",
                scrollTrigger: { scrub: 0.2, start: 0, end: "max" },
            });

            gsap.fromTo(
                ".mw",
                { opacity: 0.16 },
                {
                    opacity: 1,
                    stagger: 0.06,
                    ease: "none",
                    scrollTrigger: {
                        trigger: "#mani",
                        start: "top 82%",
                        end: "bottom 42%",
                        scrub: 0.25,
                        invalidateOnRefresh: true,
                    },
                }
            );

            gsap.utils.toArray<HTMLElement>(".stat,.wl li,.path-card").forEach((element) =>
             {
                gsap.from(element, {
                    y: 44,
                    opacity: 0,
                    duration: 0.85,
                    ease: "power3.out",
                    scrollTrigger: { trigger: element, start: "top 90%" },
                });
             });

            gsap.from(".earth-orbit-svg", {
                scale: 0.72,
                rotate: -36,
                opacity: 0,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: { trigger: ".about-earth-stage", start: "top 86%" },
            });

            gsap.from(".about-bridge-img", {
                y: 54,
                scale: 0.9,
                opacity: 0,
                duration: 1.15,
                delay: 0.12,
                ease: "expo.out",
                scrollTrigger: { trigger: ".about-earth-stage", start: "top 86%" },
            });

            const media = gsap.matchMedia();
            media.add("(min-width: 861px)", () =>
             {
                const track = trkRef.current;
                if (!track)
                 {
                    return;
                 }

                const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
                gsap.to(track, {
                    x: () => -distance(),
                    ease: "none",
                    scrollTrigger: {
                        trigger: "#domains",
                        start: "top top",
                        end: () => `+=${distance()}`,
                        pin: true,
                        scrub: 0.6,
                        invalidateOnRefresh: true,
                        onUpdate: (self) =>
                         {
                            if (hbRef.current)
                             {
                                hbRef.current.style.transform = `scaleX(${self.progress})`;
                             }
                            if (hnRef.current)
                             {
                                hnRef.current.textContent = "0" + Math.min(6, Math.floor(self.progress * 6) + 1);
                             }
                         },
                    },
                });
             });

            const eventCards = gsap.utils.toArray<HTMLElement>(".evc");
            eventCards.forEach((card, i) =>
             {
                if (i < eventCards.length - 1 && card.firstElementChild)
                 {
                    gsap.to(card.firstElementChild, {
                        scale: 0.94,
                        opacity: 0.45,
                        ease: "none",
                        scrollTrigger: {
                            trigger: eventCards[i + 1],
                            start: "top 85%",
                            end: "top 20%",
                            scrub: true,
                        },
                    });
                 }
             });
         }, root);

        const cleanups: (() => void)[] = [];
        if (isHoverDevice && !prefersReduced)
         {
            const parallax = Array.from(root.querySelectorAll<HTMLElement>("[data-d]")).map(
                (element) => ({
                    setX: gsap.quickTo(element, "x", { duration: 1.2 }),
                    setY: gsap.quickTo(element, "y", { duration: 1.2 }),
                    depth: Number(element.dataset.d),
                })
            );

            function onMouseMove(event: globalThis.MouseEvent)
             {
                const normX = event.clientX / window.innerWidth - 0.5;
                const normY = event.clientY / window.innerHeight - 0.5;
                parallax.forEach(({ setX, setY, depth }) =>
                 {
                    setX(normX * depth);
                    setY(normY * Math.abs(depth));
                 });
             }

            window.addEventListener("mousemove", onMouseMove, { passive: true });
            cleanups.push(() => window.removeEventListener("mousemove", onMouseMove));

            root.querySelectorAll<HTMLElement>(".btn.xl,.btn.s").forEach((element) =>
             {
                function onMagnetMove(event: globalThis.MouseEvent)
                 {
                    const rect = element.getBoundingClientRect();
                    gsap.to(element, {
                        x: (event.clientX - rect.left - rect.width / 2) * 0.25,
                        y: (event.clientY - rect.top - rect.height / 2) * 0.35,
                        duration: 0.4,
                    });
                 }

                function onMagnetLeave()
                 {
                    gsap.to(element, {
                        x: 0,
                        y: 0,
                        duration: 0.8,
                        ease: "elastic.out(1,.4)",
                    });
                 }

                element.addEventListener("mousemove", onMagnetMove);
                element.addEventListener("mouseleave", onMagnetLeave);
                cleanups.push(() =>
                 {
                    element.removeEventListener("mousemove", onMagnetMove);
                    element.removeEventListener("mouseleave", onMagnetLeave);
                 });
             });
         }

        const marqueeTrack = tmRef.current;
        let marqueeRaf = 0;
        if (marqueeTrack)
         {
            let hovering = false;
            let dragging = false;
            let startX = 0;
            let startScroll = 0;
            let touching = false;

            function onEnter()
             {
                hovering = true;
             }

            function onLeave()
             {
                hovering = false;
                dragging = false;
                marqueeTrack?.classList.remove("is-dragging");
             }

            function onPointerDown(event: PointerEvent)
             {
                if (event.pointerType === "touch")
                 {
                    touching = true;
                    return;
                 }

                dragging = true;
                startX = event.clientX;
                startScroll = marqueeTrack?.scrollLeft ?? 0;
                marqueeTrack?.classList.add("is-dragging");
             }

            function onPointerMove(event: PointerEvent)
             {
                if (!dragging || !marqueeTrack)
                 {
                    return;
                 }

                const delta = event.clientX - startX;
                marqueeTrack.scrollLeft = startScroll - delta;
             }

            function onPointerUp()
             {
                dragging = false;
                touching = false;
                marqueeTrack?.classList.remove("is-dragging");
             }

            function onTouchStart()
             {
                touching = true;
             }

            function onTouchEnd()
             {
                touching = false;
             }

            function step()
             {
                const inner = marqueeTrack?.firstElementChild as HTMLElement | null;
                if (marqueeTrack && inner && !prefersReduced && !hovering && !dragging && !touching)
                 {
                    const halfWidth = inner.scrollWidth / 2;
                    if (halfWidth > 0)
                     {
                        marqueeTrack.scrollLeft += 0.55;
                        if (marqueeTrack.scrollLeft >= halfWidth)
                         {
                            marqueeTrack.scrollLeft -= halfWidth;
                         }
                     }
                 }

                marqueeRaf = window.requestAnimationFrame(step);
             }

            marqueeTrack.addEventListener("mouseenter", onEnter);
            marqueeTrack.addEventListener("mouseleave", onLeave);
            marqueeTrack.addEventListener("pointerdown", onPointerDown);
            window.addEventListener("pointermove", onPointerMove, { passive: true });
            window.addEventListener("pointerup", onPointerUp);
            marqueeTrack.addEventListener("touchstart", onTouchStart, { passive: true });
            marqueeTrack.addEventListener("touchend", onTouchEnd, { passive: true });
            marqueeTrack.addEventListener("touchcancel", onTouchEnd, { passive: true });
            marqueeRaf = window.requestAnimationFrame(step);

            cleanups.push(() =>
             {
                window.cancelAnimationFrame(marqueeRaf);
                marqueeTrack.removeEventListener("mouseenter", onEnter);
                marqueeTrack.removeEventListener("mouseleave", onLeave);
                marqueeTrack.removeEventListener("pointerdown", onPointerDown);
                window.removeEventListener("pointermove", onPointerMove);
                window.removeEventListener("pointerup", onPointerUp);
                marqueeTrack.removeEventListener("touchstart", onTouchStart);
                marqueeTrack.removeEventListener("touchend", onTouchEnd);
                marqueeTrack.removeEventListener("touchcancel", onTouchEnd);
             });
         }

        const onLoad = () => ScrollTrigger.refresh();
        window.addEventListener("load", onLoad);
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () =>
         {
            window.removeEventListener("load", onLoad);
            wordObserver?.disconnect();
            sectionObserver?.disconnect();
            cleanups.forEach((cleanup) => cleanup());
            gsap.ticker.remove(rafTick);
            lenis.destroy();
            lenisRef.current = null;
            ctx.revert();
         };
     }, []);

    function handleWorkMove(event: MouseEvent<HTMLLIElement>, project: ShippedProject)
     {
        setHoveredWork(project);
        if (workPreviewRef.current)
         {
            gsap.to(workPreviewRef.current, {
                x: event.clientX,
                y: event.clientY,
                duration: 0.35,
                ease: "power3.out",
            });
         }
     }

    function handleWorkTap(project: ShippedProject)
     {
        if (
            typeof window !== "undefined" &&
            window.matchMedia("(hover: none), (max-width: 860px)").matches
        )
         {
            setSelectedWork(project);
         }
     }

    function handleTrackScroll()
     {
        const track = trkRef.current;
        if (!track || window.innerWidth > 860)
         {
            return;
         }

        const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
        const progress = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));

        if (hbRef.current)
         {
            hbRef.current.style.transform = `scaleX(${progress.toFixed(3)})`;
         }
        if (hnRef.current)
         {
            hnRef.current.textContent =
                "0" + Math.min(DOMAINS.length, Math.floor(progress * (DOMAINS.length - 0.01)) + 1);
         }
     }

    function handleEventRsvp(eventTitle: string)
     {
        setRsvpNotices((prev) => ({ ...prev, [eventTitle]: true }));
        if (rsvpTimersRef.current[eventTitle])
         {
            window.clearTimeout(rsvpTimersRef.current[eventTitle]);
         }

        rsvpTimersRef.current[eventTitle] = window.setTimeout(() =>
         {
            setRsvpNotices((prev) => ({ ...prev, [eventTitle]: false }));
         }, 4500);
     }

    function scrollToSection(
      event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
      href: string
    )
     {
        event.preventDefault();
        setMenuOpen(false);
        const target = document.querySelector<HTMLElement>(href);
        if (!target)
         {
            return;
         }

        const isDesktopPinnedDomain = href === "#domains" && window.innerWidth > 860;
        const targetOffset = href === "#top" || isDesktopPinnedDomain ? 0 : -72;

        if (lenisRef.current)
         {
            lenisRef.current.start();
            window.requestAnimationFrame(() =>
             {
                lenisRef.current?.scrollTo(target, {
                    duration: 1.15,
                    offset: targetOffset,
                    force: true,
                });
             });
         }
        else
         {
            const top = target.getBoundingClientRect().top + window.scrollY + targetOffset;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
         }
     }

    function openAuth(eventName = "")
     {
        setMenuOpen(false);
        setModal({ eventName });
     }

    function handleNewsletter(event: FormEvent<HTMLFormElement>)
     {
        event.preventDefault();
        setToast("You’re on the list. See you in your inbox.");
        event.currentTarget.reset();
     }

    return (
        <div ref={rootRef} className="site-shell">
            <div className="bg-ground" aria-hidden="true">
                <span className="bg-grid" />
                <span className="bg-grain" />
            </div>
            <KolkataBackdrop />

            {!preDone && (
                <div className="pre" ref={preRef} aria-hidden="true">
                    <img
                        src="/images/chapter-kolkata.png"
                        alt=""
                        className="pre-bridge"
                    />
                    <div className="pre-card">
                        <div className="pre-brand">
                            <GdgcChevrons size={46} outline />
                            <span className="pre-bn bn" lang="bn">
                                স্বাগতম · কলকাতা
                            </span>
                        </div>
                        <div className="pre-road-wrap">
                            <div className="pre-road" ref={preRoadRef}>
                                <div className="pre-taxi" ref={preTaxiRef}>
                                    <img src="/images/kolkata-taxi.png" alt="" />
                                </div>
                                <span className="pre-lane-line" />
                            </div>
                            <div className="pre-stops">
                                <span>RUBY PARK</span>
                                <span>→</span>
                                <span>MSIT CAMPUS</span>
                            </div>
                        </div>
                        <p className="pre-sub">
                            GDGC <em>MSIT</em> · Meghnad Saha Institute of Technology
                        </p>
                    </div>
                </div>
            )}

            <CustomCursor disabled={menuOpen || !!modal || !!selectedWork} />
            <div className="pbar" ref={barRef} aria-hidden="true" />

            <div
                ref={workPreviewRef}
                className={`work-pv ${hoveredWork ? "on" : ""}`}
                aria-hidden="true"
            >
                {hoveredWork ? (
                    <>
                        <ProjectVisual
                            id={hoveredWork.id}
                            image={hoveredWork.image}
                            title={hoveredWork.t}
                            color={hoveredWork.c}
                        />
                        <div className="work-pv-meta">
                            <strong>{hoveredWork.t}</strong>
                            <span>{hoveredWork.tc}</span>
                        </div>
                    </>
                ) : null}
            </div>

            <nav className="nav" ref={navRef}>
                <a
                    href="#top"
                    className="nav-brand"
                    aria-label="GDGC MSIT home"
                    onClick={(event) => scrollToSection(event, "#top")}
                >
                    <Logo />
                </a>
                <div className="nl">
                    {NAV_ITEMS.map(([href, label]) => (
                        <a
                            key={href}
                            href={href}
                            className={activeNav === href ? "active" : undefined}
                            onClick={(event) => scrollToSection(event, href)}
                        >
                            {label}
                        </a>
                    ))}
                </div>
                <div className="nr">
                    <ThemeToggle variant="nav" />
                    <button
                        type="button"
                        className="btn s"
                        data-c="Join"
                        onClick={() => openAuth()}
                    >
                        <RollLabel>Join / Login</RollLabel>
                    </button>
                    <button
                        type="button"
                        className="burger"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((prev) => !prev)}
                    >
                        <i />
                        <i />
                    </button>
                </div>
            </nav>

            <div className={`menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
                <div className="menu-head">
                    <a
                        href="#top"
                        className="nav-brand"
                        aria-label="GDGC MSIT home"
                        onClick={(event) => scrollToSection(event, "#top")}
                    >
                        <Logo />
                    </a>
                    <button
                        type="button"
                        className="menu-close"
                        aria-label="Close menu"
                        onClick={() => setMenuOpen(false)}
                    >
                        ×
                    </button>
                </div>
                <div className="menu-links">
                    {NAV_ITEMS.map(([href, label], i) => (
                        <a key={href} href={href} onClick={(event) => scrollToSection(event, href)}>
                            <small>0{i + 1}</small>
                            {label}
                        </a>
                    ))}
                </div>
                <div className="menu-actions">
                    <ThemeToggle variant="menu" />
                    <button type="button" className="btn s" onClick={() => openAuth()}>
                        Join / Login
                    </button>
                </div>
            </div>

            <header className="hero" id="top" ref={heroRef}>
                <div className="hero-copy">
                    <div className="top">
                        <span className="cohort-tag">Autumn 2026 · Open to all branches</span>
                        <span className="hero-bn-tag bn" lang="bn">
                            স্বাগতম · কলকাতা
                        </span>
                        <span>{clock ? `${clock} IST · GDGC MSIT` : "GDGC MSIT · Kolkata"}</span>
                    </div>
                    <h1 aria-label="Where campus coders become builders.">
                        <span className="ln">
                            <span>Where campus</span>
                        </span>
                        <span className="ln">
                            <span>coders become</span>
                        </span>
                        <span className="ln">
                            <span className="it">builders.</span>
                        </span>
                    </h1>
                    <div className="hero-bn-line">
                        <span className="bn" lang="bn">
                            কোড · আড্ডা · নির্মাণ
                        </span>
                        <span>Code, adda &amp; real campus software</span>
                    </div>
                    <p className="sub">
                        A student community at Meghnad Saha Institute of Technology where
                        curiosity turns into shipped projects, hackathon wins and lifelong
                        friends.
                    </p>
                    <div className="cta">
                        <StretchPill
                            variant="primary"
                            dataC="Join"
                            onClick={() => openAuth()}
                        >
                            Become a member
                        </StretchPill>
                        <StretchPill
                            href="#events"
                            variant="ink"
                            onClick={(event) => scrollToSection(event, "#events")}
                        >
                            See what’s on
                        </StretchPill>
                    </div>
                </div>

                <div className="cl">
                    <div className="cd1 hero-campus-float" data-d="-18">
                        <img
                            src="/images/msit-campus.png"
                            alt="Ink-and-watercolor illustration of Meghnad Saha Institute of Technology courtyard and portico"
                            className="hero-msit-art"
                        />
                    </div>

                    <button
                        type="button"
                        className="cd2 tk"
                        data-d="28"
                        data-c="RSVP"
                        onClick={() => openAuth("Orientation & Open House (20 Aug)")}
                    >
                        <small>ADMIT ONE</small>
                        <div className="dt">
                            <b>20</b>Aug
                        </div>
                        <h3>Open House</h3>
                        <span className="tk-bn bn" lang="bn">
                            আসন খোলা
                        </span>
                    </button>

                    <div className="cd3 st" data-d="-36" aria-hidden="true">
                        Free to join · all branches ·
                    </div>
                    <div className="bl cd3" data-d="40" aria-hidden="true" />
                </div>
                <span className="hero-rule" aria-hidden="true" />
            </header>

            <div className="mq" aria-hidden="true">
                <div className="t">
                    {[0, 1].map((dup) => (
                        <div key={dup}>
                            {MARQUEE_ITEMS.map((item, idx) => (
                                <span key={`${dup}-${item.label}`}>
                                    {item.label}
                                    {idx % 2 === 0 ? (
                                        <GdgcChevrons size={22} outline={false} className="mq-chev" />
                                    ) : (
                                        <b className="mq-brace" style={{ color: item.color }}>
                                            {"{ }"}
                                        </b>
                                    )}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <section className="sec mani" id="about">
                <div className="tag">
                    <span>01 / The chapter</span>
                    <span className="bn" lang="bn">
                        চলো, চিনে নিই!
                    </span>
                </div>

                <div className="about-split">
                    <p id="mani">
                        {MANIFESTO_WORDS.map(([word, dark], i) => (
                            <span key={i} className={`mw ${dark ? "mw-dark" : "mw-mut"}`}>
                                {word}{" "}
                            </span>
                        ))}
                    </p>
                    <div className="about-earth-stage">
                        <EarthOrbitBackdrop />
                        <img
                            src="/images/chapter-kolkata.png"
                            alt="Balanced ink-and-watercolor architectural illustration of Kolkata's Howrah Bridge"
                            className="about-bridge-img"
                        />
                    </div>
                </div>

                <div className="stats">
                    {STATS.map((stat) =>
                     {
                        const style = {
                            "--sc": stat.color,
                            "--st": stat.tint,
                        } as CSSProperties;

                        return (
                            <article className="stat" key={stat.label} style={style}>
                                <div className="stat-illus-band">
                                    <div className="stat-head-row">
                                        <span className="stat-pill" aria-hidden="true">
                                            {stat.code}
                                        </span>
                                        <span className="stat-watermark" aria-hidden="true">
                                            {stat.glyph}
                                        </span>
                                    </div>
                                    <img
                                        src={stat.image}
                                        alt={stat.imageAlt}
                                        className="stat-illus-img"
                                        loading="lazy"
                                    />
                                </div>

                                <div className="stat-body">
                                    <div className="stat-metric">
                                        <b className="stat-num">
                                            <RollNumber to={stat.to} suffix={stat.suffix} />
                                        </b>
                                        <span className="stat-lbl">{stat.label}</span>
                                    </div>
                                    <p className="stat-detail">{stat.detail}</p>
                                </div>

                                <div className="stat-viz">
                                    <StatPattern pattern={stat.pattern} accent={stat.color} />
                                </div>
                            </article>
                        );
                     })}
                </div>
            </section>

            <section className="hz" id="domains">
                <div className="hh">
                    <div>
                        <div
                            className="tag"
                            style={{ border: 0, padding: 0, marginBottom: "1rem" }}
                        >
                            <span>
                                02 / Domains &nbsp;
                                <span className="bn" lang="bn">
                                    আমাদের দুনিয়া
                                </span>
                            </span>
                        </div>
                        <SplitHeading strong="Pick a path." italic="Switch anytime." />
                    </div>
                    <div className="mt">
                        <div className="mt-row">
                            <span className="mt-count">
                                <span ref={hnRef}>01</span> / 06
                            </span>
                            <span className="mt-cue">
                                <span className="mt-cue-desktop">SCROLL TO EXPLORE</span>
                                <span className="mt-cue-mobile">SWIPE TO EXPLORE</span>
                                <span aria-hidden="true">→</span>
                            </span>
                        </div>
                        <i>
                            <b ref={hbRef} />
                        </i>
                    </div>
                </div>
                <div className="trk" ref={trkRef} onScroll={handleTrackScroll}>
                    {DOMAINS.map((domain) =>
                     {
                        const style = {
                            "--c": domain.c,
                            "--tint": domain.tint,
                        } as CSSProperties;

                        return (
                            <article
                                key={domain.n}
                                className="pan"
                                style={style}
                                data-c="Explore"
                            >
                                <div className="v">
                                    <em>{domain.n}</em>
                                    <DomainVisual id={domain.id} color={domain.c} />
                                </div>
                                <div className="x">
                                    <div className="pan-top">
                                        <span className="pan-track-id">TRACK {domain.n} / 06</span>
                                        <span className="pan-level">{domain.lv}</span>
                                    </div>
                                    <div className="pan-body">
                                        <h3>{domain.t}</h3>
                                        <p>{domain.d}</p>
                                    </div>
                                    <div className="pl">
                                        {domain.tools.map((tool) => (
                                            <span key={tool}>{tool}</span>
                                        ))}
                                    </div>
                                </div>
                            </article>
                        );
                     })}
                </div>
            </section>

            <section className="sec" id="events">
                <div className="tag">
                    <span>03 / Events</span>
                    <span className="bn" lang="bn">
                        শেখার আড্ডা
                    </span>
                </div>
                <SplitHeading strong="The year" italic="ahead." />
                <div className="evs">
                    {EVENTS.map((eventItem, i) =>
                     {
                        const cardIdxStyle = { "--i": i } as CSSProperties;
                        const cardColorStyle = { "--c": eventItem.c } as CSSProperties;

                        return (
                            <div className="evc" style={cardIdxStyle} key={eventItem.t}>
                                <div className="ec" style={cardColorStyle}>
                                    <div className="dd">
                                        <b>{eventItem.d}</b>
                                        <span>{eventItem.m}</span>
                                    </div>
                                    <div>
                                        <span className="tg">{eventItem.tg}</span>
                                        <h3>{eventItem.t}</h3>
                                        <p>{eventItem.p}</p>
                                        <button
                                            type="button"
                                            className="btn l"
                                            data-c="RSVP"
                                            onClick={() => handleEventRsvp(eventItem.t)}
                                        >
                                            <RollLabel>Save my seat</RollLabel>
                                        </button>
                                        <p
                                            className={`ev-rsvp-note ${rsvpNotices[eventItem.t] ? "on" : ""}`}
                                            role="status"
                                            aria-live="polite"
                                        >
                                            {rsvpNotices[eventItem.t]
                                                ? "RSVP link is not available yet. Please check back soon!"
                                                : ""}
                                        </p>
                                    </div>
                                    <div className="ev-photo">
                                        <img src={eventItem.image} alt={eventItem.alt} loading="lazy" />
                                    </div>
                                </div>
                            </div>
                        );
                     })}
                </div>
            </section>

            <YearTimeline />

            <ExperienceShowcase onJoin={(role) => openAuth(`${role} track`)} />

            <section className="sec" id="work">
                <div className="tag">
                    <span>06 / Built by members</span>
                    <span className="bn" lang="bn">
                        ভাবনা থেকে সৃষ্টি
                    </span>
                </div>
                <SplitHeading strong="Things we" italic="actually shipped." />
                <ul className="wl" onMouseLeave={() => setHoveredWork(null)}>
                    {PROJECTS.map((project) =>
                     {
                        const rowStyle = { "--c": project.c } as CSSProperties;

                        return (
                            <li
                                key={project.n}
                                style={rowStyle}
                                onMouseEnter={(event) => handleWorkMove(event, project)}
                                onMouseMove={(event) => handleWorkMove(event, project)}
                                onClick={() => handleWorkTap(project)}
                            >
                                <span>{project.n}</span>
                                <h3>{project.t}</h3>
                                <span>{project.d}</span>
                                <span className="tc2">{project.tc}</span>
                                <span className="y">{project.y}</span>
                            </li>
                        );
                     })}
                </ul>
            </section>

            <section className="sec" id="team" style={{ paddingBottom: "3rem" }}>
                <div className="tag">
                    <span>07 / The crew</span>
                    <span className="bn" lang="bn">
                        আমাদের মানুষজন
                    </span>
                </div>
                <SplitHeading strong="The people" italic="behind it." />
            </section>
            <div className="tm" ref={tmRef} data-c="Drag">
                <div className="t">
                    {[0, 1].map((dup) => (
                        <div key={dup}>
                            {TEAM.map((member) =>
                             {
                                const cardStyle = {
                                    "--c": member.color,
                                    "--tint": member.tint,
                                } as CSSProperties;

                                return (
                                    <article
                                        key={`${dup}-${member.role}`}
                                        className="tc tc-film"
                                        style={cardStyle}
                                    >
                                        <div className="tc-sprockets" aria-hidden="true">
                                            <span />
                                            <span />
                                            <span />
                                            <span />
                                            <span />
                                            <span />
                                            <span />
                                        </div>

                                        <div className="tc-rebate">
                                            <span>MSIT · 35MM // {member.frame}</span>
                                            <GdgcChevrons size={18} outline={false} />
                                        </div>

                                        <div className="tc-film-window" data-slot="member-photo">
                                            {member.photo ? (
                                                <img
                                                    src={member.photo}
                                                    alt={member.role}
                                                    className="tc-film-photo"
                                                />
                                            ) : (
                                                <div className="tc-film-placeholder" aria-hidden="true">
                                                    <span className="tc-tick tl" />
                                                    <span className="tc-tick tr" />
                                                    <span className="tc-tick bl" />
                                                    <span className="tc-tick br" />
                                                    <div className="tc-film-monogram">
                                                        <em>
                                                            {member.brackets[0]} {member.initials} {member.brackets[1]}
                                                        </em>
                                                        <small>CALCUTTA · PORTRAIT FRAME</small>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="tc-film-info">
                                            <div className="tc-film-title">
                                                <h3>{member.role}</h3>
                                                <span className="tc-metric-pill">
                                                    <b>{member.stat}</b> {member.label}
                                                </span>
                                            </div>
                                            <div className="tc-role-pill">
                                                <span className="tc-brace" aria-hidden="true">
                                                    {member.brackets[0]}
                                                </span>
                                                <span>{member.dept}</span>
                                                <span className="tc-brace" aria-hidden="true">
                                                    {member.brackets[1]}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                );
                             })}
                        </div>
                    ))}
                </div>
            </div>

            <section className="sec vo" id="voices">
                <div className="tag">
                    <span>08 / In their words</span>
                    <span className="bn" lang="bn">
                        কিছু অনুভব, কিছু গল্প
                    </span>
                </div>
                <div className="qs">
                    {QUOTES.map((quoteEntry, i) => (
                        <blockquote key={i} className={i === quoteIdx ? "on" : ""}>
                            <span className="q-text">“{quoteEntry[0]}”</span>
                            <footer>
                                <b>{quoteEntry[1]}</b>
                                <span>{quoteEntry[2]}</span>
                            </footer>
                        </blockquote>
                    ))}
                </div>
                <div className="qc">
                    <span>
                        0{quoteIdx + 1} / 0{QUOTES.length}
                    </span>
                    <div className="qp">
                        <i key={quoteIdx} />
                    </div>
                    <button
                        type="button"
                        aria-label="Previous"
                        onClick={() => setQuoteIdx((prev) => (prev - 1 + QUOTES.length) % QUOTES.length)}
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        aria-label="Next"
                        onClick={() => setQuoteIdx((prev) => (prev + 1) % QUOTES.length)}
                    >
                        →
                    </button>
                </div>
            </section>

            <section className="sec" id="faq">
                <div className="tag">
                    <span>09 / Before you join</span>
                    <span className="bn" lang="bn">
                        মনে প্রশ্ন? পাশে উত্তর
                    </span>
                </div>
                <SplitHeading strong="Questions," italic="answered." />
                <div
                    className="fl"
                    onPointerLeave={(event) =>
                     {
                        if (event.pointerType === "mouse")
                         {
                            setOpenFaq(-1);
                         }
                     }}
                >
                    {FAQ.map(([question, answer], i) => (
                        <div
                            className={`fi ${openFaq === i ? "o" : ""}`}
                            key={question}
                            onPointerEnter={(event) =>
                             {
                                if (event.pointerType === "mouse")
                                 {
                                    setOpenFaq(i);
                                 }
                             }}
                        >
                            <button
                                type="button"
                                aria-expanded={openFaq === i}
                                onClick={() => setOpenFaq((prev) => (prev === i ? -1 : i))}
                            >
                                <span>{question}</span>
                                <i />
                            </button>
                            <div className="fb">
                                <p>{answer}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="ft" id="join">
                <div className="fc">
                    <p>Your first line of code is better with company.</p>
                    <div className="fc-btns">
                        <StretchPill
                            variant="primary"
                            dataC="Join"
                            onClick={() => openAuth()}
                        >
                            Join GDGC MSIT
                        </StretchPill>
                        <StretchPill
                            href="#events"
                            variant="ink"
                            onClick={(event) => scrollToSection(event, "#events")}
                        >
                            See events
                        </StretchPill>
                    </div>
                </div>

                <div className="fg">
                    <form onSubmit={handleNewsletter}>
                        <h4>Letters from the chapter</h4>
                        <div className="ni">
                            <input
                                type="email"
                                placeholder="you@msit.edu"
                                required
                                aria-label="Email"
                            />
                            <button type="submit" className="btn s">
                                Subscribe
                            </button>
                        </div>
                    </form>
                    <div>
                        <h4>Explore</h4>
                        <a href="#about" onClick={(event) => scrollToSection(event, "#about")}>
                            About
                        </a>
                        <a href="#domains" onClick={(event) => scrollToSection(event, "#domains")}>
                            Domains
                        </a>
                        <a href="#journey" onClick={(event) => scrollToSection(event, "#journey")}>
                            Timeline
                        </a>
                        <a href="#work" onClick={(event) => scrollToSection(event, "#work")}>
                            Work
                        </a>
                    </div>
                    <div>
                        <h4>Follow</h4>
                        <a
                            href="https://gdg.community.dev/gdg-on-campus-meghnad-saha-institute-of-technology-kolkata-india/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            GDG Chapter ↗
                        </a>
                        <a
                            href="https://www.linkedin.com/company/google-developer-group-on-campus-msit/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            LinkedIn ↗
                        </a>
                        <a
                            href="https://www.instagram.com/gdgc_msit/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Instagram ↗
                        </a>
                        <a
                            href="https://x.com/gdg_msit"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            X (Twitter) ↗
                        </a>
                        <a
                            href="https://www.facebook.com/GDSCMSITKol"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Facebook ↗
                        </a>
                        <a
                            href="https://medium.com/@gdgcmsit"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Medium ↗
                        </a>
                    </div>
                    <div>
                        <h4>Visit</h4>
                        <p>Meghnad Saha Institute of Technology, Kolkata</p>
                        <a href="mailto:gdgc@msit.edu">gdgc@msit.edu</a>
                    </div>
                </div>

                <div className="fw-canvas">
                    <HalftoneWordmark
                        wordmark="GDGC MSIT"
                        inkColor="#0D1321"
                        warmColor="#1A56DB"
                    />
                    <span className="sr-only">GDGC MSIT</span>
                </div>

                <div className="fe">
                    <span>© 2026 GDGC MSIT</span>
                    <span>{clock ? `Kolkata ${clock} IST` : ""}</span>
                    <a href="#top" onClick={(event) => scrollToSection(event, "#top")}>
                        Back to top ↑
                    </a>
                </div>
            </footer>

            {toast ? (
                <div className="toast" role="status" aria-live="polite">
                    {toast}
                </div>
            ) : null}

            {selectedWork ? (
                <div
                    className="overlay work-modal-overlay"
                    onClick={() => setSelectedWork(null)}
                >
                    <div
                        className="modal work-mobile-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="work-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="mx"
                            onClick={() => setSelectedWork(null)}
                            aria-label="Close project preview"
                        >
                            ×
                        </button>
                        <ProjectVisual
                            id={selectedWork.id}
                            image={selectedWork.image}
                            title={selectedWork.t}
                            color={selectedWork.c}
                        />
                        <div className="work-mobile-meta">
                            <div className="work-mobile-head">
                                <h3 id="work-modal-title">{selectedWork.t}</h3>
                                <span>{selectedWork.y}</span>
                            </div>
                            <p className="work-mobile-desc">{selectedWork.d}</p>
                            <span className="work-mobile-tech">{selectedWork.tc}</span>
                        </div>
                    </div>
                </div>
            ) : null}

            {modal ? (
                <AuthModal
                    initialTab={modal.initialTab}
                    initialNotice={modal.notice}
                    eventName={modal.eventName}
                    onClose={() => setModal(null)}
                />
            ) : null}
        </div>
    );
 }
