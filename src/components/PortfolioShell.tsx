"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { useGSAP } from "@gsap/react";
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
import { SheetParticleBorder } from "@/components/SheetParticleBorder";
import {
  ContactConversionPanel,
  type ContactTab,
} from "@/components/ContactConversionPanel";
import { ProjectArchitectureDiagram } from "@/components/ProjectArchitectureDiagram";
import { ProjectVisualPreview } from "@/components/ProjectVisualPreview";
import { CaseStudyDrawer } from "@/components/CaseStudyDrawer";
import {
  ContentDustBurst,
  type ContentDustBurstHandle,
} from "@/components/ContentDustBurst";
import {
  ContentParticleMorph,
  type MorphPairSpec,
  type MorphSlideSpec,
} from "@/components/ContentParticleMorph";

gsap.registerPlugin(Observer, useGSAP);

interface PortfolioShellProps {
  heroAvatarSrc: string | null;
}

type StageKind = "section" | "morph-inbetween";

interface StageMeta {
  key: string;
  sectionId: string;
  label: string;
  morph: number;
  kind: StageKind;
  scrollable?: boolean;
  morphSlot?: 1 | 2;
  fromLabel?: string;
  toLabel?: string;
}

const STAGES: StageMeta[] = [
  { key: "top", sectionId: "top", label: "Intro", morph: 0, kind: "section" },
  { key: "summary", sectionId: "summary", label: "Summary", morph: 1, kind: "section" },
  {
    key: "morph-1",
    sectionId: "summary",
    label: "Dissolve · Experience",
    morph: 2,
    kind: "morph-inbetween",
    morphSlot: 1,
    fromLabel: "Summary",
    toLabel: "Experience",
  },
  {
    key: "experience",
    sectionId: "experience",
    label: "Experience",
    morph: 2,
    kind: "section",
    scrollable: true,
  },
  {
    key: "how-i-work",
    sectionId: "how-i-work",
    label: "How I Work",
    morph: 3,
    kind: "section",
  },
  {
    key: "morph-2",
    sectionId: "how-i-work",
    label: "Dissolve · Projects",
    morph: 3,
    kind: "morph-inbetween",
    morphSlot: 2,
    fromLabel: "How I Work",
    toLabel: "Projects",
  },
  {
    key: "projects",
    sectionId: "projects",
    label: "Projects",
    morph: 3,
    kind: "section",
    scrollable: true,
  },
  {
    key: "technologies",
    sectionId: "technologies",
    label: "Technologies",
    morph: 4,
    kind: "section",
  },
  {
    key: "contact",
    sectionId: "contact",
    label: "Contact",
    morph: 4,
    kind: "section",
  },
];

const SECTION_IDS = [
  "top",
  "summary",
  "experience",
  "how-i-work",
  "projects",
  "technologies",
  "contact",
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
    title: "AI Systems",
    detail: "Principal Architect on Docket: 15-vertical multi-agent platform, Temporal replay gates & passkey-signed approvals.",
  },
  {
    title: "Distributed Apps",
    detail: "Multi-tenant PostgreSQL RLS, Go event pipelines, real-time WebSockets & React systems.",
  },
  {
    title: "Web3 L1 & Enterprise",
    detail: "SEDA mainnet explorer, $30M+ Cosmos treasuries, 300+ DAOs & VeriFLY identity.",
  },
];

const SUMMARY_SPEC: MorphSlideSpec = {
  eyebrow: "Summary",
  headline: PROFILE.summary.headline,
  sublines: [
    "8+ Years in Production  ·  $30M+ On-Chain Treasury  ·  300+ DAOs  ·  $22M+ Backed L1 Core",
    "AI Agents  ·  L1 Protocols  ·  Biometric Identity  ·  Real-Time Distributed Systems",
  ],
};

const EXPERIENCE_SPEC: MorphSlideSpec = {
  eyebrow: "Experience",
  headline: "Engineering Timeline",
  sublines: [
    "Docket (Founder)  ·  SEDA (Senior Fullstack)  ·  Terraform Labs",
    "TX Services  ·  Daon (VeriFLY Lead)  ·  Intelligent Betting Software",
  ],
};

const HOW_I_WORK_SPEC: MorphSlideSpec = {
  eyebrow: "How I Work",
  headline: "Architecture built to stay calm under production load.",
  sublines: [
    "Vertical System Ownership  ·  Determinism & Guardrails Before Scale",
    "Synthetic Local Stacks  ·  Interface Precision for Complex Domains",
  ],
};

const PROJECTS_SPEC: MorphSlideSpec = {
  eyebrow: "Projects & Production Apps",
  headline: "Selected Systems in Production",
  sublines: [
    "Docket Console  ·  SEDA Explorer (explorer.seda.xyz)  ·  SEDA Treasury ($30M+)",
    "Enterprise DAO & DAOv2 (300+ DAOs)  ·  VeriFLY Mobile Identity WebViews",
  ],
};

const MORPH_PAIR_1: MorphPairSpec = {
  from: SUMMARY_SPEC,
  to: EXPERIENCE_SPEC,
};

const MORPH_PAIR_2: MorphPairSpec = {
  from: HOW_I_WORK_SPEC,
  to: PROJECTS_SPEC,
};

const SHEET_SECTION_IDS = new Set([
  "summary",
  "how-i-work",
  "technologies",
  "contact",
]);

/** Masked kinetic word-split display title for crisp GPU slice transitions */
function KineticSplitTitle({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-top mr-[0.22em] last:mr-0"
        >
          <span className="kinetic-word inline-block will-change-transform">
            {word}
          </span>
        </span>
      ))}
    </>
  );
}

