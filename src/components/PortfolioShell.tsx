"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import {
  Activity,
  ArrowDown,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Bot,
  Calendar,
  Check,
  Clock,
  Code2,
  Copy,
  Cpu,
  Database,
  Fingerprint,
  GitBranch,
  Landmark,
  Layers,
  Lock,
  Mail,
  Monitor,
  Mouse,
  Network,
  Radar,
  Radio,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
} from "lucide-react";
import { PROFILE, type ProjectItem } from "@/data/profile";
import {
  clearHoverFocus,
  INTRO_CAM_START,
  particleBridge,
  triggerHoverFocus,
} from "@/lib/particleBridge";
import {
  trackCaseStudyOpen,
  trackCtaClick,
  trackCvDownload,
  trackEmailCopy,
  trackOutboundClick,
  trackProjectView,
  trackSectionView,
} from "@/lib/analytics";
import { ParticleStage } from "@/components/ParticleStage";
import { Navbar } from "@/components/Navbar";
import { HeroPortrait } from "@/components/HeroPortrait";
import { ProjectArchitectureDiagram } from "@/components/ProjectArchitectureDiagram";
import { ProjectVisualPreview } from "@/components/ProjectVisualPreview";
import { CaseStudyDrawer } from "@/components/CaseStudyDrawer";
import { TechnicalBriefModal } from "@/components/TechnicalBriefModal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface PortfolioShellProps {
  heroAvatarSrc: string | null;
}

interface SectionMeta {
  id: string;
  label: string;
  /** Ambient WebGL dim intensity (0 = vivid particles, 0.75 = quiet reading backdrop) */
  dim: number;
}

/** Ordered visual-proof-first narrative flow */
const SECTIONS: readonly SectionMeta[] = [
  { id: "top", label: "Intro", dim: 0.0 },
  { id: "projects", label: "Projects", dim: 0.34 },
  { id: "summary", label: "Summary", dim: 0.78 },
  { id: "experience", label: "Experience", dim: 0.36 },
  { id: "how-i-work", label: "How I Work", dim: 0.78 },
  { id: "technologies", label: "Technologies", dim: 0.78 },
  { id: "contact", label: "Contact", dim: 0.68 },
] as const;

const METRIC_ICONS = [Clock, Landmark, Network, ShieldCheck];
const EXPERIENCE_ICONS: Record<string, typeof Bot> = {
  docket: Bot,
  seda: Radio,
  "terraform-labs": Blocks,
  "tx-services": GitBranch,
  daon: Fingerprint,
  ibs: Activity,
};
const PRINCIPLE_ICONS = [Layers, Lock, Terminal, Sparkles];
const PROJECT_ICONS: Record<string, typeof Cpu> = {
  "docket-console": Bot,
  "seda-explorer": Radar,
  "seda-treasury": ShieldCheck,
  "enterprise-dao": Network,
  verifly: Fingerprint,
};
const TECH_ICONS: Record<string, typeof Code2> = {
  languages: Code2,
  frontend: Monitor,
  "ai-distributed": Workflow,
  "data-cloud": Database,
};

const HERO_PILLARS = [
  {
    title: "Fail-Safe AI Systems",
    detail:
      "Code computes every dollar; models only draft—behind passkey sign-off and instant rollback.",
  },
  {
    title: "High-Stakes Backends",
    detail:
      "L1 Go indexers, forced multi-tenant RLS, and live event streams built for real production load.",
  },
  {
    title: "Shipped at Real Scale",
    detail:
      "$30M+ on-chain treasuries, 300+ live DAOs, mainnet explorers, and Tier-1 biometric identity.",
  },
];

/** Masked kinetic word-split display title for crisp GPU slice transitions */
function KineticSplitTitle({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="mr-[0.22em] inline-block overflow-hidden align-top last:mr-0"
        >
          <span className="kinetic-word inline-block will-change-transform">
            {word}
          </span>
        </span>
      ))}
    </>
  );
}

