import { ImageResponse } from "next/og";

export const alt = "Nikola Ćehić — Senior Fullstack & Product Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "radial-gradient(circle at 82% 24%, rgba(209, 132, 82, 0.24), transparent 46%), linear-gradient(180deg, #110e0c 0%, #0b0a09 100%)",
          color: "#f3efe9",
          padding: "56px 68px",
          fontFamily: "sans-serif",
          border: "1px solid rgba(209, 132, 82, 0.28)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "18px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#e8a87c",
              fontWeight: 700,
            }}
          >
            <span>NIKOLA ĆEHIĆ</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(209, 132, 82, 0.4)",
              background: "rgba(20, 17, 14, 0.9)",
              fontSize: "15px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#e8d9c8",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                background: "#34d399",
              }}
            />
            <span>Immediate Start · Senior / Staff · CET &amp; US Overlap</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
              color: "#f3efe9",
            }}
          >
            Senior Fullstack &amp; Product Engineer
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.45,
              color: "#b5aba0",
              maxWidth: "940px",
            }}
          >
            8+ years shipping autonomous AI workflows, $22M+ L1 infrastructure, $30M+ on-chain treasuries, 300+ live DAOs, and Tier-1 biometric identity.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(209, 132, 82, 0.25)",
            paddingTop: "24px",
            fontSize: "17px",
            letterSpacing: "0.08em",
            color: "#d18452",
            textTransform: "uppercase",
          }}
        >
          <span>TypeScript · Go · React 19 · PostgreSQL RLS · Temporal · AWS</span>
          <span style={{ color: "#f3efe9" }}>nikolacehic.xyz</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
