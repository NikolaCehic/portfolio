/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "@/app/story.css";
import { PROFILE, type ProjectItem } from "@/data/profile";
import { BrandLogo } from "@/components/BrandLogo";
import { CaseStudyDrawer } from "@/components/CaseStudyDrawer";
import { IntroBookingModal } from "@/components/IntroBookingModal";
import { StoryWebGLStage } from "@/components/StoryWebGLStage";
import { StorySystemVisual } from "@/components/StorySystemVisuals";
import { TechnicalBriefModal } from "@/components/TechnicalBriefModal";
import {
  trackBriefOpen,
  trackCaseStudyOpen,
  trackCtaClick,
  trackCvDownload,
  trackEmailCopy,
  trackOutboundClick,
  trackProjectView,
  trackScrollDepth,
  trackSectionView,
} from "@/lib/analytics";
import {
  clearHoverFocus,
  resetStoryBridge,
  storyBridge,
  triggerHoverFocus,
  triggerShockwave,
} from "@/lib/storyBridge";

/* --------------------------------------------------------------------------
   Verified Portfolio Data — Single Source of Truth from src/data/profile.ts
   -------------------------------------------------------------------------- */
interface StoryBeat {
  year: string;
  short: string;
  company: string;
  period: string;
  headline: string;
  narrative: string;
  highlights: { title: string; body: string }[];
  stack: string;
}

const expById = (id: string) =>
  PROFILE.experience.find((e) => e.id === id) ?? PROFILE.experience[0];

const docketExp = expById("docket");
const sedaExp = expById("seda");
const terraformExp = expById("terraform-labs");
const txExp = expById("tx-services");
const daonExp = expById("daon");
const ibsExp = expById("ibs");

const STORY_BEATS: StoryBeat[] = [
  {
    year: "2026",
    short: "Docket",
    company: docketExp.company,
    period: docketExp.period,
    headline:
      "56 specialist AI agents across 16 verticals with Pulse 3D briefings and passkey-signed approvals.",
    narrative: docketExp.context,
    highlights: [
      {
        title: docketExp.highlights[0].lead,
        body: docketExp.highlights[0].detail,
      },
      {
        title: docketExp.highlights[1].lead,
        body: docketExp.highlights[1].detail,
      },
    ],
    stack: docketExp.stack.join(" · "),
  },
  {
    year: "2024",
    short: "SEDA",
    company: sedaExp.company,
    period: sedaExp.period,
    headline:
      "Owned an entire L1 network vertical—from Go KV-store indexers to Mainnet Explorer & $30M+ Treasury.",
    narrative: sedaExp.context,
    highlights: [
      {
        title: sedaExp.highlights[0].lead,
        body: sedaExp.highlights[0].detail,
      },
      {
        title: sedaExp.highlights[2].lead,
        body: sedaExp.highlights[2].detail,
      },
    ],
    stack: sedaExp.stack.join(" · "),
  },
  {
    year: "2022",
    short: "Terraform & JobCloud",
    company: `${terraformExp.company} & ${txExp.company}`,
    period: `${txExp.period.split("–")[0].trim()} – ${terraformExp.period.split("–")[1].trim()}`,
    headline:
      "300+ live DAOs, $10M+ peak TVL, real-time Pulsar streaming, and modular enterprise monorepos.",
    narrative: `${terraformExp.context} Followed a NestJS/GraphQL & Nx monorepo refactor for Switzerland's largest recruitment marketplace.`,
    highlights: [
      {
        title: terraformExp.highlights[0].lead,
        body: terraformExp.highlights[0].detail,
      },
      {
        title: txExp.highlights[0].lead,
        body: txExp.highlights[0].detail,
      },
    ],
    stack: "TypeScript · React · NestJS · Apache Pulsar · CosmWasm · GraphQL · Nx",
  },
  {
    year: "2020",
    short: "Daon / VeriFLY",
    company: daonExp.company,
    period: daonExp.period,
    headline:
      "Led global biometric identity WebViews powering international airlines and Tier-1 banks.",
    narrative: daonExp.context,
    highlights: [
      {
        title: daonExp.highlights[0].lead,
        body: daonExp.highlights[0].detail,
      },
      {
        title: daonExp.highlights[1].lead,
        body: daonExp.highlights[1].detail,
      },
    ],
    stack: daonExp.stack.join(" · "),
  },
  {
    year: "2019",
    short: "Live Trading",
    company: ibsExp.company,
    period: ibsExp.period,
    headline: "Where it began: live WebSocket sportsbooks and real-time trading floors.",
    narrative: ibsExp.context,
    highlights: [
      {
        title: ibsExp.highlights[0].lead,
        body: ibsExp.highlights[0].detail,
      },
      {
        title: "Real-Time Latency Discipline",
        body: "Maintained continuous WebSocket odds and order-state sync across high-frequency sportsbook surfaces.",
      },
    ],
    stack: ibsExp.stack.join(" · "),
  },
];

const PROJECTS = PROFILE.projects;
const PRINCIPLES = PROFILE.principles;
const STACK_DISCIPLINES = PROFILE.technologies;

const MANIFESTO_WORDS =
  "Great software is quiet. It holds up under real traffic, makes the hard path obvious, and respects the engineers who inherit it.".split(
    " "
  );

const RAILWAY_ITEMS = [
  "56-AGENT AI PLATFORM · DOCKET",
  "L1 GO INDEXERS & $30M+ TREASURY · SEDA",
  "300+ LIVE DAOS · TERRAFORM LABS",
  "BIOMETRIC MOBILE WEBVIEWS · DAON",
  "REAL-TIME TRADING FLOORS · WEBSOCKETS",
];

const EMAIL_ADDRESS = PROFILE.email;

