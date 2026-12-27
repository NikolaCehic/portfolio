"use client";

import { useEffect, useState } from "react";

const DOCKET_STEPS = [
  {
    label: "Observe",
    sub: "15 Verticals · Official SDK",
    detail: "Unified brand-isolated data fabric over Seller Central & Amazon Ads with exact bigint arithmetic.",
  },
  {
    label: "Reason",
    sub: "6 Surface Agents · Bedrock",
    detail: "Pulse, Command, Plays, Workflows, Strategy & Memory with Dual-Plane Voice (Nova 2 Sonic + Polly).",
  },
  {
    label: "Guard",
    sub: "3-Stage Pure-TS Gates",
    detail: "Deterministic policy, safety, and hierarchical brand-to-keyword bounds with zero LLM enforcement.",
  },
  {
    label: "Approve",
    sub: "WebAuthn Passkeys · KMS",
    detail: "Hardware passkey-signed canonical diffs (@simplewebauthn) & split KMS Token Broker Lambdas.",
  },
  {
    label: "Execute",
    sub: "Temporal Cloud · 24h Undo",
    detail: "35-operation idempotent Change Executor with live pre-flight reads, receipts & 7/30/75-day scoring.",
  },
  {
    label: "Isolate",
    sub: "Postgres 18 Forced RLS",
    detail: "110 SQL migrations, PgBouncer 1.26, zero BYPASSRLS, S3 Object Lock & OpenTofu AWS IaC.",
  },
];

function arcPath(cx: number, cy: number, r: number, i: number, n: number): string {
  const gap = 5;
  const startDeg = (i * 360) / n + gap;
  const endDeg = ((i + 1) * 360) / n - gap;
  const toPt = (deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  };
  return `M ${toPt(startDeg)} A ${r} ${r} 0 0 1 ${toPt(endDeg)}`;
}

