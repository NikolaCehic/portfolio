# Nikola Cehic - Curriculum Vitae (Markdown)

**Senior & Staff Fullstack / Product Engineer | AI Systems, Web3 & Distributed Apps**
Belgrade, Serbia (CET) · Remote Worldwide (EU, UK, US EST-PST, APAC)
Email: nikola95cehic@gmail.com · Phone: +381 60 1325266
Portfolio: https://www.nikolacehic.xyz/ · Writing: https://www.nikolacehic.xyz/writing · LinkedIn: https://www.linkedin.com/in/nikolacehic/ · GitHub: https://github.com/NikolaCehic

---

## Summary
Senior and Staff fullstack and AI product engineer with 8+ years of experience shipping production AI, Web3, fintech, and enterprise applications at Edsley / Docket (founder of a 6-agent, 15-vertical AI operations console for Amazon brands), SEDA ($22M+ backed L1 oracle network, mainnet explorer & $30M+ multisig treasury), Terraform Labs (Enterprise DAO supporting 300+ DAOs and $10M+ peak TVL), TX Services (JobCloud), and Daon (VeriFLY biometric identity for Tier-1 banks and airlines). Builds 0-to-1, high-trust systems end-to-end across TypeScript, Go, Python, React 19, TanStack Start, Temporal, AWS, and PostgreSQL 18.

---

## Experience

### Edsley (Docket) | Founder & Principal Architect (Apr 2026 - Present · Remote)
*Multi-agent operations console for Amazon brands across 15 operational verticals (17 domain packages, 110 PostgreSQL 18 migrations)*
- **6-agent AI platform & Dual-Plane Voice (Pulse):** Architected 6 surface agents (Pulse, Command, Plays, Workflows, Strategy, Memory) on Claude via Amazon Bedrock (Direct IAM, zero payload logging) with typed exact-query grounding, 90-day play replay, per-brand learned rules, and Hybrid Dual-Plane Voice (Bedrock Nova 2 Sonic + AWS Polly Neural for 0.00% screen-vs-voice drift).
- **Durable Temporal Cloud engine & 3-stage guardrails:** Built durable Temporal workflows with transactional outbox delivery, a 3-stage deterministic guardrail pipeline, and a 35-operation idempotent Change Executor with read-back receipts, 24-hour undo, and 7/30/75-day attribution scoring.
- **Multi-tenant PostgreSQL 18, split KMS & passkey approvals:** Enforced PostgreSQL 18 forced RLS across 110 SQL migrations (zero BYPASSRLS, PgBouncer, Drizzle ORM), split AWS KMS Token Broker Lambdas with DynamoDB quota counters, Better Auth, SimpleWebAuthn passkey-signed canonical-diff approvals, and S3 Object Lock via OpenTofu.
- **Full product suite & typed APIs:** Shipped desktop console and mobile PWA (React 19, TanStack Start/Router/Query/Table/Form/Virtual, Tailwind CSS v4, Base UI, Recharts, WebSockets/SSE), oRPC + Zod APIs, Stripe billing site on Vercel, and a standalone OpenAPI-generated TypeScript SDK with Apache Parquet archives.

### SEDA | Senior Fullstack Engineer (Apr 2024 - Apr 2026 · Remote)
*$22M+ backed programmable oracle network and chain-agnostic L1 data layer (Coinbase Ventures, CoinFund, Hack VC)*
- **SEDA Explorer (mainnet production):** Owned `https://explorer.seda.xyz` end-to-end across React, TypeScript, signal-based state management, Node.js, Prisma, and PostgreSQL.
- **Go indexers & backend APIs:** Built Go KV-store event publishers with Protobuf encoding and AWS SQS queues indexing Cosmos SDK modules into PostgreSQL read models, typed public APIs, and Jest/Playwright coverage.
- **Cosmos SDK Group Module treasury platform:** Delivered on-chain governance and multisig treasury workflows managing $30M+ with Keplr/CosmJS signing and custom Protobuf/Amino converters.
- **Design System Monorepo:** Architected a standalone, versioned React component library consumed across SEDA Explorer and Treasury.

