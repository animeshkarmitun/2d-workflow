import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FPS } from "../storyData";
import { ChildSonCharacter, FatherCharacter } from "../../../components/Characters";
import { CinematicVignette, DustMotes, PuddleRipples, RainOverlay } from "../../../components/Atmosphere";

export const Scene2FlashbackAndRoad: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / FPS; // 0 .. 7.74s

  const isRoad = timeSec >= 4.45;
  const flashFadeOut = interpolate(timeSec, [4.15, 4.45], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const roadFadeIn = interpolate(timeSec, [4.45, 4.75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const memoryScale = interpolate(timeSec, [0, 4.45], [1, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const watchDropY = interpolate(timeSec, [0.8, 2.2], [0, 32], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#090d16", overflow: "hidden" }}>
      {/* Part A: Golden Warm Flashback — Selling last belongings for son's education */}
      {!isRoad && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 42%, #78350f 0%, #451a03 55%, #1c1917 100%)",
            opacity: flashFadeOut,
          }}
        >
          <div
            style={{
              width: 1920,
              height: 1080,
              transform: `scale(${memoryScale})`,
              transformOrigin: "center center",
            }}
          >
            <svg width={1920} height={1080} viewBox="0 0 1920 1080">
              {/* Memory Vignette Border */}
              <rect
                x={200}
                y={90}
                width={1520}
                height={790}
                rx={48}
                fill="#fef3c7"
                fillOpacity={0.09}
                stroke="#fbbf24"
                strokeOpacity={0.5}
                strokeWidth={6}
              />

              {/* Warm Floor & Wooden Counter */}
              <ellipse cx={960} cy={780} rx={580} ry={70} fill="#92400e" opacity={0.45} />
              <rect x={440} y={620} width={330} height={24} rx={6} fill="#78350f" stroke="#0f172a" strokeWidth={4} />
              <rect x={465} y={644} width={22} height={125} fill="#451a03" stroke="#0f172a" strokeWidth={3} />
              <rect x={720} y={644} width={22} height={125} fill="#451a03" stroke="#0f172a" strokeWidth={3} />

              {/* Pocket Watch & Savings Pouch given up on counter */}
              <g transform={`translate(560, ${555 + watchDropY})`}>
                <circle cx={0} cy={0} r={26} fill="#fbbf24" stroke="#0f172a" strokeWidth={4} />
                <circle cx={0} cy={0} r={18} fill="#fef3c7" stroke="#78350f" strokeWidth={2} />
                <line x1={0} y1={0} x2={0} y2={-11} stroke="#0f172a" strokeWidth={3} strokeLinecap="round" />
                <line x1={0} y1={0} x2={9} y2={4} stroke="#dc2626" strokeWidth={2.5} strokeLinecap="round" />
              </g>
              <g transform="translate(650, 588)">
                <rect x={-34} y={0} width={68} height={32} rx={6} fill="#16a34a" stroke="#0f172a" strokeWidth={3.5} />
                <text x={0} y={23} textAnchor="middle" fontSize={20} fontWeight="bold" fill="#fef3c7">
                  ৳
                </text>
              </g>

              {/* Young Father & Child Son with Books */}
              <FatherCharacter
                x={880}
                y={540}
                scale={1.85}
                expression="gentle"
                younger={true}
                lookX={3}
              />
              <ChildSonCharacter x={1155} y={625} scale={2.05} lookX={-2.5} />

              {/* Stack of School Books in Child's side */}
              <g transform={`translate(1030, ${535 + Math.sin(frame * 0.08) * 4})`}>
                <rect x={-42} y={-20} width={84} height={24} rx={5} fill="#2563eb" stroke="#0f172a" strokeWidth={3.5} />
                <rect x={-36} y={-44} width={72} height={24} rx={5} fill="#dc2626" stroke="#0f172a" strokeWidth={3.5} />
              </g>
            </svg>
          </div>
          <DustMotes count={28} color="#fde68a" />
        </AbsoluteFill>
      )}

      {/* Part B: Lonely Roadside in Twilight Drizzle */}
      {isRoad && (
        <AbsoluteFill style={{ opacity: roadFadeIn }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="roadSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#090d16" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <radialGradient id="streetLightHalo" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#fde047" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#fde047" stopOpacity={0} />
              </radialGradient>
            </defs>

            <rect width={1920} height={740} fill="url(#roadSky)" />
            <path
              d="M 0 650 L 180 560 L 340 640 L 580 530 L 840 645 L 1160 550 L 1460 630 L 1760 545 L 1920 620 L 1920 740 L 0 740 Z"
              fill="#0f172a"
            />

            {/* Wet Roadside Pavement */}
            <rect y={730} width={1920} height={350} fill="#1e293b" stroke="#0f172a" strokeWidth={4} />
            <line x1={0} y1={825} x2={1920} y2={825} stroke="#475569" strokeWidth={4} strokeDasharray="48 36" />

            <PuddleRipples
              ripples={[
                { cx: 520, cy: 890, rx: 110, ry: 18 },
                { cx: 1410, cy: 870, rx: 140, ry: 20, phase: 0.4 },
              ]}
            />

            {/* Streetlamp */}
            <circle cx={420} cy={220} r={240} fill="url(#streetLightHalo)" />
            <rect x={370} y={200} width={16} height={540} fill="#334155" stroke="#0f172a" strokeWidth={4} />
            <path d="M 378 200 L 440 200 L 440 225" fill="none" stroke="#334155" strokeWidth={12} strokeLinecap="round" />
            <ellipse cx={440} cy={230} rx={26} ry={12} fill="#fef08a" stroke="#0f172a" strokeWidth={3} />

            {/* Roadside Bench */}
            <rect x={760} y={665} width={400} height={24} rx={6} fill="#78350f" stroke="#0f172a" strokeWidth={4} />
            <rect x={760} y={620} width={400} height={22} rx={6} fill="#92400e" stroke="#0f172a" strokeWidth={4} />
            <rect x={785} y={640} width={16} height={115} fill="#451a03" stroke="#0f172a" strokeWidth={3} />
            <rect x={1115} y={640} width={16} height={115} fill="#451a03" stroke="#0f172a" strokeWidth={3} />

            <FatherCharacter
              x={960}
              y={570}
              scale={1.68}
              expression="sad"
              holdingBag={true}
              tears={true}
              lookY={1.5}
            />
          </svg>
          <RainOverlay intensity={45} opacity={0.45} />
        </AbsoluteFill>
      )}

      <CinematicVignette strength={0.58} />
    </AbsoluteFill>
  );
};
