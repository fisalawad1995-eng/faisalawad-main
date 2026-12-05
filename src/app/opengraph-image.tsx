import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name} — ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const chips = ["Cisco CCNA Certified", "FTTH Networks", "Full ERP · Python & Next.js", "Baghdad, Iraq"];

/** Social share card, generated at build time. Also used for Twitter (see layout metadata). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 80px",
          background:
            "radial-gradient(ellipse 70% 60% at 15% 10%, rgba(6,182,212,0.35), transparent 70%), radial-gradient(ellipse 60% 60% at 90% 90%, rgba(139,92,246,0.30), transparent 70%), #020617",
          color: "#f1f5f9",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 28,
            color: "#67e8f9",
            marginBottom: 28,
          }}
        >
          <div style={{ width: 16, height: 16, borderRadius: 8, background: "#34d399", display: "flex" }} />
          {profile.headline}
        </div>
        <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05, textTransform: "uppercase" }}>
          {profile.name}
        </div>
        <div style={{ fontSize: 34, color: "#cbd5e1", marginTop: 26, display: "flex", flexWrap: "wrap" }}>
          Bridging&nbsp;<span style={{ color: "#22d3ee" }}>FTTH Telecom Networks</span>&nbsp;and&nbsp;
          <span style={{ color: "#a78bfa" }}>Enterprise ERP</span>.
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 48 }}>
          {chips.map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                fontSize: 22,
                padding: "10px 22px",
                borderRadius: 999,
                border: "1px solid rgba(148,163,184,0.35)",
                background: "rgba(15,23,42,0.7)",
                color: "#e2e8f0",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