export function StoryPortfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const storyStRef = useRef<ScrollTrigger | null>(null);
  const systemsStRef = useRef<ScrollTrigger | null>(null);
  const activeStoryIdxRef = useRef(0);
  const principleDetailRef = useRef<HTMLDivElement>(null);
  const stackDetailRef = useRef<HTMLDivElement>(null);
  const didMountPrincipleRef = useRef(false);
  const didMountStackRef = useRef(false);

  const [activePrincipleId, setActivePrincipleId] = useState(PRINCIPLES[0].id);
  const [activeStackId, setActiveStackId] = useState(STACK_DISCIPLINES[0].id);
  const [openCaseStudy, setOpenCaseStudy] = useState<ProjectItem | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingContext, setBookingContext] = useState("");
  const [copiedHeroEmail, setCopiedHeroEmail] = useState(false);
  const [copiedContactEmail, setCopiedContactEmail] = useState(false);

  const activePrinciple = PRINCIPLES.find((p) => p.id === activePrincipleId) ?? PRINCIPLES[0];
  const activeStack = STACK_DISCIPLINES.find((d) => d.id === activeStackId) ?? STACK_DISCIPLINES[0];

  /* ------------------------------------------------------------------------
     Overlay scroll-lock synchronization with Lenis
     ------------------------------------------------------------------------ */
  const hasOverlay = Boolean(openCaseStudy) || briefOpen || bookingOpen;

  useEffect(() => {
    if (hasOverlay) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [hasOverlay]);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash.startsWith("#brief")) {
        setBriefOpen(true);
      } else if (window.location.hash.includes("tab=booking")) {
        setBookingOpen(true);
      }
    };
    const timer = window.setTimeout(syncHash, 0);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", syncHash);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenCaseStudy(null);
        setBriefOpen(false);
        setBookingOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ------------------------------------------------------------------------
     Interactive Tab Transitions (skip initial mount so ScrollTrigger reveal owns first entry)
     ------------------------------------------------------------------------ */
  useEffect(() => {
    if (!didMountPrincipleRef.current) {
      didMountPrincipleRef.current = true;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = principleDetailRef.current;
    if (el) {
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.44, stagger: 0.07, ease: "power3.out", overwrite: true }
      );
    }
  }, [activePrincipleId]);

  useEffect(() => {
    if (!didMountStackRef.current) {
      didMountStackRef.current = true;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = stackDetailRef.current;
    if (el) {
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.06, ease: "power3.out", overwrite: true }
      );
    }
  }, [activeStackId]);

  /* ------------------------------------------------------------------------
     Helper Handlers
     ------------------------------------------------------------------------ */
  const setActiveStoryBeat = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(STORY_BEATS.length - 1, idx));
    const root = rootRef.current;
    if (!root) return;
    const yearEl = root.querySelector<HTMLElement>("#storyYear");
    if (clamped === activeStoryIdxRef.current && yearEl?.textContent === STORY_BEATS[clamped].year) {
      return;
    }
    const dir = clamped >= activeStoryIdxRef.current ? 1 : -1;
    activeStoryIdxRef.current = clamped;

    root.querySelectorAll<HTMLElement>("[data-beat-jump]").forEach((el) => {
      el.classList.toggle("is-active", Number(el.getAttribute("data-beat-jump")) === clamped);
    });

    const slides = Array.from(root.querySelectorAll<HTMLElement>("[data-beat-slide]"));
    slides.forEach((el) => {
      el.classList.toggle("is-active", Number(el.getAttribute("data-beat-slide")) === clamped);
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (yearEl) yearEl.textContent = STORY_BEATS[clamped].year;
      return;
    }

    // 1. Kinetic 3D mechanical year flip
    if (yearEl) {
      yearEl.textContent = STORY_BEATS[clamped].year;
      gsap.fromTo(
        yearEl,
        { yPercent: dir * 92, rotateX: dir * -44, opacity: 0 },
        {
          yPercent: 0,
          rotateX: 0,
          opacity: 1,
          duration: 0.46,
          ease: "power4.out",
          overwrite: true,
          clearProps: "transform",
        }
      );
    }

    // 2. Directional kinetic masked cascade on the active Experience beat
    const activeSlide = slides[clamped];
    if (activeSlide) {
      const kicker = activeSlide.querySelector(".meta-label");
      const lead = activeSlide.querySelector(".story-quote-lead");
      const body = activeSlide.querySelector(".body-story");
      const hiCols = activeSlide.querySelectorAll(".story-highlights-grid > div");
      const stack = activeSlide.querySelector(".story-stack-line");

      const tl = gsap.timeline({ overwrite: true });
      if (kicker) {
        tl.fromTo(
          kicker,
          { clipPath: "inset(0 100% 0 0)", x: -12, opacity: 0 },
          { clipPath: "inset(0 0% 0 0)", x: 0, opacity: 1, duration: 0.36, ease: "power3.out", clearProps: "clipPath,transform" },
          0
        );
      }
      if (lead) {
        tl.fromTo(
          lead,
          { y: dir * 32, clipPath: "inset(0 0 100% 0)", opacity: 0 },
          { y: 0, clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 0.5, ease: "power4.out", clearProps: "clipPath,transform" },
          0.04
        );
      }
      if (body) {
        tl.fromTo(
          body,
          { y: dir * 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, ease: "power3.out", clearProps: "transform" },
          0.12
        );
      }
      if (hiCols.length) {
        tl.fromTo(
          hiCols,
          { y: dir * 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: "power3.out", clearProps: "transform" },
          0.17
        );
      }
      if (stack) {
        tl.fromTo(
          stack,
          { clipPath: "inset(0 100% 0 0)", opacity: 0 },
          { clipPath: "inset(0 0% 0 0)", opacity: 1, duration: 0.44, ease: "power3.out", clearProps: "clipPath" },
          0.24
        );
      }
    }
  }, []);

  const handleJumpTo = useCallback((selector: string, e?: React.MouseEvent) => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;
    e?.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.05 });
    } else {
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  }, []);

  const handleBeatJump = useCallback(
    (idx: number) => {
      const st = storyStRef.current;
      if (st && lenisRef.current) {
        const targetScroll =
          st.start + (idx / Math.max(1, STORY_BEATS.length - 1)) * (st.end - st.start);
        lenisRef.current.scrollTo(targetScroll, { duration: 0.85 });
      } else {
        setActiveStoryBeat(idx);
      }
    },
    [setActiveStoryBeat]
  );

  const handleSystemJump = useCallback((idx: number) => {
    const st = systemsStRef.current;
    if (st && lenisRef.current) {
      const target = st.start + (idx / Math.max(1, PROJECTS.length - 1)) * (st.end - st.start);
      lenisRef.current.scrollTo(target, { duration: 0.95 });
    } else {
      const cards = rootRef.current?.querySelectorAll(".monolith-card");
      cards?.[idx]?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleCopyEmail = useCallback(async (slot: "hero" | "contact") => {
    trackEmailCopy(slot);
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      if (slot === "hero") {
        setCopiedHeroEmail(true);
        window.setTimeout(() => setCopiedHeroEmail(false), 2000);
      } else {
        setCopiedContactEmail(true);
        window.setTimeout(() => setCopiedContactEmail(false), 2000);
      }
    } catch {
      // Clipboard unavailable
    }
  }, []);

  const openBooking = useCallback((ctx = "", location = "portfolio") => {
    trackCtaClick(location, "book_intro");
    setBookingContext(ctx);
    setBookingOpen(true);
  }, []);

  const openBrief = useCallback((location = "portfolio") => {
    trackBriefOpen(location);
    trackCtaClick(location, "open_brief");
    setBriefOpen(true);
  }, []);

  const handleOpenCaseStudy = useCallback((project: ProjectItem, location = "systems_card") => {
    trackCaseStudyOpen(project.id, project.name);
    trackCtaClick(location, `inspect_${project.id}`);
    setOpenCaseStudy(project);
  }, []);

  /* ------------------------------------------------------------------------
     Main Master Choreography Effect (Genesis + Living Hero + Lenis + ScrollTrigger)
     ------------------------------------------------------------------------ */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    resetStoryBridge();
    activeStoryIdxRef.current = 0;

    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);

    // Track listeners & instances for spotless cleanup
    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;
    let heroPointerHandler: ((e: PointerEvent) => void) | null = null;
    let skipCleanup: (() => void) | null = null;

    const rulerFill = root.querySelector<HTMLElement>("#scrollRulerFill");
    const firedDepths = new Set<25 | 50 | 75 | 90>();
    const updateScrollReadout = (vel = 0) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      storyBridge.scrollProgress = ratio;
      if (vel) storyBridge.scrollVelocity = Math.max(-0.38, Math.min(0.38, vel * 0.012));
      if (rulerFill) rulerFill.style.transform = `scaleX(${Math.max(0.02, ratio)})`;
      const pct = ratio * 100;
      ([25, 50, 75, 90] as const).forEach((mark) => {
        if (pct >= mark && !firedDepths.has(mark)) {
          firedDepths.add(mark);
          trackScrollDepth(mark);
        }
      });
    };
    const onWindowScroll = () => updateScrollReadout(0);
    window.addEventListener("scroll", onWindowScroll, { passive: true });

    // Active section observer for header nav + right chapter rail + GA4 section_view
    const actSections = Array.from(root.querySelectorAll<HTMLElement>("[data-act]"));
    const seenActs = new Set<string>();
    const seenProjects = new Set<string>();
    const setAct = (act: string) => {
      root.querySelectorAll<HTMLElement>("[data-act-nav]").forEach((a) => {
        a.classList.toggle("is-active", a.getAttribute("data-act-nav") === act);
      });
      root.querySelectorAll<HTMLElement>("[data-rail]").forEach((r) => {
        r.classList.toggle("is-active", r.getAttribute("data-rail") === act);
      });
    };

    const actObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const act = entry.target.getAttribute("data-act");
            if (act) {
              setAct(act);
              if (!seenActs.has(act)) {
                seenActs.add(act);
                trackSectionView(act, act);
              }
            }
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
    );
    actSections.forEach((s) => actObserver.observe(s));

    // Living 3-plane Hero opposite cursor parallax
    const startLivingHero = () => {
      if (REDUCED || !window.matchMedia("(pointer: fine)").matches) return;
      const portrait = root.querySelector<HTMLElement>("#heroPortrait");
      const giantName = root.querySelector<HTMLElement>("#heroGiantName");
      const ghostName = root.querySelector<HTMLElement>("#heroGiantNameGhost");
      if (!portrait || !giantName) return;

      const px = gsap.quickTo(portrait, "x", { duration: 0.72, ease: "power3.out" });
      const py = gsap.quickTo(portrait, "y", { duration: 0.72, ease: "power3.out" });
      const nx = gsap.quickTo(giantName, "x", { duration: 0.95, ease: "power3.out" });
      const ny = gsap.quickTo(giantName, "y", { duration: 0.95, ease: "power3.out" });
      const gx = ghostName ? gsap.quickTo(ghostName, "x", { duration: 0.95, ease: "power3.out" }) : null;
      const gy = ghostName ? gsap.quickTo(ghostName, "y", { duration: 0.95, ease: "power3.out" }) : null;

      heroPointerHandler = (e: PointerEvent) => {
        if (window.scrollY > window.innerHeight * 0.9) return;
        const dx = (e.clientX / window.innerWidth - 0.5) * 2;
        const dy = (e.clientY / window.innerHeight - 0.5) * 2;
        px(dx * 15);
        py(dy * 8);
        nx(dx * -11);
        ny(dy * -5);
        gx?.(dx * -11);
        gy?.(dy * -5);
      };
      window.addEventListener("pointermove", heroPointerHandler, { passive: true });
    };

    const ctx = gsap.context(() => {
      const overlay = root.querySelector<HTMLElement>("#genesisOverlay");
      const skipBtn = root.querySelector<HTMLButtonElement>("#genesisSkipBtn");

      if (REDUCED) {
        if (overlay) overlay.style.display = "none";
        storyBridge.introActive = false;
        storyBridge.introGather = 0;
        storyBridge.introConverge = 0;
        storyBridge.introExplode = 0;
        storyBridge.strandReveal = 1.25;
        root.querySelectorAll<HTMLElement>(".manifesto-word").forEach((w) => {
          w.style.opacity = "1";
        });
        return;
      }

      /* --------------------------------------------------------------------
         A. Lenis Smooth Scroll
         -------------------------------------------------------------------- */
      lenis = new Lenis({
        lerp: 0.095,
        smoothWheel: true,
        wheelMultiplier: 0.88,
        prevent: (node) => Boolean(node.closest?.("[data-lenis-prevent], .overlay-backdrop")),
      });
      lenisRef.current = lenis;
      lenis.on("scroll", (e: { velocity?: number }) => {
        updateScrollReadout(e.velocity || 0);
        ScrollTrigger.update();
      });
      rafCallback = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);

      /* --------------------------------------------------------------------
         B. Black Hole Singularity Collapse -> Big-Bang Explosion Into Hero
         -------------------------------------------------------------------- */
      if (overlay) {
        gsap.set(
          [".hero-word-left .hero-char", ".hero-word-right .hero-char", ".hero-meta-top", ".hero-bottom-reveal", ".hero-railway"],
          { opacity: 0 }
        );
        gsap.set("#heroPortrait", {
          opacity: 0,
          y: 44,
          scale: 1.12,
          clipPath: "inset(100% 0% 0% 0%)",
          filter: "brightness(1.65) contrast(1.15) blur(10px)",
        });

        const logoPaths = Array.from(overlay.querySelectorAll<SVGPathElement>(".genesis-logo-path"));
        logoPaths.forEach((p) => {
          const len = p.getTotalLength ? p.getTotalLength() : 90;
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.set(".genesis-logo-core", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });

        const cam = {
          x: storyBridge.introCamX,
          y: storyBridge.introCamY,
          z: storyBridge.introCamZ,
          lx: storyBridge.introLookX,
          ly: storyBridge.introLookY,
          lz: storyBridge.introLookZ,
          gather: 1.0,
          converge: 0.0,
          explode: 0.0,
          strand: 1.25,
        };

        const sync = () => {
          storyBridge.introCamX = cam.x;
          storyBridge.introCamY = cam.y;
          storyBridge.introCamZ = cam.z;
          storyBridge.introLookX = cam.lx;
          storyBridge.introLookY = cam.ly;
          storyBridge.introLookZ = cam.lz;
          storyBridge.introGather = cam.gather;
          storyBridge.introConverge = cam.converge;
          storyBridge.introExplode = cam.explode;
          storyBridge.strandReveal = cam.strand;
        };

        let finished = false;
        const revealHeroNow = (immediate: boolean) => {
          if (finished) return;
          finished = true;
          overlay.style.display = "none";
          storyBridge.introActive = false;
          storyBridge.introGather = 0;
          storyBridge.introConverge = 0;
          storyBridge.introExplode = 0;
          storyBridge.strandReveal = 1.25;
          if (immediate) {
            gsap.set(
              [".hero-word-left .hero-char", ".hero-word-right .hero-char", ".hero-meta-top", ".hero-bottom-reveal", "#heroPortrait"],
              {
                opacity: 1,
                x: 0,
                y: 0,
                yPercent: 0,
                rotateX: 0,
                scale: 1,
                scaleY: 1,
                filter: "none",
                clipPath: "none",
                clearProps: "all",
              }
            );
            gsap.set(".hero-railway", { opacity: 0.2, clearProps: "transform" });
          }
          startLivingHero();
        };

        const tl = gsap.timeline({ onComplete: () => revealHeroNow(false) });

        // PHASE 1 (0.0s -> 2.48s): Waves of 38k particles + 26 contour lines spiral into the INVISIBLE BLACK HOLE SINGULARITY
        tl.to(logoPaths, { strokeDashoffset: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" }, 0.06)
          .to(".genesis-logo-core", { opacity: 1, scale: 1, duration: 0.38, ease: "back.out(1.7)" }, 0.3)
          .to(
            cam,
            {
              x: 0,
              y: 0.02,
              z: 9.0,
              lx: 0,
              ly: 0.0,
              lz: -1.2,
              converge: 1.0,
              duration: 2.46,
              ease: "power2.in",
              onUpdate: sync,
            },
            0.0
          )
          .to(
            "#genesisLogoWrap",
            {
              scale: 0.02,
              opacity: 0,
              rotate: 90,
              duration: 0.65,
              ease: "power3.in",
            },
            1.82
          );

        // BREATH (2.48s -> 2.64s): 160ms pitch-black gravitational stillness

        // PHASE 2 (2.64s -> 4.45s): BIG-BANG EXPLOSION -> CHOREOGRAPHED HERO RENDERING ANIMATION
        tl.add(() => {
          triggerShockwave(window.innerWidth * 0.5, window.innerHeight * 0.5);
          cam.strand = 0.0;
          sync();
        }, 2.64)
          .fromTo("#genesisCoreFlash", { scale: 0.04, opacity: 1.0 }, { scale: 4.2, opacity: 0, duration: 0.95, ease: "expo.out" }, 2.64)
          .to(
            overlay,
            {
              opacity: 0,
              duration: 0.55,
              ease: "power2.out",
              onComplete: () => {
                overlay.style.display = "none";
              },
            },
            2.86
          )
          .to(
            cam,
            {
              x: 0,
              y: 0.15,
              z: 10.8,
              lx: 0,
              ly: -0.1,
              lz: -1.2,
              gather: 0.0,
              converge: 0.0,
              explode: 1.0,
              strand: 1.25,
              duration: 1.45,
              ease: "expo.out",
              onUpdate: sync,
            },
            2.65
          )
          // HERO AVATAR RENDERING: Optical energy emergence -> studio aperture focus
          .to(
            "#heroPortrait",
            {
              opacity: 1,
              y: 0,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              filter: "brightness(1) contrast(1) blur(0px)",
              duration: 1.28,
              ease: "expo.out",
              clearProps: "clipPath,filter,transform",
            },
            2.74
          )
          // HERO NAME RENDERING: NIKOLA radiates center-to-left (from: "end") behind Nikola's head
          .fromTo(
            "#heroGiantName .hero-word-left .hero-char",
            { yPercent: 118, rotateX: -66, scaleY: 1.24, filter: "blur(8px)", opacity: 0 },
            {
              yPercent: 0,
              rotateX: 0,
              scaleY: 1,
              filter: "blur(0px)",
              opacity: 1,
              duration: 0.95,
              stagger: { each: 0.055, from: "end" },
              ease: "expo.out",
              clearProps: "transform,filter,opacity",
            },
            2.86
          )
          .fromTo(
            "#heroGiantNameGhost .hero-word-left .hero-char",
            { yPercent: 118, rotateX: -66, scaleY: 1.24, filter: "blur(8px)", opacity: 0 },
            {
              yPercent: 0,
              rotateX: 0,
              scaleY: 1,
              filter: "blur(0px)",
              opacity: 1,
              duration: 0.95,
              stagger: { each: 0.055, from: "end" },
              ease: "expo.out",
              clearProps: "transform,filter,opacity",
            },
            2.86
          )
          // ĆEHIĆ radiates center-to-right (from: "start") in mirror symmetry
          .fromTo(
            "#heroGiantName .hero-word-right .hero-char",
            { yPercent: 118, rotateX: -66, scaleY: 1.24, filter: "blur(8px)", opacity: 0 },
            {
              yPercent: 0,
              rotateX: 0,
              scaleY: 1,
              filter: "blur(0px)",
              opacity: 1,
              duration: 0.95,
              stagger: { each: 0.055, from: "start" },
              ease: "expo.out",
              clearProps: "transform,filter,opacity",
            },
            2.86
          )
          .fromTo(
            "#heroGiantNameGhost .hero-word-right .hero-char",
            { yPercent: 118, rotateX: -66, scaleY: 1.24, filter: "blur(8px)", opacity: 0 },
            {
              yPercent: 0,
              rotateX: 0,
              scaleY: 1,
              filter: "blur(0px)",
              opacity: 1,
              duration: 0.95,
              stagger: { each: 0.055, from: "start" },
              ease: "expo.out",
              clearProps: "transform,filter,opacity",
            },
            2.86
          )
          .to(".hero-railway", { opacity: 0.2, duration: 0.95, ease: "power2.out" }, 3.22)
          .fromTo(
            [".hero-meta-top", ".hero-bottom-reveal"],
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.72, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity" },
            3.32
          );

        const skipNow = () => {
          tl.kill();
          revealHeroNow(true);
        };
        skipBtn?.addEventListener("click", skipNow, { once: true });
        overlay.addEventListener("wheel", skipNow, { once: true, passive: true });
        skipCleanup = () => {
          skipBtn?.removeEventListener("click", skipNow);
          overlay.removeEventListener("wheel", skipNow);
        };
      }

      /* --------------------------------------------------------------------
         C. Desktop Pinned Scroll Choreography (Hero Split, Experience Arc, Shipped Systems)
         -------------------------------------------------------------------- */
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#act-hero",
              start: "top top",
              end: "bottom top",
              scrub: true,
              onUpdate: (self) => {
                const p = self.progress;
                storyBridge.morphIndex = p * 0.65;
                storyBridge.bgDim = p * 0.12;
                storyBridge.camTargetX = p * 2.4;
                storyBridge.camTargetY = 0.15 + p * 0.7;
                storyBridge.camTargetZ = 10.8 - p * 2.1;
                storyBridge.lookTargetX = p * 0.8;
              },
            },
          })
          .to(".hero-word-left", { xPercent: -30, opacity: 0.08, ease: "none" }, 0)
          .to(".hero-word-right", { xPercent: 30, opacity: 0.08, ease: "none" }, 0)
          .to("#heroPortrait", { y: -56, scale: 1.07, opacity: 0.08, ease: "none" }, 0);

        const progressFill = root.querySelector<HTMLElement>("#storyProgressFill");
        storyStRef.current = ScrollTrigger.create({
          trigger: "#storyPinViewport",
          pin: "#storyPinViewport",
          start: "top top",
          end: "+=440%",
          scrub: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = Math.min(STORY_BEATS.length - 1, Math.max(0, Math.round(p * (STORY_BEATS.length - 1))));
            setActiveStoryBeat(idx);
            if (progressFill) progressFill.style.transform = `scaleY(${Math.max(0.08, p)})`;

            storyBridge.morphIndex = 0.85 + p * 1.2;
            storyBridge.bgDim = 0.1;
            const angle = p * Math.PI * 1.1;
            storyBridge.camTargetX = Math.cos(angle) * 2.8;
            storyBridge.camTargetY = 0.75 - p * 1.05;
            storyBridge.camTargetZ = 8.9 + Math.sin(angle) * 1.1;
            storyBridge.lookTargetX = -1.1 + p * 0.6;
            storyBridge.lookTargetY = -0.1;
          },
        });

        const track = root.querySelector<HTMLElement>("#systemsHorizontalTrack");
        if (track) {
          const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth);
          const hTween = gsap.to(track, {
            x: () => -getDist(),
            ease: "none",
            scrollTrigger: {
              trigger: "#systemsPinWrap",
              pin: "#systemsPinWrap",
              start: "top top",
              end: () => `+=${Math.max(1200, getDist())}`,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                storyBridge.morphIndex = 2.05 + p * 0.95;
                storyBridge.bgDim = 0.24;
                storyBridge.galleryPan = (p - 0.5) * 1.35;
                storyBridge.camTargetX = 0;
                storyBridge.camTargetY = 1.9;
                storyBridge.camTargetZ = 11.2;
                storyBridge.lookTargetX = 0;
                storyBridge.lookTargetY = -0.6;

                const activeIdx = Math.min(PROJECTS.length - 1, Math.round(p * (PROJECTS.length - 1)));
                const activeProj = PROJECTS[activeIdx];
                if (activeProj && !seenProjects.has(activeProj.id)) {
                  seenProjects.add(activeProj.id);
                  trackProjectView(activeProj.id, activeProj.name);
                }
                root.querySelectorAll<HTMLElement>("[data-sys-jump]").forEach((b) => {
                  b.classList.toggle("is-active", Number(b.getAttribute("data-sys-jump")) === activeIdx);
                });
                root.querySelectorAll<HTMLElement>(".monolith-card").forEach((card) => {
                  card.classList.toggle("is-centered", Number(card.getAttribute("data-sys-idx")) === activeIdx);
                });
              },
              onLeave: () => {
                storyBridge.galleryPan = 0;
              },
              onLeaveBack: () => {
                storyBridge.galleryPan = 0;
              },
            },
          });
          systemsStRef.current = hTween.scrollTrigger ?? null;
        }
      });

      /* --------------------------------------------------------------------
         D. Kinetic Scroll Entrances (Pre-hidden before arrival)
         -------------------------------------------------------------------- */
      gsap.set(["#storyYear", ".story-chapter-btn", "#storyBeatsStage"], { opacity: 0 });
      gsap.set(["#systemsTitle", ".systems-jump-btn", "#systemsTrackViewport"], { opacity: 0 });
      gsap.set([".principle-tab-btn", "#principleDetailCard"], { opacity: 0 });
      gsap.set("#principleSpine", { scaleY: 0 });
      gsap.set([".team-title", ".team-col"], { opacity: 0 });
      gsap.set(["#footprintTitle", ".metric-col", ".footprint-stack-wrap", "#engagementTitle", ".track-col"], { opacity: 0 });
      gsap.set(["#contactTitle", ".direct-link-row"], { opacity: 0 });

      ScrollTrigger.create({
        trigger: "#act-story",
        start: "top 76%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            "#storyYear",
            { yPercent: 108, rotateX: -38, opacity: 0 },
            { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.78, ease: "power4.out", clearProps: "transform" }
          );
          gsap.fromTo(
            ".story-chapter-btn",
            { x: -20, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.56, stagger: 0.06, ease: "power3.out", clearProps: "transform" }
          );
          gsap.fromTo(
            "#storyBeatsStage",
            { y: 30, clipPath: "inset(0 0 18% 0)", opacity: 0 },
            { y: 0, clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 0.78, ease: "power3.out", clearProps: "clipPath,transform" }
          );
        },
      });

      ScrollTrigger.create({
        trigger: "#act-systems",
        start: "top 78%",
        once: true,
        onEnter: () => {
          const tlSys = gsap.timeline();
          tlSys
            .fromTo(
              "#systemsTitle",
              { yPercent: 112, rotateX: -36, opacity: 0 },
              { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.78, ease: "power4.out", clearProps: "transform" },
              0
            )
            .fromTo(
              ".systems-jump-btn",
              { y: 16, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.48, stagger: 0.055, ease: "power3.out", clearProps: "transform" },
              0.14
            )
            .fromTo(
              "#systemsTrackViewport",
              { y: 44, opacity: 0, clipPath: "inset(0 0 16% 0)" },
              { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 0.86, ease: "power3.out", clearProps: "clipPath,transform" },
              0.18
            );
        },
      });

      const manifestoWords = root.querySelectorAll(".manifesto-word");
      if (manifestoWords.length > 0) {
        gsap.to(manifestoWords, {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: "#act-craft",
            start: "top 80%",
            end: "top 24%",
            scrub: 0.45,
            onEnter: () => {
              storyBridge.morphIndex = 3.0;
              storyBridge.bgDim = 0.22;
            },
          },
        });
      }

      ScrollTrigger.create({
        trigger: ".principle-workbench",
        start: "top 82%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            ".principle-tab-btn",
            { x: -26, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" }
          );
          gsap.to("#principleSpine", { scaleY: 1, duration: 0.85, ease: "power3.out" });
          gsap.fromTo(
            "#principleDetailCard",
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, delay: 0.14, ease: "power3.out", clearProps: "transform" }
          );
        },
      });

      ScrollTrigger.create({
        trigger: ".team-band",
        start: "top 84%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            ".team-title",
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.72, ease: "power4.out", clearProps: "transform" }
          );
          gsap.fromTo(
            ".team-col",
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.68, stagger: 0.1, delay: 0.12, ease: "power3.out", clearProps: "transform" }
          );
        },
      });

      ScrollTrigger.create({
        trigger: "#act-footprint",
        start: "top 76%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            "#footprintTitle",
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.75, ease: "power4.out", clearProps: "transform" }
          );
          gsap.fromTo(
            ".metric-col",
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, delay: 0.1, ease: "power3.out", clearProps: "transform" }
          );
          gsap.fromTo(
            ".footprint-stack-wrap",
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.78, delay: 0.18, ease: "power3.out", clearProps: "transform" }
          );
          root.querySelectorAll<HTMLElement>(".count-val").forEach((el) => {
            const target = Number(el.getAttribute("data-target") || 0);
            const obj = { v: 0 };
            gsap.to(obj, {
              v: target,
              duration: 1.15,
              ease: "power3.out",
              onUpdate: () => {
                el.textContent = String(Math.round(obj.v));
              },
            });
          });
        },
      });

      ScrollTrigger.create({
        trigger: "#act-engagement",
        start: "top 78%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            "#engagementTitle",
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.75, ease: "power4.out", clearProps: "transform" }
          );
          gsap.fromTo(
            ".track-col",
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.72, stagger: 0.14, delay: 0.12, ease: "power3.out", clearProps: "transform" }
          );
        },
      });

      ScrollTrigger.create({
        trigger: "#act-footprint",
        start: "top 68%",
        endTrigger: "#act-engagement",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          storyBridge.morphIndex = 3.0 + self.progress * 0.7;
          storyBridge.bgDim = 0.24;
          storyBridge.camTargetX = 0;
          storyBridge.camTargetY = 0.6;
          storyBridge.camTargetZ = 10.4;
        },
      });

      ScrollTrigger.create({
        trigger: "#act-contact",
        start: "top 78%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            "#contactTitle",
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.78, ease: "power4.out", clearProps: "transform" }
          );
          gsap.fromTo(
            ".direct-link-row",
            { x: 26, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.58, stagger: 0.075, delay: 0.12, ease: "power3.out", clearProps: "transform" }
          );
        },
      });

      ScrollTrigger.create({
        trigger: "#act-contact",
        start: "top 72%",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          storyBridge.morphIndex = 3.7 + self.progress * 0.3;
          storyBridge.bgDim = 0.08;
          storyBridge.camTargetX = 0;
          storyBridge.camTargetY = 0.15;
          storyBridge.camTargetZ = 10.0;
          storyBridge.lookTargetX = 0;
          storyBridge.lookTargetY = -0.1;
        },
      });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
    }, root);

    return () => {
      skipCleanup?.();
      if (heroPointerHandler) window.removeEventListener("pointermove", heroPointerHandler);
      window.removeEventListener("scroll", onWindowScroll);
      actObserver.disconnect();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
      storyStRef.current = null;
      systemsStRef.current = null;
      ctx.revert();
    };
  }, [setActiveStoryBeat]);

  const hoverFocusProps = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => triggerHoverFocus(e.currentTarget, 0.88),
    onPointerLeave: () => clearHoverFocus(),
  };

  return (
    <>
    <div ref={rootRef} className="story-root">
      {/* Persistent Fixed Three.js 38,000-Particle + 26-Contour Stage */}
      <StoryWebGLStage />

      {/* Black Hole Singularity Collapse -> Big-Bang Explosion Into Hero */}
      <div id="genesisOverlay" className="genesis-overlay" aria-hidden="true">
        <div id="genesisCoreFlash" className="genesis-core-flash" aria-hidden="true" />
        <div id="genesisLogoWrap" className="genesis-logo-wrap">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="genesis-logo-svg"
            aria-hidden="true"
          >
            <path className="genesis-logo-path" d="M32 9L51 20V36" stroke="#f3efe9" strokeWidth="5.2" strokeLinecap="square" />
            <path className="genesis-logo-path" d="M51 44L32 55L13 44V28" stroke="#d18452" strokeWidth="5.2" strokeLinecap="square" />
            <path className="genesis-logo-path" d="M13 20L24 13.5" stroke="#e8a87c" strokeWidth="5.2" strokeLinecap="square" />
            <polygon
              className="genesis-logo-core"
              points="32,22.5 40.2,27.25 40.2,36.75 32,41.5 23.8,36.75 23.8,27.25"
              fill="#f3efe9"
            />
          </svg>
        </div>
        <button type="button" id="genesisSkipBtn" className="genesis-skip">
          Skip Intro
        </button>
      </div>

      {/* Top 2px Copper Scroll Progress Ruler */}
      <div className="scroll-ruler" aria-hidden="true">
        <div id="scrollRulerFill" className="scroll-ruler-fill" />
      </div>

      {/* Clean Spatial Navigation */}
      <header className="site-header">
        <div className="site-container header-inner">
          <a href="#act-hero" className="brand-mark" onClick={(e) => handleJumpTo("#act-hero", e)}>
            <BrandLogo className="brand-logo-svg" />
            <span>Nikola Ćehić</span>
          </a>

          <nav className="header-nav" aria-label="Primary sections">
            <a href="#act-story" className="nav-item" data-act-nav="story" onClick={(e) => handleJumpTo("#act-story", e)}>
              Experience
            </a>
            <a href="#act-systems" className="nav-item" data-act-nav="systems" onClick={(e) => handleJumpTo("#act-systems", e)}>
              Systems
            </a>
            <a href="#act-craft" className="nav-item" data-act-nav="craft" onClick={(e) => handleJumpTo("#act-craft", e)}>
              Philosophy
            </a>
            <a href="#act-footprint" className="nav-item" data-act-nav="footprint" onClick={(e) => handleJumpTo("#act-footprint", e)}>
              Footprint
            </a>
            <a href="#act-contact" className="nav-item" data-act-nav="contact" onClick={(e) => handleJumpTo("#act-contact", e)}>
              Contact
            </a>
          </nav>

          <div className="header-utils">
            <button type="button" className="action-link" onClick={() => openBrief("header")}>
              Brief
            </button>
            <button
              type="button"
              className="pill-cta pill-cta-solid btn-press"
              onClick={() => openBooking("", "header")}
            >
              <span>Book Intro</span>
            </button>
            <a
              href={PROFILE.cvPath}
              download="Nikola_Cehic_CV.pdf"
              onClick={() => trackCvDownload("header")}
              className="pill-cta btn-press"
            >
              <span>CV PDF</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Minimal Right-Edge Chapter Rail */}
      <aside className="story-rail" aria-label="Section navigation">
        {[
          { key: "hero", label: "Intro", target: "#act-hero" },
          { key: "story", label: "Experience", target: "#act-story" },
          { key: "systems", label: "Systems", target: "#act-systems" },
          { key: "craft", label: "Philosophy", target: "#act-craft" },
          { key: "footprint", label: "Footprint", target: "#act-footprint" },
          { key: "contact", label: "Contact", target: "#act-contact" },
        ].map((item, idx) => (
          <button
            key={item.key}
            type="button"
            className={`rail-dot-btn ${idx === 0 ? "is-active" : ""}`}
            data-rail={item.key}
            onClick={() => handleJumpTo(item.target)}
          >
            <span className="rail-text">{item.label}</span>
            <span className="rail-tick" />
          </button>
        ))}
      </aside>

      <main id="main-content">
        {/* =================================================================
            HERO — Sculptural 3-Plane Spatial Stage + Faded Background Railway
           ================================================================= */}
        <section id="act-hero" className="act-hero" data-act="hero">
          <div className="site-container hero-top-row hero-meta-top">
            <span className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
              {PROFILE.role} · AI Systems · Web3 · Distributed Apps
            </span>
            <span className="meta-label">Belgrade (CET) · Remote Worldwide · Immediate Start</span>
          </div>

          {/* Atmospheric Faded Infinite Background Railway */}
          <div className="hero-railway" aria-hidden="true">
            <div className="hero-railway-track">
              {[...RAILWAY_ITEMS, ...RAILWAY_ITEMS].map((item, idx) => (
                <span key={`${item}-${idx}`} style={{ display: "inline-flex", alignItems: "center", gap: "2.25rem" }}>
                  <span>{item}</span>
                  <span className="rail-sep">◆</span>
                </span>
              ))}
            </div>
          </div>

          <div className="site-container hero-stage">
            {/* LAYER 2 (BEHIND AVATAR): Monumental Solid NIKOLA ĆEHIĆ Typography */}
            <h1 id="heroGiantName" className="hero-giant-name hero-name-back" aria-label="Nikola Ćehić">
              <span id="heroWordLeft" className="hero-word-group hero-word-left">
                {"NIKOLA".split("").map((ch, i) => (
                  <span key={`l-${i}`} className="hero-char">
                    {ch}
                  </span>
                ))}
              </span>
              <span id="heroWordRight" className="hero-word-group hero-word-right surname-tone">
                {"ĆEHIĆ".split("").map((ch, i) => (
                  <span key={`r-${i}`} className="hero-char">
                    {ch}
                  </span>
                ))}
              </span>
            </h1>

            {/* LAYER 3 (FOREGROUND AVATAR): Nikola's Cutout Portrait Stepping In Front Of Name */}
            <div id="heroPortrait" className="hero-portrait-anchor">
              <img
                src="/portrait-hero.png"
                alt="Nikola Ćehić — Senior Fullstack and Product Engineer"
                width={1024}
                height={963}
                fetchPriority="high"
              />
            </div>

            {/* LAYER 4 (JUXTAPOSITION OVERLAY): Lower-Shoulder Hairline Stroke */}
            <div id="heroGiantNameGhost" className="hero-giant-name hero-name-ghost" aria-hidden="true">
              <span className="hero-word-group hero-word-left">
                {"NIKOLA".split("").map((ch, i) => (
                  <span key={`gl-${i}`} className="hero-char">
                    {ch}
                  </span>
                ))}
              </span>
              <span className="hero-word-group hero-word-right">
                {"ĆEHIĆ".split("").map((ch, i) => (
                  <span key={`gr-${i}`} className="hero-char">
                    {ch}
                  </span>
                ))}
              </span>
            </div>
          </div>

          <div className="hero-sub-caption">
            <div className="site-container hero-bottom-bar hero-bottom-reveal">
              <div>
                <p className="body-story" style={{ fontSize: "0.94rem", maxWidth: "46ch" }}>
                  8+ years owning full-vertical production systems—56-agent AI platforms, Go L1 indexers, $30M+ treasuries, and Tier-1 biometric identity.
                </p>
                <div className="hero-cta-row">
                  <button
                    type="button"
                    className="pill-cta pill-cta-solid btn-press"
                    onClick={() => openBooking("", "hero")}
                    {...hoverFocusProps}
                  >
                    <span>Book 15-Min Intro →</span>
                  </button>
                  <a
                    href="#act-systems"
                    className="action-link"
                    onClick={(e) => {
                      trackCtaClick("hero", "shipped_systems");
                      handleJumpTo("#act-systems", e);
                    }}
                    {...hoverFocusProps}
                  >
                    Shipped Systems
                  </a>
                  <a
                    href={PROFILE.cvPath}
                    download="Nikola_Cehic_CV.pdf"
                    className="action-link"
                    onClick={() => trackCvDownload("hero")}
                    {...hoverFocusProps}
                  >
                    CV.pdf
                  </a>
                </div>
              </div>

              <a href="#act-story" className="hero-scroll-cue" onClick={(e) => handleJumpTo("#act-story", e)}>
                <span>Explore</span>
                <span className="scroll-line-pulse" aria-hidden="true" />
              </a>

              <div className="hero-social-cluster">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-square-link"
                  aria-label="GitHub"
                  onClick={() => trackOutboundClick("github", "hero")}
                  {...hoverFocusProps}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.11-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.04 11.04 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-square-link"
                  aria-label="LinkedIn"
                  onClick={() => trackOutboundClick("linkedin", "hero")}
                  {...hoverFocusProps}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
                  </svg>
                </a>
                <button
                  type="button"
                  className="action-link copy-email-btn"
                  onClick={() => handleCopyEmail("hero")}
                  {...hoverFocusProps}
                >
                  <span className={`icon-swap ${copiedHeroEmail ? "is-copied" : ""}`} aria-hidden="true">
                    <svg className="icon-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <svg className="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span className="copy-label">{copiedHeroEmail ? "Copied" : EMAIL_ADDRESS}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            EXPERIENCE ARC (Strongest First: 2026 -> 2019)
           ================================================================= */}
        <section id="act-story" className="act-story" data-act="story">
          <div id="storyPinViewport" className="story-pin-viewport">
            <div className="site-container">
              <div className="site-grid" style={{ alignItems: "center" }}>
                <div className="lg-col-4">
                  <h2 className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    Experience
                  </h2>
                  <div className="reveal-mask" style={{ perspective: "600px" }}>
                    <div id="storyYear" className="story-year-readout">
                      2026
                    </div>
                  </div>

                  <div className="story-chapter-wrap">
                    <div className="story-progress-track" aria-hidden="true">
                      <div id="storyProgressFill" className="story-progress-fill" />
                    </div>
                    <div className="story-chapter-list" id="storyChapterNav">
                      {STORY_BEATS.map((b, idx) => (
                        <button
                          key={b.year}
                          type="button"
                          className={`story-chapter-btn ${idx === 0 ? "is-active" : ""}`}
                          data-beat-jump={idx}
                          onClick={() => handleBeatJump(idx)}
                        >
                          <span className="tabular-nums" style={{ color: "var(--accent-copper)" }}>
                            {b.year}
                          </span>
                          <span>{b.short}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg-col-8">
                  <div id="storyBeatsStage" className="story-beats-stage">
                    {STORY_BEATS.map((b, idx) => (
                      <article
                        key={b.year}
                        className={`story-beat-slide ${idx === 0 ? "is-active" : ""}`}
                        data-beat-slide={idx}
                      >
                        <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                          {b.company} · {b.period}
                        </div>
                        <h3 className="story-quote-lead">{b.headline}</h3>
                        <p className="body-story">{b.narrative}</p>
                        <div className="story-highlights-grid">
                          {b.highlights.map((h) => (
                            <div key={h.title}>
                              <div className="story-highlight-title">{h.title}</div>
                              <p className="story-highlight-body">{h.body}</p>
                            </div>
                          ))}
                        </div>
                        <div className="story-stack-line">{b.stack}</div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SHIPPED SYSTEMS — Open Horizontal Exhibition Over Live WebGL Field
           ================================================================= */}
        <section id="act-systems" className="act-systems" data-act="systems">
          <div id="systemsPinWrap" className="systems-pin-wrap">
            <div className="site-container systems-top-bar">
              <div className="reveal-mask">
                <h2 id="systemsTitle" className="h2-story" style={{ fontSize: "clamp(2.1rem, 3.6vw, 3.25rem)" }}>
                  Shipped Systems
                </h2>
              </div>
              <div id="systemsJumpRail" className="systems-jump-rail" role="tablist" aria-label="Jump to system">
                {PROJECTS.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`systems-jump-btn ${i === 0 ? "is-active" : ""}`}
                    data-sys-jump={i}
                    onClick={() => handleSystemJump(i)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div id="systemsTrackViewport" className="systems-track-viewport">
              <div id="systemsHorizontalTrack" className="systems-horizontal-track">
                {PROJECTS.map((p, i) => (
                  <article
                    key={p.id}
                    className={`monolith-card ${i === 0 ? "is-centered" : ""}`}
                    data-monolith={p.id}
                    data-sys-idx={i}
                  >
                    <div className="monolith-left">
                      <div>
                        <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                          {p.category} · {p.period}
                        </div>
                        <h3 className="monolith-title">{p.name}</h3>
                        <p className="body-story" style={{ fontSize: "0.94rem" }}>
                          {p.tagline}
                        </p>
                        <ul className="monolith-bullets">
                          {p.impact.map((line) => (
                            <li key={line}>
                              <span className="bullet-sq" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="font-mono" style={{ fontSize: "0.72rem", lineHeight: 1.75, color: "var(--ink-stone)" }}>
                          {p.stack.join(" · ")}
                        </div>
                        <div style={{ marginTop: "1.1rem", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.95rem" }}>
                          <button
                            type="button"
                            className="pill-cta btn-press"
                            onClick={() => handleOpenCaseStudy(p, "systems_card")}
                            {...hoverFocusProps}
                          >
                            <span>Inspect Architecture ↗</span>
                          </button>
                          <Link
                            href={`/case-studies/${p.id}`}
                            className="action-link"
                            onClick={() => trackCtaClick("systems_card", `case_study_page_${p.id}`)}
                            {...hoverFocusProps}
                          >
                            Full Case Study →
                          </Link>
                          {p.liveUrl ? (
                            <a
                              href={p.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="action-link"
                              onClick={() => trackOutboundClick(`live_${p.id}`, "systems_card")}
                              {...hoverFocusProps}
                            >
                              Live App ↗
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="monolith-right">
                      <StorySystemVisual id={p.id} />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            ENGINEERING PHILOSOPHY — Open Editorial Stage
           ================================================================= */}
        <section id="act-craft" className="act-craft" data-act="craft">
          <div className="site-container">
            <div className="site-grid">
              <div className="lg-col-10">
                <div className="meta-label" style={{ color: "var(--accent-tungsten)", marginBottom: "1rem" }}>
                  Engineering Philosophy
                </div>
                <h2 id="manifestoQuote" className="manifesto-quote" style={{ marginTop: 0 }}>
                  {MANIFESTO_WORDS.map((word, idx) => (
                    <span key={`${word}-${idx}`}>
                      <span className="manifesto-word">{word}</span>
                      {idx < MANIFESTO_WORDS.length - 1 ? " " : ""}
                    </span>
                  ))}
                </h2>
              </div>
            </div>

            {/* Open Architectural Principle Ledger + Borderless Evidence Monograph */}
            <div className="site-grid principle-workbench">
              <div className="lg-col-5">
                <div id="principleNavList" className="principle-nav-list" role="tablist" aria-label="Engineering principles">
                  {PRINCIPLES.map((p) => {
                    const active = p.id === activePrinciple.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`principle-tab-btn ${active ? "is-active" : ""}`}
                        onClick={() => setActivePrincipleId(p.id)}
                      >
                        <span className="principle-tab-text">
                          <span className="principle-tab-title">{p.title}</span>
                          <span className="principle-tab-cue">{p.cue}</span>
                        </span>
                        <span className="principle-tab-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="lg-col-7">
                <div className="principle-monograph-wrap">
                  <div id="principleSpine" className="principle-spine" aria-hidden="true" />
                  <div id="principleDetailCard" ref={principleDetailRef} className="principle-monograph">
                    <div>
                      <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                        {activePrinciple.cue}
                      </div>
                      <h3 className="h3-story" style={{ fontSize: "clamp(1.8rem, 2.5vw, 2.35rem)", marginTop: "0.5rem" }}>
                        {activePrinciple.title}
                      </h3>
                      <p className="body-story" style={{ marginTop: "1rem", fontSize: "1.08rem", color: "var(--ink-bone)" }}>
                        {activePrinciple.summary}
                      </p>
                    </div>
                    <div className="principle-proof-grid">
                      <div>
                        <div className="meta-label" style={{ color: "var(--accent-copper)" }}>
                          Proven In Production
                        </div>
                        <p className="body-story" style={{ marginTop: "0.5rem", fontSize: "0.92rem" }}>
                          {activePrinciple.practice}
                        </p>
                      </div>
                      <div>
                        <div className="meta-label" style={{ color: "var(--accent-copper)" }}>
                          Why Teams Value It
                        </div>
                        <p className="body-story" style={{ marginTop: "0.5rem", fontSize: "0.92rem" }}>
                          {activePrinciple.leverage}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Open Typographic Working Together Band */}
            <div className="team-band">
              <div className="reveal-mask">
                <h3 className="h2-story team-title" style={{ fontSize: "clamp(2rem, 3.2vw, 2.9rem)" }}>
                  Working Together
                </h3>
              </div>
              <div className="site-grid team-columns">
                <div className="lg-col-4 team-col">
                  <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    With Founders &amp; Product
                  </div>
                  <p className="body-story" style={{ marginTop: "0.85rem", fontSize: "0.96rem" }}>
                    I care about why a feature exists before debating how to build it. I push back early on accidental complexity, surface real trade-offs plainly, and turn fuzzy product direction into shippable slices.
                  </p>
                </div>
                <div className="lg-col-4 team-col">
                  <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    With Engineering Peers
                  </div>
                  <p className="body-story" style={{ marginTop: "0.85rem", fontSize: "0.96rem" }}>
                    Small, reviewable PRs, invariants enforced in code rather than tribal knowledge, and low-ego technical discussions. Teammates should read my commits six months later and immediately know why a choice was made.
                  </p>
                </div>
                <div className="lg-col-4 team-col">
                  <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    In Live Production
                  </div>
                  <p className="body-story" style={{ marginTop: "0.85rem", fontSize: "0.96rem" }}>
                    I’ve been first responder on live chains, trading systems, and customer-facing identity flows. Calm debugging, reproducible tests before hotfixes, and leaving the system stronger after every incident.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            PRODUCTION FOOTPRINT — Unified 5/7 Swiss Editorial Spread
           ================================================================= */}
        <section id="act-footprint" className="act-footprint" data-act="footprint">
          <div className="site-container">
            <div className="site-grid footprint-spread">
              <div className="lg-col-5 footprint-left">
                <div>
                  <div className="meta-label" style={{ color: "var(--accent-tungsten)", marginBottom: "0.75rem" }}>
                    Scale In Production
                  </div>
                  <div className="reveal-mask">
                    <h2 id="footprintTitle" className="footprint-headline">
                      Production Footprint
                    </h2>
                  </div>
                </div>

                <div className="footprint-metrics-grid">
                  <div className="metric-col">
                    <div className="reveal-mask">
                      <div className="metric-big">
                        <span className="count-val" data-target="8">
                          8
                        </span>
                        <span style={{ color: "var(--accent-copper)" }}>+</span>
                      </div>
                    </div>
                    <div className="meta-label" style={{ marginTop: "0.5rem", color: "var(--accent-tungsten)" }}>
                      Years in Production
                    </div>
                    <p className="body-story metric-desc">AI workflows, L1 indexers, identity, and trading.</p>
                  </div>

                  <div className="metric-col">
                    <div className="reveal-mask">
                      <div className="metric-big">
                        <span style={{ color: "var(--accent-copper)" }}>$</span>
                        <span className="count-val" data-target="30">
                          30
                        </span>
                        M<span style={{ color: "var(--accent-copper)" }}>+</span>
                      </div>
                    </div>
                    <div className="meta-label" style={{ marginTop: "0.5rem", color: "var(--accent-tungsten)" }}>
                      On-Chain Treasury
                    </div>
                    <p className="body-story metric-desc">Cosmos SDK Group Module multisig governance.</p>
                  </div>

                  <div className="metric-col">
                    <div className="reveal-mask">
                      <div className="metric-big">
                        <span className="count-val" data-target="300">
                          300
                        </span>
                        <span style={{ color: "var(--accent-copper)" }}>+</span>
                      </div>
                    </div>
                    <div className="meta-label" style={{ marginTop: "0.5rem", color: "var(--accent-tungsten)" }}>
                      Live DAOs Shipped
                    </div>
                    <p className="body-story metric-desc">$10M+ peak TVL across Enterprise DAO &amp; DAOv2.</p>
                  </div>

                  <div className="metric-col">
                    <div className="reveal-mask">
                      <div className="metric-big">
                        <span className="count-val" data-target="56">
                          56
                        </span>
                      </div>
                    </div>
                    <div className="meta-label" style={{ marginTop: "0.5rem", color: "var(--accent-tungsten)" }}>
                      Specialist AI Agents
                    </div>
                    <p className="body-story metric-desc">16-vertical Docket platform with Pulse 3D briefings &amp; passkeys.</p>
                  </div>
                </div>
              </div>

              <div className="lg-col-7 footprint-right">
                <div className="footprint-stack-wrap">
                  <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    Daily Production Stack
                  </div>
                  <h3 className="h3-story" style={{ fontSize: "clamp(1.75rem, 2.5vw, 2.3rem)", marginTop: "0.5rem" }}>
                    Tools I Ship With Every Day
                  </h3>
                  <div id="stackTabRow" className="stack-tab-row" role="tablist" aria-label="Engineering disciplines">
                    {STACK_DISCIPLINES.map((d) => {
                      const active = d.id === activeStack.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`stack-tab-btn ${active ? "is-active" : ""}`}
                          onClick={() => {
                            trackCtaClick("footprint_stack", d.id);
                            setActiveStackId(d.id);
                          }}
                        >
                          {d.title}
                        </button>
                      );
                    })}
                  </div>
                  <div id="stackDetailStage" ref={stackDetailRef} className="stack-detail-stage">
                    <p className="body-story" style={{ fontSize: "1.02rem" }}>
                      {activeStack.description}
                    </p>
                    <div className="stack-tools-flow">{activeStack.items.join(" · ")}</div>
                  </div>
                  <div className="stack-full-matrix" aria-label="Complete technology matrix from CV">
                    {STACK_DISCIPLINES.map((group) => (
                      <div key={group.id} className="stack-matrix-row">
                        <span className="meta-label stack-matrix-label">{group.title}</span>
                        <span className="stack-matrix-items">{group.items.join(" · ")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            ENGAGEMENT — Dedicated Full-Height Stage Bridging Into Contact
           ================================================================= */}
        <section id="act-engagement" className="act-engagement" data-act="footprint">
          <div className="site-container">
            <div className="site-grid">
              <div className="lg-col-9">
                <div className="meta-label" style={{ color: "var(--accent-tungsten)", marginBottom: "0.85rem" }}>
                  Availability &amp; Scope
                </div>
                <div className="reveal-mask">
                  <h2 id="engagementTitle" className="engagement-headline">
                    How I Step Into a Team.
                  </h2>
                </div>
              </div>
            </div>

            <div className="site-grid engagement-tracks">
              <div className="lg-col-6 track-col">
                <div>
                  <span className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    Full-Time · Remote
                  </span>
                  <h3 className="h3-story track-title">Senior Fullstack / Product Engineer</h3>
                  <p className="body-story track-desc">
                    High-ownership IC carrying architecture end-to-end across TypeScript, Go, Postgres, AI workflows, and React from week one.
                  </p>
                </div>
                <div className="track-footer">
                  <div className="meta-label">{PROFILE.timezoneOverlap} · Immediate start</div>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => openBooking("Full-Time Senior Fullstack / AI Product Role", "engagement_ft")}
                    {...hoverFocusProps}
                  >
                    Book 15-min intro →
                  </button>
                </div>
              </div>

              <div className="lg-col-6 track-col">
                <div>
                  <span className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                    Focused B2B · 4–8 Weeks
                  </span>
                  <h3 className="h3-story track-title" style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                    <span className="zero-one-inline">
                      <span>0</span>
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--accent-copper)"
                        strokeWidth="2.4"
                        aria-hidden="true"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="13 6 19 12 13 18" />
                      </svg>
                      <span>1</span>
                    </span>
                    <span>Product Build or Architecture</span>
                  </h3>
                  <p className="body-story track-desc">
                    Shipping a production v1, architecting a multi-agent AI workflow with deterministic guardrails, or stabilizing a high-stakes distributed backend.
                  </p>
                </div>
                <div className="track-footer">
                  <div className="meta-label">Fixed milestones · OpenTofu AWS IaC · Clean team handoff</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem", alignItems: "center" }}>
                    <button
                      type="button"
                      className="action-link"
                      onClick={() => openBooking("0 -> 1 Product Build or Architecture", "engagement_b2b")}
                      {...hoverFocusProps}
                    >
                      Book 15-min intro →
                    </button>
                    <button
                      type="button"
                      className="action-link"
                      onClick={() => openBrief("engagement")}
                      {...hoverFocusProps}
                    >
                      View Executive Brief →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Visible Hiring & Architecture FAQ (100% parity with FAQPage JSON-LD) */}
            <div className="faq-band" aria-labelledby="faqHeading">
              <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                Recruiter &amp; AI Engine Reference
              </div>
              <h3 id="faqHeading" className="h3-story" style={{ marginTop: "0.45rem" }}>
                Frequently Asked Questions
              </h3>
              <dl className="faq-grid">
                {PROFILE.faqs.map((faq) => (
                  <div key={faq.question} className="faq-item">
                    <dt className="faq-question">{faq.question}</dt>
                    <dd className="faq-answer">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* =================================================================
            DIRECT CONTACT & NORMAL PORTFOLIO FOOTER
           ================================================================= */}
        <section id="act-contact" className="act-contact" data-act="contact">
          <div className="site-container">
            <div className="site-grid contact-grid">
              <div className="lg-col-5 contact-left-col">
                <div className="reveal-mask">
                  <h2 id="contactTitle" className="contact-headline">
                    Let’s Build Something Resilient.
                  </h2>
                </div>
                <p className="meta-label contact-location">
                  {PROFILE.timezoneOverlap}
                </p>
              </div>

              <div className="lg-col-7">
                <div className="direct-ledger">
                  <button
                    type="button"
                    className="direct-link-row"
                    style={{ width: "100%", textAlign: "left" }}
                    onClick={() => openBooking("", "contact_ledger")}
                    {...hoverFocusProps}
                  >
                    <span style={{ fontSize: "1.05rem", fontWeight: 500, color: "var(--ink-bone)" }}>
                      Book a 15-Minute Intro Call
                    </span>
                    <span
                      className="meta-label"
                      style={{ color: "var(--accent-tungsten)", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                    >
                      <span>Pick Slot / Send Note</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </button>

                  <div className="direct-link-row">
                    <a
                      href={`mailto:${EMAIL_ADDRESS}`}
                      onClick={() => trackOutboundClick("email", "contact")}
                      {...hoverFocusProps}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        fontSize: "clamp(1.05rem, 1.4vw, 1.3rem)",
                        fontWeight: 500,
                        color: "var(--ink-bone)",
                      }}
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--accent-copper)"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                      <span>{EMAIL_ADDRESS}</span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--accent-copper)"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </a>
                    <button
                      type="button"
                      className="action-link copy-email-btn"
                      onClick={() => handleCopyEmail("contact")}
                      {...hoverFocusProps}
                    >
                      <span className={`icon-swap ${copiedContactEmail ? "is-copied" : ""}`} aria-hidden="true">
                        <svg className="icon-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        <svg className="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span className="copy-label">{copiedContactEmail ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  <a
                    href={PROFILE.cvPath}
                    download="Nikola_Cehic_CV.pdf"
                    onClick={() => trackCvDownload("contact")}
                    className="direct-link-row"
                    {...hoverFocusProps}
                  >
                    <span style={{ fontSize: "1.05rem", fontWeight: 500, color: "var(--ink-warm)" }}>
                      Download Latest CV (PDF)
                    </span>
                    <span
                      className="meta-label"
                      style={{ color: "var(--accent-tungsten)", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                    >
                      <span>CV PDF</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </span>
                  </a>

                  <button
                    type="button"
                    className="direct-link-row"
                    style={{ width: "100%", textAlign: "left" }}
                    onClick={() => openBrief("contact")}
                    {...hoverFocusProps}
                  >
                    <span style={{ fontSize: "1.05rem", fontWeight: 500, color: "var(--ink-warm)" }}>
                      1-Page Executive Brief
                    </span>
                    <span
                      className="meta-label"
                      style={{ color: "var(--accent-tungsten)", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                    >
                      <span>Open / Print</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </button>

                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutboundClick("github", "contact")}
                    className="direct-link-row"
                    {...hoverFocusProps}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        fontSize: "1.05rem",
                        fontWeight: 500,
                        color: "var(--ink-warm)",
                      }}
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="var(--accent-copper)" aria-hidden="true">
                        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.11-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.04 11.04 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                      </svg>
                      <span>GitHub</span>
                    </span>
                    <span
                      className="meta-label"
                      style={{ color: "var(--accent-tungsten)", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                    >
                      <span>@NikolaCehic</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </a>

                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutboundClick("linkedin", "contact")}
                    className="direct-link-row"
                    {...hoverFocusProps}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        fontSize: "1.05rem",
                        fontWeight: 500,
                        color: "var(--ink-warm)",
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--accent-copper)" aria-hidden="true">
                        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
                      </svg>
                      <span>LinkedIn</span>
                    </span>
                    <span
                      className="meta-label"
                      style={{ color: "var(--accent-tungsten)", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                    >
                      <span>/in/nikolacehic</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </a>
                </div>
              </div>
            </div>

            <footer className="site-footer">
              <span className="meta-label">© 2026 Nikola Ćehić · Belgrade, Serbia</span>
              <nav className="footer-links" aria-label="Footer and case study links">
                {PROJECTS.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/case-studies/${proj.id}`}
                    className="footer-link"
                    onClick={() => trackCtaClick("footer", `case_study_${proj.id}`)}
                  >
                    {proj.name}
                  </Link>
                ))}
                <a
                  href="/llms.txt"
                  className="footer-link"
                  onClick={() => trackOutboundClick("llms_txt", "footer")}
                >
                  llms.txt
                </a>
                <a
                  href={PROFILE.cvPath}
                  download="Nikola_Cehic_CV.pdf"
                  className="footer-link"
                  onClick={() => trackCvDownload("footer")}
                >
                  CV PDF
                </a>
              </nav>
            </footer>
          </div>
        </section>
      </main>

    </div>

      <CaseStudyDrawer
        project={openCaseStudy}
        onClose={() => setOpenCaseStudy(null)}
        onBookWithContext={(proj) => {
          setOpenCaseStudy(null);
          openBooking(`Architecture discussion: ${proj.name}`, "case_study_drawer");
        }}
      />

      <TechnicalBriefModal
        open={briefOpen}
        onClose={() => setBriefOpen(false)}
        onBookCall={() => openBooking("", "technical_brief")}
        onInspectProject={(proj) => setOpenCaseStudy(proj)}
      />

      <IntroBookingModal
        open={bookingOpen}
        initialContext={bookingContext}
        onClose={() => setBookingOpen(false)}
      />
    </>
  );
}
