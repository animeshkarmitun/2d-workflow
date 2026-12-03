import React from "react";
import { useCurrentFrame } from "remotion";

export const FlameCluster: React.FC<{
  x: number;
  y: number;
  scale?: number;
  intensity?: number;
  variant?: 0 | 1 | 2 | 3;
  charredBase?: boolean;
}> = ({ x, y, scale = 1, intensity = 1, variant = 0, charredBase = false }) => {
  const frame = useCurrentFrame();
  const phase = variant * 1.7 + x * 0.03;
  const sway1 = Math.sin(frame * 0.45 + phase) * 16;
  const sway2 = Math.cos(frame * 0.62 + phase * 1.3) * 12;
  const stretch = 1 + Math.sin(frame * 0.7 + phase) * 0.16;

  // 4 distinct flame silhouettes so fires never look copy-pasted
  const outerPath =
    variant === 1
      ? `M -62 0 C -68 -48, ${-34 + sway1} -90, ${-8 + sway1 * 0.8} -158 C ${18 + sway2} -112, 34 -74, 46 -110 C 64 -68, 66 -30, 56 0 Z`
      : variant === 2
        ? `M -54 0 C -48 -58, ${-18 + sway2} -110, ${14 + sway1 * 0.7} -148 C ${44 + sway2} -92, 62 -44, 52 0 Z`
        : variant === 3
          ? `M -64 0 C -58 -40, -40 -86, -24 -116 C -10 -78, ${6 + sway1} -128, ${18 + sway1 * 0.7} -162 C ${42 + sway2} -96, 68 -48, 60 0 Z`
          : `M -58 0 C -62 -55, ${-25 + sway1} -95, ${sway1 * 0.6} -145 C ${32 + sway2} -98, 62 -52, 58 0 Z`;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale}, ${scale * stretch})`}
      opacity={Math.min(1, intensity)}
    >
      {/* Charred base / burning embers */}
      {charredBase && (
        <g>
          <ellipse cx={0} cy={4} rx={68} ry={14} fill="#0f172a" opacity={0.88} />
          <ellipse cx={-18} cy={2} rx={22} ry={6} fill="#9a3412" />
          <ellipse cx={20} cy={3} rx={20} ry={5} fill="#ea580c" opacity={0.8} />
        </g>
      )}
      <ellipse cx={0} cy={-50} rx={102} ry={78} fill="rgba(249, 115, 22, 0.24)" />
      <path d={outerPath} fill="#ea580c" />
      <path
        d={`M -36 0 C -40 -42, ${-14 + sway2} -76, ${sway2 * 0.5} -114 C ${24 + sway1 * 0.5} -72, 40 -40, 36 0 Z`}
        fill="#f59e0b"
      />
      <path
        d={`M -18 0 C -20 -24, ${-8 + sway1 * 0.4} -48, ${sway1 * 0.3} -76 C ${10 + sway2 * 0.3} -46, 20 -24, 18 0 Z`}
        fill="#fef08a"
      />
    </g>
  );
};

export const SmokePlumes: React.FC<{
  density?: number;
  originX?: number;
  originY?: number;
}> = ({ density = 14, originX = 960, originY = 580 }) => {
  const frame = useCurrentFrame();
  const puffs = React.useMemo(
    () =>
      Array.from({ length: density }, (_, i) => ({
        offsetX: ((i * 197) % 900) - 450,
        speed: 2.2 + (i % 4) * 0.8,
        baseR: 55 + (i % 5) * 24,
        phase: i * 19,
      })),
    [density]
  );

  return (
    <g pointerEvents="none">
      {puffs.map((p, idx) => {
        const travel = ((frame * p.speed + p.phase * 12) % 720) / 720;
        const cx = originX + p.offsetX + Math.sin(frame * 0.04 + idx) * 28;
        const cy = originY - travel * 640;
        const r = p.baseR * (0.7 + travel * 1.15);
        const alpha = Math.sin(travel * Math.PI) * 0.45;
        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={r}
            fill={idx % 2 === 0 ? "#1e293b" : "#334155"}
            opacity={alpha}
          />
        );
      })}
    </g>
  );
};

export const EmbersOverlay: React.FC<{ count?: number }> = ({ count = 28 }) => {
  const frame = useCurrentFrame();
  const embers = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (i * 733 + 121) % 1920,
        phase: (i * 47) % 400,
        speed: 3 + (i % 5) * 1.3,
        r: 2.5 + (i % 3) * 1.5,
      })),
    [count]
  );

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {embers.map((e, i) => {
        const y = 1080 - ((frame * e.speed + e.phase * 3) % 1120);
        const x = e.x + Math.sin(frame * 0.1 + i) * 32;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={e.r}
            fill={i % 2 === 0 ? "#fb923c" : "#fde047"}
            opacity={0.78}
          />
        );
      })}
    </svg>
  );
};

export const ElectricSparkBurst: React.FC<{
  x: number;
  y: number;
  active: boolean;
}> = ({ x, y, active }) => {
  const frame = useCurrentFrame();
  if (!active) return null;
  const flicker = frame % 4 < 2 ? 1 : 0.45;
  const rot = (frame * 27) % 360;

  return (
    <g transform={`translate(${x}, ${y})`} opacity={flicker}>
      <circle cx={0} cy={0} r={54} fill="rgba(96, 165, 250, 0.35)" />
      <g transform={`rotate(${rot})`}>
        <path
          d="M -45 -8 L -12 -14 L -20 -42 L 8 -10 L 42 -26 L 16 6 L 46 28 L 8 18 L -8 46 L -12 14 L -48 22 Z"
          fill="#93c5fd"
          stroke="#ffffff"
          strokeWidth={3}
        />
      </g>
    </g>
  );
};

export const EmergencyStrobeOverlay: React.FC<{ active: boolean }> = ({ active }) => {
  const frame = useCurrentFrame();
  if (!active) return null;
  const redOn = Math.floor(frame / 6) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: redOn
          ? "radial-gradient(circle at 8% 14%, rgba(239, 68, 68, 0.16), transparent 34%)"
          : "radial-gradient(circle at 92% 14%, rgba(59, 130, 246, 0.16), transparent 34%)",
      }}
    />
  );
};

export const FireFloorReflection: React.FC<{
  x: number;
  y?: number;
  rx?: number;
}> = ({ x, y = 740, rx = 240 }) => {
  const frame = useCurrentFrame();
  const pulse = 0.28 + Math.sin(frame * 0.5 + x * 0.02) * 0.08;
  return (
    <g opacity={pulse} pointerEvents="none">
      <ellipse cx={x} cy={y} rx={rx} ry={34} fill="#ea580c" />
      <ellipse cx={x} cy={y - 4} rx={rx * 0.55} ry={18} fill="#fbbf24" />
    </g>
  );
};
