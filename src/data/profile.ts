export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  domain: string;
  context: string;
  highlights: {
    lead: string;
    detail: string;
  }[];
  stack: string[];
}

export interface PrincipleItem {
  id: string;
  title: string;
  cue: string;
  rejectedAlternative: string;
  summary: string;
  practice: string;
  leverage: string;
  proof: string;
}

export interface RampStepItem {
  window: string;
  title: string;
  detail: string;
}

export interface ArchitectureNode {
  label: string;
  sublabel: string;
}

export interface ProjectVisual {
  src: string;
  alt: string;
  caption: string;
  routeLabel: string;
  lightUi?: boolean;
}

export interface ProjectInvariant {
  invariant: string;
  failureModeAvoided: string;
  tradeoff: string;
}

export interface ProjectCaseStudy {
  problem: string;
  decisions: string[];
  invariants: ProjectInvariant[];
  flowNodes: ArchitectureNode[];
  outcomeHighlight: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  status: string;
  period: string;
  tagline: string;
  architecture: string;
  impact: string[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  visuals?: ProjectVisual[];
  artifactType?: "treasury" | "dao" | "verifly";
  caseStudy: ProjectCaseStudy;
}

export interface TechGroup {
  id: string;
  title: string;
  description: string;
  items: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const PROFILE = {
  name: "Nikola Ćehić",
  shortName: "N. Ćehić",
  role: "Senior Fullstack & Product Engineer",
  subRole: "AI Systems · Web3 Infrastructure · Distributed Apps",
  location: "Belgrade, Serbia (CET) · Remote Worldwide",
  timezoneOverlap: "Belgrade (CET) · EU, UK, US (EST–PST) & APAC overlap",
  availability:
    "Immediate start · Full-time remote Senior Fullstack / AI Product Engineer or focused 4–8 week B2B builds",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "",
  trustedCompanies: [
    { name: "SEDA", detail: "Mainnet Explorer & Go Indexers" },
    { name: "Terraform Labs", detail: "300+ DAOs · $10M+ TVL" },
    { name: "Docket", detail: "Founder · 56-Agent AI Platform" },
    { name: "TX Services", detail: "JobCloud · CH" },
    { name: "Daon / VeriFLY", detail: "Tier-1 Biometric ID" },
  ],
  email: "nikola95cehic@gmail.com",
  phone: "+381 60 1325266",
  linkedin: "https://www.linkedin.com/in/nikolacehic/",
  github: "https://github.com/NikolaCehic",
  cvPath: "/Nikola_Cehic_CV.pdf",
  heroLead:
    "Senior fullstack and AI product engineer (8+ years) shipping production systems across TypeScript, Go, Python, React 19, TanStack Start, Temporal, AWS, and PostgreSQL 18—from $30M+ on-chain treasuries and Go L1 indexers to 56-agent AI workflows, RAG, guardrails, and passkey-signed approvals.",
  summary: {
    headline:
      "Production systems built for clarity, correctness, and real-world scale.",
    paragraphs: [
      "I own features across the full vertical—from PostgreSQL 18 forced Row-Level Security boundaries, Go event indexers, and durable Temporal workflows to calm, high-throughput React 19 and TanStack Start interfaces.",
      "Across multi-agent AI platforms, mainnet L1 blockchain infrastructure, and regulated Tier-1 banking and aviation identity systems, my default is typed exact-query grounding, deterministic guardrails, and clean architecture teams can own.",
    ],
    audiences: [
      {
        eyebrow: "Full-Time · Remote Worldwide",
        label: "Senior Fullstack / AI Product Engineer",
        note: "High-ownership IC carrying architecture end-to-end across TypeScript, Go, Python, PostgreSQL, Temporal, AI agent workflows, and React 19 from week one.",
        proofLine: "Belgrade (CET) · EU, UK, US (EST–PST) & APAC overlap · Immediate start",
        cta: "Inspect Timeline",
      },
      {
        eyebrow: "Focused B2B · 4–8 Weeks",
        label: "0 → 1 Product Build or Architecture",
        note: "Shipping a production v1, architecting a multi-agent AI workflow with deterministic guardrails, or stabilizing a high-stakes distributed backend.",
        proofLine: "Fixed milestones · OpenTofu AWS IaC · Clean team handoff",
        cta: "Book 15-Min Intro",
      },
    ],
  },
  metrics: [
    {
      value: "8+",
      label: "Years in Production",
      detail: "AI agent platforms, L1 indexers, biometric identity, and live trading.",
    },
    {
      value: "$30M+",
      label: "On-Chain Treasury",
      detail: "Governed via Cosmos SDK Group Module multisig workflows.",
    },
    {
      value: "300+",
      label: "Live DAOs Shipped",
      detail: "Supporting $10M+ peak TVL across Enterprise DAO & DAOv2.",
    },
    {
      value: "56",
      label: "Specialist AI Agents",
      detail: "16-vertical Docket platform with Pulse 3D briefings & passkey guardrails.",
    },
  ] as MetricItem[],
  experience: [
    {
      id: "docket",
      company: "Docket",
      role: "Founder & Principal Architect",
      period: "Apr 2026 – Present",
      location: "Remote",
      domain: "AI Systems · Multi-Agent Operations Console",
      context:
        "Multi-agent operations console for Amazon brands across 16 verticals—56 specialist AI agents powered by Claude via Amazon Bedrock (Direct IAM) with Pulse voice-and-visual briefings, durable Temporal execution, and passkey-signed approvals.",
      highlights: [
        {
          lead: "Multi-agent AI platform & Pulse briefings",
          detail:
            "Architected a 56-agent operations platform on Claude via Amazon Bedrock (Direct IAM, zero payload/invocation logging) with typed exact-query grounding, natural-language plays replayed over 90-day brand history, per-brand memory and learned rules, and Pulse—a voice-and-visual briefing experience with live evidence cards and a 3D Three.js Radiant Core.",
        },
        {
          lead: "Durable Temporal engine & 3-stage guardrail execution",
          detail:
            "Built a Temporal workflow engine on AWS ECS Fargate (ARM64) with transactional outbox delivery, a 3-stage deterministic guardrail pipeline (policy gate, platform guardrails, brand strict rules), and an idempotent Change Executor with read-back receipts, 24-hour undo, and 7/30-day outcome scoring.",
        },
        {
          lead: "Multi-tenant PostgreSQL 18, AWS KMS & passkey approvals",
          detail:
            "Designed multi-tenant isolation on Amazon RDS PostgreSQL 18 (PgBouncer, Drizzle ORM) with forced Row-Level Security on every tenant table behind a single transaction boundary, an AWS Lambda Token Broker backed by AWS KMS encryption and DynamoDB quota counters, Better Auth, WebAuthn passkey-signed canonical-diff approvals (SimpleWebAuthn), and S3 Object Lock audit anchors via OpenTofu.",
        },
        {
          lead: "Full product suite, typed APIs & Amazon SDK",
          detail:
            "Shipped the desktop console and installable mobile PWA (React 19, TanStack Start/Router/Query/Table/Form/Virtual, Tailwind CSS v4, Base UI, Recharts, WebSockets/SSE), an oRPC + Zod typed API layer, the Vercel marketing site with Stripe billing and GSAP/Three.js, and a standalone TypeScript SDK generated from Amazon SP-API and Ads OpenAPI specs with Apache Parquet archives.",
        },
      ],
      stack: [
        "TypeScript",
        "React 19",
        "TanStack Start",
        "Temporal",
        "PostgreSQL 18 RLS",
        "AWS ECS / KMS",
        "Claude / Bedrock",
        "WebAuthn",
        "oRPC / Zod",
        "OpenTofu",
      ],
    },
    {
      id: "seda",
      company: "SEDA",
      role: "Senior Fullstack Engineer",
      period: "Apr 2024 – Apr 2026",
      location: "Remote",
      domain: "Web3 · $22M+ Backed L1 Oracle & Data Layer",
      context:
        "$22M+ backed programmable oracle network and chain-agnostic L1 data layer (Coinbase Ventures, CoinFund, Hack VC) powering live mainnet data requests, staking, and governance.",
      highlights: [
        {
          lead: "SEDA Explorer (mainnet production)",
          detail:
            "Owned the network block explorer end-to-end as primary engineer across React, TypeScript, signal-based state management, Node.js, Prisma, and PostgreSQL—delivering live search and inspection for blocks, transactions, oracle programs, data requests, and custom vesting-schedule visualizations.",
        },
        {
          lead: "Go indexers & backend APIs",
          detail:
            "Built Go KV-store event publishers with Protobuf encoding and AWS SQS queues indexing Cosmos SDK group, staking, batching, and vesting modules into relational PostgreSQL read models, backed by typed public APIs and Jest/Playwright test coverage.",
        },
        {
          lead: "Cosmos SDK Group Module treasury & Design System",
          detail:
            "Delivered production on-chain governance and multisig treasury workflows managing $30M+ across founder, investor, security, and vesting organizations with hundreds of executed proposals, Keplr and CosmJS wallet signing, custom Protobuf/Amino converters, and a standalone versioned React component library.",
        },
      ],
      stack: [
        "Go",
        "TypeScript",
        "React",
        "Node.js",
        "Prisma",
        "PostgreSQL",
        "AWS SQS",
        "Cosmos SDK",
        "Protobuf / Amino",
      ],
    },
    {
      id: "terraform-labs",
      company: "Terraform Labs",
      role: "Senior Fullstack Engineer",
      period: "Dec 2022 – Apr 2024",
      location: "Remote",
      domain: "Web3 · Enterprise DAO & Real-Time Streaming",
      context:
        "Creator of the Terra L1 blockchain and Enterprise DAO governance suite.",
      highlights: [
        {
          lead: "Enterprise DAO & DAOv2",
          detail:
            "Led frontend architecture and full-stack delivery of the Terra DAO platform supporting 300+ DAOs and $10M+ peak TVL (guided creation flows, treasury management, CosmWasm integrations), then co-led the ground-up DAOv2 rebuild adding cross-chain treasury workflows and one-click staking.",
        },
        {
          lead: "Enterprise Hub & real-time event streaming",
          detail:
            "Built Enterprise Hub's client-side architecture from inception and extended the TypeScript/NestJS middleware with Apache Pulsar pub/sub streaming to power real-time token, NFT, and wallet analytics.",
        },
        {
          lead: "Production reliability",
          detail:
            "Served as full-stack first responder for live Enterprise DAO and DAOv2 incidents, debugging across smart-contract state, chain queries, NestJS middleware, and frontend state to ship hotfixes during critical windows.",
        },
      ],
      stack: [
        "TypeScript",
        "React",
        "NestJS",
        "Apache Pulsar",
        "CosmWasm",
        "CosmJS",
      ],
    },
    {
      id: "tx-services",
      company: "TX Services (JobCloud)",
      role: "Frontend Engineer",
      period: "May 2022 – Dec 2022",
      location: "Belgrade",
      domain: "Enterprise · Recruitment Marketplace",
      context:
        "Engineering hub for JobCloud, Switzerland's largest online recruitment platform.",
      highlights: [
        {
          lead: "Modular frontend & middleware architecture",
          detail:
            "Refactored a NestJS and GraphQL middleware layer to clarify service boundaries and reduce over-fetching, migrated monolithic Angular modules into a shared Nx monorepo with reusable design-system libraries, and overhauled Jest test coverage.",
        },
      ],
      stack: ["TypeScript", "Angular", "NestJS", "GraphQL", "Nx", "Jest"],
    },
    {
      id: "daon",
      company: "Daon",
      role: "Frontend Engineer & VeriFLY Frontend Lead",
      period: "Dec 2020 – May 2022",
      location: "Belgrade",
      domain: "Enterprise · Biometric Identity & FinTech",
      context:
        "Global enterprise biometric authentication and identity platform powering Tier-1 banks, airlines, and border control.",
      highlights: [
        {
          lead: "VeriFLY frontend leadership & mobile WebViews",
          detail:
            "Led the VeriFLY frontend team (task breakdown, PR reviews, onboarding) and served as core engineer across multiple VeriFLY products, building React/TypeScript embedded WebViews integrated with native iOS and Android hosts for passenger identity verification.",
        },
        {
          lead: "Enterprise admin & internal tools",
          detail:
            "Built core data-dense Angular interfaces for Daon's enterprise Administration Platform alongside custom React/TypeScript internal tools that streamlined recurring engineering and operations workflows.",
        },
      ],
      stack: ["React", "TypeScript", "Angular", "Mobile WebViews", "iOS/Android Bridge"],
    },
    {
      id: "ibs",
      company: "Intelligent Betting Software",
      role: "Frontend Engineer",
      period: "Feb 2019 – Dec 2020",
      location: "Belgrade",
      domain: "Real-Time Systems · Live Trading",
      context: "Real-time sportsbook and live trading platform provider.",
      highlights: [
        {
          lead: "Live betting platforms & service monitoring",
          detail:
            "Built two live sports-betting web platforms (contributing to the AngularJS-to-Angular migration) and a real-time trading back-office over WebSockets, plus a Vue.js service and crawler health-check dashboard that reduced time-to-detect degradations.",
        },
      ],
      stack: ["TypeScript", "Angular", "Vue.js", "WebSockets", "Real-Time UI"],
    },
  ] as ExperienceItem[],
  principles: [
    {
      id: "vertical",
      title: "Own the Whole Vertical",
      cue: "Zero handoff tax across stack boundaries",
      rejectedAlternative: "vs. Siloed Layer Ownership",
      summary:
        "One Senior engineer moving cleanly from database schemas, Go indexers, and AWS infrastructure to React 19 interfaces eliminates three layers of coordination lag.",
      practice:
        "At SEDA, I owned Mainnet Explorer end-to-end—Go KV-store Protobuf publishers, AWS SQS, PostgreSQL read models, Node/Prisma APIs, and the React frontend. At Docket, I architected the full 16-vertical platform across Temporal, RDS PostgreSQL 18, AWS ECS/KMS, OpenTofu, React 19, TanStack Start, and the standalone Amazon SP-API/Ads SDK.",
      leverage:
        "Teams ship faster with fewer dropped edges because nobody waits three sprints for another squad to expose a field or trace a query bottleneck.",
      proof: "Owned Go indexers → AWS SQS → Postgres → React UI end-to-end on explorer.seda.xyz.",
    },
    {
      id: "safety",
      title: "3-Stage Guardrails & Forced RLS",
      cue: "Push invariants into the database & execution gate",
      rejectedAlternative: "vs. Unguarded Autonomous Agents",
      summary:
        "LLMs never compute money or execute unverified live mutations. Typed exact-query grounding, a 3-stage deterministic guardrail pipeline, and forced PostgreSQL 18 Row-Level Security make unsafe reads and writes structurally impossible.",
      practice:
        "Enforced Amazon RDS PostgreSQL 18 forced RLS on every tenant table behind a single transaction boundary with an AWS Lambda Token Broker (AWS KMS + DynamoDB quota counters) and WebAuthn passkey-signed canonical-diff approvals in Docket; built deterministic Protobuf/Amino pre-sign diffs for $30M+ Cosmos multisig proposals at SEDA.",
      leverage:
        "Operators and engineers trust automation in high-stakes production because every write carries read-back receipts, 24-hour undo, and 7/30-day outcome scoring.",
      proof: "16 verticals · 56 specialist agents behind 3-stage guardrails, WebAuthn passkeys & S3 Object Lock.",
    },
    {
      id: "decoupled-pipelines",
      title: "Decoupled Event & Durable Workflows",
      cue: "Survive bursts, retries, and backfills cleanly",
      rejectedAlternative: "vs. Synchronous Chain / API Reads",
      summary:
        "Querying L1 RPCs or rate-limited APIs synchronously collapses under burst traffic. Durable Temporal workflows with transactional outbox delivery and Go Protobuf/SQS pipelines isolate ingestion spikes from user-facing latency.",
      practice:
        "Engineered Go KV-store publishers streaming Protobuf over AWS SQS into relational PostgreSQL read models at SEDA; extended NestJS with Apache Pulsar pub/sub streaming at Terraform Labs; ran Temporal workers on AWS ECS Fargate (ARM64) with idempotent Change Execution in Docket.",
      leverage:
        "Systems stay responsive under heavy mainnet traffic or third-party API throttling while keeping every state transition replayable.",
      proof: "SEDA Mainnet Explorer, Enterprise Hub Pulsar streams & Docket Temporal ECS workers.",
    },
    {
      id: "clarity",
      title: "Calm Clarity Under High Stakes",
      cue: "Legible code at 3 a.m. & calm operational UI",
      rejectedAlternative: "vs. Opaque Interfaces & Tribal Memory",
      summary:
        "Whether an operator is approving a $30M+ treasury transfer or an engineer is triaging a live chain incident, complexity should be absorbed by the architecture—never dumped onto the human.",
      practice:
        "Served as production first responder during live mainnet incidents at Terraform Labs, led the VeriFLY frontend team under Tier-1 aviation and banking compliance, and built Pulse voice-and-visual briefings with live evidence cards and a 3D Three.js Radiant Core.",
      leverage:
        "You get a steady Senior partner who writes human-reviewable code, respects design systems, and stabilizes production when stakes are highest.",
      proof: "Terraform Labs first responder, Daon VeriFLY lead & SEDA Design System monorepo.",
    },
  ] as PrincipleItem[],
  rampSteps: [
    {
      window: "Days 1–3",
      title: "Context & Architecture Audit",
      detail: "Audit architecture, establish a clean local workflow, and write a tight scope + risk plan.",
    },
    {
      window: "Week 1",
      title: "First Vertical Slice Live",
      detail: "Ship an end-to-end production slice—schema, API/workers, UI, and verification—to align on velocity.",
    },
    {
      window: "Weeks 2–4",
      title: "Hardened & Ownable",
      detail: "Harden production paths, close edge cases & OpenTelemetry observability gaps, and document invariants.",
    },
  ] as RampStepItem[],
  projects: [
    {
      id: "docket-console",
      name: "Docket",
      category: "AI Systems · 56-Agent Operations Platform",
      status: "Founder & Principal Architect · Active Product",
      period: "2026",
      tagline:
        "Multi-agent operations console for Amazon brands across 16 verticals—56 specialist AI agents on Claude / Amazon Bedrock with Pulse 3D briefings, Temporal workflows, and WebAuthn passkey-signed approvals.",
      architecture:
        "56 specialist AI agents on Claude via Amazon Bedrock (Direct IAM, zero payload logging) with typed exact-query grounding, Temporal on AWS ECS Fargate (ARM64) with transactional outbox, 3-stage deterministic guardrail pipeline, idempotent Change Executor with 24h undo & 7/30-day outcome scoring, RDS PostgreSQL 18 forced RLS (PgBouncer, Drizzle ORM), AWS Lambda Token Broker (KMS + DynamoDB), Better Auth + SimpleWebAuthn passkeys, S3 Object Lock via OpenTofu, React 19 + TanStack Start console & mobile PWA, oRPC + Zod APIs, Stripe billing, and standalone Amazon SP-API/Ads OpenAPI SDK with Apache Parquet archives.",
      impact: [
        "56 specialist AI agents across 16 operational verticals with Pulse voice-and-visual briefings & 3D Three.js Radiant Core",
        "3-stage deterministic guardrail pipeline + idempotent Change Executor with read-back receipts, 24h undo & 7/30-day outcome scoring",
        "Amazon RDS PostgreSQL 18 forced RLS, AWS KMS Token Broker, WebAuthn passkey-signed approvals & S3 Object Lock via OpenTofu",
      ],
      stack: [
        "TypeScript",
        "React 19",
        "TanStack Start",
        "Temporal",
        "PostgreSQL 18 RLS",
        "AWS ECS / KMS",
        "Claude / Bedrock",
        "WebAuthn",
        "oRPC / Zod",
        "OpenTofu",
        "Three.js",
        "Stripe",
      ],
      visuals: [
        {
          src: "/projects/docket-command.png",
          alt: "Docket Command Inbox showing multi-agent proposals, ACoS trend chart, and passkey approval bar",
          caption: "Command Inbox — multi-agent proposals with typed exact-query grounding, 3-stage guardrails, and passkey sign-off.",
          routeLabel: "docket · /command",
          lightUi: true,
        },
        {
          src: "/projects/docket-approval.png",
          alt: "Docket Edit and Approve modal with live impact simulator, guardrails, and 24-hour rollback window",
          caption: "Passkey Approval & Guardrail Gate — canonical-diff WebAuthn signing, brand rules, and 24-hour undo.",
          routeLabel: "docket · /approvals/sign",
          lightUi: true,
        },
        {
          src: "/projects/docket-dashboard.png",
          alt: "Docket Brand Performance Dashboard with SP-API and Ads API trends and Profit Bridge",
          caption: "Brand Overview — Amazon SP-API/Ads telemetry, Profit Bridge breakdown, and 7/30-day outcome scoring.",
          routeLabel: "docket · /overview",
          lightUi: true,
        },
      ],
      caseStudy: {
        problem:
          "Amazon brands manage 16 fragmented operational verticals across ads, pricing, inventory, and listing health, yet autonomous AI agents cannot safely mutate live marketplace state without deterministic guardrails, strict tenant isolation, and cryptographically signed human approvals.",
        decisions: [
          "Architected 56 specialist AI agents on Claude via Amazon Bedrock (Direct IAM, zero payload/invocation logging) with typed exact-query grounding, natural-language plays replayed over 90-day brand history, per-brand memory, and Pulse voice-and-visual briefings with a 3D Three.js Radiant Core.",
          "Enforced Amazon RDS PostgreSQL 18 forced Row-Level Security (PgBouncer, Drizzle ORM) on every tenant table behind a single transaction boundary, paired with an AWS Lambda Token Broker backed by AWS KMS encryption and DynamoDB quota counters.",
          "Built a Temporal workflow engine on AWS ECS Fargate (ARM64) with transactional outbox delivery, a 3-stage deterministic guardrail pipeline, an idempotent Change Executor with read-back receipts, 24-hour undo, 7/30-day outcome scoring, and SimpleWebAuthn passkey-signed approvals.",
        ],
        invariants: [
          {
            invariant: "Every tenant query runs inside one transaction setting tenant context under PostgreSQL 18 forced RLS; marketplace OAuth credentials stay sealed inside an AWS Lambda Token Broker encrypted via dedicated AWS KMS.",
            failureModeAvoided: "Cross-tenant data leaks from missed WHERE clauses, PgBouncer session bleed, or exposed refresh tokens in application workers.",
            tradeoff: "Strict PgBouncer transaction-pooling discipline in exchange for structural database and credential isolation.",
          },
          {
            invariant: "A 3-stage deterministic guardrail pipeline (policy gate, platform guardrails, brand strict rules) and WebAuthn passkey-signed canonical-diff approvals gate every Change Executor dispatch.",
            failureModeAvoided: "Unguarded AI mutations burning ad spend or corrupting live Amazon listings without verifiable receipts and rollback.",
            tradeoff: "Explicit passkey sign-off for sensitive mutations in exchange for zero unverified writes and guaranteed 24-hour undo.",
          },
          {
            invariant: "DynamoDB quota counters + Temporal transactional outbox on ARM64 ECS Fargate + S3 Object Lock audit anchors provisioned with OpenTofu.",
            failureModeAvoided: "SP-API/Ads rate-limit cascades, dual-write drift during worker restarts, and mutable audit trails.",
            tradeoff: "Higher upfront AWS & Temporal infrastructure discipline for immutable auditability and predictable throughput.",
          },
        ],
        flowNodes: [
          { label: "Amazon SP-API & Ads", sublabel: "OpenAPI SDK + Parquet" },
          { label: "56 Bedrock Agents", sublabel: "Direct IAM + Pulse 3D" },
          { label: "3-Stage Guardrails", sublabel: "Temporal ECS Outbox" },
          { label: "PostgreSQL 18 RLS", sublabel: "AWS KMS Token Broker" },
          { label: "Passkey Executor", sublabel: "24h Undo + Scoring" },
        ],
        outcomeHighlight:
          "56 specialist AI agents across 16 verticals, desktop console + mobile PWA (React 19, TanStack Start, oRPC + Zod), Stripe billing, and standalone Amazon OpenAPI SDK.",
      },
    },
    {
      id: "seda-explorer",
      name: "SEDA Explorer",
      category: "Web3 Infrastructure · Mainnet App",
      status: "Live on Mainnet",
      period: "2024 – 2026",
      tagline:
        "Mainnet block and oracle-program explorer for the $22M+ backed SEDA chain-agnostic L1 data network.",
      architecture:
        "Go KV-store event publishers streaming Protobuf payloads via AWS SQS into relational PostgreSQL read models, served through typed Node.js/Prisma APIs to a signal-driven React/TypeScript frontend.",
      impact: [
        "Primary engineer owning full-stack architecture from Go indexers to React UI",
        "Real-time search and inspection for blocks, oracle programs, and data requests",
        "Custom vesting-schedule visualizations backed by shared design system tokens",
      ],
      stack: [
        "Go",
        "Protobuf",
        "AWS SQS",
        "PostgreSQL",
        "Node.js",
        "Prisma",
        "React",
        "TypeScript",
      ],
      liveUrl: "https://explorer.seda.xyz",
      visuals: [
        {
          src: "/projects/seda-explorer.png",
          alt: "SEDA Mainnet Explorer live dashboard showing blocks, transactions, oracle programs, and staking metrics",
          caption: "Live Mainnet Explorer (explorer.seda.xyz) — real-time blocks, oracle programs, staking APR, and transaction feed powered by Go indexers.",
          routeLabel: "explorer.seda.xyz · Mainnet",
        },
      ],
      caseStudy: {
        problem:
          "A programmable L1 oracle chain produces high-frequency blocks, data requests, oracle programs, and vesting events that cannot be queried directly from chain RPCs at low latency for public users and validators.",
        decisions: [
          "Engineered Go KV-store event publishers emitting Protobuf payloads into AWS SQS to decouple chain ingestion from relational indexing.",
          "Modeled normalized PostgreSQL read models served via typed Node.js + Prisma APIs for sub-second search across blocks, transactions, and oracle requests.",
          "Architected a standalone, versioned React component library with accessible primitives and design tokens shared with SEDA Treasury.",
        ],
        invariants: [
          {
            invariant: "Chain ingestion decoupled from public reads via Go KV-store Protobuf publishers → AWS SQS → idempotent normalized PostgreSQL read models.",
            failureModeAvoided: "Mainnet block bursts, duplicate SQS deliveries, or historical backfills starving live explorer queries and validator RPC nodes.",
            tradeoff: "Eventual consistency across the SQS hop and extra pipeline plumbing for durable, sub-second SQL reads.",
          },
          {
            invariant: "Typed contracts end-to-end from Protobuf schemas through PostgreSQL read models into Prisma/Node.js APIs.",
            failureModeAvoided: "Silent schema drift across rapid Cosmos SDK module upgrades (group, staking, batching, vesting).",
            tradeoff: "Coordinated Go + TypeScript schema codegen releases to keep mainnet inspection accurate.",
          },
        ],
        flowNodes: [
          { label: "SEDA L1 Mainnet", sublabel: "Cosmos KV-Store Events" },
          { label: "Go Event Publisher", sublabel: "Protobuf Encoding" },
          { label: "AWS SQS Pipeline", sublabel: "Durable Ingestion" },
          { label: "PostgreSQL + Prisma", sublabel: "Typed Read Models" },
          { label: "Signal React UI", sublabel: "explorer.seda.xyz" },
        ],
        outcomeHighlight:
          "Owned full vertical end-to-end—Go indexers, SQL read models, typed APIs, Jest/Playwright coverage, and production mainnet explorer UI.",
      },
    },
    {
      id: "seda-treasury",
      name: "SEDA Treasury & Governance",
      category: "Web3 · On-Chain Multisig",
      status: "Production",
      period: "2024 – 2026",
      tagline:
        "Cosmos SDK Group Module governance and multisig treasury platform managing $30M+ across network organizations.",
      architecture:
        "Custom Protobuf and Amino message converters integrated with Keplr and CosmJS wallet signing, sharing a versioned React component library and accessible primitives across the SEDA ecosystem.",
      impact: [
        "$30M+ governed across founder, investor, security, and vesting organizations",
        "Hundreds of executed on-chain governance and treasury proposals",
        "Unified versioned component library shared with SEDA Explorer",
      ],
      stack: ["Cosmos SDK", "CosmJS", "Protobuf / Amino", "React", "TypeScript", "Design Systems"],
      artifactType: "treasury",
      caseStudy: {
        problem:
          "Managing $30M+ in protocol treasuries across founder, investor, security, and vesting groups via CLI multisig commands is error-prone and opaque for non-CLI signers.",
        decisions: [
          "Implemented custom Protobuf and Amino message converters wired cleanly into Keplr and CosmJS signing flows.",
          "Designed calm, human-verifiable proposal inspection diffs so signers verify exact amounts, recipients, and execution paths before signing.",
          "Extracted a standalone, versioned React component library consumed across both SEDA Treasury and SEDA Explorer.",
        ],
        invariants: [
          {
            invariant: "Deterministic Protobuf/Amino message conversion wired directly to Keplr/CosmJS signing with human-verifiable pre-sign diffs.",
            failureModeAvoided: "Blind-signing opaque CLI payloads or malformed serialization on $30M+ multisig treasury proposals.",
            tradeoff: "Maintaining custom converters across SDK upgrades rather than delegating treasury ops to brittle CLI scripts.",
          },
          {
            invariant: "On-chain Cosmos SDK Group Module threshold and execution policy enforcement with pre-broadcast message validation.",
            failureModeAvoided: "Unilateral treasury transfers, malformed multi-message proposals, or failed execution windows across founder and security orgs.",
            tradeoff: "Multi-party signing latency and explicit policy versioning in exchange for auditable on-chain quorum guarantees.",
          },
        ],
        flowNodes: [
          { label: "Org Signers (Keplr)", sublabel: "Multisig Approvals" },
          { label: "Protobuf / Amino", sublabel: "Typed Converters" },
          { label: "Cosmos Group Module", sublabel: "On-Chain Threshold" },
          { label: "SEDA Mainnet State", sublabel: "$30M+ Treasury" },
        ],
        outcomeHighlight:
          "$30M+ governed safely across founder, investor, security, and vesting orgs with hundreds of executed proposals.",
      },
    },
    {
      id: "enterprise-dao",
      name: "Enterprise DAO, DAOv2 & Hub",
      category: "Web3 · Cross-Chain Governance",
      status: "Production",
      period: "2022 – 2024",
      tagline:
        "No-code DAO creation, cross-chain treasury management, and real-time analytics suite built at Terraform Labs.",
      architecture:
        "CosmWasm smart-contract integrations paired with NestJS middleware and Apache Pulsar pub/sub event streaming powering real-time token, NFT, and wallet analytics.",
      impact: [
        "300+ live DAOs and $10M+ peak TVL on Terra mainnet",
        "Co-led DAOv2 rebuild adding cross-chain treasury and one-click staking",
        "Real-time analytics streaming via Apache Pulsar and NestJS",
      ],
      stack: ["TypeScript", "React", "NestJS", "Apache Pulsar", "CosmWasm", "CosmJS"],
      artifactType: "dao",
      caseStudy: {
        problem:
          "Launching and governing on-chain DAOs required custom smart-contract deployments and fragmented tools, while live token, NFT, and wallet analytics lagged behind chain activity.",
        decisions: [
          "Architected guided no-code DAO creation and treasury workflows over CosmWasm contracts, then co-led the ground-up DAOv2 cross-chain rebuild.",
          "Built Enterprise Hub's client-side architecture from inception and extended NestJS middleware with Apache Pulsar pub/sub streaming.",
          "Served as full-stack first responder debugging live smart-contract state, chain queries, middleware, and client edge cases.",
        ],
        invariants: [
          {
            invariant: "Real-time token, NFT, and wallet analytics decoupled onto Apache Pulsar pub/sub streams feeding NestJS aggregation middleware.",
            failureModeAvoided: "Polling CosmWasm contract state per user request and stalling live dashboards across 300+ DAOs.",
            tradeoff: "Operating a streaming broker layer and consumer recovery paths instead of naive request-response caching.",
          },
          {
            invariant: "Schema-validated CosmWasm proposal templates paired with pre-sign payload checks across chain state, middleware, and UI.",
            failureModeAvoided: "Misconfigured governance or cross-chain treasury proposals locking DAO funds during live operational windows.",
            tradeoff: "Opinionated creation guardrails over arbitrary raw contract execution for standard operators.",
          },
        ],
        flowNodes: [
          { label: "CosmWasm Contracts", sublabel: "DAO & Treasury Logic" },
          { label: "Apache Pulsar", sublabel: "Pub/Sub Streaming" },
          { label: "NestJS Middleware", sublabel: "Aggregation Layer" },
          { label: "Enterprise DAO / Hub", sublabel: "300+ Live DAOs" },
        ],
        outcomeHighlight:
          "300+ live DAOs shipped supporting $10M+ peak TVL plus real-time cross-chain governance.",
      },
    },
    {
      id: "verifly",
      name: "VeriFLY Identity WebViews",
      category: "Enterprise · Biometric Identity",
      status: "Global Production",
      period: "2020 – 2022",
      tagline:
        "Embedded mobile identity verification workflows powering Tier-1 banks, international airlines, and border control at Daon.",
      architecture:
        "React/TypeScript embedded WebViews synchronized with native iOS and Android host bridges, paired with data-dense enterprise Angular administration platforms.",
      impact: [
        "Led VeriFLY frontend team across task breakdown, PR reviews, and onboarding",
        "High-reliability passenger identity flows under strict enterprise compliance",
        "Enterprise Angular admin interfaces and internal React tooling",
      ],
      stack: ["React", "TypeScript", "Angular", "iOS / Android WebViews", "Enterprise Identity"],
      artifactType: "verifly",
      caseStudy: {
        problem:
          "International airlines and Tier-1 banks needed reliable biometric identity verification inside native mobile apps without waiting on app-store release cycles for every compliance change.",
        decisions: [
          "Engineered React/TypeScript embedded WebViews synchronized with native iOS and Android host bridges for resilient passenger flows.",
          "Led the VeriFLY frontend team across sprint scoping, PR reviews, and onboarding under strict enterprise compliance.",
          "Built Angular enterprise administration consoles and internal React tooling that streamlined recurring workflows.",
        ],
        invariants: [
          {
            invariant: "Explicit, versioned JS-to-Native handshake contract synchronizing React/TypeScript WebViews with iOS and Android biometric host SDKs.",
            failureModeAvoided: "Silent bridge desyncs, dropped biometric callbacks, or stuck passenger verification states across fragmented OS versions.",
            tradeoff: "Strict bridge contract verification across native releases in exchange for shipping compliance UI without App Store review delays.",
          },
        ],
        flowNodes: [
          { label: "iOS / Android Host", sublabel: "Native Biometric SDK" },
          { label: "JS Bridge Layer", sublabel: "Sync Handshake" },
          { label: "React WebViews", sublabel: "VeriFLY Flows" },
          { label: "Daon Admin Platform", sublabel: "Enterprise Compliance" },
        ],
        outcomeHighlight:
          "Global production passenger verification for international airlines and Tier-1 financial institutions.",
      },
    },
  ] as ProjectItem[],
  technologies: [
    {
      id: "languages-frontend",
      title: "Languages & Frontend",
      description:
        "Strongly typed product surfaces, design system monorepos, PWA consoles, and WebGL/motion engineering.",
      items: [
        "TypeScript",
        "Go",
        "Python",
        "SQL",
        "JavaScript",
        "React 19",
        "Next.js",
        "TanStack Start / Router / Query / Table / Form / Virtual",
        "Tailwind CSS v4",
        "Base UI",
        "Three.js / WebGL",
        "GSAP",
        "Recharts",
        "Angular",
        "Vue.js",
        "PWA",
        "Vite",
      ],
    },
    {
      id: "ai-agents-rag",
      title: "AI Agents, RAG & Observability",
      description:
        "Multi-agent orchestration, typed tool calling, vector/hybrid retrieval, policy guardrails, voice/generative UI, and LLM observability.",
      items: [
        "OpenAI Agents SDK",
        "Anthropic Agent SDK",
        "Claude / Amazon Bedrock (Direct IAM)",
        "OpenAI API",
        "Google Gemini",
        "LangChain",
        "LangGraph",
        "Vercel AI SDK",
        "LlamaIndex",
        "Mastra",
        "Pydantic (AI Agents)",
        "MCP (Model Context Protocol)",
        "Structured Outputs (Zod & Pydantic)",
        "RAG / pgvector / Pinecone / Qdrant",
        "Hybrid Search (BM25 + Vector) & Reranking",
        "LangFuse / LangSmith",
        "LLM Evals & Guardrails / HITL",
        "OpenTelemetry (OTel)",
        "Voice & Generative UI / LiveKit / E2B / Firecrawl",
      ],
    },
    {
      id: "workflows-backend-web3",
      title: "Workflows, Backend & Web3",
      description:
        "Durable execution engines, typed RPC/GraphQL APIs, event streaming, and Cosmos L1 protocol tooling.",
      items: [
        "Temporal (Durable Workflows & Outbox)",
        "Inngest",
        "Trigger.dev",
        "LiteLLM",
        "OpenRouter",
        "Redis",
        "Node.js",
        "NestJS",
        "oRPC",
        "Zod",
        "GraphQL",
        "OpenAPI Codegen",
        "WebSockets",
        "Server-Sent Events (SSE)",
        "Apache Pulsar",
        "Protobuf / Amino",
        "Cosmos SDK",
        "CosmWasm",
        "CosmJS",
      ],
    },
    {
      id: "data-cloud-security",
      title: "Data, Cloud, Security & Tooling",
      description:
        "Multi-tenant RDS isolation, AWS KMS & IaC infrastructure, passkey authentication, billing, and verification suites.",
      items: [
        "PostgreSQL 18 (Forced RLS, PgBouncer, Drizzle ORM, Prisma)",
        "Amazon DynamoDB",
        "Apache Parquet",
        "AWS (ECS Fargate, RDS, Lambda, KMS, SQS, EventBridge, S3 Object Lock, CloudFront, WAFv2, SES, CloudWatch, GuardDuty, Inspector, Route 53, ADOT)",
        "OpenTofu",
        "Docker",
        "Cloudflare Workers",
        "Vercel",
        "Better Auth",
        "WebAuthn / Passkeys (SimpleWebAuthn)",
        "Stripe Billing",
        "Turborepo / pnpm / Nx / Biome",
        "Vitest / Jest / Playwright / fast-check",
      ],
    },
  ] as TechGroup[],
  faqs: [
    {
      question: "Who is Nikola Ćehić?",
      answer:
        "Nikola Ćehić is a Senior Fullstack & Product Engineer based in Belgrade, Serbia (CET) with 8+ years of production experience across multi-agent AI platforms (Docket — 56 specialist AI agents across 16 verticals), L1 blockchain explorers and Go indexers (SEDA — $22M+ backed, explorer.seda.xyz), 300+ live DAOs (Terraform Labs — $10M+ peak TVL), JobCloud (TX Services), and Tier-1 biometric identity (Daon / VeriFLY).",
    },
    {
      question: "What production systems has Nikola Ćehić built?",
      answer:
        "Nikola architected Docket (a 16-vertical, 56-agent AI operations console on Claude / Amazon Bedrock Direct IAM, Pulse 3D Three.js briefings, Temporal on AWS ECS Fargate, 3-stage deterministic guardrails, PostgreSQL 18 forced RLS, AWS KMS Token Broker, and WebAuthn passkeys), owned SEDA Mainnet Explorer end-to-end across Go/Protobuf/SQS indexers, PostgreSQL, Prisma, and React, delivered SEDA Treasury ($30M+ Cosmos SDK Group Module multisig), shipped Enterprise DAO & DAOv2 (300+ DAOs), and led VeriFLY embedded mobile identity WebViews at Daon.",
    },
    {
      question: "What is Nikola Ćehić's core technology stack?",
      answer:
        "TypeScript, Go, Python (Pydantic AI agents), SQL, React 19, Next.js, TanStack Start, Tailwind CSS v4, Three.js, GSAP, Node.js, NestJS, oRPC, Zod, GraphQL, PostgreSQL 18 (Forced RLS, PgBouncer, Drizzle, Prisma), Temporal, Inngest, OpenAI Agents SDK, Anthropic Agent SDK, LangChain, LangGraph, Vercel AI SDK, LlamaIndex, Mastra, MCP, RAG (pgvector, Pinecone, Qdrant), LangFuse, OpenTelemetry, AWS (ECS Fargate, RDS, Lambda, KMS, SQS, S3 Object Lock), OpenTofu, Better Auth, WebAuthn passkeys, Stripe, and Cosmos SDK / CosmWasm.",
    },
    {
      question: "Is Nikola Ćehić available for Senior engineering roles?",
      answer:
        "Yes — Nikola is immediately available (0-day notice) for full-time remote Senior Fullstack, Staff, Founding, or Applied AI Product Engineer roles, or focused 4–8 week B2B product and architecture builds. Based in Belgrade (CET), working seamlessly across EU, UK, US (EST–PST), and APAC timezones. Contact directly at nikola95cehic@gmail.com or book a 15-minute intro at https://www.nikolacehic.xyz/#act-contact.",
    },
  ] as FaqItem[],
} as const;
