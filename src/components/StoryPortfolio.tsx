/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "@/app/story.css";
import { BrandLogo } from "@/components/BrandLogo";
import { StoryWebGLStage } from "@/components/StoryWebGLStage";
import { StorySystemVisual } from "@/components/StorySystemVisuals";
import {
  clearHoverFocus,
  resetStoryBridge,
  storyBridge,
  triggerHoverFocus,
  triggerShockwave,
} from "@/lib/storyBridge";

/* --------------------------------------------------------------------------
   Verified Portfolio Data (Strongest First: 2026 -> 2019)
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

interface CaseStudyInvariant {
  rule: string;
  avoided: string;
  tradeoff: string;
}

interface StoryProject {
  id: string;
  name: string;
  category: string;
  period: string;
  tagline: string;
  impact: string[];
  stack: string[];
  caseStudy: {
    problem: string;
    decisions: string[];
    invariants: CaseStudyInvariant[];
    outcome: string;
  };
}

interface Principle {
  id: string;
  title: string;
  cue: string;
  thesis: string;
  practice: string;
  leverage: string;
}

interface StackDiscipline {
  id: string;
  label: string;
  desc: string;
  tools: string;
}

const STORY_BEATS: StoryBeat[] = [
  {
    year: "2026",
    short: "Docket",
    company: "Docket",
    period: "Apr 2026 – Present",
    headline: "Architecting 15-vertical autonomous AI operations that never mutate live state unverified.",
    narrative:
      "Built a 6-repo, 30-package platform for Amazon brands across console, mobile PWA, Temporal engine, intake pipelines, and a standalone Amazon SDK—where deterministic rules compute every dollar, PostgreSQL 18 forced RLS seals every tenant, and WebAuthn passkeys approve every write.",
    highlights: [
      {
        title: "Durable Temporal Engine & 372-Rule Audit",
        body: "Quota-brokered SP-API/Ads sync on AWS ECS with 90-day replay, integer-micro math, and Bedrock/Anthropic explanations.",
      },
      {
        title: "Forced RLS, Passkeys & Synthetic Cloud",
        body: "Single withBrand transaction boundary, AWS Lambda Token Broker, @docket/signing WebAuthn fork, and one-command local E2E.",
      },
    ],
    stack:
      "TypeScript · React 19 · Temporal · PostgreSQL 18 RLS · AWS ECS & Lambda · Bedrock / Anthropic · WebAuthn",
  },
  {
    year: "2024",
    short: "SEDA",
    company: "SEDA",
    period: "Apr 2024 – Apr 2026",
    headline: "Owned an entire L1 network vertical—from Go KV-store indexers to Mainnet Explorer & $30M+ Treasury.",
    narrative:
      "Primary engineer behind SEDA Explorer and SEDA Treasury. Engineered Go Protobuf event publishers streaming through AWS SQS into normalized PostgreSQL read models, typed Node/Prisma APIs, and a shared versioned React design system.",
    highlights: [
      {
        title: "Go Indexers → SQS → Postgres → React UI",
        body: "Decoupled L1 chain bursts from public explorer traffic for sub-second inspection across blocks, oracle programs, and vesting.",
      },
      {
        title: "$30M+ Cosmos Multisig Treasury",
        body: "Delivered Cosmos SDK Group Module governance with custom Protobuf/Amino converters wired cleanly into Keplr signing.",
      },
    ],
    stack: "Go · TypeScript · React · Node.js · Prisma · PostgreSQL · AWS SQS · Cosmos SDK · Protobuf",
  },
  {
    year: "2022",
    short: "Terraform Labs & JobCloud",
    company: "Terraform Labs & TX Services",
    period: "May 2022 – Apr 2024",
    headline: "300+ live DAOs, $10M+ peak TVL, real-time Pulsar streaming, and modular enterprise monorepos.",
    narrative:
      "Led frontend architecture and fullstack delivery across Enterprise DAO, co-led the cross-chain DAOv2 rebuild, and extended NestJS middleware with Apache Pulsar—following a NestJS/GraphQL & Nx monorepo refactor for Switzerland’s largest recruitment platform.",
    highlights: [
      {
        title: "Enterprise DAO, DAOv2 & Hub",
        body: "Guided no-code DAO creation, cross-chain treasury execution, one-click staking, and live token/NFT analytics over Pulsar.",
      },
      {
        title: "Production First Responder & Nx Architecture",
        body: "Shipped live mainnet hotfixes across contracts and middleware, and migrated JobCloud monoliths into a shared Nx monorepo.",
      },
    ],
    stack: "TypeScript · React · NestJS · Apache Pulsar · CosmWasm · GraphQL · Nx",
  },
  {
    year: "2020",
    short: "Daon / VeriFLY",
    company: "Daon",
    period: "Dec 2020 – May 2022",
    headline: "Led global biometric identity WebViews powering international airlines and Tier-1 banks.",
    narrative:
      "Stepped up as VeriFLY Frontend Lead—engineering embedded React/TypeScript WebViews synchronized with native iOS and Android biometric SDKs so compliance flows shipped without App Store release lag.",
    highlights: [
      {
        title: "Native iOS & Android Biometric Bridges",
        body: "Built explicit, versioned JS-to-Native handshakes across fragmented mobile OS versions under strict aviation compliance.",
      },
      {
        title: "Frontend Leadership & Admin Platform",
        body: "Led sprint scoping, PR reviews, and onboarding while building enterprise Angular administration consoles.",
      },
    ],
    stack: "React · TypeScript · Angular · iOS / Android WebViews · Biometric SDKs",
  },
  {
    year: "2019",
    short: "Live Trading",
    company: "Intelligent Betting Software",
    period: "Feb 2019 – Dec 2020",
    headline: "Where it began: live WebSocket sportsbooks and real-time trading floors.",
    narrative:
      "Built two live sports-betting web platforms and a real-time WebSocket trading back-office where millisecond staleness meant real money lost—plus a Vue.js service health dashboard that cut degradation detection time.",
    highlights: [
      {
        title: "Real-Time Trading Back-Office",
        body: "Engineered live WebSocket odds and trading interfaces while driving the AngularJS-to-Angular migration.",
      },
      {
        title: "Service & Crawler Observability",
        body: "Shipped a live Vue.js service health-check console giving operations immediate visibility into upstream drops.",
      },
    ],
    stack: "TypeScript · Angular · Vue.js · WebSockets · Real-Time UI",
  },
];

const PROJECTS: StoryProject[] = [
  {
    id: "docket-console",
    name: "Docket",
    category: "AI Systems · Multi-Agent Operations",
    period: "2026",
    tagline:
      "Autonomous multi-agent operations platform across 15 Amazon verticals—agents watch and draft continuously, while WebAuthn passkeys guard every live mutation.",
    impact: [
      "6-repo / 30-package platform spanning console, mobile PWA, Temporal engine, intake, and standalone Amazon SDK",
      "Deterministic 372-rule AI Audit with 90-day replay; integer-micro code computes every dollar",
      "PostgreSQL 18 forced RLS behind one withBrand boundary + 24-hour deterministic rollback",
    ],
    stack: [
      "TypeScript",
      "React 19",
      "Temporal",
      "PostgreSQL 18 RLS",
      "AWS ECS / Lambda",
      "Bedrock / Anthropic",
      "WebAuthn",
    ],
    caseStudy: {
      problem:
        "Amazon brand operators juggle 15+ operational workflows (ads, inventory, pricing, listing health), yet autonomous AI tools cannot safely mutate live seller accounts without deterministic math, hard tenant isolation, and cryptographic human approval.",
      decisions: [
        "Separated deterministic computation from LLM reasoning: code computes every number via integer-micro math and 372 audit rules; Bedrock/Anthropic only draft explanations and proposals.",
        "Enforced PostgreSQL 18 forced Row-Level Security inside a single withBrand transaction wrapper paired with an AWS Lambda Token Broker.",
        "Built a custom WebAuthn passkey fork (@docket/signing) and Temporal outbox workflows with deterministic 24-hour undo.",
      ],
      invariants: [
        {
          rule: "All tenant queries execute inside one withBrand transaction setting SET LOCAL tenant context under forced RLS; OAuth tokens never leave the AWS Lambda Token Broker.",
          avoided: "Cross-tenant leaks from missed WHERE clauses, PgBouncer session bleed, or exposed worker credentials.",
          tradeoff: "Strict PgBouncer transaction-pooling discipline in exchange for structural database isolation.",
        },
        {
          rule: "Zero LLM arithmetic or unguarded external writes—passkey sign-off and Temporal replay gate every outbound Amazon API mutation.",
          avoided: "Hallucinated bid/pricing mutations burning ad spend or corrupting live listings without rollback.",
          tradeoff: "Explicit human sign-off step in exchange for zero unverified mutations.",
        },
      ],
      outcome:
        "6-repo / 30-package monorepo, 15 verticals, and a one-command synthetic local cloud for full-flow E2E verification.",
    },
  },
  {
    id: "seda-explorer",
    name: "SEDA Explorer",
    category: "L1 Infrastructure · Indexing & UI",
    period: "2024 – 2026",
    tagline: "Full-vertical mainnet block and oracle-program explorer for the SEDA programmable data network.",
    impact: [
      "Owned the entire stack from Go KV-store Protobuf publishers to signal-driven React UI",
      "AWS SQS ingestion buffers into normalized PostgreSQL read models and typed Prisma APIs",
      "Sub-second live inspection for blocks, transactions, oracle programs, and vesting schedules",
    ],
    stack: ["Go", "Protobuf", "AWS SQS", "PostgreSQL", "Node.js", "Prisma", "React", "TypeScript"],
    caseStudy: {
      problem:
        "High-frequency L1 blocks, oracle data requests, and vesting events cannot be queried directly from chain RPCs at low latency for public users and validators.",
      decisions: [
        "Built Go KV-store event publishers emitting Protobuf payloads into AWS SQS to isolate chain bursts from relational indexing.",
        "Modeled normalized PostgreSQL read models served via typed Node.js + Prisma APIs.",
        "Shared a versioned React component library between SEDA Explorer and SEDA Treasury.",
      ],
      invariants: [
        {
          rule: "Decoupled ingestion via Go Protobuf publishers → AWS SQS → idempotent PostgreSQL read models.",
          avoided: "Block bursts, duplicate queue deliveries, or historical backfills starving live public reads.",
          tradeoff: "Eventual consistency across the queue hop for durable, sub-second SQL queries.",
        },
      ],
      outcome: "Owned end-to-end across Go indexers, SQL read models, typed APIs, and mainnet explorer frontend.",
    },
  },
  {
    id: "seda-treasury",
    name: "SEDA Treasury",
    category: "On-Chain Multisig Governance",
    period: "2024 – 2026",
    tagline: "Cosmos SDK Group Module governance and multisig treasury platform managing $30M+ across network organizations.",
    impact: [
      "$30M+ governed across founder, investor, security, and vesting organizations",
      "Human-verifiable pre-sign proposal diffs replacing error-prone CLI multisig scripts",
      "Custom Protobuf & Amino converters wired cleanly into Keplr and CosmJS signing",
    ],
    stack: ["Cosmos SDK", "CosmJS", "Protobuf / Amino", "React", "TypeScript", "Design Systems"],
    caseStudy: {
      problem:
        "Managing $30M+ in protocol treasuries across founder, investor, and security groups via raw CLI multisig commands is opaque and error-prone.",
      decisions: [
        "Implemented custom Protobuf and Amino message converters wired cleanly into Keplr and CosmJS.",
        "Built calm, human-verifiable pre-sign diffs so signers confirm exact amounts and recipients before signing.",
      ],
      invariants: [
        {
          rule: "Deterministic Protobuf/Amino serialization paired with on-chain Cosmos Group Module threshold verification.",
          avoided: "Blind-signing opaque payloads or malformed serialization on $30M+ multisig proposals.",
          tradeoff: "Maintaining custom converters across SDK upgrades rather than relying on fragile CLI scripts.",
        },
      ],
      outcome: "$30M+ governed safely across multiple organizations with hundreds of executed on-chain proposals.",
    },
  },
  {
    id: "enterprise-dao",
    name: "Enterprise DAO",
    category: "Cross-Chain Governance & Streaming",
    period: "2022 – 2024",
    tagline: "No-code DAO creation, cross-chain treasury management, and real-time analytics suite built at Terraform Labs.",
    impact: [
      "300+ live DAOs and $10M+ peak TVL on Terra mainnet",
      "Co-led DAOv2 rebuild adding cross-chain treasury and one-click staking",
      "Real-time token, NFT, and wallet analytics streaming via Apache Pulsar & NestJS",
    ],
    stack: ["TypeScript", "React", "NestJS", "Apache Pulsar", "CosmWasm", "CosmJS"],
    caseStudy: {
      problem:
        "Launching and governing on-chain DAOs required custom smart-contract deployments while live analytics lagged behind chain state.",
      decisions: [
        "Architected guided DAO creation over CosmWasm contracts and co-led the cross-chain DAOv2 rebuild.",
        "Extended NestJS middleware with Apache Pulsar pub/sub streams powering live analytics across Enterprise Hub.",
      ],
      invariants: [
        {
          rule: "Real-time token, NFT, and wallet analytics decoupled onto Apache Pulsar pub/sub streams feeding NestJS.",
          avoided: "Polling smart-contract state per user request and stalling live dashboards across 300+ DAOs.",
          tradeoff: "Operating a streaming broker layer and consumer recovery paths instead of naive request caching.",
        },
      ],
      outcome: "300+ live DAOs shipped supporting $10M+ peak TVL and real-time cross-chain governance.",
    },
  },
  {
    id: "verifly",
    name: "VeriFLY",
    category: "Biometric Identity · Mobile WebViews",
    period: "2020 – 2022",
    tagline: "Embedded mobile identity verification workflows powering international airlines and Tier-1 financial institutions at Daon.",
    impact: [
      "Led VeriFLY frontend team across sprint planning, architecture reviews, and onboarding",
      "Engineered React/TS WebViews synchronized with native iOS & Android biometric SDKs",
      "Delivered enterprise Angular admin consoles and internal React tooling",
    ],
    stack: ["React", "TypeScript", "Angular", "iOS / Android WebViews", "Enterprise Identity"],
    caseStudy: {
      problem:
        "Airlines and Tier-1 banks needed reliable biometric identity verification inside native mobile apps without waiting on App Store review cycles for compliance changes.",
      decisions: [
        "Engineered React/TypeScript embedded WebViews synchronized with native iOS and Android biometric SDK bridges.",
        "Led the VeriFLY frontend team across planning, PR reviews, and onboarding under strict enterprise compliance.",
      ],
      invariants: [
        {
          rule: "Explicit, versioned JS-to-Native handshake contract synchronizing React WebViews with native biometric SDKs.",
          avoided: "Silent bridge desyncs, dropped callbacks, or stuck passenger states across fragmented OS versions.",
          tradeoff: "Strict bridge contract verification across native releases in exchange for instant compliance updates.",
        },
      ],
      outcome: "Global production passenger verification for international airlines and Tier-1 banks.",
    },
  },
];

const PRINCIPLES: Principle[] = [
  {
    id: "vertical",
    title: "Own the Whole Vertical",
    cue: "Zero handoff tax across stack boundaries",
    thesis:
      "One Senior engineer who can move cleanly from database schema and queue ingestion to browser rendering eliminates three layers of coordination lag.",
    practice:
      "At SEDA, I owned Mainnet Explorer end-to-end—Go KV-store Protobuf publishers, AWS SQS, PostgreSQL read models, Node/Prisma APIs, and the React frontend. In Docket, I architected all 6 repositories across Temporal, Postgres 18, AWS, React 19, and the standalone Amazon SDK.",
    leverage:
      "Teams ship faster with fewer dropped edges because nobody waits three sprints for another squad to expose a field or trace a query bottleneck.",
  },
  {
    id: "safety",
    title: "Structural Safety Over Hope",
    cue: "Push invariants into the database & type system",
    thesis:
      "When bugs cost real money or strand travelers, asking engineers to 'be careful' fails eventually. Make the dangerous state structurally impossible.",
    practice:
      "Enforced PostgreSQL 18 forced Row-Level Security inside a single withBrand transaction boundary and WebAuthn passkey gates in Docket; built deterministic Protobuf/Amino pre-sign diffs for $30M+ Cosmos multisig proposals at SEDA; locked versioned JS-to-Native handshakes at Daon.",
    leverage:
      "New hires can ship confidently on day two because tenant isolation, signing payloads, and rate limits are enforced by architecture—not tribal memory.",
  },
  {
    id: "truth",
    title: "Reproducible Local Truth",
    cue: "Test real failure paths before merge",
    thesis:
      "Distributed race conditions hide until production when teams mock everything away locally. If you can’t run the real flow on a laptop, you’re debugging on your users.",
    practice:
      "Built Docket’s one-command synthetic local cloud (Postgres 18, PgBouncer, Temporal, fake SP-API/Ads, mock LLM) plus fast-check property tests against real Postgres; refactored JobCloud monoliths into a cleanly tested Nx monorepo.",
    leverage:
      "PRs land with verified end-to-end proof instead of 'worked in unit mocks' surprises during release windows.",
  },
  {
    id: "clarity",
    title: "Calm Clarity Under High Stakes",
    cue: "Legible code at 3 a.m. & calm operational UI",
    thesis:
      "Whether an operator is moving a $30M+ treasury or an engineer is triaging a live chain incident, complexity should be absorbed by the architecture—never dumped onto the human.",
    practice:
      "Served as production first responder during live mainnet incidents at Terraform Labs, led the VeriFLY frontend team under Tier-1 aviation/banking compliance, and designed high-density explorers and approval consoles that stay unambiguous under pressure.",
    leverage:
      "You get a calm Senior teammate who writes straightforward, human-reviewable code and brings steadiness when production is on fire.",
  },
];

const STACK_DISCIPLINES: StackDiscipline[] = [
  {
    id: "systems",
    label: "Systems & APIs",
    desc: "High-throughput event pipelines, typed APIs, and concurrent services built for predictable latency.",
    tools: "TypeScript · Go · Node.js · NestJS · Protobuf · GraphQL · Apache Pulsar · WebSockets",
  },
  {
    id: "ai",
    label: "AI & Durable Workflows",
    desc: "Deterministic orchestration, replayable workflows, and human-verified execution around LLM reasoning.",
    tools: "Temporal · Amazon Bedrock · Anthropic · Prompt Evaluations · WebAuthn / Passkeys",
  },
  {
    id: "ui",
    label: "Interfaces & Motion",
    desc: "Calm, responsive interfaces, shared component monorepos, and GPU-accelerated WebGL/GSAP experiences.",
    tools: "React 19 · Next.js · Three.js / WebGL · GSAP · Lenis · Design Systems · Angular · Mobile WebViews",
  },
  {
    id: "data",
    label: "Data, Cloud & QA",
    desc: "Multi-tenant database isolation, cloud infrastructure, and reproducible end-to-end verification.",
    tools:
      "PostgreSQL 18 (Forced RLS) · Prisma · Drizzle · AWS (ECS, Lambda, SQS) · Cloudflare Workers · Docker · Playwright · Vitest",
  },
];

const MANIFESTO_WORDS =
  "Great software is quiet. It holds up under real traffic, makes the hard path obvious, and respects the engineers who inherit it.".split(
    " "
  );

const RAILWAY_ITEMS = [
  "FAIL-SAFE AI SYSTEMS · DOCKET",
  "L1 GO INDEXERS & $30M+ TREASURY · SEDA",
  "300+ LIVE DAOS · TERRAFORM LABS",
  "BIOMETRIC MOBILE WEBVIEWS · DAON",
  "REAL-TIME TRADING FLOORS · WEBSOCKETS",
];

const EMAIL_ADDRESS = "nikola95cehic@gmail.com";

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
  const [openCaseStudy, setOpenCaseStudy] = useState<StoryProject | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [copiedHeroEmail, setCopiedHeroEmail] = useState(false);
  const [copiedContactEmail, setCopiedContactEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const activePrinciple = PRINCIPLES.find((p) => p.id === activePrincipleId) ?? PRINCIPLES[0];
  const activeStack = STACK_DISCIPLINES.find((d) => d.id === activeStackId) ?? STACK_DISCIPLINES[0];

  /* ------------------------------------------------------------------------
     Overlay scroll-lock synchronization with Lenis
     ------------------------------------------------------------------------ */
  const hasOverlay = Boolean(openCaseStudy) || briefOpen;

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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenCaseStudy(null);
        setBriefOpen(false);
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

  const handleCopyBrief = useCallback(async () => {
    const summary = [
      "NIKOLA ĆEHIĆ — Senior Fullstack & Product Engineer",
      "Belgrade, Serbia (CET · EU / UK / US-East overlap) | Immediate start",
      "nikola95cehic@gmail.com | https://github.com/NikolaCehic | https://www.linkedin.com/in/nikolacehic/",
      "• 8+ years in production across fail-safe AI systems (Docket), L1 Go indexers & $30M+ Treasury (SEDA), 300+ DAOs (Terraform Labs), and Tier-1 biometric WebViews (Daon / VeriFLY).",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }, []);

  const handlePrintBrief = useCallback(() => {
    document.body.classList.add("printing-brief");
    window.print();
    window.setTimeout(() => document.body.classList.remove("printing-brief"), 500);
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
    const updateScrollReadout = (vel = 0) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      storyBridge.scrollProgress = ratio;
      if (vel) storyBridge.scrollVelocity = Math.max(-0.38, Math.min(0.38, vel * 0.012));
      if (rulerFill) rulerFill.style.transform = `scaleX(${Math.max(0.02, ratio)})`;
    };
    const onWindowScroll = () => updateScrollReadout(0);
    window.addEventListener("scroll", onWindowScroll, { passive: true });

    // Active section observer for header nav + right chapter rail
    const actSections = Array.from(root.querySelectorAll<HTMLElement>("[data-act]"));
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
            if (act) setAct(act);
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
            <button type="button" className="action-link" onClick={() => setBriefOpen(true)}>
              Brief
            </button>
            <a href="/Nikola_Cehic_CV.pdf" download="Nikola_Cehic_CV.pdf" className="pill-cta btn-press">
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
              Senior Fullstack &amp; Product Engineer
            </span>
            <span className="meta-label">Belgrade · CET · Remote</span>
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
                <p className="body-story" style={{ fontSize: "0.96rem", maxWidth: "44ch" }}>
                  Eight years owning production systems end-to-end—from autonomous AI workflows and Go indexers to $30M+ treasuries and Tier-1 biometric identity.
                </p>
              </div>

              <a href="#act-story" className="hero-scroll-cue" onClick={(e) => handleJumpTo("#act-story", e)}>
                <span>Explore</span>
                <span className="scroll-line-pulse" aria-hidden="true" />
              </a>

              <div className="hero-social-cluster">
                <a
                  href="https://github.com/NikolaCehic"
                  target="_blank"
                  rel="noreferrer"
                  className="icon-square-link"
                  aria-label="GitHub"
                  {...hoverFocusProps}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.11-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.04 11.04 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/in/nikolacehic/"
                  target="_blank"
                  rel="noreferrer"
                  className="icon-square-link"
                  aria-label="LinkedIn"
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
                        <div style={{ marginTop: "1.1rem" }}>
                          <button
                            type="button"
                            className="pill-cta btn-press"
                            onClick={() => setOpenCaseStudy(p)}
                            {...hoverFocusProps}
                          >
                            <span>Inspect Architecture ↗</span>
                          </button>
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
                        {activePrinciple.thesis}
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
                        <span className="count-val" data-target="15">
                          15
                        </span>
                      </div>
                    </div>
                    <div className="meta-label" style={{ marginTop: "0.5rem", color: "var(--accent-tungsten)" }}>
                      AI Agent Verticals
                    </div>
                    <p className="body-story metric-desc">Docket ops behind Postgres 18 RLS &amp; passkeys.</p>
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
                          onClick={() => setActiveStackId(d.id)}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                  <div id="stackDetailStage" ref={stackDetailRef} className="stack-detail-stage">
                    <p className="body-story" style={{ fontSize: "1.02rem" }}>
                      {activeStack.desc}
                    </p>
                    <div className="stack-tools-flow">{activeStack.tools}</div>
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
                  <div className="meta-label">Belgrade (CET) · EU, UK &amp; US-East overlap · Immediate start</div>
                  <a
                    href="#act-contact"
                    className="action-link"
                    onClick={(e) => handleJumpTo("#act-contact", e)}
                    {...hoverFocusProps}
                  >
                    Start a conversation →
                  </a>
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
                    Shipping a production v1, architecting a deterministic AI workflow stack, or stabilizing a high-stakes distributed backend.
                  </p>
                </div>
                <div className="track-footer">
                  <div className="meta-label">Fixed milestones · Reproducible local stack · Clean team handoff</div>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => setBriefOpen(true)}
                    {...hoverFocusProps}
                  >
                    View Executive Brief →
                  </button>
                </div>
              </div>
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
                  Belgrade, Serbia (CET) · EU, UK &amp; US-East overlap
                </p>
              </div>

              <div className="lg-col-7">
                <div className="direct-ledger">
                  <div className="direct-link-row">
                    <a
                      href={`mailto:${EMAIL_ADDRESS}`}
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

                  <a href="/Nikola_Cehic_CV.pdf" download="Nikola_Cehic_CV.pdf" className="direct-link-row" {...hoverFocusProps}>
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
                    onClick={() => setBriefOpen(true)}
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
                    href="https://github.com/NikolaCehic"
                    target="_blank"
                    rel="noreferrer"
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
                    href="https://www.linkedin.com/in/nikolacehic/"
                    target="_blank"
                    rel="noreferrer"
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
              <div className="footer-links">
                <a href="#act-story" className="footer-link" onClick={(e) => handleJumpTo("#act-story", e)}>
                  Experience
                </a>
                <a href="#act-systems" className="footer-link" onClick={(e) => handleJumpTo("#act-systems", e)}>
                  Systems
                </a>
                <a href="https://github.com/NikolaCehic" target="_blank" rel="noreferrer" className="footer-link">
                  GitHub
                </a>
                <a href="https://www.linkedin.com/in/nikolacehic/" target="_blank" rel="noreferrer" className="footer-link">
                  LinkedIn
                </a>
                <a href="/Nikola_Cehic_CV.pdf" download="Nikola_Cehic_CV.pdf" className="footer-link">
                  CV PDF
                </a>
              </div>
            </footer>
          </div>
        </section>
      </main>

      {/* Slide-Over Case Study Drawer */}
      <div
        id="caseStudyDrawer"
        className={`overlay-backdrop ${openCaseStudy ? "is-open" : ""}`}
        data-lenis-prevent=""
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawerTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpenCaseStudy(null);
        }}
      >
        {openCaseStudy && (
          <div className="drawer-sheet" data-lenis-prevent="">
            <div className="sheet-head">
              <div>
                <div id="drawerKicker" className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                  {openCaseStudy.category} · {openCaseStudy.period}
                </div>
                <h3 id="drawerTitle" className="h2-story" style={{ fontSize: "2rem", marginTop: "0.35rem" }}>
                  {openCaseStudy.name}
                </h3>
              </div>
              <button
                type="button"
                className="close-btn"
                aria-label="Close case study"
                onClick={() => setOpenCaseStudy(null)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div id="drawerBody" className="sheet-scroll" data-lenis-prevent="">
              <div>
                <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                  The Problem
                </div>
                <p className="body-story" style={{ marginTop: "0.45rem", fontSize: "0.96rem" }}>
                  {openCaseStudy.caseStudy.problem}
                </p>
              </div>
              <div>
                <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                  Key Architectural Decisions
                </div>
                <ul className="monolith-bullets">
                  {openCaseStudy.caseStudy.decisions.map((d) => (
                    <li key={d}>
                      <span className="bullet-sq" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                  Invariants &amp; Trade-offs
                </div>
                <div style={{ display: "flex", flexDirection: "column", marginTop: "0.5rem" }}>
                  {openCaseStudy.caseStudy.invariants.map((inv) => (
                    <div
                      key={inv.rule}
                      style={{ borderBottom: "1px solid var(--line-subtle)", paddingBlock: "1.15rem" }}
                    >
                      <div style={{ fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.5, color: "var(--ink-bone)" }}>
                        {inv.rule}
                      </div>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                          gap: "0.85rem 1.5rem",
                          marginTop: "0.85rem",
                        }}
                      >
                        <div>
                          <div className="meta-label" style={{ fontSize: "0.64rem", color: "var(--accent-tungsten)" }}>
                            Failure Mode Prevented
                          </div>
                          <p className="body-story" style={{ fontSize: "0.85rem", marginTop: "0.3rem" }}>
                            {inv.avoided}
                          </p>
                        </div>
                        <div>
                          <div className="meta-label" style={{ fontSize: "0.64rem" }}>
                            Trade-Off Accepted
                          </div>
                          <p className="body-story" style={{ fontSize: "0.85rem", marginTop: "0.3rem", color: "var(--ink-stone)" }}>
                            {inv.tradeoff}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ paddingTop: "0.5rem" }}>
                <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                  Outcome
                </div>
                <p className="body-story" style={{ marginTop: "0.35rem", color: "var(--ink-bone)" }}>
                  {openCaseStudy.caseStudy.outcome}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 1-Page Printable Executive Brief Modal */}
      <div
        id="briefModal"
        className={`overlay-backdrop is-centered print-brief-overlay ${briefOpen ? "is-open" : ""}`}
        data-lenis-prevent=""
        role="dialog"
        aria-modal="true"
        aria-labelledby="briefTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setBriefOpen(false);
        }}
      >
        {briefOpen && (
          <div className="modal-sheet print-brief-sheet" data-lenis-prevent="">
            <div className="sheet-head">
              <div>
                <div className="meta-label" style={{ color: "var(--accent-tungsten)" }}>
                  Executive Brief · Immediate Start
                </div>
                <h3 id="briefTitle" className="h2-story" style={{ fontSize: "1.9rem", marginTop: "0.35rem" }}>
                  Nikola Ćehić — Senior Fullstack &amp; Product Engineer
                </h3>
                <div className="print-hide" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1rem" }}>
                  <button type="button" className="pill-cta btn-press" onClick={handleCopyBrief}>
                    <span className={`icon-swap ${copiedBrief ? "is-copied" : ""}`} aria-hidden="true">
                      <svg className="icon-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      <svg className="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span>{copiedBrief ? "Copied" : "Copy Summary"}</span>
                  </button>
                  <a href="/Nikola_Cehic_CV.pdf" download="Nikola_Cehic_CV.pdf" className="pill-cta btn-press">
                    CV PDF ↓
                  </a>
                  <button type="button" className="pill-cta btn-press" onClick={handlePrintBrief}>
                    Print / PDF
                  </button>
                </div>
              </div>
              <button
                type="button"
                className="close-btn print-hide"
                aria-label="Close brief"
                onClick={() => setBriefOpen(false)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="sheet-scroll print-brief-body" data-lenis-prevent="">
              <div className="site-grid" style={{ borderBottom: "1px solid var(--line-subtle)", paddingBottom: "1.25rem" }}>
                <div className="lg-col-4">
                  <div className="meta-label">Engagement</div>
                  <div style={{ marginTop: "0.25rem", fontSize: "0.94rem" }}>Full-Time Remote (Senior) or B2B</div>
                </div>
                <div className="lg-col-4">
                  <div className="meta-label">Location &amp; Overlap</div>
                  <div style={{ marginTop: "0.25rem", fontSize: "0.94rem" }}>Belgrade CET · EU / UK / US-East</div>
                </div>
                <div className="lg-col-4">
                  <div className="meta-label">Direct Contact</div>
                  <div className="font-mono" style={{ marginTop: "0.25rem", fontSize: "0.86rem", color: "var(--accent-tungsten)" }}>
                    {EMAIL_ADDRESS}
                  </div>
                </div>
              </div>
              <div className="site-grid" style={{ borderBottom: "1px solid var(--line-subtle)", paddingBottom: "1.25rem" }}>
                <div className="lg-col-3">
                  <div className="metric-big" style={{ fontSize: "2.2rem" }}>
                    8+
                  </div>
                  <div className="meta-label">Years in Prod</div>
                </div>
                <div className="lg-col-3">
                  <div className="metric-big" style={{ fontSize: "2.2rem" }}>
                    $30M+
                  </div>
                  <div className="meta-label">On-Chain Treasury</div>
                </div>
                <div className="lg-col-3">
                  <div className="metric-big" style={{ fontSize: "2.2rem" }}>
                    300+
                  </div>
                  <div className="meta-label">Live DAOs</div>
                </div>
                <div className="lg-col-3">
                  <div className="metric-big" style={{ fontSize: "2.2rem" }}>
                    15
                  </div>
                  <div className="meta-label">AI Verticals</div>
                </div>
              </div>
              <div>
                <div className="meta-label" style={{ color: "var(--accent-tungsten)", marginBottom: "0.75rem" }}>
                  Shipped Production Systems
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <div>
                    <strong>Docket (2026)</strong> — 15-vertical multi-agent AI ops platform · Temporal, PostgreSQL 18 forced RLS, WebAuthn passkeys, 6-repo / 30-package monorepo.
                  </div>
                  <div>
                    <strong>SEDA Explorer &amp; Treasury (2024–2026)</strong> — Owned full L1 vertical from Go KV-store Protobuf indexers + AWS SQS + Postgres to Mainnet Explorer UI &amp; $30M+ Cosmos Group Module multisig.
                  </div>
                  <div>
                    <strong>Enterprise DAO &amp; DAOv2 (2022–2024)</strong> — 300+ live DAOs, $10M+ peak TVL, NestJS + Apache Pulsar real-time streaming at Terraform Labs.
                  </div>
                  <div>
                    <strong>VeriFLY Identity WebViews (2020–2022)</strong> — Led React/TS embedded mobile WebViews bridged to iOS/Android biometric SDKs for global airlines &amp; Tier-1 banks at Daon.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
