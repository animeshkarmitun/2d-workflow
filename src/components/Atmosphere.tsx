import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export const RainOverlay: React.FC<{
  intensity?: number;
  windAngleDeg?: number;
  opacity?: number;
}> = ({ intensity = 55, windAngleDeg = 12, opacity = 0.55 }) => {
  const frame = useCurrentFrame();

  const drops = React.useMemo(() => {
    return Array.from({ length: intensity }, (_, i) => {
      const seed1 = ((i * 9301 + 49297) % 233280) / 233280;
      const seed2 = ((i * 7919 + 12347) % 233280) / 233280;
      const seed3 = ((i * 3571 + 29111) % 233280) / 233280;
      return {
        x: seed1 * 2100 - 90,
        yOffset: seed2 * 1200,
        speed: 26 + seed3 * 18,
        length: 26 + seed2 * 28,
        thickness: 1.4 + seed3 * 1.4,
      };
    });
  }, [intensity]);

  const rad = (windAngleDeg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = Math.cos(rad);

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
      }}
    >
      {drops.map((d, idx) => {
        const y = ((d.yOffset + frame * d.speed) % 1200) - 80;
        const x = d.x - (y / 1080) * 140;
        return (
          <line
            key={idx}
            x1={x}
            y1={y}
            x2={x - dx * d.length}
            y2={y + dy * d.length}
            stroke="#bae6fd"
            strokeWidth={d.thickness}
            strokeLinecap="round"
            opacity={0.45 + (idx % 3) * 0.15}
          />
        );
      })}
    </svg>
  );
};

export const LightningFlash: React.FC<{
  flashFrame: number;
}> = ({ flashFrame }) => {
  const frame = useCurrentFrame();
  const rel = frame - flashFrame;
  if (rel < 0 || rel > 18) return null;

  const opacity =
    rel < 3
      ? interpolate(rel, [0, 3], [0, 0.55])
      : rel < 7
        ? interpolate(rel, [3, 7], [0.55, 0.08])
        : rel < 10
          ? interpolate(rel, [7, 10], [0.08, 0.35])
          : interpolate(rel, [10, 18], [0.35, 0]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#e0f2fe",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

export const DustMotes: React.FC<{
  count?: number;
  color?: string;
}> = ({ count = 24, color = "#fef3c7" }) => {
  const frame = useCurrentFrame();

  const motes = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const s1 = ((i * 6133 + 1831) % 10000) / 10000;
      const s2 = ((i * 4219 + 7411) % 10000) / 10000;
      return {
        baseX: s1 * 1920,
        baseY: s2 * 1080,
        r: 2 + (i % 4),
        speedY: 0.3 + s1 * 0.5,
        phase: s2 * Math.PI * 2,
      };
    });
  }, [count]);

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {motes.map((m, idx) => {
        const y = (m.baseY - frame * m.speedY + 1080) % 1080;
        const x = m.baseX + Math.sin(frame * 0.03 + m.phase) * 24;
        const alpha = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(frame * 0.05 + m.phase));
        return <circle key={idx} cx={x} cy={y} r={m.r} fill={color} opacity={alpha} />;
      })}
    </svg>
  );
};

export const PuddleRipples: React.FC<{
  ripples: Array<{ cx: number; cy: number; rx: number; ry: number; phase?: number }>;
}> = ({ ripples }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {ripples.map((r, idx) => {
        const p1 = ((frame * 0.03 + (r.phase ?? idx * 0.37)) % 1);
        const p2 = ((frame * 0.03 + (r.phase ?? idx * 0.37) + 0.5) % 1);
        return (
          <g key={idx}>
            <ellipse
              cx={r.cx}
              cy={r.cy}
              rx={r.rx}
              ry={r.ry}
              fill="#1e3a5f"
              stroke="#38bdf8"
              strokeOpacity={0.22}
              strokeWidth={2}
            />
            {[p1, p2].map((p, k) => (
              <ellipse
                key={k}
                cx={r.cx + (k === 0 ? -18 : 22)}
                cy={r.cy}
                rx={12 + p * (r.rx * 0.65)}
                ry={3 + p * (r.ry * 0.65)}
                fill="none"
                stroke="#bae6fd"
                strokeOpacity={(1 - p) * 0.45}
                strokeWidth={2}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

export const CinematicVignette: React.FC<{ strength?: number }> = ({
  strength = 0.62,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(ellipse at center, transparent 48%, rgba(2, 6, 23, ${strength}) 100%)`,
    }}
  />
);

export const FirelightPulse: React.FC<{ intensity?: number }> = ({ intensity = 0.28 }) => {
  const frame = useCurrentFrame();
  const flicker = 0.78 + Math.sin(frame * 0.7) * 0.14 + Math.cos(frame * 1.15) * 0.08;
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundColor: `rgba(234, 88, 12, ${0.15 * flicker})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `radial-gradient(ellipse at 50% 78%, rgba(251, 146, 60, ${intensity * flicker}), rgba(220, 38, 38, ${intensity * 0.55 * flicker}) 55%, rgba(15, 23, 42, 0.08) 92%)`,
        }}
      />
    </>
  );
};

export const MoonlightShaft: React.FC<{ opacity?: number }> = ({ opacity = 0.22 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `linear-gradient(125deg, rgba(15, 23, 42, 0.28) 0%, rgba(147, 197, 253, ${opacity}) 58%, rgba(15, 23, 42, 0.34) 100%)`,
    }}
  />
);

export const DramaticSpotlight: React.FC<{
  xPct?: number;
  yPct?: number;
  color?: string;
  darkness?: number;
}> = ({ xPct = 50, yPct = 46, color = "rgba(254, 243, 199, 0.14)", darkness = 0.55 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(circle at ${xPct}% ${yPct}%, ${color} 0%, transparent 34%, rgba(2, 6, 23, ${darkness}) 78%)`,
    }}
  />
);

export const SpeedLines: React.FC<{
  startFrame: number;
  durationFrames?: number;
  direction?: "left" | "right" | "radial";
  color?: string;
  opacity?: number;
  count?: number;
}> = ({
  startFrame,
  durationFrames = 6,
  direction = "right",
  color = "#f8fafc",
  opacity = 0.72,
  count = 18,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - startFrame;
  if (rel < 0 || rel >= durationFrames) return null;

  const fade = Math.sin(((rel + 0.5) / durationFrames) * Math.PI);

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: opacity * fade,
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const s1 = ((i * 6133 + 1831) % 10000) / 10000;
        const s2 = ((i * 3571 + 49297) % 10000) / 10000;
        if (direction === "radial") {
          const angle = (i / count) * Math.PI * 2 + s1 * 0.18;
          const inner = 340 + s2 * 220;
          const outer = 1080;
          return (
            <line
              key={i}
              x1={960 + Math.cos(angle) * inner}
              y1={540 + Math.sin(angle) * inner}
              x2={960 + Math.cos(angle) * outer}
              y2={540 + Math.sin(angle) * outer}
              stroke={color}
              strokeWidth={2 + s1 * 4}
              strokeLinecap="round"
            />
          );
        }
        const y = 90 + s1 * 880;
        const len = 180 + s2 * 380;
        const shift = (rel / Math.max(1, durationFrames)) * 220 * (direction === "right" ? 1 : -1);
        const x1 = s2 * 1650 + shift;
        return (
          <line
            key={i}
            x1={x1}
            y1={y}
            x2={x1 + (direction === "right" ? len : -len)}
            y2={y}
            stroke={color}
            strokeWidth={2 + s1 * 3.5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};