### Terraform Labs | Senior Fullstack Engineer (Dec 2022 - Apr 2024 · Remote)
*Creator of the Terra L1 blockchain and Enterprise DAO governance suite*
- **Enterprise DAO & DAOv2:** Led frontend architecture and full-stack delivery supporting 300+ DAOs and $10M+ peak TVL, then co-led the DAOv2 rebuild adding cross-chain treasury and one-click staking.
- **Enterprise Hub & real-time streaming:** Built Enterprise Hub from inception and extended TypeScript/NestJS middleware with Apache Pulsar pub/sub streaming.
- **Production reliability:** Served as full-stack first responder for live production incidents.

### TX Services | Frontend Engineer (May 2022 - Dec 2022 · Belgrade)
*Engineering hub for JobCloud, Switzerland's largest online recruitment platform*
- Refactored NestJS + GraphQL middleware, migrated monolithic Angular modules into a shared Nx monorepo with reusable design-system libraries, and overhauled Jest coverage.

### Daon | Frontend Engineer & VeriFLY Frontend Lead (Dec 2020 - May 2022 · Belgrade)
*Global enterprise biometric authentication and identity platform*
- Led the VeriFLY frontend team and engineered React/TypeScript embedded WebViews integrated with native iOS and Android hosts for passenger identity verification, plus Angular administration consoles.

### Intelligent Betting Software | Frontend Engineer (Feb 2019 - Dec 2020 · Belgrade)
- Built two live sports-betting platforms, a real-time WebSocket trading back-office, and a Vue.js service health-check dashboard.

---

## Skills
- **Languages & Frontend:** TypeScript, Go, Python, SQL, JavaScript · React 19, Next.js, TanStack (Start, Router, Query, Table, Form, Virtual), Tailwind CSS v4, Base UI, Three.js, GSAP, Recharts, Angular, Vue.js, PWA, Vite
- **AI Engineering & Agent Frameworks:** OpenAI Agents SDK, Anthropic Agent SDK, LangChain, LangGraph, Vercel AI SDK, LlamaIndex, Mastra, Pydantic (AI Agents), MCP (Model Context Protocol), Multi-Agent Orchestration, Tool/Function Calling, Structured Outputs (Zod & Pydantic)
- **LLM Models, RAG, Voice & Observability:** Claude / Anthropic SDK, Amazon Bedrock (IAM Direct), OpenAI API, Google Gemini · RAG, pgvector, Pinecone, Qdrant, Embeddings & Reranking, Hybrid Search (BM25 + Vector) · LangFuse, LangSmith, LLM Evals, Guardrails & Policy Gates, HITL, OpenTelemetry (OTel) · Voice & Generative UI, LiveKit, E2B, Firecrawl
- **Workflows, Backend, APIs & Web3:** Temporal (Durable Workflows & Outbox), Inngest, Trigger.dev, LiteLLM, OpenRouter, Redis · Node.js, NestJS, oRPC, Zod, GraphQL, OpenAPI Codegen, WebSockets, SSE, Apache Pulsar, Protobuf/Amino · Cosmos SDK, CosmWasm, CosmJS
- **Data, Cloud, Security & Tooling:** PostgreSQL 18 (Forced RLS, PgBouncer, Drizzle ORM, Prisma), Amazon DynamoDB, Apache Parquet · AWS (ECS Fargate, RDS, Lambda, KMS, SQS, EventBridge, S3 Object Lock, CloudFront, WAFv2, SES, CloudWatch, GuardDuty, Inspector, Route 53, ADOT), OpenTofu, Docker, Cloudflare Workers, Vercel · Better Auth, WebAuthn/Passkeys (SimpleWebAuthn), Stripe Billing · Turborepo, pnpm, Nx, Biome, Vitest, Jest, Playwright, fast-check
