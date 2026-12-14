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
  summary: string;
  proof: string;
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
  availability: "Open to senior engineering roles & select advisory/client builds",
  email: "nikola95cehic@gmail.com",
  linkedin: "https://www.linkedin.com/in/nikola-cehic-60a50914a/",
  github: "https://github.com/NikolaCehic",
  cvPath: "/Nikola_Cehic_CV.pdf",
  heroLead:
    "Eight years shipping production software across autonomous AI workflows, L1 blockchain infrastructure, enterprise biometric identity, and real-time trading platforms.",
  summary: {
    headline:
      "Production systems built for clarity, correctness, and real-world scale.",
    paragraphs: [
      "I work across the full vertical—from PostgreSQL isolation boundaries, Go event indexers, and durable Temporal workflows to versioned React design systems and low-latency interfaces.",
      "Whether partnering with venture-backed Web3 and AI founders or regulated enterprise teams in banking, aviation, and recruitment, I focus on architectures that survive real traffic, strict audits, and rapid product iteration.",
    ],
    audiences: [
      {
        label: "Engineering Teams & Hiring Managers",
        note: "End-to-end ownership across TypeScript, Go, React, and cloud infrastructure—ready to lead high-leverage product surfaces from day one.",
      },
      {
        label: "Founders & Product Clients",
        note: "Zero-to-one execution across both frontier AI/Web3 protocols and conventional B2B SaaS, fintech, or enterprise web applications.",
      },
    ],
  },
  metrics: [
    {
      value: "8+",
      label: "Years in Production",
      detail: "AI agents, L1 protocols, fintech, and Tier-1 enterprise",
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
      value: "$22M+",
      label: "Backed L1 Core",
      detail: "Primary fullstack engineer on SEDA mainnet explorer & Go indexers",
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
        "$22M+ backed programmable oracle network and chain-agnostic L1 data layer (Coinbase Ventures, CoinFund, Hack VC).",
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
      id: "ownership",
      title: "Vertical System Ownership",
      summary:
        "I rarely stop at the API boundary. Understanding the database transaction, message queue, and browser rendering pipeline together prevents the handoff bugs that slow teams down.",
      proof: "Owned Go indexers, Postgres read models, APIs, and React UI end-to-end on SEDA Explorer and Docket.",
    },
    {
      id: "determinism",
      title: "Determinism & Guardrails Before Scale",
      summary:
        "AI agents, financial treasuries, and multi-tenant data fail silently unless invariants are enforced in code—not conventions.",
      proof: "Enforced Postgres Row-Level Security behind one transaction boundary, Temporal replay gates, and automated prompt evals.",
    },
    {
      id: "verification",
      title: "Synthetic Local Stacks & Fast Feedback",
      summary:
        "High velocity comes from confidence. If an entire distributed flow can be reproduced locally in one command, shipping stops being stressful.",
      proof: "Built Docket's one-command synthetic cloud (Postgres 18, PgBouncer, Temporal, fake Amazon SP-API/Ads & mock LLM server) for full-flow E2E verification.",
    },
    {
      id: "product-craft",
      title: "Interface Precision for Complex Domains",
      summary:
        "Whether inspecting L1 oracle proofs, signing a $30M multisig proposal, or reviewing AI audit diffs, dense technical workflows deserve calm, legible UI.",
      proof: "Architected shared versioned React design systems and accessible primitives consumed across multiple production apps.",
    },
  ] as PrincipleItem[],
  projects: [
    {
      id: "docket-console",
      name: "Docket",
      category: "AI Systems · Multi-Agent Operations",
      status: "Founder · Active Build",
      period: "2026",
      tagline:
        "“Your agents. Your call.” Autonomous multi-agent operations console for Amazon brands across 15 verticals—nothing reaches Amazon until you sign off.",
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