/** Masked word-split H1 for sub-second Hero entrance (React Bits / Awwwards Masked Heading pattern) */
function HeroKineticTitle({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom">
            <span className="hero-h1-word inline-block">{word}</span>
          </span>
          {idx < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** Exact contextual icon crossfade: scale 0.25 -> 1, opacity 0 -> 1, blur 4px -> 0px over 300ms */
function CopyIconSwap({ copied }: { copied: boolean }) {
  return (
    <span className="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
      <Copy
        aria-hidden="true"
        className={`icon-swap-layer absolute inset-0 h-3.5 w-3.5 text-[#d18452] ${
          copied ? "icon-swap-hidden" : "icon-swap-visible"
        }`}
      />
      <Check
        aria-hidden="true"
        className={`icon-swap-layer absolute inset-0 h-3.5 w-3.5 text-emerald-400 ${
          copied ? "icon-swap-visible" : "icon-swap-hidden"
        }`}
      />
    </span>
  );
}

function parseMetricValue(raw: string): { prefix: string; target: number; suffix: string } | null {
  const match = raw.match(/^([^0-9]*)(\d+)(.*)$/);
  if (!match) return null;
  return { prefix: match[1] ?? "", target: Number(match[2]), suffix: match[3] ?? "" };
}

const DECODE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/";

export function PortfolioShell({ heroAvatarSrc }: PortfolioShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const heroRoleRef = useRef<HTMLSpanElement>(null);
  const heroCtaRef = useRef<HTMLButtonElement>(null);
  const summaryThesisRef = useRef<HTMLHeadingElement>(null);
  const metricsStripRef = useRef<HTMLDivElement>(null);
  const projParallaxRef = useRef<HTMLDivElement>(null);
  const mobileExpListRef = useRef<HTMLDivElement>(null);
  const expRailRef = useRef<HTMLDivElement>(null);
  const expCardRef = useRef<HTMLDivElement>(null);
  const projCardRef = useRef<HTMLDivElement>(null);
  const projInnerRef = useRef<HTMLDivElement>(null);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>("top");
  const [expIdx, setExpIdx] = useState(0);
  const [projIdx, setProjIdx] = useState(0);
  const [briefOpen, setBriefOpen] = useState(false);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<ProjectItem | null>(
    null
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [projViewMode, setProjViewMode] = useState<"preview" | "architecture">(
    "preview"
  );

  const activeSectionRef = useRef("top");
  const expIdxRef = useRef(0);
  const projIdxRef = useRef(0);
  const expDirRef = useRef<1 | -1>(1);
  const projDirRef = useRef<1 | -1>(1);
  const expMountedRef = useRef(false);
  const projMountedRef = useRef(false);
  const introDoneRef = useRef(false);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);

  const setSectionRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      sectionRefs.current[id] = el;
    },
    []
  );

  const skipIntro = useCallback(() => {
    if (introDoneRef.current) return;
    introDoneRef.current = true;
    introTlRef.current?.progress(1);
    gsap.set([".hero-materialize", ".hero-avatar-reveal"], {
      opacity: 1,
      y: 0,
      scale: 1,
    });
    gsap.set(".hero-h1-word", { yPercent: 0 });
    if (heroRoleRef.current) {
      heroRoleRef.current.textContent = PROFILE.role;
    }
    particleBridge.introActive = false;
    particleBridge.introGather = 0;
  }, []);

  /** Smoothly scroll to any section via Lenis (with instant fallback under reduced motion) */
  const scrollToSection = useCallback(
    (sectionId: string, options?: { immediate?: boolean }) => {
      skipIntro();
      const targetEl = sectionRefs.current[sectionId];
      if (!targetEl) return;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const offset = sectionId === "top" ? 0 : -64;

      if (lenisRef.current && !reduced) {
        lenisRef.current.scrollTo(targetEl, {
          offset,
          duration: options?.immediate ? 0 : 1.0,
          immediate: Boolean(options?.immediate),
        });
      } else {
        const y =
          sectionId === "top"
            ? 0
            : targetEl.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({
          top: Math.max(0, y),
          behavior: options?.immediate || reduced ? "auto" : "smooth",
        });
      }

      if (typeof window !== "undefined") {
        const searchSuffix = window.location.search;
        const nextUrl =
          sectionId === "top"
            ? `${window.location.pathname}${searchSuffix}`
            : `${window.location.pathname}${searchSuffix}#${sectionId}`;
        window.history.replaceState(null, "", nextUrl);
      }
    },
    [skipIntro]
  );

  // Instant, interruptible directional switcher for Projects & Experience:
  // Outer card shell stays fixed & visible (zero flash, zero height jump, zero dropped keypresses).
  const stepDesktopItem = useCallback(
    (kind: "experience" | "projects", targetIdx: number, dir: 1 | -1) => {
      const listLen =
        kind === "experience"
          ? PROFILE.experience.length
          : PROFILE.projects.length;
      const clamped = Math.max(0, Math.min(listLen - 1, targetIdx));
      const curItem =
        kind === "experience" ? expIdxRef.current : projIdxRef.current;
      if (clamped === curItem) return;

      if (kind === "experience") {
        expDirRef.current = dir;
        expIdxRef.current = clamped;
        setExpIdx(clamped);
      } else {
        projDirRef.current = dir;
        projIdxRef.current = clamped;
        setProjIdx(clamped);
        setProjViewMode("preview");
      }
    },
    []
  );

  const projTlRef = useRef<gsap.core.Timeline | null>(null);
  const expTlRef = useRef<gsap.core.Timeline | null>(null);

  // Smooth, interruptible choreographed directional reveal for Projects (zero outer shell blink)
  useLayoutEffect(() => {
    if (!projMountedRef.current) {
      projMountedRef.current = true;
      return;
    }
    const el = projInnerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dir = projDirRef.current;
    projTlRef.current?.kill();

    const words = el.querySelectorAll<HTMLElement>(".kinetic-word");
    const labels = el.querySelectorAll<HTMLElement>(".kinetic-label");
    const blocks = el.querySelectorAll<HTMLElement>(".particle-content");

    gsap.killTweensOf([el, ...words, ...labels, ...blocks]);

    const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
    if (words.length > 0) {
      tl.fromTo(
        words,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.045,
          ease: "power4.out",
          clearProps: "transform,opacity",
        },
        0
      );
    }
    if (labels.length > 0) {
      tl.fromTo(
        labels,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.035,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.04
      );
    }
    if (blocks.length > 0) {
      tl.fromTo(
        blocks,
        { x: dir * 26, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.05
      );
    }
    projTlRef.current = tl;
  }, [projIdx]);

  // Smooth, interruptible choreographed directional reveal for Experience roles
  useLayoutEffect(() => {
    if (!expMountedRef.current) {
      expMountedRef.current = true;
      return;
    }
    const el = expCardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dir = expDirRef.current;
    expTlRef.current?.kill();

    const words = el.querySelectorAll<HTMLElement>(".kinetic-word");
    const labels = el.querySelectorAll<HTMLElement>(".kinetic-label");
    const blocks = el.querySelectorAll<HTMLElement>(".particle-content");

    gsap.killTweensOf([el, ...words, ...labels, ...blocks]);

    const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
    if (words.length > 0) {
      tl.fromTo(
        words,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.045,
          ease: "power4.out",
          clearProps: "transform,opacity",
        },
        0
      );
    }
    if (labels.length > 0) {
      tl.fromTo(
        labels,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.035,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.04
      );
    }
    if (blocks.length > 0) {
      tl.fromTo(
        blocks,
        { x: dir * 26, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.05
      );
    }
    expTlRef.current = tl;
  }, [expIdx]);

  // Pause Lenis & lock document scroll cleanly whenever a drawer, modal, or lightbox is open
  useEffect(() => {
    const isOverlayOpen = Boolean(selectedCaseStudy || lightboxOpen || briefOpen);
    if (isOverlayOpen) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      lenisRef.current?.start();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [selectedCaseStudy, lightboxOpen, briefOpen]);

  // Navbar click listener + Brief modal listener + Hash deep-link listener
  useEffect(() => {
    const onNav = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      const id = detail?.id;
      if (id && SECTIONS.some((s) => s.id === id)) {
        setBriefOpen(false);
        setSelectedCaseStudy(null);
        scrollToSection(id);
      }
    };

    const onOpenBrief = () => {
      skipIntro();
      setSelectedCaseStudy(null);
      setBriefOpen(true);
    };

    const onHashChange = () => {
      const rawHash = window.location.hash.replace(/^#/, "");
      if (!rawHash) {
        setBriefOpen(false);
        setSelectedCaseStudy(null);
        scrollToSection("top");
        return;
      }
      const [sectionKey] = rawHash.split("?");
      if (sectionKey === "brief") {
        skipIntro();
        setSelectedCaseStudy(null);
        setBriefOpen(true);
        return;
      }
      if (SECTIONS.some((s) => s.id === sectionKey)) {
        setBriefOpen(false);
        setSelectedCaseStudy(null);
        scrollToSection(sectionKey);
      }
    };

    // Optional Left/Right arrow keyboard navigation for active desktop project/role spotlight
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedCaseStudy || lightboxOpen || briefOpen) return;
      if (window.innerWidth < 1024) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        activeEl?.isContentEditable
      ) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const dir: 1 | -1 = e.key === "ArrowRight" ? 1 : -1;
        if (activeSectionRef.current === "projects") {
          e.preventDefault();
          stepDesktopItem("projects", projIdxRef.current + dir, dir);
        } else if (activeSectionRef.current === "experience") {
          e.preventDefault();
          stepDesktopItem("experience", expIdxRef.current + dir, dir);
        }
      }
    };

    window.addEventListener("portfolio:navigate", onNav);
    window.addEventListener("portfolio:open-brief", onOpenBrief);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("portfolio:navigate", onNav);
      window.removeEventListener("portfolio:open-brief", onOpenBrief);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [briefOpen, lightboxOpen, scrollToSection, selectedCaseStudy, skipIntro, stepDesktopItem]);

  // Pause Lenis & lock background scroll whenever a drawer/modal/lightbox is open
  useEffect(() => {
    const hasOverlay = Boolean(selectedCaseStudy || briefOpen || lightboxOpen);
    if (hasOverlay) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = "";
      lenisRef.current?.start();
    };
  }, [selectedCaseStudy, briefOpen, lightboxOpen]);

  // GA4 funnel telemetry: track chapter views & project card views
  useEffect(() => {
    const meta = SECTIONS.find((s) => s.id === activeSectionId);
    if (meta) {
      trackSectionView(meta.id, meta.label);
    }
  }, [activeSectionId]);

  useEffect(() => {
    if (activeSectionId === "projects") {
      const proj = PROFILE.projects[projIdx];
      if (proj) trackProjectView(proj.id, proj.name);
    }
  }, [activeSectionId, projIdx]);

  // =========================================================================
  // CONTINUOUS LENIS + GSAP SCROLLTRIGGER ENGINE & NON-BLOCKING HERO ENTRANCE
  // =========================================================================
  useGSAP(
    () => {
      const rootEl = rootRef.current;
      if (!rootEl) return;

      // Parse initial hash (/#brief, /#contact?tab=booking, /#projects, etc.)
      const rawHash =
        typeof window !== "undefined"
          ? window.location.hash.replace(/^#/, "")
          : "";
      const [hashKey] = rawHash.split("?");
      const hasSectionHash = Boolean(
        hashKey && SECTIONS.some((s) => s.id === hashKey && s.id !== "top")
      );
      const openBriefOnMount = hashKey === "brief";

      const activateSection = (section: SectionMeta) => {
        activeSectionRef.current = section.id;
        setActiveSectionId(section.id);
        particleBridge.bgDim = section.dim;
      };

      // 1) Master ScrollTrigger: scrub 38k GPU particle morph continuously (0 -> 4) & update progress bar
      ScrollTrigger.create({
        trigger: rootEl,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          particleBridge.morphIndex = self.progress * 4;
          if (scrollBarRef.current) {
            scrollBarRef.current.style.transform = `scaleX(${Math.max(
              0.04,
              self.progress
            )})`;
          }
          if (self.progress > 0.015 && !introDoneRef.current) {
            skipIntro();
          }
        },
      });

      // 2) Per-section active tracking & ambient background dim modulation (top-to-bottom order)
      for (const section of SECTIONS) {
        const el = sectionRefs.current[section.id];
        if (!el) continue;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => activateSection(section),
          onEnterBack: () => activateSection(section),
        });
      }

      // 3) Mobile Experience timeline copper rail progress scrub
      if (mobileExpListRef.current && expRailRef.current) {
        ScrollTrigger.create({
          trigger: mobileExpListRef.current,
          start: "top 75%",
          end: "bottom 60%",
          scrub: true,
          onUpdate: (self) => {
            if (expRailRef.current) {
              const ratio = 0.14 + self.progress * 0.86;
              expRailRef.current.style.transform = `scaleY(${ratio})`;
            }
          },
        });
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([".hero-materialize", ".hero-avatar-reveal"], {
          opacity: 1,
          y: 0,
          scale: 1,
        });
        gsap.set(".hero-h1-word", { yPercent: 0 });
        gsap.set(".thesis-word", { opacity: 1 });
        particleBridge.introActive = false;
        particleBridge.introGather = 0;
        introDoneRef.current = true;
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Initialize Lenis smooth scroll synced cleanly to gsap.ticker (single rAF loop)
        const lenis = new Lenis({
          lerp: 0.095,
          smoothWheel: true,
          wheelMultiplier: 0.95,
          prevent: (node) =>
            Boolean(
              node.closest?.("[data-lenis-prevent], [data-overlay-scroll='true']")
            ),
        });
        lenisRef.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);

        const onTick = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        // Subtle, crisp editorial entrance reveals for below-the-fold sections
        const revealBands = gsap.utils.toArray<HTMLElement>(".reveal-band");
        revealBands.forEach((band) => {
          gsap.fromTo(
            band,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: band,
                start: "top 86%",
                once: true,
              },
            }
          );
        });

        // Scroll-scrubbed word-by-word illumination on Executive Summary thesis
        if (summaryThesisRef.current) {
          const thesisWords =
            summaryThesisRef.current.querySelectorAll(".thesis-word");
          if (thesisWords.length > 0) {
            gsap.fromTo(
              thesisWords,
              { opacity: 0.22 },
              {
                opacity: 1,
                stagger: 0.08,
                ease: "none",
                scrollTrigger: {
                  trigger: summaryThesisRef.current,
                  start: "top 84%",
                  end: "top 34%",
                  scrub: 0.55,
                },
              }
            );
          }
        }

        // Smooth tabular metric count-up when metrics strip enters viewport
        if (metricsStripRef.current) {
          const metricNodes =
            metricsStripRef.current.querySelectorAll<HTMLElement>(
              "[data-metric-value]"
            );
          if (metricNodes.length > 0) {
            ScrollTrigger.create({
              trigger: metricsStripRef.current,
              start: "top 86%",
              once: true,
              onEnter: () => {
                metricNodes.forEach((node) => {
                  const raw = node.dataset.metricValue || "";
                  const spec = parseMetricValue(raw);
                  if (!spec) return;
                  const counter = { val: 0 };
                  gsap.to(counter, {
                    val: spec.target,
                    duration: 0.95,
                    ease: "power3.out",
                    onUpdate: () => {
                      node.textContent = `${spec.prefix}${Math.round(counter.val)}${spec.suffix}`;
                    },
                    onComplete: () => {
                      node.textContent = raw;
                    },
                  });
                });
              },
            });
          }
        }

        // Subtle magnetic pointer pull (±5px GPU transform) on Hero primary CTA
        let cleanupMagnetic: (() => void) | null = null;
        if (heroCtaRef.current) {
          const btn = heroCtaRef.current;
          const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
          const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const rect = btn.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            xTo(Math.max(-1, Math.min(1, dx)) * 5);
            yTo(Math.max(-1, Math.min(1, dy)) * 3.5);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };
          btn.addEventListener("pointermove", onMove, { passive: true });
          btn.addEventListener("pointerleave", onLeave, { passive: true });
          cleanupMagnetic = () => {
            btn.removeEventListener("pointermove", onMove);
            btn.removeEventListener("pointerleave", onLeave);
          };
        }

        // Rapid, non-blocking Hero reveal + masked kinetic H1 + 420ms eyebrow decode
        let r1 = 0;
        let r2 = 0;
        let decodeRaf = 0;
        if (hasSectionHash || openBriefOnMount) {
          gsap.set([".hero-materialize", ".hero-avatar-reveal"], {
            opacity: 1,
            y: 0,
            scale: 1,
          });
          gsap.set(".hero-h1-word", { yPercent: 0 });
          particleBridge.introActive = false;
          particleBridge.introGather = 0;
          introDoneRef.current = true;
        } else {
          const cam = { ...INTRO_CAM_START };
          const syncCam = () => {
            particleBridge.introCamX = cam.x;
            particleBridge.introCamY = cam.y;
            particleBridge.introCamZ = cam.z;
            particleBridge.introLookX = cam.lx;
            particleBridge.introLookY = cam.ly;
            particleBridge.introLookZ = cam.lz;
            particleBridge.introGather = cam.gather;
          };

          introDoneRef.current = false;
          particleBridge.introActive = true;
          syncCam();

          gsap.set(".hero-materialize", { opacity: 0, y: 16, force3D: true });
          gsap.set(".hero-h1-word", { yPercent: 112, force3D: true });
          gsap.set(".hero-avatar-reveal", {
            opacity: 0,
            scale: 1.03,
            force3D: true,
          });

          const introTl = gsap.timeline({
            paused: true,
            onComplete: () => {
              particleBridge.introActive = false;
              particleBridge.introGather = 0;
              introDoneRef.current = true;
            },
          });
          introTlRef.current = introTl;

          // Graceful 1.6s orbital camera sweep -> resting center
          introTl.to(
            cam,
            {
              x: 4.2,
              y: 2.2,
              z: 7.8,
              lx: -0.2,
              ly: -0.15,
              lz: -1.4,
              gather: 0.35,
              duration: 0.72,
              ease: "power2.out",
              onUpdate: syncCam,
            },
            0
          );

          introTl.to(
            cam,
            {
              x: 0.0,
              y: 0.15,
              z: 10.8,
              lx: 0.0,
              ly: -0.1,
              lz: -1.2,
              gather: 0.0,
              duration: 0.88,
              ease: "power3.out",
              onUpdate: syncCam,
            },
            0.72
          );

          // Hero portrait & copy enter sub-second while particles settle behind
          introTl.to(
            ".hero-avatar-reveal",
            {
              opacity: 1,
              scale: 1,
              duration: 0.72,
              ease: "power3.out",
            },
            0.24
          );

          introTl.to(
            ".hero-materialize",
            {
              opacity: 1,
              y: 0,
              duration: 0.62,
              stagger: 0.055,
              ease: "power3.out",
            },
            0.3
          );

          introTl.to(
            ".hero-h1-word",
            {
              yPercent: 0,
              duration: 0.72,
              stagger: 0.075,
              ease: "power4.out",
              clearProps: "transform",
            },
            0.34
          );

          // Subtle 420ms monospace role decode settle
          introTl.call(
            () => {
              const roleEl = heroRoleRef.current;
              if (!roleEl) return;
              const target = PROFILE.role;
              const startTs = performance.now();
              const duration = 420;
              const step = (now: number) => {
                const progress = Math.min(1, (now - startTs) / duration);
                const settled = Math.floor(progress * target.length);
                let out = "";
                for (let i = 0; i < target.length; i++) {
                  const ch = target[i];
                  if (i < settled || ch === " " || ch === "&") {
                    out += ch;
                  } else {
                    out +=
                      DECODE_GLYPHS[
                        (i * 7 + Math.floor(now / 36)) % DECODE_GLYPHS.length
                      ];
                  }
                }
                roleEl.textContent = out;
                if (progress < 1 && !introDoneRef.current) {
                  decodeRaf = window.requestAnimationFrame(step);
                } else {
                  roleEl.textContent = target;
                }
              };
              decodeRaf = window.requestAnimationFrame(step);
            },
            [],
            0.34
          );

          r1 = window.requestAnimationFrame(() => {
            r2 = window.requestAnimationFrame(() => {
              if (!introDoneRef.current) {
                introTl.play(0);
              }
            });
          });
        }

        return () => {
          window.cancelAnimationFrame(r1);
          window.cancelAnimationFrame(r2);
          window.cancelAnimationFrame(decodeRaf);
          cleanupMagnetic?.();
          gsap.ticker.remove(onTick);
          lenis.destroy();
          lenisRef.current = null;
        };
      });

      // Desktop-only subtle GPU depth parallax on the featured project showcase card
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (!projParallaxRef.current) return;
          gsap.fromTo(
            projParallaxRef.current,
            { y: 14 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: {
                trigger: projParallaxRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      );

      // Handle initial deep-link hash cleanly after layout settles
      if (openBriefOnMount) {
        setBriefOpen(true);
      } else if (hasSectionHash && hashKey) {
        window.requestAnimationFrame(() => {
          scrollToSection(hashKey, { immediate: true });
        });
      }

      // Refresh ScrollTrigger once custom web fonts finish loading
      if (typeof document !== "undefined" && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          ScrollTrigger.refresh();
        });
      }

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef }
  );

  const handleCopyEmail = async (source: "hero" | "contact" = "contact") => {
    trackEmailCopy(source);
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const openContact = useCallback(() => {
    setBriefOpen(false);
    setSelectedCaseStudy(null);
    scrollToSection("contact");
  }, [scrollToSection]);

  return (
    <div
      id="portfolio-root"
      ref={rootRef}
      className="relative min-h-screen w-full overflow-x-clip bg-[#0b0a09] text-[#f3efe9]"
    >
      {/* Persistent 38,000-Particle Carbon & Tungsten Copper Three.js Stage (continuously scrubbed 0 -> 4) */}
      <ParticleStage />

      {/* Minimal Architectural Navigation */}
      <Navbar activeId={activeSectionId} />

      {/* Hairline Continuous Scroll Progress Indicator directly beneath the fixed Navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-14 z-[89] h-[2px] bg-transparent sm:top-16"
      >
        <div
          ref={scrollBarRef}
          style={{ transform: "scaleX(0.04)" }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#d18452] via-[#e8a87c] to-[#f3efe9] opacity-85"
        />
      </div>

      {/* Right-Edge Minimal Chapter Focus Rail (2xl >=1536px so it never collides with 1280-1440px content) */}
      <aside
        aria-label="Chapter focus navigation"
        className="fixed top-1/2 right-4 z-[85] hidden -translate-y-1/2 flex-col items-end gap-3 2xl:flex"
      >
        {SECTIONS.map((section) => {
          const active = activeSectionId === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => scrollToSection(section.id)}
              aria-label={`Scroll to ${section.label}`}
              aria-current={active ? "location" : undefined}
              className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-none"
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.14em] transition-opacity duration-200 ${
                  active
                    ? "text-[#e8a87c] opacity-100"
                    : "text-[#8b8075] opacity-0 group-hover:opacity-100"
                }`}
              >
                {section.label}
              </span>
              <span
                aria-hidden="true"
                className={`block h-1.5 w-1.5 rounded-full transition-[transform,background-color] duration-200 ${
                  active
                    ? "scale-125 bg-[#d18452] shadow-[0_0_10px_rgba(209,132,82,0.9)]"
                    : "bg-[#d18452]/30 group-hover:bg-[#e8a87c]/80"
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* ====================================================================
          CONTINUOUS VERTICAL DOCUMENT FLOW (Lenis + GSAP ScrollTrigger)
          Order: Hero -> Projects -> Summary -> Experience -> How I Work -> Tech -> Contact
         ==================================================================== */}
      <main id="main-content" className="relative z-10 w-full">
        {/* ------------------------------------------------------------------
            CHAPTER 1: 3D SCULPTURAL HERO (Carbon & Tungsten Copper)
           ------------------------------------------------------------------ */}
        <section
          id="top"
          ref={setSectionRef("top")}
          onClick={skipIntro}
          className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[62px] pb-5 sm:pt-20 sm:pb-8"
        >
          {/* Subtle Atmospheric Edge Vignettes so Hero copy stays WCAG AA+ readable over 38k particles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] hidden lg:block"
            style={{
              background:
                "radial-gradient(ellipse 38% 60% at 14% 52%, rgba(11,10,9,0.78) 0%, rgba(11,10,9,0.42) 55%, transparent 100%), radial-gradient(ellipse 38% 62% at 86% 52%, rgba(11,10,9,0.78) 0%, rgba(11,10,9,0.42) 55%, transparent 100%)",
            }}
          />

          {/* Soft bottom feather blending Hero into Projects with zero hard seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-28 bg-gradient-to-b from-transparent to-[#0b0a09]/85"
          />

          {/* Subtle Monumental Kinetic Backdrop behind the 3D Core */}
          <div
            aria-hidden="true"
            className="hero-materialize pointer-events-none absolute inset-x-0 top-1/2 z-0 hidden -translate-y-[52%] flex-col items-center justify-center select-none sm:flex"
          >
            <span className="font-display whitespace-nowrap bg-gradient-to-b from-[#f3efe9]/9 via-[#d18452]/5 to-transparent bg-clip-text text-[clamp(3.6rem,11.5vw,11.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-transparent">
              NIKOLA ĆEHIĆ
            </span>
          </div>

          <div className="site-container relative z-10 flex flex-1 flex-col justify-between">
            <div className="site-grid relative my-auto flex-1 items-center gap-y-4 sm:gap-y-6">
              {/* Left Mouse Scroll Rail + 3 Architectural Pillars */}
              <div className="hero-materialize z-20 hidden items-center gap-8 lg:col-span-4 lg:flex">
                <div className="flex flex-col items-center gap-4 text-[#8c8176]">
                  <Mouse
                    className="h-4 w-4 text-[#d18452]"
                    aria-hidden="true"
                  />
                  <span
                    aria-hidden="true"
                    className="h-20 w-px bg-gradient-to-b from-[#d18452]/65 to-transparent"
                  />
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </div>

                <div className="flex flex-col gap-7">
                  {HERO_PILLARS.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="border-l border-[#d18452]/35 pl-4"
                      onPointerEnter={(e) =>
                        triggerHoverFocus(e.currentTarget, 0.72)
                      }
                      onPointerLeave={clearHoverFocus}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-1 w-3.5 bg-[#d18452]"
                        />
                        <h2 className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#f3efe9]">
                          {pillar.title}
                        </h2>
                      </div>
                      <p className="mt-1.5 max-w-[28ch] text-pretty text-xs leading-[1.6] text-[#9b9186]">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Centered Frameless Alive Warm-Lit Hero Avatar */}
              <div className="hero-avatar-reveal relative z-10 flex items-end justify-center self-end lg:col-span-4">
                <HeroPortrait
                  portraitSrc={heroAvatarSrc}
                  name={PROFILE.name}
                />
              </div>

              {/* Right Bold Kinetic Identity & Actions */}
              <div className="hero-materialize z-20 flex flex-col justify-between gap-4 sm:gap-6 lg:col-span-4 lg:items-end lg:text-right">
                <div className="flex flex-col lg:items-end">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d18452] sm:text-xs">
                    <span ref={heroRoleRef} aria-hidden="true">
                      {PROFILE.role}
                    </span>
                    <span className="sr-only">{PROFILE.role}</span>
                  </p>
                  <h1 className="font-display mt-1 text-[34px] font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-[#f3efe9] sm:mt-2 sm:text-5xl">
                    <HeroKineticTitle text="Nikola Ćehić" />
                    <span className="sr-only"> — {PROFILE.role}</span>
                  </h1>
                  <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#b4aaa0] sm:text-[11px]">
                    8+ Yrs <span className="text-[#d18452]">·</span> $30M+
                    Treasury <span className="text-[#d18452]">·</span> 300+ DAOs{" "}
                    <span className="text-[#d18452]">·</span> Go &amp; TS
                  </p>
                </div>

                <div className="flex flex-col lg:items-end">
                  <span
                    aria-hidden="true"
                    className="mb-3 hidden h-0.5 w-8 bg-[#d18452] sm:block"
                  />
                  <p className="max-w-[36ch] text-pretty text-[13px] leading-[1.6] text-[#c7bdb2] sm:max-w-[34ch] sm:text-[15px] sm:leading-[1.64]">
                    {PROFILE.heroLead}
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:mt-6 sm:gap-3.5 lg:items-end">
                    <button
                      ref={heroCtaRef}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        trackCtaClick("hero", "book_call");
                        openContact();
                      }}
                      className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#e8a87c]/65 bg-[#d18452] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] hover:bg-[#e8a87c] sm:w-fit"
                      onPointerEnter={(e) =>
                        triggerHoverFocus(e.currentTarget, 0.92)
                      }
                      onPointerLeave={clearHoverFocus}
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Book 15-Min Intro</span>
                    </button>

                    <div className="flex items-center justify-between gap-4 sm:justify-start sm:gap-6 lg:justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackCtaClick("hero", "explore_work");
                          scrollToSection("projects");
                        }}
                        className="action-link inline-flex items-center gap-1.5 whitespace-nowrap py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f3efe9] hover:text-white"
                        onPointerEnter={(e) =>
                          triggerHoverFocus(e.currentTarget, 0.88)
                        }
                        onPointerLeave={clearHoverFocus}
                      >
                        <span>Explore Work</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[#d18452]"
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackCtaClick("hero", "copy_email");
                          handleCopyEmail("hero");
                        }}
                        className="action-link inline-flex items-center gap-1.5 whitespace-nowrap py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#e8a87c] hover:text-white"
                        onPointerEnter={(e) =>
                          triggerHoverFocus(e.currentTarget, 0.72)
                        }
                        onPointerLeave={clearHoverFocus}
                      >
                        <CopyIconSwap copied={copiedEmail} />
                        <span>{copiedEmail ? "Copied" : "Copy Email"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Architectural Bar */}
            <div className="hero-materialize relative z-20 flex items-center justify-between gap-4 pt-2 sm:gap-6 sm:pt-3">
              <div className="flex items-center gap-4 text-[#9b9186] sm:gap-5">
                <a
                  href={`mailto:${PROFILE.email}`}
                  aria-label="Email Nikola"
                  onClick={(e) => {
                    e.stopPropagation();
                    trackOutboundClick("email", "hero_footer");
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent transition-colors hover:border-[#d18452]/30 hover:text-[#f3efe9]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  onClick={(e) => {
                    e.stopPropagation();
                    trackOutboundClick("github", "hero_footer");
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent transition-colors hover:border-[#d18452]/30 hover:text-[#f3efe9]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  onClick={(e) => {
                    e.stopPropagation();
                    trackOutboundClick("linkedin", "hero_footer");
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent transition-colors hover:border-[#d18452]/30 hover:text-[#f3efe9]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToSection("projects");
                }}
                className="group inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#c5bbb0] transition-colors hover:text-white"
              >
                <span>Selected Systems</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/40 transition-colors group-hover:border-[#e8a87c]">
                  <ArrowDown
                    className="h-3.5 w-3.5 text-[#d18452]"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            CHAPTER 2: SELECTED SYSTEMS IN PRODUCTION (Visual Proof First!)
           ------------------------------------------------------------------ */}
        <section
          id="projects"
          ref={setSectionRef("projects")}
          className="section-anchor band-atmospheric section-band"
        >
          {/* MOBILE / TABLET VIEW (< lg): Vertical Stacked Production Showcase */}
          <div className="reveal-band site-container lg:hidden">
            <div className="grid grid-cols-1 items-end gap-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                  Shipped Systems
                </p>
                <h2 className="font-display mt-2 text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                  Selected Systems in Production
                </h2>
              </div>
              <p className="text-pretty text-sm leading-[1.65] text-[#9b9186] sm:text-base">
                Production platforms across autonomous AI workflows, mainnet
                blockchain explorers, on-chain treasuries, and enterprise
                identity.
              </p>
            </div>

            <div className="mt-10 divide-y divide-[#d18452]/18 border-y border-[#d18452]/18">
              {PROFILE.projects.map((project) => {
                const ProjIcon = PROJECT_ICONS[project.id] ?? Cpu;
                return (
                  <article
                    key={project.id}
                    className="editorial-row group py-9 sm:px-5 sm:py-10"
                  >
                    <div className="grid grid-cols-1 gap-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#e8a87c]">
                          <ProjIcon
                            className="h-3.5 w-3.5 text-[#d18452]"
                            aria-hidden="true"
                          />
                          <span>{project.category}</span>
                          <span aria-hidden="true" className="text-[#6d645b]">
                            /
                          </span>
                          <span className="tabular-nums text-[#9b9186]">
                            {project.period}
                          </span>
                        </div>

                        <h3 className="font-display mt-2.5 text-2xl font-bold uppercase tracking-[-0.02em] text-[#f3efe9] sm:text-3xl">
                          {project.name}
                        </h3>

                        <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.12em] text-[#8a7f74]">
                          {project.status}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => {
                              trackCaseStudyOpen(project.id, project.name);
                              setSelectedCaseStudy(project);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#d18452]/40 bg-[#14110e] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white"
                          >
                            <span>Architecture &amp; Case Study</span>
                            <ArrowUpRight
                              className="h-3 w-3 text-[#d18452]"
                              aria-hidden="true"
                            />
                          </button>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackOutboundClick(
                                  `live_${project.id}`,
                                  "projects_mobile"
                                )
                              }
                              className="inline-flex items-center gap-1.5 py-0.5 font-mono text-xs text-[#e8a87c] underline decoration-[#d18452]/70 underline-offset-4 transition-colors hover:text-white"
                            >
                              <span>
                                {project.liveUrl.replace("https://", "")}
                              </span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-[#d18452]"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-pretty text-base font-medium leading-[1.58] text-[#ebe3d9]">
                          {project.tagline}
                        </p>
                        <div className="mt-4">
                          <ProjectVisualPreview
                            project={project}
                            onLightboxChange={setLightboxOpen}
                          />
                        </div>
                        <p className="mt-3 text-pretty text-sm leading-[1.68] text-[#a59b90]">
                          {project.architecture}
                        </p>
                      </div>

                      <div className="flex flex-col justify-between gap-5">
                        <ul className="space-y-2.5">
                          {project.impact.map((point) => (
                            <li
                              key={point}
                              className="flex items-start gap-2.5 text-pretty text-sm leading-[1.58] text-[#c5bbb0]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#d18452]"
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="font-mono text-[11px] leading-[1.7] text-[#c78b63]">
                          {project.stack.join("  ·  ")}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* DESKTOP VIEW (>= lg): Interactive Layered Kinetic + Particle Showcase Deck (Never Hijacks Vertical Scroll) */}
          {(() => {
            const activeProj = PROFILE.projects[projIdx] ?? PROFILE.projects[0];
            const ActiveProjIcon = PROJECT_ICONS[activeProj.id] ?? Cpu;
            const projPct = ((projIdx + 1) / PROFILE.projects.length) * 100;
            const nextProj = PROFILE.projects[projIdx + 1];
            return (
              <div className="reveal-band site-container hidden flex-col gap-8 lg:flex">
                {/* Header + Interactive Project Switcher */}
                <div>
                  <div className="site-grid items-end">
                    <div className="lg:col-span-7">
                      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                        Shipped Systems · 01 — 05
                      </p>
                      <h2 className="font-display mt-2 text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] xl:text-4xl">
                        Selected Systems in Production
                      </h2>
                    </div>
                    <p className="text-pretty text-sm leading-[1.58] text-[#9b9186] lg:col-span-5">
                      Production platforms across autonomous AI workflows,
                      mainnet explorers, on-chain treasuries, and enterprise
                      identity.
                    </p>
                  </div>

                  <div className="mt-6">
                    <div className="row-inset flex items-center justify-between gap-8">
                      {PROFILE.projects.map((p, idx) => {
                        const isActive = idx === projIdx;
                        const shortTitle =
                          p.name === "SEDA Treasury & Governance"
                            ? "SEDA Treasury"
                            : p.name === "Enterprise DAO, DAOv2 & Hub"
                              ? "Enterprise DAO"
                              : p.name === "VeriFLY Identity WebViews"
                                ? "VeriFLY"
                                : p.name;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              stepDesktopItem(
                                "projects",
                                idx,
                                idx >= projIdx ? 1 : -1
                              )
                            }
                            className={`flex flex-col items-start gap-1 py-1 text-left transition-colors ${
                              isActive
                                ? "text-[#f3efe9]"
                                : "text-[#7a7066] hover:text-[#cfc5ba]"
                            }`}
                          >
                            <span className="font-display text-sm font-bold uppercase tracking-[0.04em]">
                              {shortTitle}
                            </span>
                            <span
                              className={`tabular-nums font-mono text-[10px] uppercase tracking-[0.12em] ${
                                isActive ? "text-[#d18452]" : "text-[#8a8076]"
                              }`}
                            >
                              {p.period}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="relative mt-2.5 h-px w-full bg-[#d18452]/18">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#d18452] via-[#e8a87c] to-[#f3efe9] shadow-[0_0_12px_rgba(209,132,82,0.8)] transition-[width] duration-500 ease-out"
                        style={{ width: `${projPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Symmetrical Architectural Showcase Card (locked height -> zero jump on arrow switch) */}
                <div ref={projParallaxRef}>
                <div
                  ref={projCardRef}
                  className="relative flex min-h-[540px] flex-col justify-center overflow-hidden rounded-[24px] border border-[#d18452]/24 bg-gradient-to-b from-[#161310]/96 to-[#0e0c0a]/98 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.68)] lg:p-8 xl:min-h-[560px]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#e8a87c]/75 to-transparent"
                  />

                  <div
                    ref={projInnerRef}
                    className="site-grid h-full items-start"
                  >
                    {/* Left Column */}
                    <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                      <div>
                        <div className="overflow-hidden">
                          <div className="kinetic-label flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#e8a87c]">
                            <ActiveProjIcon
                              className="h-4 w-4 text-[#d18452]"
                              aria-hidden="true"
                            />
                            <span>{activeProj.category}</span>
                            <span aria-hidden="true" className="text-[#6d645b]">
                              /
                            </span>
                            <span className="tabular-nums text-[#9b9186]">
                              {activeProj.period}
                            </span>
                          </div>
                        </div>

                        <h3 className="font-display mt-2.5 text-3xl font-extrabold uppercase leading-[1.02] tracking-[-0.025em] text-[#f3efe9] xl:text-4xl">
                          <KineticSplitTitle text={activeProj.name} />
                        </h3>

                        <div className="mt-2 overflow-hidden">
                          <p className="kinetic-label font-mono text-xs uppercase tracking-[0.14em] text-[#8a7f74]">
                            {activeProj.status}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3.5 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => {
                              trackCaseStudyOpen(
                                activeProj.id,
                                activeProj.name
                              );
                              setSelectedCaseStudy(activeProj);
                            }}
                            className="kinetic-label inline-flex items-center gap-1.5 rounded-full border border-[#e8a87c]/45 bg-[#d18452]/16 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3efe9] transition-colors hover:bg-[#d18452] hover:text-[#0b0a09]"
                          >
                            <span>Architecture &amp; Case Study</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>

                          {activeProj.liveUrl && (
                            <a
                              href={activeProj.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackOutboundClick(
                                  `live_${activeProj.id}`,
                                  "projects_desktop"
                                )
                              }
                              className="kinetic-label inline-flex items-center gap-1.5 py-0.5 font-mono text-xs text-[#e8a87c] underline decoration-[#d18452]/70 underline-offset-4 transition-colors hover:text-white hover:decoration-[#f3efe9]"
                            >
                              <span>
                                {activeProj.liveUrl.replace("https://", "")}
                              </span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-[#d18452]"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="particle-content rounded-2xl border border-[#d18452]/18 bg-[#120f0d]/85 p-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d18452]">
                          Production Stack
                        </p>
                        <p className="mt-2 font-mono text-xs leading-[1.8] text-[#dfd5c9]">
                          {activeProj.stack.join("   ·   ")}
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Tagline, Preview/Architecture Toggle & Impact */}
                    <div className="flex flex-col justify-between gap-3 border-l border-[#d18452]/18 pl-8 lg:col-span-7">
                      <div>
                        <p className="particle-content text-pretty text-sm font-medium leading-[1.48] text-[#f3efe9] xl:text-[15px]">
                          {activeProj.tagline}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#948a80]">
                            {projViewMode === "architecture"
                              ? "System Architecture Flow"
                              : activeProj.visuals &&
                                  activeProj.visuals.length > 0
                                ? "Production Interface"
                                : "Architecture Snapshot"}
                          </span>
                          <div
                            role="tablist"
                            aria-label="Project view mode"
                            className="inline-flex shrink-0 rounded-lg border border-[#d18452]/22 bg-[#0b0a09] p-0.5"
                          >
                            <button
                              type="button"
                              role="tab"
                              aria-selected={projViewMode === "preview"}
                              onClick={() => setProjViewMode("preview")}
                              className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.11em] transition-colors ${
                                projViewMode === "preview"
                                  ? "bg-[#d18452]/22 text-[#f3efe9]"
                                  : "text-[#948a80] hover:text-[#d4c8ba]"
                              }`}
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={projViewMode === "architecture"}
                              onClick={() => setProjViewMode("architecture")}
                              className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.11em] transition-colors ${
                                projViewMode === "architecture"
                                  ? "bg-[#d18452]/22 text-[#f3efe9]"
                                  : "text-[#948a80] hover:text-[#d4c8ba]"
                              }`}
                            >
                              Architecture
                            </button>
                          </div>
                        </div>

                        <div className="particle-content mt-2.5 min-h-[234px]">
                          {projViewMode === "preview" ? (
                            <ProjectVisualPreview
                              key={activeProj.id}
                              project={activeProj}
                              compact
                              onLightboxChange={setLightboxOpen}
                            />
                          ) : (
                            <ProjectArchitectureDiagram
                              nodes={activeProj.caseStudy.flowNodes}
                              compact
                            />
                          )}
                        </div>
                      </div>

                      <ul className="space-y-1.5 border-t border-[#d18452]/16 pt-3">
                        {activeProj.impact.map((point) => (
                          <li
                            key={point}
                            className="particle-content flex items-start gap-2.5 text-pretty text-xs leading-[1.48] text-[#d4cabf]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d18452]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                </div>

                {/* Bottom Card Controls */}
                <div className="row-inset flex items-center justify-between border-t border-[#d18452]/16 pt-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={projIdx === 0}
                      onClick={() =>
                        stepDesktopItem("projects", projIdx - 1, -1)
                      }
                      aria-label="Previous project"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={projIdx === PROFILE.projects.length - 1}
                      onClick={() =>
                        stepDesktopItem("projects", projIdx + 1, 1)
                      }
                      aria-label="Next project"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="ml-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8378]">
                      Use ← / → or click tabs to inspect all{" "}
                      {PROFILE.projects.length} systems
                    </span>
                  </div>

                  {nextProj ? (
                    <button
                      type="button"
                      onClick={() =>
                        stepDesktopItem("projects", projIdx + 1, 1)
                      }
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Next: {nextProj.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToSection("summary")}
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Continue to Summary</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </section>

        {/* ------------------------------------------------------------------
            CHAPTER 3: SUMMARY & METRICS (Seamless Full-Bleed Solid Band)
           ------------------------------------------------------------------ */}
        <section
          id="summary"
          ref={setSectionRef("summary")}
          className="section-anchor band-solid section-band"
        >
          <div className="reveal-band site-container">
            <div className="site-grid">
              <div className="lg:col-span-9">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                  Executive Summary
                </p>
                <h2
                  ref={summaryThesisRef}
                  className="font-display mt-2 text-balance text-3xl font-bold uppercase tracking-[-0.02em] text-[#f3efe9] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.04]"
                >
                  {PROFILE.summary.headline.split(" ").map((word, idx, arr) => (
                    <span key={`${word}-${idx}`}>
                      <span className="thesis-word inline-block">{word}</span>
                      {idx < arr.length - 1 ? " " : null}
                    </span>
                  ))}
                </h2>
              </div>
            </div>

            <div className="site-grid mt-6">
              {PROFILE.summary.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-[60ch] text-pretty text-sm leading-[1.68] text-[#b0a69b] sm:text-[15px] lg:col-span-6"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Single-line Monochrome Credibility Strip (12-column aligned + symmetrical inset padding) */}
            <div className="row-inset mt-8 grid grid-cols-1 items-center gap-y-3 border-t border-[#d18452]/14 py-5 lg:grid-cols-12 lg:gap-x-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#948a80] lg:col-span-2">
                Shipped With
              </span>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:col-span-10 lg:justify-between">
                {PROFILE.trustedCompanies.map((company) => (
                  <div
                    key={company.name}
                    className="inline-flex items-baseline gap-1.5"
                  >
                    <span className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#d8cfc4]">
                      {company.name}
                    </span>
                    <span className="hidden font-mono text-[10px] text-[#8f857a] xl:inline">
                      {company.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Open hairline metrics strip (true 12-column 4x3 grid with symmetrical inset padding) */}
            <div
              ref={metricsStripRef}
              className="grid grid-cols-2 border-y border-[#d18452]/18 lg:grid-cols-12 lg:divide-x lg:divide-[#d18452]/16"
            >
              {PROFILE.metrics.map((metric, idx) => {
                const Icon = METRIC_ICONS[idx % METRIC_ICONS.length];
                return (
                  <div
                    key={metric.label}
                    className="editorial-row row-inset flex flex-col py-5 lg:col-span-3 lg:py-6"
                    onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.72)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <Icon
                      className="mb-2.5 h-4 w-4 text-[#d18452]"
                      aria-hidden="true"
                    />
                    <div
                      data-metric-value={metric.value}
                      className="font-display tabular-nums text-3xl font-bold leading-none tracking-[-0.02em] text-[#f3efe9] sm:text-4xl"
                      style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
                    >
                      {metric.value}
                    </div>
                    <div className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
                      {metric.label}
                    </div>
                    <p className="mt-1.5 text-pretty text-xs leading-[1.52] text-[#948a80]">
                      {metric.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Open editorial 2-column engagement paths (12-column 6+6 with uniform 32px gutter) */}
            <div className="site-grid mt-8">
              {PROFILE.summary.audiences.map((item, idx) => {
                const isHiring = idx === 0;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      trackCtaClick(
                        "summary_intent_card",
                        isHiring ? "hiring_manager_path" : "founder_client_path"
                      );
                      if (isHiring) {
                        scrollToSection("experience");
                      } else {
                        openContact();
                      }
                    }}
                    className="editorial-row row-inset group flex flex-col justify-between border-l border-[#d18452]/28 py-3 text-left lg:col-span-6"
                    onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.72)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#d18452]">
                        {item.eyebrow}
                      </span>
                      <h3 className="font-display mt-1.5 text-lg font-bold uppercase tracking-[-0.015em] text-[#f3efe9]">
                        {item.label.startsWith("0 → 1 ") ? (
                          <span className="inline-flex flex-wrap items-center">
                            <span className="mr-2 inline-flex items-center gap-1.5">
                              <span>0</span>
                              <ArrowRight
                                className="h-[0.82em] w-[0.82em] shrink-0 text-[#d18452]"
                                aria-hidden="true"
                              />
                              <span>1</span>
                            </span>
                            <span>{item.label.slice("0 → 1 ".length)}</span>
                          </span>
                        ) : (
                          item.label
                        )}
                      </h3>
                      <p className="mt-1.5 max-w-[54ch] text-pretty text-sm leading-[1.6] text-[#aba196]">
                        {item.note}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#e8a87c] transition-colors group-hover:text-white">
                      <span>{item.cta}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            CHAPTER 4: ENGINEERING TIMELINE (Atmospheric Band)
           ------------------------------------------------------------------ */}
        <section
          id="experience"
          ref={setSectionRef("experience")}
          className="section-anchor band-atmospheric section-band"
        >
          {/* MOBILE / TABLET VIEW (< lg): Continuous Vertical Timeline with ScrollTrigger Rail */}
          <div className="reveal-band site-container lg:hidden">
            <div className="grid grid-cols-1 items-end gap-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                  Career Track · 2018 — 2026
                </p>
                <h2 className="font-display mt-2 text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                  Engineering Timeline
                </h2>
              </div>
              <p className="text-pretty text-sm leading-[1.65] text-[#9b9186] sm:text-base">
                Eight years spanning real-time trading infrastructure,
                enterprise biometric identity, mainnet L1 blockchain protocols,
                and multi-agent AI operations.
              </p>
            </div>

            <div
              ref={mobileExpListRef}
              className="relative mt-10 pl-7 sm:pl-12"
            >
              <div
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-2 w-px bg-[#d18452]/18 sm:left-3.5"
              />
              <div
                ref={expRailRef}
                aria-hidden="true"
                style={{ transform: "scaleY(0.16)" }}
                className="absolute top-3 bottom-3 left-2 w-px origin-top bg-gradient-to-b from-[#f3efe9] via-[#e8a87c] to-[#d18452] shadow-[0_0_12px_rgba(209,132,82,0.7)] sm:left-3.5"
              />

              <div className="divide-y divide-[#d18452]/16 border-y border-[#d18452]/16">
                {PROFILE.experience.map((entry) => {
                  const RoleIcon = EXPERIENCE_ICONS[entry.id] ?? Terminal;
                  return (
                    <article
                      key={entry.id}
                      className="editorial-row group relative py-9 sm:px-5 sm:py-10"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-11 -left-[1.52rem] h-2.5 w-2.5 rounded-full border border-[#d18452]/70 bg-[#0b0a09] transition-colors duration-200 group-hover:border-[#f3efe9] group-hover:bg-[#d18452] sm:-left-[2.38rem]"
                      />

                      <div className="grid grid-cols-1 gap-6">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <RoleIcon
                              className="h-3.5 w-3.5 text-[#d18452]"
                              aria-hidden="true"
                            />
                            <time className="tabular-nums font-mono text-xs uppercase tracking-[0.12em] text-[#e8a87c]">
                              {entry.period}
                            </time>
                          </div>
                          <h3 className="font-display mt-2 text-2xl font-bold uppercase tracking-[-0.02em] text-[#f3efe9]">
                            {entry.company}
                          </h3>
                          <p className="mt-1 text-base font-medium text-[#cfc5ba]">
                            {entry.role}
                          </p>
                          <p className="mt-2 font-mono text-xs text-[#857b70]">
                            {entry.domain} · {entry.location}
                          </p>
                        </div>

                        <div>
                          <p className="max-w-[66ch] text-pretty text-base leading-[1.65] text-[#d6cdc2]">
                            {entry.context}
                          </p>

                          <ul className="mt-4 space-y-3">
                            {entry.highlights.map((bullet) => (
                              <li
                                key={bullet.lead}
                                className="max-w-[68ch] text-pretty text-sm leading-[1.66] text-[#a59b90]"
                              >
                                <span className="font-semibold text-[#f3efe9]">
                                  {bullet.lead}:
                                </span>{" "}
                                {bullet.detail}
                              </li>
                            ))}
                          </ul>

                          <p className="mt-4 font-mono text-xs leading-[1.7] text-[#c78b63]">
                            {entry.stack.join("  ·  ")}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* DESKTOP VIEW (>= lg): Interactive Company Rail + Layered Kinetic Spotlight */}
          {(() => {
            const activeExp =
              PROFILE.experience[expIdx] ?? PROFILE.experience[0];
            const ActiveExpIcon = EXPERIENCE_ICONS[activeExp.id] ?? Terminal;
            const expPct = ((expIdx + 1) / PROFILE.experience.length) * 100;
            const nextExp = PROFILE.experience[expIdx + 1];
            return (
              <div className="reveal-band site-container hidden flex-col gap-8 lg:flex">
                <div>
                  <div className="site-grid items-end">
                    <div className="lg:col-span-7">
                      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                        Career Track · 2018 — 2026
                      </p>
                      <h2 className="font-display mt-2 text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] xl:text-5xl">
                        Engineering Timeline
                      </h2>
                    </div>
                    <p className="text-pretty text-sm leading-[1.58] text-[#9b9186] lg:col-span-5 xl:text-base xl:leading-[1.65]">
                      Eight years spanning real-time trading infrastructure,
                      enterprise biometric identity, mainnet L1 protocols, and
                      multi-agent AI operations.
                    </p>
                  </div>

                  {/* Clickable Company Rail + Smooth Copper Progress Beam */}
                  <div className="mt-6 xl:mt-8">
                    <div className="row-inset flex items-center justify-between gap-8">
                      {PROFILE.experience.map((item, idx) => {
                        const isActive = idx === expIdx;
                        const shortCompany =
                          item.company === "Intelligent Betting Software"
                            ? "IBS"
                            : item.company === "TX Services (JobCloud)"
                              ? "TX Services"
                              : item.company;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              stepDesktopItem(
                                "experience",
                                idx,
                                idx >= expIdx ? 1 : -1
                              )
                            }
                            className={`group flex flex-col items-start gap-1 py-1 text-left transition-colors ${
                              isActive
                                ? "text-[#f3efe9]"
                                : "text-[#7a7066] hover:text-[#cfc5ba]"
                            }`}
                          >
                            <span className="font-display text-sm font-bold uppercase tracking-[0.04em]">
                              {shortCompany}
                            </span>
                            <span
                              className={`tabular-nums font-mono text-[10px] uppercase tracking-[0.12em] ${
                                isActive ? "text-[#d18452]" : "text-[#8a8076]"
                              }`}
                            >
                              {item.period.split("–")[0]?.trim()}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="relative mt-2.5 h-px w-full bg-[#d18452]/18">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#d18452] via-[#e8a87c] to-[#f3efe9] shadow-[0_0_12px_rgba(209,132,82,0.8)] transition-[width] duration-500 ease-out"
                        style={{ width: `${expPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Active Role Center Stage */}
                <div
                  ref={expCardRef}
                  className="site-grid min-h-[360px] items-start py-4 xl:py-6"
                >
                  <div className="flex flex-col justify-between lg:col-span-4">
                    <div className="overflow-hidden">
                      <div className="kinetic-label flex items-center gap-2.5">
                        <ActiveExpIcon
                          className="h-4 w-4 text-[#d18452]"
                          aria-hidden="true"
                        />
                        <time className="tabular-nums font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
                          {activeExp.period}
                        </time>
                      </div>
                    </div>

                    <h3 className="font-display mt-3 text-4xl font-extrabold uppercase leading-[1.02] tracking-[-0.025em] text-[#f3efe9] xl:text-5xl">
                      <KineticSplitTitle text={activeExp.company} />
                    </h3>

                    <div className="mt-2.5 overflow-hidden">
                      <p className="kinetic-label text-lg font-medium text-[#d8cfc4]">
                        {activeExp.role}
                      </p>
                    </div>

                    <div className="mt-2 overflow-hidden">
                      <p className="kinetic-label font-mono text-xs uppercase tracking-[0.12em] text-[#8a7f74]">
                        {activeExp.domain} · {activeExp.location}
                      </p>
                    </div>

                    <div className="particle-content mt-8 border-t border-[#d18452]/16 pt-5">
                      <p className="font-mono text-xs leading-[1.85] text-[#d19a74]">
                        {activeExp.stack.join("   ·   ")}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-8 border-l border-[#d18452]/20 pl-8">
                    <p className="particle-content max-w-[64ch] text-pretty text-base font-medium leading-[1.54] text-[#ebe3d9] xl:text-xl xl:leading-[1.6]">
                      {activeExp.context}
                    </p>

                    <ul className="mt-4 space-y-3 xl:mt-6 xl:space-y-4">
                      {activeExp.highlights.map((bullet) => (
                        <li
                          key={bullet.lead}
                          className="particle-content flex max-w-[68ch] items-start gap-3 text-pretty text-[13px] leading-[1.56] text-[#b0a69b] xl:text-[15px] xl:leading-[1.68]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#d18452]"
                          />
                          <span>
                            <span className="font-semibold text-[#f3efe9]">
                              {bullet.lead}:
                            </span>{" "}
                            {bullet.detail}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bottom Role Controls & 1-Page Brief Escape Hatch */}
                <div className="row-inset flex items-center justify-between border-t border-[#d18452]/16 pt-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={expIdx === 0}
                      onClick={() =>
                        stepDesktopItem("experience", expIdx - 1, -1)
                      }
                      aria-label="Previous role"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={expIdx === PROFILE.experience.length - 1}
                      onClick={() =>
                        stepDesktopItem("experience", expIdx + 1, 1)
                      }
                      aria-label="Next role"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        trackCtaClick("experience_escape", "open_brief");
                        setBriefOpen(true);
                      }}
                      className="ml-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8378] transition-colors hover:text-[#e8a87c]"
                    >
                      View all 6 roles in 1-page Brief
                    </button>
                  </div>

                  {nextExp ? (
                    <button
                      type="button"
                      onClick={() =>
                        stepDesktopItem("experience", expIdx + 1, 1)
                      }
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Next: {nextExp.company}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToSection("how-i-work")}
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Continue to How I Work</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </section>

        {/* ------------------------------------------------------------------
            CHAPTER 5: HOW I WORK (Seamless Full-Bleed Solid Band)
           ------------------------------------------------------------------ */}
        <section
          id="how-i-work"
          ref={setSectionRef("how-i-work")}
          className="section-anchor band-solid section-band"
        >
          <div className="reveal-band site-container">
            <div className="site-grid items-end">
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                  Engineering Philosophy
                </p>
                <h2 className="font-display mt-2 text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-4xl lg:text-5xl lg:leading-[1.04]">
                  Architecture built to stay calm under production load.
                </h2>
              </div>
              <p className="text-pretty text-sm leading-[1.65] text-[#9b9186] sm:text-base lg:col-span-5">
                Explicit invariants, one-command local reproducibility, and
                full-vertical ownership from database boundaries to browser
                frame rate.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 divide-y divide-[#d18452]/16 border-y border-[#d18452]/18 md:grid-cols-2 md:divide-y-0 lg:mt-12 lg:grid-cols-12 lg:divide-x">
              {PROFILE.principles.map((principle, idx) => {
                const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
                return (
                  <article
                    key={principle.id}
                    className="editorial-row row-inset flex flex-col justify-between py-6 lg:col-span-3 lg:py-8"
                      onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.74)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <div>
                      <Icon
                        className="mb-3.5 h-4 w-4 text-[#d18452]"
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-base font-bold uppercase tracking-[-0.01em] text-[#f3efe9]">
                        {principle.title}
                      </h3>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.11em] text-[#948a80]">
                        {principle.rejectedAlternative}
                      </p>
                      <p className="mt-3 text-pretty text-[13px] leading-[1.65] text-[#aba196] sm:text-sm">
                        {principle.summary}
                      </p>
                    </div>
                    <p className="mt-5 border-t border-[#d18452]/14 pt-3.5 font-mono text-[11px] leading-[1.58] text-[#e8a87c]">
                      {principle.proof}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            CHAPTER 6: TECHNOLOGIES (Atmospheric Band)
           ------------------------------------------------------------------ */}
        <section
          id="technologies"
          ref={setSectionRef("technologies")}
          className="section-anchor band-atmospheric section-band"
        >
          <div className="reveal-band site-container">
            <div className="site-grid items-end">
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                  Systems Toolkit
                </p>
                <h2 className="font-display mt-2 text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                  Production Stack &amp; Systems Toolkit
                </h2>
              </div>
              <p className="text-pretty text-base leading-[1.65] text-[#9b9186] lg:col-span-5">
                Chosen for strict type safety, predictable concurrency, and
                long-term maintainability across browser, cloud, AI, and
                decentralized networks.
              </p>
            </div>

            <div className="mt-10 divide-y divide-[#d18452]/16 border-y border-[#d18452]/18">
              {PROFILE.technologies.map((group) => {
                const TechIcon = TECH_ICONS[group.id] ?? Code2;
                return (
                  <div
                    key={group.id}
                    className="editorial-row site-grid row-inset py-6 lg:items-baseline"
                    onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.72)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <div className="lg:col-span-4">
                      <div className="flex items-center gap-2.5">
                        <TechIcon
                          className="h-4 w-4 text-[#d18452]"
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-base font-bold uppercase tracking-[-0.01em] text-[#f3efe9]">
                          {group.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-pretty text-sm leading-[1.52] text-[#8f857a]">
                        {group.description}
                      </p>
                    </div>
                    <div className="font-mono text-sm leading-[1.85] text-[#dfd5c9] lg:col-span-8">
                      {group.items.join("   ·   ")}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------
            CHAPTER 7: CONTACT & FOOTER (Direct Links Only — Zero Form Clutter)
           ------------------------------------------------------------------ */}
        <section
          id="contact"
          ref={setSectionRef("contact")}
          className="section-anchor band-solid section-band pb-14 sm:pb-16"
        >
          <div className="reveal-band site-container">
            <div className="site-grid items-start">
              {/* Left 5 Columns: Direct Closing Statement */}
              <div className="lg:col-span-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                  Direct Contact
                </p>
                <h2 className="font-display mt-2.5 max-w-[14ch] text-balance text-3xl font-extrabold uppercase tracking-[-0.035em] text-[#f3efe9] sm:text-5xl lg:leading-[1.02]">
                  Let’s build something resilient.
                </h2>
                <p className="mt-4 max-w-[44ch] text-pretty text-sm leading-[1.68] text-[#a59b90] xl:text-base">
                  Open to full-time remote Senior Fullstack &amp; Product
                  Engineering roles or focused 4–8 week product and architecture
                  builds.
                </p>
                <p className="mt-6 font-mono text-xs uppercase tracking-[0.12em] text-[#8d8378]">
                  Belgrade (CET) · EU, UK &amp; US-East overlap
                </p>
              </div>

              {/* Right 7 Columns: Clean Direct-Links Ledger (Email, CV, GitHub, LinkedIn) */}
              <div className="lg:col-span-7">
                <div className="divide-y divide-[#d18452]/18 border-y border-[#d18452]/18">
                  {/* Email + Copy */}
                  <div className="editorial-row row-inset flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      onClick={() => trackOutboundClick("email", "contact")}
                      className="action-link inline-flex items-center gap-3 text-base font-medium tracking-[-0.015em] text-[#f3efe9] sm:text-lg xl:text-xl"
                      onPointerEnter={(e) =>
                        triggerHoverFocus(e.currentTarget, 0.9)
                      }
                      onPointerLeave={clearHoverFocus}
                    >
                      <Mail
                        className="h-4 w-4 shrink-0 text-[#d18452]"
                        aria-hidden="true"
                      />
                      <span>{PROFILE.email}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#d18452]"
                        aria-hidden="true"
                      />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopyEmail("contact")}
                      className="action-link inline-flex w-fit items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] hover:text-white"
                      onPointerEnter={(e) =>
                        triggerHoverFocus(e.currentTarget, 0.72)
                      }
                      onPointerLeave={clearHoverFocus}
                    >
                      <CopyIconSwap copied={copiedEmail} />
                      <span>{copiedEmail ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  {/* CV PDF */}
                  <a
                    href={PROFILE.cvPath}
                    download="Nikola_Cehic_CV.pdf"
                    onClick={() => trackCvDownload("contact")}
                    className="editorial-row row-inset group flex items-center justify-between gap-4 py-5"
                    onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.8)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <span className="text-base font-medium text-[#e2d9ce] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white">
                      Download Latest CV (PDF)
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
                      <span>CV PDF</span>
                      <ArrowDownToLine
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                    </span>
                  </a>

                  {/* GitHub */}
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutboundClick("github", "contact")}
                    className="editorial-row row-inset group flex items-center justify-between gap-4 py-5"
                    onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.75)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <span className="inline-flex items-center gap-3 text-base font-medium text-[#e2d9ce] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4 shrink-0 text-[#d18452]"
                        aria-hidden="true"
                      >
                        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                      </svg>
                      <span>GitHub</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs tracking-[0.06em] text-[#e8a87c]">
                      <span>@NikolaCehic</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>

                  {/* LinkedIn */}
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutboundClick("linkedin", "contact")}
                    className="editorial-row row-inset group flex items-center justify-between gap-4 py-5"
                    onPointerEnter={(e) =>
                      triggerHoverFocus(e.currentTarget, 0.75)
                    }
                    onPointerLeave={clearHoverFocus}
                  >
                    <span className="inline-flex items-center gap-3 text-base font-medium text-[#e2d9ce] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4 shrink-0 text-[#d18452]"
                        aria-hidden="true"
                      >
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                      <span>LinkedIn</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs tracking-[0.06em] text-[#e8a87c]">
                      <span>/in/nikolacehic</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
            </div>

            <footer className="row-inset mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#d18452]/14 pt-6 font-mono text-xs text-[#948a80]">
              <span>
                © 2026 {PROFILE.name} — {PROFILE.location}
              </span>
              <span>
                Direct interviews &amp; technical intros · EU / UK / US-East
                overlap
              </span>
            </footer>
          </div>
        </section>
      </main>

      {/* Slide-Over Architecture & Case Study Drawer */}
      <CaseStudyDrawer
        project={selectedCaseStudy}
        onClose={() => setSelectedCaseStudy(null)}
        onBookWithContext={() => openContact()}
      />

      {/* 1-Page Recruiter & CTO Technical Brief Modal (/#brief) */}
      <TechnicalBriefModal
        open={briefOpen}
        onClose={() => {
          setBriefOpen(false);
          if (
            typeof window !== "undefined" &&
            window.location.hash.startsWith("#brief")
          ) {
            const cleanUrl =
              activeSectionRef.current !== "top"
                ? `${window.location.pathname}${window.location.search}#${activeSectionRef.current}`
                : `${window.location.pathname}${window.location.search}`;
            window.history.replaceState(null, "", cleanUrl);
          }
        }}
        onBookCall={() => openContact()}
        onInspectProject={(proj) => setSelectedCaseStudy(proj)}
      />
    </div>
  );
}
