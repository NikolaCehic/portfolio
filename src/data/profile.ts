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
  rejectedAlternative: string;
  summary: string;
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

export const PROFILE = {
  name: "Nikola Ćehić",
  shortName: "N. Ćehić",
  role: "Senior Fullstack & Product Engineer",
  subRole: "AI Systems · Distributed Apps · Web3 Infrastructure",
  location: "Belgrade, Serbia (CET) · Remote Worldwide",
  availability: "Immediate start · Full-time remote (Senior Fullstack / Product Engineer) or focused B2B builds",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "",
  trustedCompanies: [
    { name: "Docket", detail: "Founder · AI Systems" },
    { name: "SEDA", detail: "Mainnet Explorer & Go Indexers" },
    { name: "Terraform Labs", detail: "300+ DAOs · $10M+ TVL" },
    { name: "TX Services", detail: "JobCloud · CH" },
    { name: "Daon / VeriFLY", detail: "Tier-1 Biometric ID" },
  ],
  email: "nikola95cehic@gmail.com",
  linkedin: "https://www.linkedin.com/in/nikolacehic/",
  github: "https://github.com/NikolaCehic",
  cvPath: "/Nikola_Cehic_CV.pdf",
  heroLead:
    "Full-vertical Senior engineer building AI workflows, Go/Postgres backends, and React interfaces across L1 protocols, identity, and live trading.",
  summary: {
    headline:
      "Production systems built for clarity, correctness, and real-world scale.",
    paragraphs: [
      "I own features across the full vertical—from PostgreSQL isolation boundaries, Go event indexers, and durable Temporal workflows to calm, legible React interfaces that stay fast under live traffic.",
      "Across autonomous AI systems, mainnet L1 infrastructure, and regulated banking and aviation platforms, my default is explicit invariants, reproducible local stacks, and clean handoffs teams can own.",
    ],
    audiences: [
      {
        eyebrow: "Full-Time · Remote",
        label: "Senior Fullstack / Product Engineer",
        note: "High-ownership IC carrying architecture end-to-end across TypeScript, Go, Postgres, AI workflows, and React from week one.",
        proofLine: "Belgrade (CET) · EU, UK & US-East overlap · Immediate start",
        cta: "Inspect Timeline",
      },
      {
        eyebrow: "Focused B2B · 4–8 Weeks",
        label: "0 → 1 Product Build or Architecture",
        note: "Shipping a production v1, architecting a deterministic AI workflow stack, or stabilizing a high-stakes distributed backend.",
        proofLine: "Fixed milestones · Reproducible local stack · Clean team handoff",
        cta: "Book 15-Min Intro",
      },
    ],
  },
  metrics: [
    {
      value: "8+",
      label: "Years in Production",
      detail: "AI workflows, L1 indexers, biometric identity, and live trading",
    },
    {
      value: "$30M+",
      label: "On-Chain Treasury",
      detail: "Governed via Cosmos SDK Group Module multisig workflows",
    },
    {
      value: "300+",
      label: "Live DAOs Shipped",
      detail: "Supporting $10M+ peak TVL across Enterprise DAO & DAOv2",
    },
    {
      value: "15",
      label: "AI Agent Verticals",
      detail: "Docket autonomous ops behind Postgres 18 RLS & WebAuthn passkeys",
    },
  ] as MetricItem[],
  experience: [
    {
      id: "docket",
      company: "Docket",
      role: "Founder & Principal Architect",
      period: "Apr 2026 – Present",
      location: "Remote",
      domain: "AI Systems · Multi-Agent B2B SaaS",
      context:
        "Autonomous multi-agent operations platform for Amazon brands—15 operational verticals where AI agents draft fixes around the clock, and nothing reaches Amazon without a cryptographically signed human approval.",
      highlights: [
        {
          lead: "Durable multi-agent engine & deterministic AI Audit",
          detail:
            "Architected a Temporal workflow engine on AWS ECS with an outbox puller, quota-brokered rate limiting, integer-micro currency math, and a 372-rule AI Audit with 90-day historical replay—code computes every number while Amazon Bedrock & Anthropic handle explanations and drafts.",
        },
        {
          lead: "Hard multi-tenant isolation & passkey-signed approvals",
          detail:
            "Enforced PostgreSQL 18 forced Row-Level Security on every tenant table behind a single withBrand transaction boundary, paired with an AWS Lambda Token Broker, custom WebAuthn passkey signing fork (@docket/signing), and deterministic one-click undo.",
        },
        {
          lead: "6-repo, 30-package platform & standalone Amazon SDK",
          detail:
            "Delivered the React 19 web console, Mobile PWA with Pulse voice briefings, shared @docket/ui design system, TanStack Start + Three.js marketing site with Stripe Checkout, standalone OpenAPI-generated Amazon SP-API/Ads SDK, and a one-command synthetic local cloud.",
        },
      ],
      stack: [
        "TypeScript",
        "React 19",
        "Temporal",
        "PostgreSQL 18 RLS",
        "AWS ECS & Lambda",
        "Bedrock / Anthropic",
        "WebAuthn",
        "OpenTofu",
      ],
    },
    {
      id: "seda",
      company: "SEDA",
      role: "Senior Fullstack Engineer",
      period: "Apr 2024 – Apr 2026",
      location: "Remote",
      domain: "Web3 · L1 Data Infrastructure",
      context:
        "Chain-agnostic L1 programmable oracle network and verifiable data layer powering live mainnet data requests, staking, and oracle programs.",
      highlights: [
        {
          lead: "SEDA Explorer (mainnet production)",
          detail:
            "Owned the network block explorer end-to-end across React, TypeScript, signal-based state, Node.js, Prisma, and PostgreSQL—delivering live inspection for blocks, transactions, oracle programs, data requests, and vesting schedules.",
        },
        {
          lead: "Go indexers & event pipelines",
          detail:
            "Built Go KV-store event publishers with Protobuf encoding and AWS SQS queues indexing Cosmos SDK group, staking, batching, and vesting modules into relational PostgreSQL read models and typed public APIs.",
        },
        {
          lead: "On-chain treasury & Design System monorepo",
          detail:
            "Delivered Cosmos SDK Group Module multisig treasury workflows managing $30M+ across founder, investor, and security orgs, plus a versioned React component library consumed across both SEDA Explorer and Treasury.",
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
        "Protobuf",
      ],
    },
    {
      id: "terraform-labs",
      company: "Terraform Labs",
      role: "Senior Fullstack Engineer",
      period: "Dec 2022 – Apr 2024",
      location: "Remote",
      domain: "Web3 · Governance & Real-Time Data",
      context:
        "Core engineering team behind the Terra L1 blockchain and Enterprise DAO governance suite.",
      highlights: [
        {
          lead: "Enterprise DAO & DAOv2",
          detail:
            "Led frontend architecture and full-stack delivery supporting 300+ DAOs and $10M+ peak TVL (guided creation, treasury workflows, CosmWasm integrations), then co-led the ground-up DAOv2 rebuild with cross-chain treasury and one-click staking.",
        },
        {
          lead: "Enterprise Hub & event streaming",
          detail:
            "Built Enterprise Hub's client architecture from inception and extended TypeScript/NestJS middleware with Apache Pulsar pub/sub streaming for real-time token, NFT, and wallet analytics.",
        },
        {
          lead: "Production first responder",
          detail:
            "Debugged live production incidents across smart-contract state, chain queries, NestJS middleware, and client state to ship hotfixes during critical operational windows.",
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
          lead: "Modular monorepo & GraphQL middleware",
          detail:
            "Refactored the NestJS and GraphQL middleware layer to clarify service boundaries and reduce over-fetching, migrated monolithic Angular modules into a shared Nx monorepo with reusable design-system libraries, and overhauled Jest test coverage.",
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
        "Global biometric authentication and identity platform powering Tier-1 banks, airlines, and border control.",
      highlights: [
        {
          lead: "VeriFLY frontend leadership & mobile WebViews",
          detail:
            "Led the VeriFLY frontend team (task breakdown, PR reviews, onboarding) and engineered React/TypeScript embedded WebViews integrated with native iOS and Android hosts for passenger identity verification.",
        },
        {
          lead: "Enterprise administration platform",
          detail:
            "Built data-dense Angular interfaces for Daon's enterprise Administration Platform alongside React/TypeScript internal tools that streamlined recurring engineering and operations workflows.",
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
          lead: "Live trading platforms & service monitoring",
          detail:
            "Built two live sports-betting web platforms (contributing to the AngularJS-to-Angular migration) and a real-time trading back-office over WebSockets, plus a Vue.js service and crawler health-check dashboard that cut time-to-detect degradations.",
        },
      ],
      stack: ["TypeScript", "Angular", "Vue.js", "WebSockets", "Real-Time UI"],
    },
  ] as ExperienceItem[],
  principles: [
    {
      id: "determinism",
      title: "Deterministic Code + LLM Drafts",
      rejectedAlternative: "vs. Unguarded Autonomous Agents",
      summary:
        "LLMs never compute money or mutate live external state. Integer-micro math and 372 deterministic rules compute every figure; models only draft explanations behind WebAuthn passkey approval and Temporal replay gates.",
      proof: "Enforced across 15 operational verticals in Docket with deterministic 24h rollback.",
    },
    {
      id: "rls-isolation",
      title: "Forced Postgres RLS in One Tx",
      rejectedAlternative: "vs. App-Layer WHERE Clauses",
      summary:
        "Relying on developer discipline in every ORM query eventually leaks tenant data. Enforcing PostgreSQL 18 forced Row-Level Security inside a single transaction wrapper makes cross-tenant reads structurally impossible.",
      proof: "withBrand transaction boundary + AWS Lambda Token Broker isolating every tenant credential.",
    },
    {
      id: "decoupled-pipelines",
      title: "Decoupled Event Indexers",
      rejectedAlternative: "vs. Synchronous Chain / API Reads",
      summary:
        "Querying L1 RPCs or rate-limited APIs directly collapses under burst traffic and backfills. Go Protobuf publishers feeding AWS SQS and normalized Postgres read models isolate ingestion spikes from public read latency.",
      proof: "Owned Go indexers → SQS → Postgres → React UI end-to-end on explorer.seda.xyz.",
    },
    {
      id: "synthetic-cloud",
      title: "One-Command Synthetic Cloud",
      rejectedAlternative: "vs. Shared Flaky Staging Envs",
      summary:
        "Distributed race conditions hide until production if local dev mocks everything away. Booting Postgres 18, PgBouncer, Temporal, fake SP-API/Ads, and a mock LLM server locally in one command makes E2E verification fast.",
      proof: "Single-command Docket local stack: Postgres 18, PgBouncer, Temporal, fake SP-API/Ads & mock LLM for deterministic E2E.",
    },
  ] as PrincipleItem[],
  rampSteps: [
    {
      window: "Days 1–3",
      title: "Context & Local Stack",
      detail: "Audit architecture, lock a reproducible local setup, and write a tight scope + risk plan.",
    },
    {
      window: "Week 1",
      title: "First Vertical Slice Live",
      detail: "Ship an end-to-end production slice—schema, API/workers, UI, and tests—to align on velocity and code bar.",
    },
    {
      window: "Weeks 2–4",
      title: "Hardened & Ownable",
      detail: "Harden production paths, close edge cases & observability gaps, and document invariants for team ownership.",
    },
  ] as RampStepItem[],
  projects: [
    {
      id: "docket-console",
      name: "Docket",
      category: "AI Systems · Multi-Agent Operations",
      status: "Principal Architect · Active Build",
      period: "2026",
      tagline:
        "Autonomous multi-agent operations console for Amazon brands across 15 verticals—nothing reaches Amazon without passkey sign-off.",
      architecture:
        "6-repo, 30-package boundary-enforced TypeScript monorepo: Temporal on AWS ECS, PostgreSQL 18 forced RLS behind one transaction boundary, AWS Lambda Token Broker, custom WebAuthn passkey fork, Bedrock/Anthropic reasoning, standalone Amazon SP-API/Ads SDK, and a Three.js Radiant Core web experience.",
      impact: [
        "15 operational verticals & 372-rule deterministic AI Audit with 90-day historical replay",
        "Forced PostgreSQL 18 RLS, AWS Token Broker & WebAuthn passkey-signed approvals with one-click undo",
        "Web Console, Mobile PWA with Pulse voice briefings, standalone Amazon SDK & one-command synthetic local cloud",
      ],
      stack: [
        "TypeScript",
        "React 19",
        "Temporal",
        "PostgreSQL 18 RLS",
        "AWS ECS / Lambda",
        "Bedrock / Anthropic",
        "WebAuthn",
        "Three.js",
        "Stripe",
      ],
      visuals: [
        {
          src: "/projects/docket-command.png",
          alt: "Docket Command Inbox showing multi-agent proposals, ACoS trend chart, and passkey approval bar",
          caption: "Command Inbox — 12 queued multi-agent proposals with deterministic impact math and explicit human sign-off.",
          routeLabel: "docket (private preview) · /command",
          lightUi: true,
        },
        {
          src: "/projects/docket-approval.png",
          alt: "Docket Edit and Approve modal with live impact simulator, guardrails, and 24-hour rollback window",
          caption: "Passkey Approval & Guardrail Gate — live Impact Simulator (+$203/wk), policy rules, Brand Memory, and 24h undo.",
          routeLabel: "docket (private preview) · /approvals/sign",
          lightUi: true,
        },
        {
          src: "/projects/docket-dashboard.png",
          alt: "Docket Brand Performance Dashboard with SP-API and Ads API trends and Profit Bridge",
          caption: "Brand Overview — SP-API/Ads telemetry, Profit Bridge breakdown, and autonomous agent drafts.",
          routeLabel: "docket (private preview) · /overview",
          lightUi: true,
        },
      ],
      caseStudy: {
        problem:
          "Amazon brand operators drown in 15+ fragmented operational workflows (PPC, inventory, listing suppression, reimbursements), yet autonomous AI tools are too risky to execute live mutations without hard deterministic math and cryptographic human sign-off.",
        decisions: [
          "Split deterministic computation from LLM reasoning: TypeScript + integer-micro currency math compute every dollar and rule, while Bedrock/Anthropic draft human-readable explanations and action proposals.",
          "Enforced PostgreSQL 18 forced Row-Level Security behind a single withBrand transaction boundary so cross-tenant leaks are structurally impossible.",
          "Built a custom WebAuthn passkey signing fork (@docket/signing) and Temporal replay gates so every outbound Amazon mutation is cryptographically approved and deterministically reversible.",
        ],
        invariants: [
          {
            invariant: "All tenant queries execute inside one withBrand transaction setting SET LOCAL tenant context under PostgreSQL 18 forced RLS; OAuth tokens stay inside an AWS Lambda Token Broker.",
            failureModeAvoided: "Silent cross-tenant data leaks from missed WHERE clauses, PgBouncer session bleed, or exposed refresh tokens in app workers.",
            tradeoff: "Stricter PgBouncer transaction-pooling discipline in exchange for structural isolation.",
          },
          {
            invariant: "Zero LLM arithmetic or unguarded API writes—integer-micro math + 372 audit rules calculate impact behind @docket/signing WebAuthn passkeys and Temporal replay gates.",
            failureModeAvoided: "Hallucinated bid/pricing mutations burning ad spend or corrupting live Amazon listings without rollback.",
            tradeoff: "Explicit human approval latency and passkey enrollment friction in exchange for zero unverified live mutations.",
          },
          {
            invariant: "Quota-brokered rate limiting + transactional outbox puller on Temporal ECS workers, verified against a one-command synthetic local cloud.",
            failureModeAvoided: "SP-API/Ads throttling cascades and dual-write drift between Postgres commits and external API dispatch during worker crashes.",
            tradeoff: "Upfront investment maintaining synthetic API/LLM fixtures to guarantee deterministic local E2E runs.",
          },
        ],
        flowNodes: [
          { label: "Amazon SP-API & Ads", sublabel: "Quota-Brokered Sync" },
          { label: "Temporal ECS Engine", sublabel: "372-Rule Audit + Replay" },
          { label: "Bedrock / Anthropic", sublabel: "Drafted Proposals" },
          { label: "PostgreSQL 18 RLS", sublabel: "withBrand Isolation" },
          { label: "WebAuthn Passkey Gate", sublabel: "Signed Approve / Undo" },
        ],
        outcomeHighlight:
          "15 verticals, 6-repo / 30-package monorepo, one-command synthetic local cloud for full-flow E2E verification.",
      },
    },
    {
      id: "seda-explorer",
      name: "SEDA Explorer",
      category: "Web3 Infrastructure · Mainnet App",
      status: "Live on Mainnet",
      period: "2024 – 2026",
      tagline:
        "Mainnet block and oracle-program explorer for the SEDA chain-agnostic L1 data network.",
      architecture:
        "Go KV-store event publishers streaming Protobuf payloads via AWS SQS into relational PostgreSQL read models, served through typed Node.js/Prisma APIs to a signal-driven React/TypeScript frontend.",
      impact: [
        "Primary engineer owning full-stack architecture from Go indexers to UI",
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
          "Built a signal-driven React/TypeScript frontend sharing versioned design-system tokens with SEDA Treasury.",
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
          "Owned full vertical end-to-end—Go indexers, SQL read models, APIs, and production mainnet explorer UI.",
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
        "$30M+ managed across founder, investor, security, and vesting groups",
        "Hundreds of executed on-chain governance and treasury proposals",
        "Unified versioned component library shared with SEDA Explorer",
      ],
      stack: ["Cosmos SDK", "CosmJS", "Protobuf/Amino", "React", "TypeScript", "Design Systems"],
      artifactType: "treasury",
      caseStudy: {
        problem:
          "Managing $30M+ in protocol treasuries across founder, investor, and security groups via CLI multisig commands is error-prone and opaque for non-CLI signers.",
        decisions: [
          "Implemented custom Protobuf and Amino message converters wired cleanly into Keplr and CosmJS signing flows.",
          "Designed calm, human-verifiable proposal inspection diffs so signers verify exact amounts, recipients, and execution paths before signing.",
          "Extracted a versioned React component library consumed across both SEDA Treasury and SEDA Explorer.",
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
          "$30M+ governed safely across founder, investor, and security orgs with hundreds of executed proposals.",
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
          "Launching and governing on-chain DAOs required custom smart-contract deployments and fragmented tools, while live token/NFT/wallet analytics lagged behind chain activity.",
        decisions: [
          "Architected guided no-code DAO creation and treasury workflows over CosmWasm contracts, then co-led the DAOv2 cross-chain rebuild.",
          "Extended NestJS middleware with Apache Pulsar pub/sub streaming for real-time analytics across Enterprise Hub.",
          "Operated as a production first responder debugging live contract-state, middleware, and client edge cases.",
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
        "Embedded mobile identity verification workflows powering international airlines and Tier-1 financial institutions at Daon.",
      architecture:
        "React/TypeScript embedded WebViews synchronized with native iOS and Android host bridges, paired with data-dense enterprise Angular administration platforms.",
      impact: [
        "Led frontend team across planning, architecture reviews, and onboarding",
        "High-reliability passenger identity flows under strict enterprise compliance",
        "Internal React tooling streamlining operations and release cycles",
      ],
      stack: ["React", "TypeScript", "Angular", "iOS/Android WebViews", "Enterprise Identity"],
      artifactType: "verifly",
      caseStudy: {
        problem:
          "International airlines and Tier-1 banks needed reliable biometric identity verification inside native mobile apps without waiting on app-store release cycles for every compliance change.",
        decisions: [
          "Engineered React/TypeScript embedded WebViews synchronized with native iOS and Android host bridges for resilient passenger flows.",
          "Led the VeriFLY frontend team across sprint scoping, PR reviews, and onboarding under strict enterprise compliance.",
          "Built Angular enterprise administration consoles and internal React tooling that shortened release cycles.",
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
      id: "languages",
      title: "Languages & Core Runtime",
      description: "Strongly typed systems across browser, server, and event pipelines.",
      items: ["TypeScript", "Go", "SQL", "JavaScript", "Node.js", "NestJS"],
    },
    {
      id: "frontend",
      title: "Frontend, Motion & Design Systems",
      description: "Signal-driven interfaces, accessible component monorepos, and GPU-accelerated visuals.",
      items: [
        "React",
        "Next.js",
        "Three.js / WebGL",
        "GSAP",
        "Angular",
        "Vue.js",
        "Design Systems",
        "PWA / Mobile WebViews",
      ],
    },
    {
      id: "ai-distributed",
      title: "AI, Distributed Systems & Web3",
      description: "Durable execution, compliant AI agents, real-time messaging, and L1 protocol tooling.",
      items: [
        "Temporal",
        "Anthropic / Amazon Bedrock",
        "Prompt Evaluations",
        "Cosmos SDK",
        "CosmWasm & CosmJS",
        "Protobuf / Amino",
        "Apache Pulsar",
        "WebSockets",
      ],
    },
    {
      id: "data-cloud",
      title: "Data, Security & Verification",
      description: "Tenant-isolated storage, cloud deployment, and deterministic end-to-end testing.",
      items: [
        "PostgreSQL (RLS)",
        "Prisma & Drizzle",
        "AWS (ECS, Lambda, SQS)",
        "Cloudflare Workers",
        "WebAuthn / Passkeys",
        "GraphQL",
        "Docker",
        "Turborepo & Nx",
        "Playwright / Vitest / Jest",
      ],
    },
  ] as TechGroup[],
} as const;