function DocketVisual() {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % DOCKET_STEPS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const cx = 190;
  const cy = 148;
  const r = 92;
  const active = DOCKET_STEPS[stepIdx];

  return (
    <div className="viz-stage" data-viz="docket">
      <svg className="viz-svg" viewBox="0 0 380 296" role="img" aria-label="Docket 6-stage autonomous operations loop">
        <defs>
          <radialGradient id="docketCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8a87c" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#d18452" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0b0a09" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={64} fill="url(#docketCoreGlow)" />
        <circle cx={cx} cy={cy} r={54} className="svg-ring-faint" />
        <circle cx={cx} cy={cy} r={36} className="svg-ring-dash spin-slow" />
        {DOCKET_STEPS.map((s, i) => {
          const midDeg = ((i + 0.5) * 360) / DOCKET_STEPS.length;
          const rad = ((midDeg - 90) * Math.PI) / 180;
          const lx = Number((cx + (r + 24) * Math.cos(rad)).toFixed(1));
          const ly = Number((cy + (r + 24) * Math.sin(rad)).toFixed(1));
          const isLit = i === stepIdx;
          return (
            <g key={s.label}>
              <path className="docket-arc-bg" d={arcPath(cx, cy, r, i, 6)} />
              <path className={`docket-arc-lit ${isLit ? "is-lit" : ""}`} d={arcPath(cx, cy, r, i, 6)} />
              <text
                x={lx}
                y={ly}
                className={`svg-node-label ${isLit ? "is-lit" : ""}`}
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {s.label.toUpperCase()}
              </text>
            </g>
          );
        })}
        <text x={cx} y={cy - 4} textAnchor="middle" className="svg-core-title">
          {active.label.toUpperCase()}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" className="svg-core-sub">
          {active.sub}
        </text>
      </svg>
      <div className="viz-readout">
        <div className="viz-readout-bar">
          {DOCKET_STEPS.map((s, i) => (
            <button
              key={s.label}
              type="button"
              className={`viz-step-btn ${i === stepIdx ? "is-active" : ""}`}
              onClick={() => setStepIdx(i)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="viz-caption">{active.detail}</p>
      </div>
    </div>
  );
}

function SedaExplorerVisual() {
  return (
    <div className="viz-stage" data-viz="seda-explorer">
      <svg className="viz-svg" viewBox="0 0 460 276" role="img" aria-label="SEDA L1 Go indexer to PostgreSQL and React Explorer live data pipeline">
        <path d="M 68 92 C 138 92, 146 138, 224 138 C 302 138, 314 96, 386 96" className="svg-pipe" />
        <path d="M 68 138 L 386 138" className="svg-pipe" />
        <path d="M 68 184 C 138 184, 146 138, 224 138 C 302 138, 314 180, 386 180" className="svg-pipe" />

        <circle r="3.4" className="svg-packet">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M 68 92 C 138 92, 146 138, 224 138 C 302 138, 314 96, 386 96" />
        </circle>
        <circle r="3.8" className="svg-packet bone">
          <animateMotion dur="2.1s" repeatCount="indefinite" path="M 68 138 L 386 138" />
        </circle>
        <circle r="3.2" className="svg-packet">
          <animateMotion dur="2.9s" begin="0.7s" repeatCount="indefinite" path="M 68 184 C 138 184, 146 138, 224 138 C 302 138, 314 180, 386 180" />
        </circle>

        <polygon points="54,114 76,126 76,150 54,162 32,150 32,126" className="svg-hex" />
        <text x="54" y="141" textAnchor="middle" className="svg-hex-txt">L1</text>
        <text x="54" y="182" textAnchor="middle" className="svg-node-label is-lit">COSMOS KV</text>

        <circle cx="152" cy="138" r="22" className="svg-node-circle" />
        <circle cx="152" cy="138" r="30" className="svg-ring-dash spin-slow" />
        <text x="152" y="141" textAnchor="middle" className="svg-hex-txt">GO</text>
        <text x="152" y="184" textAnchor="middle" className="svg-node-label">PROTOBUF · SQS</text>

        <rect x="208" y="114" width="60" height="48" rx="8" className="svg-node-rect" />
        <text x="238" y="135" textAnchor="middle" className="svg-hex-txt">SQL</text>
        <text x="238" y="150" textAnchor="middle" className="svg-core-sub">PRISMA</text>
        <text x="238" y="184" textAnchor="middle" className="svg-node-label">READ MODELS</text>

        <rect x="334" y="76" width="96" height="124" rx="10" className="svg-node-rect lit" />
        <line x1="346" y1="100" x2="418" y2="100" className="svg-mini-bar" />
        <line x1="346" y1="118" x2="404" y2="118" className="svg-mini-bar dim" />
        <line x1="346" y1="138" x2="416" y2="138" className="svg-mini-bar" />
        <line x1="346" y1="156" x2="394" y2="156" className="svg-mini-bar dim" />
        <line x1="346" y1="176" x2="412" y2="176" className="svg-mini-bar" />
        <text x="382" y="218" textAnchor="middle" className="svg-node-label is-lit">SIGNAL REACT UI</text>
      </svg>
      <div className="viz-telemetry-strip">
        <span>INGESTION: GO KV-STORE → AWS SQS</span>
        <span className="viz-copper">SUB-SECOND SQL READS</span>
      </div>
    </div>
  );
}

function SedaTreasuryVisual() {
  const cx = 230;
  const cy = 140;
  const r = 92;
  const signers = [
    { label: "FOUNDER", active: true },
    { label: "SECURITY", active: true },
    { label: "INVESTOR", active: true },
    { label: "VESTING", active: false },
    { label: "OPS", active: false },
  ];

  return (
    <div className="viz-stage" data-viz="seda-treasury">
      <svg className="viz-svg" viewBox="0 0 460 276" role="img" aria-label="SEDA Treasury 3 of 5 Cosmos SDK multisig quorum ring">
        <circle cx={cx} cy={cy} r={r} className="svg-ring-faint" />
        {signers.map((s, i) => {
          const a = (((i * 360) / 5 - 90) * Math.PI) / 180;
          const x = +(cx + r * Math.cos(a)).toFixed(1);
          const y = +(cy + r * Math.sin(a)).toFixed(1);
          const lx = +(cx + (r + 25) * Math.cos(a)).toFixed(1);
          const ly = +(cy + (r + 25) * Math.sin(a)).toFixed(1);
          return (
            <g key={s.label}>
              <line x1={x} y1={y} x2={cx} y2={cy} className={s.active ? "svg-pipe lit" : "svg-pipe faint"} />
              {s.active && (
                <circle r="3" className="svg-packet bone">
                  <animateMotion dur={`${2 + i * 0.35}s`} repeatCount="indefinite" path={`M ${x} ${y} L ${cx} ${cy}`} />
                </circle>
              )}
              <circle cx={x} cy={y} r="9" className={s.active ? "svg-node-circle lit" : "svg-node-circle"} />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className={`svg-node-label ${s.active ? "is-lit" : ""}`}>
                {s.label}
              </text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="43" fill="#0d0b0a" stroke="#e8a87c" strokeWidth="1.35" />
        <circle cx={cx} cy={cy} r="52" className="svg-ring-dash spin-slow" />
        <text x={cx} y={cy - 8} textAnchor="middle" dominantBaseline="central" className="svg-core-title">
          $30M+
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" dominantBaseline="central" className="svg-core-sub">
          3 / 5 QUORUM
        </text>
      </svg>
      <div className="viz-telemetry-strip">
        <span>COSMOS GROUP MODULE · KEPLR SIGNING</span>
        <span className="viz-copper">PROTOBUF / AMINO DIFFS</span>
      </div>
    </div>
  );
}

function EnterpriseDaoVisual() {
  const cx = 148;
  const cy = 138;
  const targets = [
    { x: 356, y: 66, label: "300+ LIVE DAOS" },
    { x: 382, y: 138, label: "CROSS-CHAIN TREASURY" },
    { x: 356, y: 210, label: "TOKEN & NFT ANALYTICS" },
  ];

  return (
    <div className="viz-stage" data-viz="enterprise-dao">
      <svg className="viz-svg" viewBox="0 0 490 276" role="img" aria-label="Enterprise DAO Apache Pulsar pub/sub streaming constellation">
        <circle cx={cx} cy={cy} r="84" className="svg-ring-faint" />
        <circle cx={cx} cy={cy} r="58" className="svg-ring-dash spin-slow" />
        <circle cx={cx} cy={cy} r="30" className="svg-node-circle lit" />
        <text x={cx} y={cy - 3} textAnchor="middle" className="svg-hex-txt">PULSAR</text>
        <text x={cx} y={cy + 11} textAnchor="middle" className="svg-core-sub">PUB / SUB</text>
        <text x={cx} y="242" textAnchor="middle" className="svg-node-label">COSMWASM → NESTJS</text>
        {targets.map((t, i) => {
          const d = `M ${cx + 28} ${cy} C 245 ${cy}, 260 ${t.y}, ${t.x - 16} ${t.y}`;
          return (
            <g key={t.label}>
              <path d={d} className="svg-pipe lit" />
              <circle r="3.2" className={`svg-packet ${i === 1 ? "bone" : ""}`}>
                <animateMotion dur={`${2.2 + i * 0.4}s`} repeatCount="indefinite" path={d} />
              </circle>
              <circle cx={t.x - 10} cy={t.y} r="6" className="svg-node-circle lit" />
              <text x={t.x + 6} y={t.y + 3} className="svg-node-label is-lit">{t.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="viz-telemetry-strip">
        <span>TERRA MAINNET · $10M+ PEAK TVL</span>
        <span className="viz-copper">REAL-TIME STREAMING</span>
      </div>
    </div>
  );
}

function VeriflyVisual() {
  return (
    <div className="viz-stage" data-viz="verifly">
      <svg className="viz-svg" viewBox="0 0 460 276" role="img" aria-label="VeriFLY dual-host iOS and Android native biometric bridge to React WebView">
        <rect x="34" y="64" width="110" height="58" rx="8" className="svg-node-rect" />
        <text x="89" y="90" textAnchor="middle" className="svg-hex-txt">iOS HOST</text>
        <text x="89" y="106" textAnchor="middle" className="svg-core-sub">BIOMETRIC SDK</text>

        <rect x="34" y="152" width="110" height="58" rx="8" className="svg-node-rect" />
        <text x="89" y="178" textAnchor="middle" className="svg-hex-txt">ANDROID</text>
        <text x="89" y="194" textAnchor="middle" className="svg-core-sub">BIOMETRIC SDK</text>

        <path d="M 144 93 C 185 93, 190 138, 224 138" className="svg-pipe lit" />
        <path d="M 144 181 C 185 181, 190 138, 224 138" className="svg-pipe lit" />
        <line x1="256" y1="138" x2="318" y2="138" className="svg-pipe lit" />

        <circle r="3.2" className="svg-packet">
          <animateMotion dur="2.1s" repeatCount="indefinite" path="M 144 93 C 185 93, 190 138, 224 138 L 318 138" />
        </circle>
        <circle r="3.2" className="svg-packet bone">
          <animateMotion dur="2.4s" begin="0.8s" repeatCount="indefinite" path="M 318 138 L 224 138 C 190 138, 185 181, 144 181" />
        </circle>

        <circle cx="236" cy="138" r="24" className="svg-node-circle lit" />
        <text x="236" y="141" textAnchor="middle" className="svg-hex-txt">JS</text>
        <text x="236" y="182" textAnchor="middle" className="svg-node-label is-lit">SYNC BRIDGE</text>

        <rect x="318" y="84" width="112" height="108" rx="10" className="svg-node-rect lit" />
        <text x="374" y="128" textAnchor="middle" className="svg-hex-txt">REACT</text>
        <text x="374" y="146" textAnchor="middle" className="svg-core-sub">EMBEDDED WEBVIEW</text>
        <text x="374" y="166" textAnchor="middle" className="svg-node-label is-lit">PASS VERIFIED</text>
      </svg>
      <div className="viz-telemetry-strip">
        <span>AIRLINES &amp; TIER-1 BANKS</span>
        <span className="viz-copper">ZERO APP-STORE RELEASE LAG</span>
      </div>
    </div>
  );
}

export function StorySystemVisual({ id }: { id: string }) {
  if (id === "docket-console") return <DocketVisual />;
  if (id === "seda-explorer") return <SedaExplorerVisual />;
  if (id === "seda-treasury") return <SedaTreasuryVisual />;
  if (id === "enterprise-dao") return <EnterpriseDaoVisual />;
  return <VeriflyVisual />;
}
