import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FPS } from "../storyData";
import { FatherCharacter } from "../../../components/Characters";
import { CinematicVignette, LightningFlash, PuddleRipples, RainOverlay } from "../../../components/Atmosphere";
import { CameraRig } from "../../../components/CameraRig";

export const Scene3RainDeparture: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / FPS; // 0 .. 4.56s

  const fatherX = interpolate(timeSec, [0, 4.5], [520, 1440], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fatherScale = interpolate(timeSec, [0, 4.5], [1.65, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fatherY = interpolate(timeSec, [0, 4.5], [610, 565], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const walkPhase = frame * 0.24;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060b14", overflow: "hidden" }}>
      <CameraRig
        zoom={interpolate(timeSec, [0, 4.5], [1, 1.03])}
        shakeEvents={[{ startFrame: 44, durationFrames: 12, intensity: 6 }]}
      >
        {/* Background misty rain layer */}
        <RainOverlay intensity={45} windAngleDeg={12} opacity={0.28} />

        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="stormSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <radialGradient id="houseWarmLight" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.38} />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width={1920} height={740} fill="url(#stormSky)" />

        {/* Trees & Distant Hills */}
        <path
          d="M 0 670 Q 320 580 640 660 T 1280 640 T 1920 670 L 1920 750 L 0 750 Z"
          fill="#0f172a"
        />
        {[720, 1180, 1560].map((tx, i) => (
          <g key={i} transform={`translate(${tx}, 470)`} opacity={0.6}>
            <rect x={-10} y={80} width={20} height={150} fill="#0f172a" />
            <circle cx={0} cy={60} r={58} fill="#0f172a" />
          </g>
        ))}

        {/* Distant Utility Pole */}
        <line x1={1390} y1={320} x2={1390} y2={740} stroke="#1e293b" strokeWidth={10} />
        <line x1={1345} y1={345} x2={1435} y2={345} stroke="#1e293b" strokeWidth={6} />

        {/* House behind on the left with warm doorway light */}
        <g transform="translate(80, 320)">
          <rect x={0} y={130} width={340} height={310} fill="#334155" stroke="#0f172a" strokeWidth={5} />
          <polygon points="-30,130 170,10 370,130" fill="#1e293b" stroke="#0f172a" strokeWidth={5} />
          <rect x={60} y={220} width={90} height={100} fill="#fbbf24" stroke="#0f172a" strokeWidth={4} />
          <circle cx={105} cy={270} r={190} fill="url(#houseWarmLight)" />
          <rect x={200} y={240} width={85} height={200} fill="#451a03" stroke="#0f172a" strokeWidth={4} />
          <polygon points="200,440 285,440 430,520 170,520" fill="#fbbf24" opacity={0.14} />
        </g>

        {/* Wet Muddy Road & Animated Puddle Ripples */}
        <rect y={730} width={1920} height={350} fill="#111827" stroke="#0f172a" strokeWidth={4} />
        <PuddleRipples
          ripples={[
            { cx: 640, cy: 835, rx: 130, ry: 22, phase: 0.1 },
            { cx: 1250, cy: 810, rx: 160, ry: 24, phase: 0.6 },
          ]}
        />

        {/* Father Walking Away in Side Profile */}
        <FatherCharacter
          x={fatherX}
          y={fatherY}
          scale={fatherScale}
          pose="sideWalk"
          expression="sad"
          walkPhase={walkPhase}
          holdingBag={true}
        />
      </svg>

      {/* Foreground heavy rain */}
      <RainOverlay intensity={75} windAngleDeg={16} opacity={0.62} />
      </CameraRig>
      <LightningFlash flashFrame={44} />
      <CinematicVignette strength={0.65} />
    </AbsoluteFill>
  );
};