export function PortfolioShell({ heroAvatarSrc }: PortfolioShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Record<string, HTMLElement | null>>({});
  const scrollRefs = useRef<Record<string, HTMLElement | null>>({});
  const expRailRef = useRef<HTMLDivElement>(null);
  const expCardRef = useRef<HTMLDivElement>(null);
  const projCardRef = useRef<HTMLDivElement>(null);
  const dustBurstRef = useRef<ContentDustBurstHandle>(null);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [expIdx, setExpIdx] = useState(0);
  const [projIdx, setProjIdx] = useState(0);
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null);
  const [morphsReady, setMorphsReady] = useState(false);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<ProjectItem | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [projViewMode, setProjViewMode] = useState<"preview" | "architecture">("preview");
  const [contactTab, setContactTab] = useState<ContactTab>("message");
  const [contactIntent, setContactIntent] = useState<string | undefined>(undefined);
  const [contactNote, setContactNote] = useState<string | undefined>(undefined);
  const [inBetweenCue, setInBetweenCue] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const stageIdxRef = useRef(0);
  const expIdxRef = useRef(0);
  const projIdxRef = useRef(0);
  const overlayOpenRef = useRef(false);
  const itemLockedRef = useRef(false);
  const introDoneRef = useRef(false);
  const isLockedRef = useRef(true);
  const awaitGestureBreakRef = useRef(false);
  const transitionDoneTsRef = useRef(0);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const morphWarmupTimerRef = useRef<number | null>(null);

  const morphSlotRef = useRef<1 | 2>(1);
  const morphProgressRef = useRef(0);
  const morphActiveRef = useRef(false);

  const setStageRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      stageRefs.current[id] = el;
    },
    []
  );

  const setScrollRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      scrollRefs.current[id] = el;
    },
    []
  );

  const getScrollContainer = useCallback((sectionId: string): HTMLElement | null => {
    return scrollRefs.current[sectionId] ?? stageRefs.current[sectionId] ?? null;
  }, []);

  // Strict single-stage visibility helper — sets display:none on hidden stages so off-screen GPU layers burn 0 VRAM!
  const hideAllSectionsExcept = useCallback((keepIds: string[]) => {
    for (const id of SECTION_IDS) {
      const el = stageRefs.current[id];
      if (!el) continue;
      if (!keepIds.includes(id)) {
        gsap.set(el, {
          display: "none",
          autoAlpha: 0,
          yPercent: 0,
          scale: 1,
          zIndex: 0,
          pointerEvents: "none",
          clearProps: "filter",
        });
      } else {
        el.style.display = "";
      }
    }
  }, []);

  const resetMorphOverlays = useCallback(() => {
    morphActiveRef.current = false;
    morphProgressRef.current = 0;
    particleBridge.bgDim = 0;
    setInBetweenCue(null);
  }, []);

  const scheduleMorphWarmup = useCallback(() => {
    if (morphWarmupTimerRef.current !== null) return;
    morphWarmupTimerRef.current = window.setTimeout(() => {
      setMorphsReady(true);
    }, 340);
  }, []);

  const unlockAfterTransition = useCallback(() => {
    transitionDoneTsRef.current = performance.now();
    awaitGestureBreakRef.current = true;
    isLockedRef.current = false;
  }, []);

  // Properly Layered Desktop Switcher for Experience & Projects:
  // Layer 1 (Kinetics): Masked kinetic slide/skew for labels (.kinetic-label) & split titles (.kinetic-word)
  // Layer 2 (Particle Materialization): Local sprite dust dematerialization & convergence for content (.particle-content)
  // Background 38k WebGL particles stay 100% calm and glitch-free (zero shockwave blasts)!
  const stepDesktopItem = useCallback(
    (kind: "experience" | "projects", targetIdx: number, dir: 1 | -1) => {
      const listLen =
        kind === "experience" ? PROFILE.experience.length : PROFILE.projects.length;
      const clamped = Math.max(0, Math.min(listLen - 1, targetIdx));
      const curItem = kind === "experience" ? expIdxRef.current : projIdxRef.current;
      if (clamped === curItem || itemLockedRef.current || isLockedRef.current) return;

      const hostEl = kind === "experience" ? expCardRef.current : projCardRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const commitIdx = () => {
        if (kind === "experience") {
          expIdxRef.current = clamped;
          setExpIdx(clamped);
        } else {
          projIdxRef.current = clamped;
          setProjIdx(clamped);
        }
      };

      if (reduced || !hostEl) {
        commitIdx();
        return;
      }

      itemLockedRef.current = true;

      const outLabels = Array.from(hostEl.querySelectorAll(".kinetic-label"));
      const outWords = Array.from(hostEl.querySelectorAll(".kinetic-word"));
      const outContent = Array.from(hostEl.querySelectorAll(".particle-content"));

      gsap.killTweensOf([...outLabels, ...outWords, ...outContent]);

      // Layer 2 Exit: Dissolve outgoing body content blocks into copper/bone micro-particles
      if (outContent.length > 0) {
        dustBurstRef.current?.dissolveElements(outContent, dir);
      }

      const exitTl = gsap.timeline({
        onComplete: () => {
          commitIdx();
          window.requestAnimationFrame(() => {
            const nextHost =
              kind === "experience" ? expCardRef.current : projCardRef.current;
            if (!nextHost) {
              itemLockedRef.current = false;
              transitionDoneTsRef.current = performance.now();
              awaitGestureBreakRef.current = true;
              return;
            }

            const inLabels = Array.from(nextHost.querySelectorAll(".kinetic-label"));
            const inWords = Array.from(nextHost.querySelectorAll(".kinetic-word"));
            const inContent = Array.from(nextHost.querySelectorAll(".particle-content"));

            gsap.set(inLabels, {
              opacity: 0,
              yPercent: dir * 110,
              force3D: true,
            });
            gsap.set(inWords, {
              opacity: 0,
              yPercent: dir * 118,
              skewY: dir * 3.5,
              force3D: true,
            });
            gsap.set(inContent, {
              opacity: 0,
              y: dir * 12,
              force3D: true,
            });

            const enterTl = gsap.timeline({
              onComplete: () => {
                transitionDoneTsRef.current = performance.now();
                awaitGestureBreakRef.current = true;
                itemLockedRef.current = false;
              },
            });

            // Layer 1 Enter (leads): Kinetic labels & split display titles whip crisply into place
            if (inLabels.length > 0) {
              enterTl.to(
                inLabels,
                {
                  opacity: 1,
                  yPercent: 0,
                  duration: 0.42,
                  stagger: 0.032,
                  ease: "power3.out",
                  force3D: true,
                },
                0
              );
            }

            if (inWords.length > 0) {
              enterTl.to(
                inWords,
                {
                  opacity: 1,
                  yPercent: 0,
                  skewY: 0,
                  duration: 0.56,
                  stagger: 0.042,
                  ease: "expo.out",
                  force3D: true,
                },
                0.03
              );
            }

            // Layer 2 Enter (layered +70ms after kinetics): Particles converge into incoming body content
            if (inContent.length > 0) {
              enterTl.call(
                () => {
                  dustBurstRef.current?.materializeElements(inContent, dir);
                },
                [],
                0.07
              );
              enterTl.to(
                inContent,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.44,
                  stagger: 0.045,
                  ease: "power2.out",
                  force3D: true,
                },
                0.11
              );
            }
          });
        },
      });

      if (outContent.length > 0) {
        exitTl.to(
          outContent,
          {
            opacity: 0,
            y: dir * -10,
            duration: 0.22,
            stagger: 0.016,
            ease: "power2.in",
            force3D: true,
          },
          0
        );
      }

      if (outWords.length > 0) {
        exitTl.to(
          outWords,
          {
            opacity: 0,
            yPercent: dir * -115,
            skewY: dir * -3,
            duration: 0.24,
            stagger: 0.018,
            ease: "power3.in",
            force3D: true,
          },
          0.02
        );
      }

      if (outLabels.length > 0) {
        exitTl.to(
          outLabels,
          {
            opacity: 0,
            yPercent: dir * -105,
            duration: 0.2,
            stagger: 0.015,
            ease: "power2.in",
            force3D: true,
          },
          0.02
        );
      }
    },
    []
  );

  // Core Fixed-100vh GSAP Stage Deck Transition Engine
  const goToStage = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(STAGES.length - 1, nextIdx));
      if (isLockedRef.current) return;

      const curIdx = stageIdxRef.current;
      if (clamped === curIdx) return;

      const fromStage = STAGES[curIdx];
      const toStage = STAGES[clamped];
      const forward = clamped > curIdx;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        resetMorphOverlays();
        const target =
          toStage.kind === "morph-inbetween"
            ? STAGES[clamped + (forward ? 1 : -1)]
            : toStage;
        const resolvedIdx = STAGES.findIndex((s) => s.key === target.key);
        hideAllSectionsExcept([target.sectionId]);
        const targetEl = stageRefs.current[target.sectionId];
        const targetScroll = getScrollContainer(target.sectionId);
        if (targetScroll) targetScroll.scrollTop = 0;
        if (targetEl) {
          gsap.set(targetEl, {
            autoAlpha: 1,
            yPercent: 0,
            scale: 1,
            zIndex: 20,
            pointerEvents: "auto",
          });
        }
        stageIdxRef.current = resolvedIdx;
        setStageIdx(resolvedIdx);
        setActiveSheetId(SHEET_SECTION_IDS.has(target.sectionId) ? target.sectionId : null);
        particleBridge.morphIndex = target.morph;
        return;
      }

      isLockedRef.current = true;
      stageIdxRef.current = clamped;
      setStageIdx(clamped);
      particleBridge.morphIndex = toStage.morph;

      // Reset desktop one-by-one index to first item (going forward) or last item (returning backward)
      if (toStage.kind === "section" && toStage.key === "experience") {
        const nextExp = forward ? 0 : PROFILE.experience.length - 1;
        expIdxRef.current = nextExp;
        setExpIdx(nextExp);
      } else if (toStage.kind === "section" && toStage.key === "projects") {
        const nextProj = forward ? 0 : PROFILE.projects.length - 1;
        projIdxRef.current = nextProj;
        setProjIdx(nextProj);
      }

      // Activate luminous particle border on incoming sheet immediately so it glows during glide-in
      if (toStage.kind === "section" && SHEET_SECTION_IDS.has(toStage.sectionId)) {
        setActiveSheetId(toStage.sectionId);
      } else {
        setActiveSheetId(null);
      }

      // ----------------------------------------------------------------------
      // CASE 1: SCROLL 1 — ENTERING IN-BETWEEN SUSPENDED 32K PARTICLE STAGE
      // Outgoing section dematerializes completely into 32,000 suspended particles -> ZERO ghost DOM!
      // ----------------------------------------------------------------------
      if (toStage.kind === "morph-inbetween" && toStage.morphSlot) {
        setMorphsReady(true);
        morphSlotRef.current = toStage.morphSlot;
        const fromEl = stageRefs.current[fromStage.sectionId];

        hideAllSectionsExcept([fromStage.sectionId]);

        const state = { p: forward ? 0.0 : 1.0 };
        morphProgressRef.current = state.p;
        morphActiveRef.current = true;
        particleBridge.bgDim = 0.88;

        const tl = gsap.timeline({
          onComplete: () => {
            hideAllSectionsExcept([]);
            setInBetweenCue({
              from: toStage.fromLabel ?? "",
              to: toStage.toLabel ?? "",
            });
            window.setTimeout(unlockAfterTransition, 260);
          },
        });

        if (fromEl) {
          tl.to(
            fromEl,
            { autoAlpha: 0, duration: 0.24, ease: "power2.in" },
            0
          );
        }

        tl.to(
          state,
          {
            p: 0.5,
            duration: 0.9,
            ease: "power3.inOut",
            onUpdate: () => {
              morphProgressRef.current = state.p;
            },
          },
          0.02
        );
        return;
      }

      // ----------------------------------------------------------------------
      // CASE 2: SCROLL 2 — EXITING IN-BETWEEN PARTICLE STAGE INTO NEW SECTION
      // Suspended 32,000 particles rematerialize directly INTO the incoming section!
      // ----------------------------------------------------------------------
      if (
        fromStage.kind === "morph-inbetween" &&
        fromStage.morphSlot &&
        Math.abs(clamped - curIdx) === 1
      ) {
        morphSlotRef.current = fromStage.morphSlot;
        const toEl = stageRefs.current[toStage.sectionId];
        const toScroll = getScrollContainer(toStage.sectionId);

        setInBetweenCue(null);
        hideAllSectionsExcept([toStage.sectionId]);

        if (toScroll) {
          toScroll.scrollTop = forward
            ? 0
            : Math.max(0, toScroll.scrollHeight - toScroll.clientHeight);
        }
        if (toEl) {
          gsap.set(toEl, {
            autoAlpha: 0,
            yPercent: 0,
            scale: 1,
            zIndex: 20,
            pointerEvents: "none",
          });
        }

        const state = { p: 0.5 };
        const tl = gsap.timeline({
          onComplete: () => {
            morphActiveRef.current = false;
            morphProgressRef.current = 0;
            particleBridge.bgDim = 0;
            if (toEl) {
              gsap.set(toEl, {
                autoAlpha: 1,
                zIndex: 20,
                pointerEvents: "auto",
              });
            }
            window.setTimeout(unlockAfterTransition, 260);
          },
        });

        tl.to(
          state,
          {
            p: forward ? 1.0 : 0.0,
            duration: 0.9,
            ease: "power3.inOut",
            onUpdate: () => {
              morphProgressRef.current = state.p;
            },
          },
          0
        );

        if (toEl) {
          tl.to(
            toEl,
            { autoAlpha: 1, duration: 0.28, ease: "power2.out" },
            0.68
          );
        }
        return;
      }

      // ----------------------------------------------------------------------
      // CASE 3: TRUE Z-AXIS CARD-OVER-CARD TRANSITION (Zero Ghosting!)
      // Incoming rounded sheet glides over outgoing panel in Z-space, then outgoing hides cleanly!
      // ----------------------------------------------------------------------
      resetMorphOverlays();
      const fromEl = stageRefs.current[fromStage.sectionId];
      const toEl = stageRefs.current[toStage.sectionId];
      const toScroll = getScrollContainer(toStage.sectionId);

      hideAllSectionsExcept([fromStage.sectionId, toStage.sectionId]);

      if (toScroll) {
        // When entering from above (forward), start cleanly at top.
        // When scrolling back UP into a tall section (like Experience or Projects), land at the bottom so reverse scroll feels natural!
        toScroll.scrollTop = forward
          ? 0
          : Math.max(0, toScroll.scrollHeight - toScroll.clientHeight);
      }

      if (toEl) {
        gsap.set(toEl, {
          autoAlpha: 1,
          yPercent: forward ? 102 : -102,
          scale: 1,
          zIndex: 25,
          pointerEvents: "none",
          clearProps: "filter",
        });
      }

      if (fromEl && fromEl !== toEl) {
        gsap.set(fromEl, {
          autoAlpha: 1,
          yPercent: 0,
          scale: 1,
          zIndex: 15,
          pointerEvents: "none",
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          hideAllSectionsExcept([toStage.sectionId]);
          if (toEl) {
            gsap.set(toEl, {
              autoAlpha: 1,
              yPercent: 0,
              scale: 1,
              zIndex: 20,
              pointerEvents: "auto",
              clearProps: "filter",
            });
          }
          // Warm up the single shared 32k morph engine silently once user has left Hero!
          if (clamped >= 1) {
            scheduleMorphWarmup();
          }
          window.setTimeout(unlockAfterTransition, 260);
        },
      });

      if (toEl) {
        tl.to(
          toEl,
          { yPercent: 0, duration: 0.82, ease: "power3.inOut" },
          0
        );
      }

      if (fromEl && fromEl !== toEl) {
        tl.to(
          fromEl,
          {
            scale: 0.92,
            autoAlpha: 0.14,
            duration: 0.82,
            ease: "power3.inOut",
          },
          0
        );
      }
    },
    [
      getScrollContainer,
      hideAllSectionsExcept,
      resetMorphOverlays,
      scheduleMorphWarmup,
      unlockAfterTransition,
    ]
  );

  const skipIntro = useCallback(() => {
    if (introDoneRef.current) return;
    introTlRef.current?.progress(1);
  }, []);

  useEffect(() => {
    return () => {
      if (morphWarmupTimerRef.current !== null) {
        window.clearTimeout(morphWarmupTimerRef.current);
      }
    };
  }, []);

  // Navbar click listener
  useEffect(() => {
    const onNav = (e: Event) => {
      const detail = (
        e as CustomEvent<{ id: string; contactTab?: ContactTab; intent?: string; note?: string }>
      ).detail;
      const id = detail?.id;
      if (detail?.contactTab) setContactTab(detail.contactTab);
      if (detail?.intent) setContactIntent(detail.intent);
      if (detail?.note) setContactNote(detail.note);
      const idx = STAGES.findIndex((s) => s.key === id);
      if (idx !== -1) {
        setSelectedCaseStudy(null);
        skipIntro();
        goToStage(idx);
      }
    };
    window.addEventListener("portfolio:navigate", onNav);
    return () => {
      window.removeEventListener("portfolio:navigate", onNav);
    };
  }, [goToStage, skipIntro]);

  useEffect(() => {
    overlayOpenRef.current = Boolean(selectedCaseStudy || lightboxOpen);
  }, [selectedCaseStudy, lightboxOpen]);

  // GA4 funnel telemetry: track chapter views & project card views
  useEffect(() => {
    const stage = STAGES[stageIdx];
    if (stage && stage.kind === "section") {
      trackSectionView(stage.sectionId, stage.label);
    }
  }, [stageIdx]);

  useEffect(() => {
    const stage = STAGES[stageIdx];
    if (stage?.key === "projects") {
      const proj = PROFILE.projects[projIdx];
      if (proj) trackProjectView(proj.id, proj.name);
    }
  }, [stageIdx, projIdx]);

  // Crisp Fixed-100vh Deck Scroll Controller:
  // 1) NEVER pulls next card-over into focus before current section finishes scrolling to its exact edge!
  // 2) Enforces an edge-rest & gesture-break gate so trackpad inertia tails stop cleanly on every section!
  useEffect(() => {
    if (typeof window === "undefined") return;

    let lastDeltaAbs = 0;
    let lastWheelTs = 0;
    let wheelAccum = 0;
    let edgeLocked = false;
    let lastInternalScrollTs = 0;

    const onWheel = (e: WheelEvent) => {
      if (overlayOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-overlay-scroll="true"]')) return;

      const now = performance.now();
      const absDelta = Math.abs(e.deltaY);
      const dt = now - lastWheelTs;

      if (!introDoneRef.current) {
        e.preventDefault();
        lastWheelTs = now;
        lastDeltaAbs = absDelta;
        skipIntro();
        return;
      }

      if (isLockedRef.current || itemLockedRef.current) {
        e.preventDefault();
        lastDeltaAbs = absDelta;
        lastWheelTs = now;
        wheelAccum = 0;
        return;
      }

      // Absorb leftover macOS trackpad inertia stream right after a stage or item transition completes
      if (awaitGestureBreakRef.current) {
        const sinceDone = now - transitionDoneTsRef.current;
        const gesturePaused = dt >= 160;
        const freshStrongImpulse = sinceDone > 520 && absDelta > lastDeltaAbs + 14;
        if (!gesturePaused && !freshStrongImpulse) {
          e.preventDefault();
          lastDeltaAbs = absDelta;
          lastWheelTs = now;
          wheelAccum = 0;
          return;
        }
        awaitGestureBreakRef.current = false;
      }

      const curIdx = stageIdxRef.current;
      const curStage = STAGES[curIdx];
      const isDesktop = window.innerWidth >= 1024;
      const isDesktopItemStage =
        isDesktop && (curStage.key === "experience" || curStage.key === "projects");

      // On mobile (and non-item stages), check dynamic vertical overflow before transitioning
      if (curStage.kind === "section" && !isDesktopItemStage) {
        const scroller = getScrollContainer(curStage.sectionId);
        if (scroller) {
          const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          const hasOverflow = maxScroll > 6;

          if (hasOverflow) {
            const atTop = scroller.scrollTop <= 2;
            const atBottom = scroller.scrollTop >= maxScroll - 2;

            if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
              edgeLocked = true;
              lastInternalScrollTs = now;
              wheelAccum = 0;
              lastDeltaAbs = absDelta;
              lastWheelTs = now;
              return;
            }

            if (edgeLocked) {
              const sinceInternal = now - lastInternalScrollTs;
              const pausedAtEdge = dt >= 220 && sinceInternal >= 380;
              if (!pausedAtEdge) {
                e.preventDefault();
                wheelAccum = 0;
                lastDeltaAbs = absDelta;
                lastWheelTs = now;
                return;
              }
              edgeLocked = false;
            }
          } else {
            edgeLocked = false;
          }
        }
      }

      e.preventDefault();

      // Filter macOS trackpad inertia tails so 1 gesture = strictly 1 stage or item step
      const isInertiaTail = dt < 90 && absDelta < lastDeltaAbs && absDelta < 24;
      lastDeltaAbs = absDelta;
      lastWheelTs = now;
      if (isInertiaTail) return;

      if (dt > 200) wheelAccum = 0;
      wheelAccum += e.deltaY;

      if (Math.abs(wheelAccum) >= 42) {
        const dir: 1 | -1 = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        edgeLocked = false;

        if (isDesktop && curStage.key === "experience") {
          const nextRole = expIdxRef.current + dir;
          if (nextRole >= 0 && nextRole < PROFILE.experience.length) {
            stepDesktopItem("experience", nextRole, dir);
            return;
          }
        } else if (isDesktop && curStage.key === "projects") {
          const nextProj = projIdxRef.current + dir;
          if (nextProj >= 0 && nextProj < PROFILE.projects.length) {
            stepDesktopItem("projects", nextProj, dir);
            return;
          }
        }

        goToStage(curIdx + dir);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (overlayOpenRef.current) return;
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        activeTag === "SELECT" ||
        (document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }

      const isDesktop = window.innerWidth >= 1024;
      const curStage = STAGES[stageIdxRef.current];

      if (isDesktop && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const dir: 1 | -1 = e.key === "ArrowRight" ? 1 : -1;
        if (curStage.key === "experience") {
          e.preventDefault();
          stepDesktopItem("experience", expIdxRef.current + dir, dir);
          return;
        }
        if (curStage.key === "projects") {
          e.preventDefault();
          stepDesktopItem("projects", projIdxRef.current + dir, dir);
          return;
        }
      }

      if (e.key === "PageDown" || e.key === "ArrowDown" || e.key === " ") {
        if (!introDoneRef.current) {
          e.preventDefault();
          skipIntro();
          return;
        }
        if (isDesktop && curStage.key === "experience" && expIdxRef.current < PROFILE.experience.length - 1) {
          e.preventDefault();
          stepDesktopItem("experience", expIdxRef.current + 1, 1);
          return;
        }
        if (isDesktop && curStage.key === "projects" && projIdxRef.current < PROFILE.projects.length - 1) {
          e.preventDefault();
          stepDesktopItem("projects", projIdxRef.current + 1, 1);
          return;
        }
        if (curStage.kind === "section" && !(isDesktop && (curStage.key === "experience" || curStage.key === "projects"))) {
          const scroller = getScrollContainer(curStage.sectionId);
          if (
            scroller &&
            scroller.scrollHeight - scroller.clientHeight > 6 &&
            scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 4
          ) {
            return;
          }
        }
        e.preventDefault();
        goToStage(stageIdxRef.current + 1);
      } else if (e.key === "PageUp" || e.key === "ArrowUp") {
        if (isDesktop && curStage.key === "experience" && expIdxRef.current > 0) {
          e.preventDefault();
          stepDesktopItem("experience", expIdxRef.current - 1, -1);
          return;
        }
        if (isDesktop && curStage.key === "projects" && projIdxRef.current > 0) {
          e.preventDefault();
          stepDesktopItem("projects", projIdxRef.current - 1, -1);
          return;
        }
        if (curStage.kind === "section" && !(isDesktop && (curStage.key === "experience" || curStage.key === "projects"))) {
          const scroller = getScrollContainer(curStage.sectionId);
          if (
            scroller &&
            scroller.scrollHeight - scroller.clientHeight > 6 &&
            scroller.scrollTop > 4
          ) {
            return;
          }
        }
        e.preventDefault();
        goToStage(stageIdxRef.current - 1);
      }
    };

    const touchObs = Observer.create({
      target: window,
      type: "touch",
      tolerance: 55,
      onUp: () => {
        const curStage = STAGES[stageIdxRef.current];
        if (curStage.kind === "section") {
          const scroller = getScrollContainer(curStage.sectionId);
          if (
            scroller &&
            scroller.scrollHeight - scroller.clientHeight > 6 &&
            scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 8
          ) {
            return;
          }
        }
        goToStage(stageIdxRef.current + 1);
      },
      onDown: () => {
        const curStage = STAGES[stageIdxRef.current];
        if (curStage.kind === "section") {
          const scroller = getScrollContainer(curStage.sectionId);
          if (
            scroller &&
            scroller.scrollHeight - scroller.clientHeight > 6 &&
            scroller.scrollTop > 8
          ) {
            return;
          }
        }
        goToStage(stageIdxRef.current - 1);
      },
    });

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      touchObs.kill();
    };
  }, [getScrollContainer, goToStage, skipIntro, stepDesktopItem]);

  // GSAP Initial Stage Setup & Buttery 3-Angle Fluid Morphing Hero Intro Camera
  useGSAP(
    () => {
      // Strictly hide every section except Hero on mount
      hideAllSectionsExcept(["top"]);
      const heroEl = stageRefs.current["top"];
      if (heroEl) {
        gsap.set(heroEl, {
          autoAlpha: 1,
          yPercent: 0,
          scale: 1,
          zIndex: 20,
          pointerEvents: "auto",
        });
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        particleBridge.introActive = false;
        particleBridge.introGather = 0;
        isLockedRef.current = false;
        introDoneRef.current = true;
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cam = {
          x: -9.2,
          y: -2.6,
          z: 5.6,
          lx: 1.4,
          ly: 0.2,
          lz: -1.2,
          gather: 1.0,
        };

        const syncCam = () => {
          particleBridge.introCamX = cam.x;
          particleBridge.introCamY = cam.y;
          particleBridge.introCamZ = cam.z;
          particleBridge.introLookX = cam.lx;
          particleBridge.introLookY = cam.ly;
          particleBridge.introLookZ = cam.lz;
          particleBridge.introGather = cam.gather;
        };

        particleBridge.introActive = true;
        syncCam();

        gsap.set(".hero-materialize", { opacity: 0, y: 18, force3D: true });
        gsap.set(".hero-avatar-reveal", { opacity: 0, scale: 1.04, force3D: true });

        const introTl = gsap.timeline({
          paused: true,
          onComplete: () => {
            // ZERO React re-renders & ZERO WebGL mounts on intro end -> 0ms spike before Hero is interactable!
            particleBridge.introActive = false;
            particleBridge.introGather = 0;
            isLockedRef.current = false;
            introDoneRef.current = true;
            // Warm up the single shared 32k morph engine silently 750ms later while user reads Hero
            // so Summary -> Morph 1 NEVER hits a cold WebGL compile spike!
            window.setTimeout(() => {
              scheduleMorphWarmup();
            }, 750);
          },
        });
        introTlRef.current = introTl;

        // Angle 1 -> Angle 2: Low left oblique -> High right orbital crane
        introTl.to(
          cam,
          {
            x: 6.8,
            y: 4.8,
            z: 6.4,
            lx: -0.4,
            ly: -0.25,
            lz: -1.6,
            gather: 0.56,
            duration: 1.05,
            ease: "power2.inOut",
            onUpdate: syncCam,
          },
          0
        );

        // Angle 2 -> Angle 3: Smooth low-right sweeping orbital arc
        introTl.to(
          cam,
          {
            x: 3.4,
            y: -1.1,
            z: 9.4,
            lx: 0.2,
            ly: 0.05,
            lz: -1.5,
            gather: 0.22,
            duration: 0.9,
            ease: "sine.inOut",
            onUpdate: syncCam,
          },
          1.05
        );

        // Angle 3 -> Centralize & Materialize Hero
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
            duration: 1.05,
            ease: "power3.inOut",
            onUpdate: syncCam,
          },
          1.95
        );

        introTl.to(
          ".hero-avatar-reveal",
          {
            opacity: 1,
            scale: 1,
            duration: 0.85,
            ease: "power3.out",
          },
          2.05
        );

        introTl.to(
          ".hero-materialize",
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.065,
            ease: "power3.out",
          },
          2.2
        );

        let r1 = 0;
        let r2 = 0;
        r1 = window.requestAnimationFrame(() => {
          r2 = window.requestAnimationFrame(() => {
            introTl.play(0);
          });
        });

        return () => {
          window.cancelAnimationFrame(r1);
          window.cancelAnimationFrame(r2);
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  const handleCopyEmail = async () => {
    trackEmailCopy("contact");
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const openContactWith = useCallback(
    (tab: ContactTab, intent?: string, note?: string) => {
      setSelectedCaseStudy(null);
      setContactTab(tab);
      if (intent) setContactIntent(intent);
      if (note) setContactNote(note);
      skipIntro();
      goToStage(8);
    },
    [goToStage, skipIntro]
  );

  // Zero-re-render Experience timeline beam update directly on DOM ref!
  const handleExperienceScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const ratio = Math.max(0.14, Math.min(1, 0.14 + (el.scrollTop / maxScroll) * 0.86));
    if (expRailRef.current) {
      expRailRef.current.style.transform = `scaleY(${ratio})`;
    }
  }, []);

  const activeStage = STAGES[stageIdx] ?? STAGES[0];
  const progressPct = Math.round(((stageIdx + 1) / STAGES.length) * 100);

  return (
    <div ref={rootRef} className="relative h-screen w-screen overflow-hidden bg-[#0b0a09] text-[#f3efe9]">
      {/* Persistent 38,000-Particle Carbon & Tungsten Copper Three.js Stage + 3D Depth Parallax */}
      <ParticleStage />

      {/* Local Sprite Particle Materialization Layer for Experience & Projects Content (0% idle CPU) */}
      <ContentDustBurst ref={dustBurstRef} />

      {/* Shared Single-WebGL 32,000-Particle Content-to-Particle Morph (mounted ONLY after leaving Hero -> 0ms intro spike!) */}
      {morphsReady && (
        <ContentParticleMorph
          slotRef={morphSlotRef}
          progressRef={morphProgressRef}
          activeRef={morphActiveRef}
          slot1={MORPH_PAIR_1}
          slot2={MORPH_PAIR_2}
        />
      )}

      {/* In-Between Suspended 32,000-Particle Stage HUD (ZERO ghost DOM behind it!) */}
      {inBetweenCue && (
        <div className="pointer-events-none fixed inset-x-0 bottom-12 z-[80] flex flex-col items-center gap-3">
          <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[#e8d9c8]">
            <span className="h-px w-8 bg-[#d18452]/55" />
            <span>
              {inBetweenCue.from} → {inBetweenCue.to}
            </span>
            <span className="h-px w-8 bg-[#d18452]/55" />
          </div>
          <button
            type="button"
            onClick={() => goToStage(stageIdxRef.current + 1)}
            className="pointer-events-auto inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452] transition-colors hover:text-[#f3efe9]"
          >
            <span>Scroll to materialize {inBetweenCue.to}</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Minimal Architectural Navigation */}
      <Navbar activeId={activeStage.kind === "section" ? activeStage.sectionId : undefined} />

      {/* Right-Edge Minimal Chapter Focus Rail (Unnumbered) */}
      <aside
        aria-label="Chapter focus navigation"
        className="fixed top-1/2 right-4 z-[85] hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {SECTION_IDS.map((key) => {
          const idx = STAGES.findIndex((s) => s.key === key);
          const stage = STAGES[idx];
          const active = activeStage.sectionId === key && activeStage.kind === "section";
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                skipIntro();
                goToStage(idx);
              }}
              aria-label={`Focus ${stage.label}`}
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
                {stage.label}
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

      {/* ================================================================
          FIXED 100VH STAGE DECK — ZERO OVERLAPPING GHOST TEXT EVER
         ================================================================ */}
      <main id="main-content" className="relative h-screen w-screen">
        {/* --------------------------------------------------------------
            STAGE 0: PURE 3D SCULPTURAL HERO (Carbon & Tungsten Copper + Syne)
           -------------------------------------------------------------- */}
        <section
          id="top"
          ref={setStageRef("top")}
          onClick={skipIntro}
          className="deck-stage flex flex-col justify-between overflow-hidden pt-20 pb-7"
        >
          {/* Subtle Monumental Syne Kinetic Backdrop behind the 3D Gyroscope Core */}
          <div
            aria-hidden="true"
            className="hero-materialize pointer-events-none absolute inset-x-0 top-1/2 z-0 flex -translate-y-[52%] flex-col items-center justify-center select-none"
          >
            <span className="font-display whitespace-nowrap bg-gradient-to-b from-[#f3efe9]/20 via-[#d18452]/12 to-transparent bg-clip-text text-[clamp(3.6rem,12.2vw,12rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-transparent">
              NIKOLA ĆEHIĆ
            </span>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between px-6 sm:px-10 lg:px-12">
            <div className="relative my-auto grid flex-1 grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Left Mouse Scroll Rail + 3 Architectural Pillars */}
              <div className="hero-materialize z-20 hidden items-center gap-8 lg:col-span-4 lg:flex">
                <div className="flex flex-col items-center gap-4 text-[#8c8176]">
                  <Mouse className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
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
                      onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
                      onPointerLeave={clearHoverFocus}
                    >
                      <div className="flex items-center gap-2">
                        <span aria-hidden="true" className="h-1 w-3.5 bg-[#d18452]" />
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
                <HeroPortrait portraitSrc={heroAvatarSrc} name={PROFILE.name} />
              </div>

              {/* Right Bold Syne Kinetic Identity & Actions */}
              <div className="hero-materialize z-20 flex flex-col justify-between gap-8 lg:col-span-4 lg:items-end lg:text-right">
                <div className="flex flex-col lg:items-end">
                  <span className="mb-3 inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full border border-[#d18452]/32 bg-[#14110e]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.11em] text-[#e8d9c8]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
                    />
                    <span>{PROFILE.availabilityBadge}</span>
                  </span>
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#d18452]">
                    {PROFILE.role}
                  </p>
                  <h1 className="font-display mt-2 text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                    Nikola Ćehić
                    <span className="sr-only"> — {PROFILE.role}</span>
                  </h1>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8a7f74]">
                    {PROFILE.location}
                  </p>
                  <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.11em] text-[#c5b9ac]">
                    8+ Yrs Prod · $30M+ Treasury · 300+ DAOs · $22M+ L1 Core
                  </p>
                </div>

                <div className="flex flex-col lg:items-end">
                  <span aria-hidden="true" className="mb-3.5 block h-0.5 w-8 bg-[#d18452]" />
                  <p className="max-w-[34ch] text-pretty text-sm leading-[1.66] text-[#bfb5a9] sm:text-[15px]">
                    {PROFILE.heroLead}
                  </p>

                  <div className="mt-6 flex flex-col gap-3.5 lg:items-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        trackCtaClick("hero", "book_call");
                        openContactWith("booking");
                      }}
                      className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e8a87c]/65 bg-[#d18452] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
                      onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.92)}
                      onPointerLeave={clearHoverFocus}
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Book 15-Min Call</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-6 lg:justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackCtaClick("hero", "explore_work");
                          skipIntro();
                          goToStage(6);
                        }}
                        className="action-link inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-[#f3efe9] hover:text-white"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.88)}
                        onPointerLeave={clearHoverFocus}
                      >
                        <span>Explore Work</span>
                        <ArrowUpRight className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
                      </button>

                      <a
                        href={PROFILE.cvPath}
                        download="Nikola_Cehic_CV.pdf"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackCvDownload("hero");
                        }}
                        className="action-link inline-flex items-center gap-1.5 py-1 text-sm font-medium text-[#c2b8ac] hover:text-white"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.78)}
                        onPointerLeave={clearHoverFocus}
                      >
                        <span>Download CV</span>
                        <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackCtaClick("hero", "copy_email");
                          handleCopyEmail();
                        }}
                        className="action-link inline-flex items-center gap-1.5 py-1 font-mono text-xs uppercase tracking-[0.12em] text-[#e8a87c] hover:text-white"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
                        onPointerLeave={clearHoverFocus}
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied Email</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                            <span>Copy Email</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Architectural Bar */}
            <div className="hero-materialize relative z-20 flex items-center justify-between gap-6 pt-3">
              <div className="flex items-center gap-4 text-[#9b9186] sm:gap-5">
                <a
                  href={`mailto:${PROFILE.email}`}
                  aria-label="Email Nikola"
                  onClick={(e) => {
                    e.stopPropagation();
                    trackOutboundClick("email", "hero_footer");
                  }}
                  className="transition-colors hover:text-[#f3efe9]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                    trackOutboundClick("github", "hero_footer");
                  }}
                  className="font-mono text-xs transition-colors hover:text-[#f3efe9]"
                >
                  GH
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                    trackOutboundClick("linkedin", "hero_footer");
                  }}
                  className="font-mono text-xs transition-colors hover:text-[#f3efe9]"
                >
                  IN
                </a>
              </div>

              <div
                aria-hidden="true"
                className="hidden h-[2px] w-56 overflow-hidden rounded-full bg-[#d18452]/20 sm:block"
              >
                <div
                  className="h-full bg-[#d18452] transition-[width] duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  skipIntro();
                  goToStage(1);
                }}
                className="group inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#c5bbb0] transition-colors hover:text-white"
              >
                <span>Scroll for more</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/40 transition-colors group-hover:border-[#e8a87c]">
                  <ArrowDown className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------------
            STAGE 1: SUMMARY — Z-AXIS CARD-OVER SHEET WITH ROUNDED CORNERS & PARTICLE BORDER
           -------------------------------------------------------------- */}
        <section
          id="summary"
          ref={setStageRef("summary")}
          className="deck-stage-sheet z-sheet-surface"
        >
          <SheetParticleBorder active={activeSheetId === "summary"} />
          <div
            ref={setScrollRef("summary")}
            className="stage-scroll relative z-10 flex h-full w-full flex-col pt-8 pb-10 sm:pt-10 sm:pb-12"
          >
            <div className="mx-auto my-auto w-full max-w-[1280px] px-6 sm:px-10 lg:px-12">
              <div className="max-w-4xl">
              <h2 className="font-display text-balance text-3xl font-bold uppercase tracking-[-0.02em] text-[#f3efe9] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.06]">
                {PROFILE.summary.headline}
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
              {PROFILE.summary.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-pretty text-sm leading-[1.68] text-[#aba196] sm:text-[15px] lg:col-span-6"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Single-line Monochrome Credibility Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#d18452]/14 pt-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7a7066]">
                Shipped With
              </span>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
                {PROFILE.trustedCompanies.map((company) => (
                  <div key={company.name} className="inline-flex items-baseline gap-1.5">
                    <span className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#d8cfc4]">
                      {company.name}
                    </span>
                    <span className="hidden font-mono text-[10px] text-[#7c7267] xl:inline">
                      {company.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Open hairline metrics strip with laser-straight lining tabular numerals */}
            <div className="mt-5 grid grid-cols-2 divide-y divide-[#d18452]/16 border-y border-[#d18452]/18 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {PROFILE.metrics.map((metric, idx) => {
                const Icon = METRIC_ICONS[idx % METRIC_ICONS.length];
                return (
                  <div
                    key={metric.label}
                    className="editorial-row flex flex-col py-5 pr-4 sm:px-6 lg:first:pl-0 lg:last:pr-0"
                    onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
                    onPointerLeave={clearHoverFocus}
                  >
                    <Icon className="mb-2.5 h-4 w-4 text-[#d18452]" aria-hidden="true" />
                    <div
                      className="font-display tabular-nums text-3xl font-bold leading-none tracking-[-0.02em] text-[#f3efe9] sm:text-4xl"
                      style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
                    >
                      {metric.value}
                    </div>
                    <div className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
                      {metric.label}
                    </div>
                    <p className="mt-1 text-pretty text-xs leading-[1.5] text-[#8d8378]">
                      {metric.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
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
                        goToStage(3);
                      } else {
                        openContactWith(
                          "booking",
                          "Select Architecture Build",
                          "Interested in discussing an AI or fullstack product build."
                        );
                      }
                    }}
                    className="editorial-row group flex flex-col justify-between rounded-2xl border border-[#d18452]/18 bg-[#120f0d]/80 p-5 text-left lg:col-span-6"
                    onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
                    onPointerLeave={clearHoverFocus}
                  >
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#e8d9c8]">
                        {item.label}
                      </h3>
                      <p className="mt-1.5 max-w-[54ch] text-pretty text-sm leading-[1.6] text-[#9b9186]">
                        {item.note}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#e8a87c] transition-colors group-hover:text-white">
                      <span>
                        {isHiring ? "Inspect Engineering Timeline" : "Book a 15-Min Architecture Intro"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------------
            STAGE 2: EXPERIENCE — DESKTOP ONE-BY-ONE DEMATERIALIZE SPOTLIGHT + MOBILE TIMELINE (UNTOUCHED)
           -------------------------------------------------------------- */}
        <section
          id="experience"
          ref={setStageRef("experience")}
          onScroll={handleExperienceScroll}
          className="deck-stage open-stage-surface stage-scroll pt-24 pb-20 lg:overflow-hidden lg:pb-10"
        >
          {/* MOBILE / PHONE VIEW (< lg): 100% Untouched Scrollable Timeline */}
          <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10 lg:hidden">
            <div className="grid grid-cols-1 items-end gap-6">
              <div>
                <h2 className="font-display text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                  Engineering Timeline
                </h2>
              </div>
              <p className="text-pretty text-sm leading-[1.65] text-[#9b9186] sm:text-base">
                Eight years spanning real-time trading infrastructure, enterprise biometric identity, mainnet L1 blockchain protocols, and multi-agent AI operations.
              </p>
            </div>

            <div className="relative mt-12 pl-7 sm:pl-12">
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

              <div className="divide-y divide-[#d18452]/16 border-t border-b border-[#d18452]/16">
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
                            <RoleIcon className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                            <time className="tabular-nums font-mono text-xs tracking-[0.12em] text-[#e8a87c] uppercase">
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

            <div className="mt-10 flex justify-end">
              <button
                type="button"
                onClick={() => goToStage(4)}
                className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
              >
                <span>Continue to How I Work</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* DESKTOP / WEB VIEW (>= lg): One-by-One Animated Fade & Dematerialize Spotlight */}
          {(() => {
            const activeExp = PROFILE.experience[expIdx] ?? PROFILE.experience[0];
            const ActiveExpIcon = EXPERIENCE_ICONS[activeExp.id] ?? Terminal;
            const expPct = ((expIdx + 1) / PROFILE.experience.length) * 100;
            const nextExp = PROFILE.experience[expIdx + 1];
            return (
              <div className="mx-auto hidden h-full w-full max-w-[1280px] flex-col justify-between px-6 sm:px-10 lg:flex lg:px-12">
                {/* Header + Unnumbered Interactive Company Timeline Rail */}
                <div>
                  <div className="grid grid-cols-12 items-end gap-8">
                    <div className="col-span-7">
                      <h2 className="font-display text-balance text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9]">
                        Engineering Timeline
                      </h2>
                    </div>
                    <p className="col-span-5 text-pretty text-sm leading-[1.65] text-[#9b9186] xl:text-base">
                      Eight years spanning real-time trading infrastructure, enterprise biometric identity, mainnet L1 protocols, and multi-agent AI operations.
                    </p>
                  </div>

                  {/* Clickable Company Rail + Smooth Copper Progress Beam */}
                  <div className="mt-8">
                    <div className="flex items-center justify-between gap-4">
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
                              stepDesktopItem("experience", idx, idx >= expIdx ? 1 : -1)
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
                                isActive ? "text-[#d18452]" : "text-[#5f564e]"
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

                {/* Active Role Center Stage: Layer 1 Kinetic Labels & Titles + Layer 2 Particle Content Materialization */}
                <div
                  ref={expCardRef}
                  className="my-auto grid grid-cols-12 items-start gap-8 py-6"
                >
                  <div className="col-span-4 flex flex-col justify-between">
                    <div className="overflow-hidden">
                      <div className="kinetic-label flex items-center gap-2.5">
                        <ActiveExpIcon className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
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
                    <p className="particle-content max-w-[64ch] text-pretty text-lg font-medium leading-[1.6] text-[#ebe3d9] xl:text-xl">
                      {activeExp.context}
                    </p>

                    <ul className="mt-6 space-y-4">
                      {activeExp.highlights.map((bullet) => (
                        <li
                          key={bullet.lead}
                          className="particle-content flex items-start gap-3 max-w-[68ch] text-pretty text-sm leading-[1.68] text-[#b0a69b] xl:text-[15px]"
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

                {/* Bottom Role Controls & Scroll Cue */}
                <div className="flex items-center justify-between border-t border-[#d18452]/16 pt-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={expIdx === 0}
                      onClick={() => stepDesktopItem("experience", expIdx - 1, -1)}
                      aria-label="Previous role"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={expIdx === PROFILE.experience.length - 1}
                      onClick={() => stepDesktopItem("experience", expIdx + 1, 1)}
                      aria-label="Next role"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {nextExp ? (
                    <button
                      type="button"
                      onClick={() => stepDesktopItem("experience", expIdx + 1, 1)}
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Scroll for {nextExp.company}</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToStage(4)}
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

        {/* --------------------------------------------------------------
            STAGE 3: HOW I WORK — Z-AXIS CARD-OVER SHEET WITH ROUNDED CORNERS & PARTICLE BORDER
           -------------------------------------------------------------- */}
        <section
          id="how-i-work"
          ref={setStageRef("how-i-work")}
          className="deck-stage-sheet z-sheet-surface"
        >
          <SheetParticleBorder active={activeSheetId === "how-i-work"} />
          <div
            ref={setScrollRef("how-i-work")}
            className="stage-scroll relative z-10 flex h-full w-full flex-col pt-10 pb-12 sm:pt-12 sm:pb-14"
          >
            <div className="mx-auto my-auto w-full max-w-[1280px] px-6 sm:px-10 lg:px-12">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-7">
                <h2 className="font-display text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl lg:leading-[1.06]">
                  Architecture built to stay calm under production load.
                </h2>
              </div>
              <p className="text-pretty text-base leading-[1.65] text-[#9b9186] lg:col-span-5">
                Explicit invariants, one-command local reproducibility, and full-vertical ownership from database boundaries to browser frame rate.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 divide-y divide-[#d18452]/16 border-y border-[#d18452]/18 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {PROFILE.principles.map((principle, idx) => {
                const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
                return (
                  <article
                    key={principle.id}
                    className="editorial-row flex flex-col justify-between py-7 md:px-6 lg:first:pl-0 lg:last:pr-0"
                    onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.74)}
                    onPointerLeave={clearHoverFocus}
                  >
                    <div>
                      <Icon className="mb-4 h-5 w-5 text-[#d18452]" aria-hidden="true" />
                      <h3 className="font-display text-base font-bold uppercase tracking-[-0.01em] text-[#f3efe9]">
                        {principle.title}
                      </h3>
                      <p className="mt-3 text-pretty text-sm leading-[1.66] text-[#a59b90]">
                        {principle.summary}
                      </p>
                    </div>
                    <p className="mt-6 border-t border-[#d18452]/14 pt-4 font-mono text-xs leading-[1.6] text-[#e8a87c]">
                      {principle.proof}
                    </p>
                  </article>
                );
              })}
            </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------------
            STAGE 4: PROJECTS & PRODUCTION APPS — DESKTOP SHOWCASE CARDS + MOBILE LIST (UNTOUCHED)
           -------------------------------------------------------------- */}
        <section
          id="projects"
          ref={setStageRef("projects")}
          className="deck-stage open-stage-surface stage-scroll pt-24 pb-20 lg:overflow-hidden lg:pb-10"
        >
          {/* MOBILE / PHONE VIEW (< lg): 100% Untouched Scrollable Projects List */}
          <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10 lg:hidden">
            <div className="grid grid-cols-1 items-end gap-6">
              <div>
                <h2 className="font-display text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                  Selected Systems in Production
                </h2>
              </div>
              <p className="text-pretty text-sm leading-[1.65] text-[#9b9186] sm:text-base">
                Production platforms across autonomous AI workflows, mainnet blockchain explorers, on-chain treasuries, and enterprise identity.
              </p>
            </div>

            <div className="mt-12 divide-y divide-[#d18452]/18 border-y border-[#d18452]/18">
              {PROFILE.projects.map((project) => {
                const ProjIcon = PROJECT_ICONS[project.id] ?? Cpu;
                return (
                  <article key={project.id} className="editorial-row group py-9 sm:px-5 sm:py-10">
                    <div className="grid grid-cols-1 gap-8">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#e8a87c]">
                          <ProjIcon className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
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
                            <ArrowUpRight className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
                          </button>
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => trackOutboundClick(`live_${project.id}`, "projects_mobile")}
                              className="inline-flex items-center gap-1.5 py-0.5 font-mono text-xs text-[#e8a87c] underline decoration-[#d18452]/70 underline-offset-4 transition-colors hover:text-white hover:decoration-[#f3efe9]"
                            >
                              <span>{project.liveUrl.replace("https://", "")}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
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
                            compact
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

            <div className="mt-10 flex justify-end">
              <button
                type="button"
                onClick={() => goToStage(7)}
                className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
              >
                <span>Continue to Technologies</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* DESKTOP / WEB VIEW (>= lg): One-by-One Layered Kinetic + Particle Showcase Card Deck */}
          {(() => {
            const activeProj = PROFILE.projects[projIdx] ?? PROFILE.projects[0];
            const ActiveProjIcon = PROJECT_ICONS[activeProj.id] ?? Cpu;
            const projPct = ((projIdx + 1) / PROFILE.projects.length) * 100;
            const nextProj = PROFILE.projects[projIdx + 1];
            return (
              <div className="mx-auto hidden h-full w-full max-w-[1280px] flex-col justify-between px-6 sm:px-10 lg:flex lg:px-12">
                {/* Header + Interactive Unnumbered Project Switcher */}
                <div>
                  <div className="grid grid-cols-12 items-end gap-8">
                    <div className="col-span-7">
                      <h2 className="font-display text-balance text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9]">
                        Selected Systems in Production
                      </h2>
                    </div>
                    <p className="col-span-5 text-pretty text-sm leading-[1.65] text-[#9b9186] xl:text-base">
                      Production platforms across autonomous AI workflows, mainnet explorers, on-chain treasuries, and enterprise identity.
                    </p>
                  </div>

                  <div className="mt-7">
                    <div className="flex items-center justify-between gap-4">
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
                              stepDesktopItem("projects", idx, idx >= projIdx ? 1 : -1)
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
                                isActive ? "text-[#d18452]" : "text-[#5f564e]"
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

                {/* Symmetrical Architectural Showcase Card: Layer 1 Kinetic Labels/Titles + Layer 2 Particle Content */}
                <div
                  ref={projCardRef}
                  className="relative my-auto overflow-hidden rounded-[28px] border border-[#d18452]/26 bg-gradient-to-b from-[#171411]/95 to-[#0e0c0a]/98 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.72)] lg:p-8"
                >
                  {/* Subtle top brushed copper edge shimmer */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#e8a87c]/75 to-transparent"
                  />

                  <div className="grid grid-cols-12 items-start gap-8">
                    {/* Left Column: Kinetic Category/Title/Status + Live Link + Production Stack */}
                    <div className="col-span-5 flex flex-col justify-between gap-6">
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

                        <h3 className="font-display mt-3.5 text-4xl font-extrabold uppercase leading-[1.02] tracking-[-0.025em] text-[#f3efe9] xl:text-5xl">
                          <KineticSplitTitle text={activeProj.name} />
                        </h3>

                        <div className="mt-2.5 overflow-hidden">
                          <p className="kinetic-label font-mono text-xs uppercase tracking-[0.14em] text-[#8a7f74]">
                            {activeProj.status}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => {
                              trackCaseStudyOpen(activeProj.id, activeProj.name);
                              setSelectedCaseStudy(activeProj);
                            }}
                            className="kinetic-label inline-flex items-center gap-1.5 rounded-full border border-[#e8a87c]/45 bg-[#d18452]/16 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#f3efe9] transition-colors hover:bg-[#d18452] hover:text-[#0b0a09]"
                          >
                            <span>Architecture &amp; Case Study</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          {activeProj.liveUrl && (
                            <a
                              href={activeProj.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => trackOutboundClick(`live_${activeProj.id}`, "projects_desktop")}
                              className="kinetic-label inline-flex items-center gap-1.5 py-0.5 font-mono text-xs text-[#e8a87c] underline decoration-[#d18452]/70 underline-offset-4 transition-colors hover:text-white hover:decoration-[#f3efe9]"
                            >
                              <span>{activeProj.liveUrl.replace("https://", "")}</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-[#d18452]"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="particle-content rounded-2xl border border-[#d18452]/18 bg-[#120f0d]/85 p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d18452]">
                          Production Stack
                        </p>
                        <p className="mt-2.5 font-mono text-xs leading-[1.9] text-[#dfd5c9]">
                          {activeProj.stack.join("   ·   ")}
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Particle-Materialized Tagline, Product Visual / Architecture Toggle & Impact */}
                    <div className="col-span-7 flex flex-col justify-between gap-4 border-l border-[#d18452]/18 pl-8">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <p className="particle-content max-w-[46ch] text-pretty text-base font-medium leading-[1.52] text-[#f3efe9] xl:text-lg">
                            {activeProj.tagline}
                          </p>
                          <div className="inline-flex shrink-0 rounded-lg border border-[#d18452]/22 bg-[#0b0a09] p-0.5">
                            <button
                              type="button"
                              onClick={() => setProjViewMode("preview")}
                              className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.11em] transition-colors ${
                                projViewMode === "preview"
                                  ? "bg-[#d18452]/22 text-[#f3efe9]"
                                  : "text-[#8d8378] hover:text-[#d4c8ba]"
                              }`}
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => setProjViewMode("architecture")}
                              className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.11em] transition-colors ${
                                projViewMode === "architecture"
                                  ? "bg-[#d18452]/22 text-[#f3efe9]"
                                  : "text-[#8d8378] hover:text-[#d4c8ba]"
                              }`}
                            >
                              Architecture
                            </button>
                          </div>
                        </div>

                        <div className="particle-content mt-3.5">
                          {projViewMode === "preview" ? (
                            <ProjectVisualPreview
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
                        {activeProj.impact.slice(0, 2).map((point) => (
                          <li
                            key={point}
                            className="particle-content flex items-start gap-2.5 text-pretty text-xs leading-[1.55] text-[#d4cabf] xl:text-[13px]"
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

                {/* Bottom Card Controls & Scroll Cue */}
                <div className="flex items-center justify-between border-t border-[#d18452]/16 pt-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={projIdx === 0}
                      onClick={() => stepDesktopItem("projects", projIdx - 1, -1)}
                      aria-label="Previous project"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={projIdx === PROFILE.projects.length - 1}
                      onClick={() => stepDesktopItem("projects", projIdx + 1, 1)}
                      aria-label="Next project"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {nextProj ? (
                    <button
                      type="button"
                      onClick={() => stepDesktopItem("projects", projIdx + 1, 1)}
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Scroll for {nextProj.name}</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToStage(7)}
                      className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c] hover:text-white"
                    >
                      <span>Continue to Technologies</span>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </section>

        {/* --------------------------------------------------------------
            STAGE 5: TECHNOLOGIES — Z-AXIS CARD-OVER SHEET WITH ROUNDED CORNERS & PARTICLE BORDER
           -------------------------------------------------------------- */}
        <section
          id="technologies"
          ref={setStageRef("technologies")}
          className="deck-stage-sheet z-sheet-surface"
        >
          <SheetParticleBorder active={activeSheetId === "technologies"} />
          <div
            ref={setScrollRef("technologies")}
            className="stage-scroll relative z-10 flex h-full w-full flex-col pt-10 pb-12 sm:pt-12 sm:pb-14"
          >
            <div className="mx-auto my-auto w-full max-w-[1280px] px-6 sm:px-10 lg:px-12">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-7">
                <h2 className="font-display text-balance text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
                  Production Stack &amp; Systems Toolkit
                </h2>
              </div>
              <p className="text-pretty text-base leading-[1.65] text-[#9b9186] lg:col-span-5">
                Chosen for strict type safety, predictable concurrency, and long-term maintainability across browser, cloud, AI, and decentralized networks.
              </p>
            </div>

            <div className="mt-10 divide-y divide-[#d18452]/16 border-y border-[#d18452]/18">
              {PROFILE.technologies.map((group) => {
                const TechIcon = TECH_ICONS[group.id] ?? Code2;
                return (
                  <div
                    key={group.id}
                    className="editorial-row grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:items-baseline lg:gap-8"
                    onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
                    onPointerLeave={clearHoverFocus}
                  >
                    <div className="lg:col-span-4">
                      <div className="flex items-center gap-2.5">
                        <TechIcon className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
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
          </div>
        </section>

        {/* --------------------------------------------------------------
            STAGE 6: CONTACT — FINAL Z-AXIS CARD-OVER SHEET WITH ROUNDED CORNERS & PARTICLE BORDER
           -------------------------------------------------------------- */}
        <section
          id="contact"
          ref={setStageRef("contact")}
          className="deck-stage-sheet z-sheet-surface"
        >
          <SheetParticleBorder active={activeSheetId === "contact"} />
          <div
            ref={setScrollRef("contact")}
            className="stage-scroll relative z-10 flex h-full w-full flex-col pt-10 pb-12 sm:pt-12 sm:pb-14"
          >
            <div className="mx-auto my-auto w-full max-w-[1280px] px-6 sm:px-10 lg:px-12">
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
                {/* Left Column: Direct Editorial Identity & Instant Links */}
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#d18452]/30 bg-[#14110e] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.11em] text-[#e8d9c8]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                    />
                    <span>{PROFILE.availabilityBadge}</span>
                  </span>
                  <h2 className="font-display mt-4 max-w-[15ch] text-balance text-4xl font-extrabold uppercase tracking-[-0.035em] text-[#f3efe9] sm:text-5xl lg:leading-[1.02]">
                    Let’s build something resilient.
                  </h2>
                  <p className="mt-4 max-w-[50ch] text-pretty text-sm leading-[1.68] text-[#9b9186] sm:text-base">
                    Open to senior, staff, and founding fullstack engineering roles, founder collaborations in AI and Web3, and focused B2B product builds outside the crypto/AI space.
                  </p>

                  {/* 10-Second Recruiter Screening Snapshot */}
                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#d18452]/18 bg-[#120f0d]/85 p-3.5 font-mono text-[11px] sm:grid-cols-4">
                    <div>
                      <span className="block text-[9px] uppercase tracking-[0.14em] text-[#8a7f74]">Start</span>
                      <span className="text-[#f3efe9]">Immediate</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-[0.14em] text-[#8a7f74]">Tracks</span>
                      <span className="text-[#f3efe9]">FTE or B2B</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-[0.14em] text-[#8a7f74]">Overlap</span>
                      <span className="text-[#f3efe9]">EU · UK · US-E</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-[0.14em] text-[#8a7f74]">Response</span>
                      <span className="text-[#e8a87c]">&lt; 24 Hours</span>
                    </div>
                  </div>

                  <div className="mt-8 divide-y divide-[#d18452]/18 border-y border-[#d18452]/18">
                    <div className="editorial-row flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        onClick={() => trackOutboundClick("email", "contact")}
                        className="action-link inline-flex items-center gap-2.5 text-lg font-medium tracking-[-0.015em] text-[#f3efe9] sm:text-xl"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.9)}
                        onPointerLeave={clearHoverFocus}
                      >
                        <span>{PROFILE.email}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="action-link inline-flex w-fit items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] hover:text-white"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
                        onPointerLeave={clearHoverFocus}
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={PROFILE.cvPath}
                      download="Nikola_Cehic_CV.pdf"
                      onClick={() => trackCvDownload("contact")}
                      className="editorial-row group flex items-center justify-between py-4"
                      onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.8)}
                      onPointerLeave={clearHoverFocus}
                    >
                      <span className="text-base font-medium text-[#e2d9ce] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white">
                        Download Latest CV (PDF)
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
                        <span>CV PDF</span>
                        <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </a>

                    <div className="editorial-row flex items-center justify-between py-4">
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackOutboundClick("linkedin", "contact")}
                        className="action-link inline-flex items-center gap-2 text-base font-medium text-[#e2d9ce] hover:text-white"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.75)}
                        onPointerLeave={clearHoverFocus}
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
                      </a>
                      <a
                        href={PROFILE.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackOutboundClick("github", "contact")}
                        className="action-link inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-[#e8a87c] hover:text-white"
                        onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.75)}
                        onPointerLeave={clearHoverFocus}
                      >
                        <span>GitHub @NikolaCehic</span>
                        <ArrowUpRight className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive Quick Message & 15-Min Intro Panel */}
                <div className="lg:col-span-6">
                  <ContactConversionPanel
                    initialTab={contactTab}
                    initialIntent={contactIntent}
                    initialMessage={contactNote}
                  />
                </div>
              </div>

              <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-[#7c7267]">
                <span>
                  © 2026 {PROFILE.name} — {PROFILE.location}
                </span>
                <span className="text-[#8d8378]">
                  Direct interviews &amp; technical intros · CET / US East overlap
                </span>
              </footer>
            </div>
          </div>
        </section>
      </main>

      {/* Slide-Over Architecture & Case Study Drawer */}
      <CaseStudyDrawer
        project={selectedCaseStudy}
        onClose={() => setSelectedCaseStudy(null)}
        onBookWithContext={(proj) =>
          openContactWith(
            "booking",
            "Senior / Staff Role",
            `Reviewed the ${proj.name} case study—would love to schedule a 15-min intro.`
          )
        }
      />
    </div>
  );
}
