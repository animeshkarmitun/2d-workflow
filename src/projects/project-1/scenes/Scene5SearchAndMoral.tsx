import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FPS } from "../storyData";
import { ChildSonCharacter, FatherCharacter, SonCharacter } from "../../../components/Characters";
import { CinematicVignette, DustMotes, PuddleRipples, RainOverlay } from "../../../components/Atmosphere";

export const Scene5SearchAndMoral: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / FPS; // relative to Scene 5 start (0 .. 19.75s)
  const absSec = 41.25 + timeSec;

  // Strictly exclusive phases — zero bleed-through
  const phase: "run" | "emptyRoad" | "regret" | "moral" =
    absSec < 44.5
      ? "run"
      : absSec < 47.9
        ? "emptyRoad"
        : absSec < 54.05
          ? "regret"
          : "moral";

  const endFadeOut = interpolate(absSec, [59.9, 61.0], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sonRunX = interpolate(absSec, [41.25, 44.5], [460, 1180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panicLookX = Math.sin(frame * 0.35) * 4;

  // Dual-timeline crossfade inside moral: young father+child -> grown son+elderly father
  const grownFade = interpolate(absSec, [56.5, 57.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", opacity: endFadeOut, overflow: "hidden" }}>
      {phase === "run" && (
        <AbsoluteFill>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <rect width={1920} height={740} fill="#090f1d" />
            <rect y={740} width={1920} height={340} fill="#111827" stroke="#0f172a" strokeWidth={4} />
            <rect x={120} y={280} width={280} height={460} fill="#1e293b" stroke="#0f172a" strokeWidth={5} />
            <rect x={210} y={440} width={110} height={300} fill="#451a03" stroke="#0f172a" strokeWidth={4} />
            <PuddleRipples
              ripples={[
                { cx: 760, cy: 860, rx: 120, ry: 20 },
                { cx: 1420, cy: 840, rx: 145, ry: 22, phase: 0.45 },
              ]}
            />
            <SonCharacter
              x={sonRunX}
              y={590}
              scale={1.72}
              pose="sideRun"
              expression="shocked"
              walkPhase={frame * 0.44}
              tears={true}
              lookX={panicLookX}
            />
          </svg>
          <RainOverlay intensity={80} opacity={0.62} />
        </AbsoluteFill>
      )}

      {phase === "emptyRoad" && (
        <AbsoluteFill>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <radialGradient id="fogLamp" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#fde047" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#fde047" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={1920} height={700} fill="#070c18" />
            <polygon points="0,1080 780,700 1140,700 1920,1080" fill="#1e293b" stroke="#0f172a" strokeWidth={4} />
            <polygon points="0,700 780,700 0,1080" fill="#0f172a" />
            <polygon points="1920,700 1140,700 1920,1080" fill="#0f172a" />

            <PuddleRipples
              ripples={[
                { cx: 920, cy: 890, rx: 110, ry: 18 },
                { cx: 1050, cy: 810, rx: 85, ry: 14, phase: 0.5 },
              ]}
            />

            {[
              { x: 740, y: 540, h: 170, r: 95 },
              { x: 1180, y: 540, h: 170, r: 95 },
              { x: 870, y: 610, h: 95, r: 55 },
              { x: 1050, y: 610, h: 95, r: 55 },
            ].map((l, i) => (
              <g key={i}>
                <circle cx={l.x} cy={l.y} r={l.r} fill="url(#fogLamp)" />
                <line x1={l.x} y1={l.y} x2={l.x} y2={l.y + l.h} stroke="#334155" strokeWidth={6} />
                <circle cx={l.x} cy={l.y} r={7} fill="#fef08a" />
              </g>
            ))}

            <g opacity={interpolate(absSec, [44.5, 47.6], [0.55, 0.08])}>
              <FatherCharacter x={960} y={655} scale={0.38} expression="sad" holdingBag={true} />
            </g>
          </svg>
          <RainOverlay intensity={65} opacity={0.5} />
        </AbsoluteFill>
      )}

      {phase === "regret" && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 40%, #1e293b 0%, #020617 100%)",
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <rect y={760} width={1920} height={320} fill="#0f172a" />
            <PuddleRipples ripples={[{ cx: 690, cy: 860, rx: 150, ry: 22 }]} />
            {/* Translucent Father Memory Glow */}
            <g opacity={0.28 + 0.08 * Math.sin(frame * 0.08)}>
              <FatherCharacter x={1220} y={440} scale={2.1} expression="sad" tears={true} />
            </g>
            {/* Kneeling Remorseful Son */}
            <SonCharacter
              x={690}
              y={540}
              scale={1.95}
              pose="kneel"
              expression="crying"
              tears={true}
              lookY={2}
            />
          </svg>
          <RainOverlay intensity={50} opacity={0.4} />
        </AbsoluteFill>
      )}

      {phase === "moral" && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 38%, #1e3a8a 0%, #0f172a 55%, #020617 100%)",
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <circle cx={960} cy={410} r={290} fill="#38bdf8" fillOpacity={0.1} />
            {/* Glowing pathway under feet */}
            <ellipse cx={960} cy={695} rx={360} ry={42} fill="#fde68a" fillOpacity={0.14} />

            {/* Timeline 1: Young Father holding Child's hand */}
            <g opacity={1 - grownFade}>
              <FatherCharacter x={855} y={425} scale={1.7} expression="gentle" younger={true} />
              <ChildSonCharacter x={1060} y={530} scale={1.55} />
              <circle cx={966} cy={540} r={28} fill="#fde68a" fillOpacity={0.25} />
              <path
                d="M 936 534 Q 966 552 996 540"
                fill="none"
                stroke="#fde68a"
                strokeWidth={8}
                strokeLinecap="round"
              />
            </g>

            {/* Timeline 2: Grown Son holding Elderly Father's hand */}
            <g opacity={grownFade}>
              <FatherCharacter x={855} y={425} scale={1.7} expression="gentle" lookX={2.5} />
              <SonCharacter x={1075} y={425} scale={1.72} expression="gentle" lookX={-2.5} />
              <circle cx={966} cy={538} r={30} fill="#fde68a" fillOpacity={0.28} />
              <path
                d="M 936 536 Q 966 552 994 536"
                fill="none"
                stroke="#fde68a"
                strokeWidth={8}
                strokeLinecap="round"
              />
            </g>
          </svg>
          <DustMotes count={30} color="#bae6fd" />
        </AbsoluteFill>
      )}

      <CinematicVignette strength={0.62} />
    </AbsoluteFill>
  );
};
