import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";

// ===========================================================================
// SHARED COORDINATE CONSTANTS & AMBIENT MAP FOR ALL 7 SCENES
// ===========================================================================

export const PROJECT12_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // Scene 1 & Scene 7: চকবাজারের বটতলা, মকবুলের চা স্টল ও কাদের মোটরস
  banyanTreeX: 255,
  teaStallCounterPos: { x: 645, y: 695 },
  teaKettleSteamPos: { x: 635, y: 535 },
  benchLeftPos: { x: 650, y: 695 },
  benchRightPos: { x: 1185, y: 695 },
  garageShedPos: { x: 1520, y: 695 },
  tractorEnginePos: { x: 1475, y: 695 },

  // Scene 2: কাঁচা মেঠো পথ ও মতির উঠান (দুপুর)
  noonSunPos: { x: 1560, y: 130 },
  tetheredCowPos: { x: 300, y: 645 },
  cngStopPos: { x: 520, y: 695 },
  motiGatePos: { x: 1560, y: 695 },

  // Scene 3: মতির বৈঠকখানা
  shitalpatiCenter: { x: 960, y: 695 },
  bambooMoraPos: { x: 960, y: 695 },
  spittoonPos: { x: 340, y: 695 },
  waterTablePos: { x: 1545, y: 695 },

  // Scene 4: চায়ের স্টলের পেছনের বাঁশঝাড়ের মাচা
  machaCenterPos: { x: 960, y: 695 },
  machaDeckY: 625,
  toolboxPos: { x: 840, y: 625 },
  brokenRadioPos: { x: 1170, y: 625 },

  // Scene 5 & Scene 6: মতি সর্দারের উঠান (সন্ধ্যা/রাত)
  hurricaneLanternPos: { x: 960, y: 695 },
  lanternFlamePos: { x: 960, y: 635 },
  haystackPos: { x: 1605, y: 685 },
  briefcaseDropPos: { x: 845, y: 695 },
} as const;

export interface Project12AmbientConfig {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
}

export type Project12SceneKey =
  | "scene1"
  | "scene2"
  | "scene3"
  | "scene4"
  | "scene5"
  | "scene6"
  | "scene7";

export const PROJECT12_AMBIENT_MAP: Record<
  Project12SceneKey,
  Project12AmbientConfig
> = {
  scene1: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 320, y: 120 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: 635, y: 535 },
  },
  scene2: {
    setting: "village-morning",
    mood: "calm",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 1560, y: 130 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: -600, y: -600 },
  },
  scene3: {
    setting: "interior-modest",
    mood: "tense",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 1545, y: 560 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: -600, y: -600 },
  },
  scene4: {
    setting: "village-morning",
    mood: "tense",
    wallY: 550,
    groundY: 695,
    lampPos: { x: 1580, y: 140 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: -600, y: -600 },
  },
  scene5: {
    // Scene Animators can switch from "night-alley" (dusk gathering) to "fire-chaos" on smoke cue
    setting: "fire-chaos",
    mood: "tense",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 960, y: 635 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: 1605, y: 520 },
  },
  scene6: {
    setting: "night-alley",
    mood: "sad",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 960, y: 635 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: 1605, y: 535 },
  },
  scene7: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 320, y: 120 },
    fanPos: { x: -600, y: -600 },
    steamPos: { x: 565, y: 535 },
  },
};

// ===========================================================================
// 1. TeaStallBackdrop — Scenes 1 & 7 ("চকবাজারের বটতলা, চায়ের স্টল ও কাদের মোটরস")
// ===========================================================================

export const TeaStallBackdrop: React.FC<{
  variant?: "morning" | "garageMorning";
}> = ({ variant = "morning" }) => {
  const frame = useCurrentFrame();
  const isGarage = variant === "garageMorning";
  const kettleBob = Math.sin(frame * 0.45) * 1.4;
  const stallShiftX = isGarage ? -95 : 0;

  return (
    <g>
      <defs>
        <linearGradient id="p12-morning-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="52%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="p12-village-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d6a76c" />
          <stop offset="45%" stopColor="#b8844c" />
          <stop offset="100%" stopColor="#8c5a2b" />
        </linearGradient>
        <linearGradient id="p12-tin-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Layer 1: Morning Sky & Soft Sun Glow */}
      <rect x={0} y={0} width={1920} height={545} fill="url(#p12-morning-sky)" />
      <circle cx={1580} cy={130} r={105} fill="#fef08a" opacity={0.35} />
      <circle cx={1580} cy={130} r={54} fill="#fde047" />

      {/* Distant Lush Village Treeline & Paddy Field */}
      <path
        d="M 0 495 Q 190 450 380 488 Q 570 445 780 490 Q 1020 440 1280 486 Q 1550 448 1920 482 L 1920 555 L 0 555 Z"
        fill="#15803d"
        opacity={0.78}
      />
      <rect x={0} y={535} width={1920} height={58} fill="#65a30d" />

      {/* Rice Drying Yard Band (Golden Paddy Mat in Distance) */}
      <rect x={990} y={556} width={380} height={36} rx={4} fill="#eab308" opacity={0.85} />
      <line x1={1010} y1={574} x2={1350} y2={574} stroke="#ca8a04" strokeWidth={3} strokeDasharray="16 10" />

      {/* Sunny Village Dirt Path & Ground Horizon (y = 695) */}
      <rect
        x={0}
        y={590}
        width={1920}
        height={490}
        fill="url(#p12-village-soil)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <path
        d="M 0 685 Q 520 660 980 695 Q 1460 725 1920 688 L 1920 770 Q 1420 790 960 760 Q 480 735 0 765 Z"
        fill="#ca9559"
        opacity={0.55}
      />

      {/* Layer 2A: Chawk Bazaar Banyan Tree (`বটগাছ`, left) */}
      <g transform={`translate(${isGarage ? 185 : 245}, 695)`}>
        <ellipse cx={0} cy={4} rx={125} ry={16} fill="rgba(2, 6, 23, 0.28)" />
        {/* Exposed gnarled roots & trunk */}
        <path
          d="M -68 2 C -46 -32, -38 -105, -34 -245 L 34 -245 C 38 -105, 52 -32, 76 2 C 36 -8, 12 -4, 0 -18 C -14 -4, -38 -8, -68 2 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path
          d="M -18 -190 L -110 -290 M 16 -200 L 125 -285"
          stroke="#78350f"
          strokeWidth={22}
          strokeLinecap="round"
        />
        <path
          d="M -18 -190 L -110 -290 M 16 -200 L 125 -285"
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.45}
        />
        {/* Hanging aerial banyan roots */}
        {[-125, -82, 88, 134].map((rx, idx) => {
          const rootSway = Math.sin(frame * 0.05 + idx) * 4;
          return (
            <path
              key={idx}
              d={`M ${rx} -280 Q ${rx + rootSway} -175 ${rx + rootSway * 1.4} -65`}
              fill="none"
              stroke="#92400e"
              strokeWidth={6}
              strokeLinecap="round"
            />
          );
        })}
        {/* Multi-lobe banyan canopy */}
        <circle cx={-115} cy={-315} r={96} fill="#14532d" stroke={OUTLINE} strokeWidth={4.2} />
        <circle cx={115} cy={-310} r={98} fill="#14532d" stroke={OUTLINE} strokeWidth={4.2} />
        <circle cx={0} cy={-360} r={118} fill="#166534" stroke={OUTLINE} strokeWidth={4.5} />
        <circle cx={-68} cy={-295} r={82} fill="#15803d" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={68} cy={-290} r={84} fill="#15803d" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={0} cy={-328} r={74} fill="#22c55e" opacity={0.45} />
      </g>

      {/* Layer 2B: Tin-Roofed Tea Stall ("মকবুলের চা স্টল") */}
      <g transform={`translate(${660 + stallShiftX}, 695)`}>
        <ellipse cx={0} cy={4} rx={245} ry={15} fill="rgba(2, 6, 23, 0.28)" />
        {/* Back wooden stall wall & bamboo slats */}
        <rect
          x={-205}
          y={-275}
          width={410}
          height={275}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {[-165, -110, -55, 0, 55, 110, 165].map((bx) => (
          <line key={bx} x1={bx} y1={-275} x2={bx} y2={0} stroke="#451a03" strokeWidth={3} opacity={0.55} />
        ))}
        {/* Shelf with colorful glass biscuit jars */}
        <rect x={-180} y={-210} width={360} height={12} rx={2} fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
        {[
          { x: -140, fill: "#fef08a" },
          { x: -85, fill: "#fed7aa" },
          { x: -30, fill: "#fecaca" },
          { x: 35, fill: "#bbf7d0" },
        ].map((jar, idx) => (
          <g key={idx} transform={`translate(${jar.x}, -210)`}>
            <rect x={-16} y={-44} width={32} height={44} rx={6} fill={jar.fill} stroke={OUTLINE} strokeWidth={2.8} />
            <rect x={-13} y={-52} width={26} height={10} rx={3} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
          </g>
        ))}

        {/* Wooden Stall Pillars */}
        <rect x={-215} y={-285} width={20} height={285} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <rect x={195} y={-285} width={20} height={285} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />

        {/* Corrugated Tin Roof (ঢেউটিন) */}
        <polygon
          points="-255,-278 255,-278 228,-338 -228,-338"
          fill="url(#p12-tin-roof)"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {[-200, -150, -100, -50, 0, 50, 100, 150, 200].map((rx) => (
          <line key={rx} x1={rx} y1={-336} x2={rx * 1.08} y2={-280} stroke="#334155" strokeWidth={2.8} opacity={0.6} />
        ))}

        {/* Labeled Bangla Signboard */}
        <g transform="translate(0, -342)">
          <rect x={-155} y={-44} width={310} height={52} rx={8} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-147} y={-36} width={294} height={36} rx={5} fill="#b91c1c" />
          <text
            x={0}
            y={-11}
            textAnchor="middle"
            fill="#fef08a"
            fontSize={26}
            fontWeight="700"
            fontFamily="Hind Siliguri, sans-serif"
          >
            মকবুলের চা স্টল
          </text>
        </g>

        {/* Wooden Front Counter */}
        <rect
          x={-215}
          y={-102}
          width={430}
          height={102}
          rx={4}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={-225}
          y={-110}
          width={450}
          height={16}
          rx={4}
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Kerosene Stove + Boiling Aluminum Kettle + Animated Steam */}
        <g transform="translate(-25, -110)">
          {/* Stove body */}
          <rect x={-32} y={-38} width={64} height={38} rx={6} fill="#334155" stroke={OUTLINE} strokeWidth={3.5} />
          <ellipse cx={0} cy={-38} rx={26} ry={6} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} />
          {/* Blue-orange burner glow (0px stroke) */}
          <ellipse cx={0} cy={-41} rx={16} ry={5} fill="#fb923c" opacity={0.85} />
          <ellipse cx={0} cy={-41} rx={9} ry={3} fill="#38bdf8" opacity={0.9} />
          {/* Aluminum Kettle */}
          <g transform={`translate(0, ${-42 + kettleBob})`}>
            <path
              d="M -24 0 C -28 -26, 28 -26, 24 0 Z"
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            <rect x={-13} y={-28} width={26} height={8} rx={3} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.5} />
            <path d="M -23 -10 L -40 -22 L -36 -27 L -20 -16" fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3} />
            <path d="M -16 -24 Q 0 -44 16 -24" fill="none" stroke={OUTLINE} strokeWidth={4} />
          </g>
          {/* Animated Steam Puff from Spout (0px stroke) */}
          {[0, 1, 2].map((i) => {
            const c = ((frame + i * 16) % 48) / 48;
            return (
              <circle
                key={i}
                cx={-42 - c * 10 + Math.sin(frame * 0.2 + i) * 4}
                cy={-68 - c * 46}
                r={5 + c * 9}
                fill="#ffffff"
                opacity={(1 - c) * 0.55}
              />
            );
          })}
        </g>

        {/* Ceramic Teacups & Counter Biscuit Jar */}
        <g transform="translate(88, -110)">
          <rect x={-12} y={-18} width={18} height={18} rx={3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.6} />
          <rect x={14} y={-18} width={18} height={18} rx={3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.6} />
          <rect x={46} y={-44} width={34} height={44} rx={7} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3} />
          <rect x={49} y={-50} width={28} height={9} rx={3} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
        </g>
      </g>

      {/* Bamboo Benches (`বাঁশের বেঞ্চ`, y = 695) */}
      {!isGarage && (
        <>
          <BambooBenchProp x={650} y={695} width={260} />
          <BambooBenchProp x={1185} y={695} width={260} />
        </>
      )}
      {isGarage && <BambooBenchProp x={620} y={695} width={240} />}

      {/* Layer 2C (Scene 7 only): Kader's Garage Shed ("কাদের মোটরস") & Tractor Engine Stand */}
      {isGarage && (
        <g transform="translate(1490, 695)">
          <ellipse cx={0} cy={4} rx={270} ry={16} fill="rgba(2, 6, 23, 0.3)" />
          {/* Garage back wall & corrugated shed */}
          <rect
            x={-225}
            y={-295}
            width={450}
            height={295}
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <polygon
            points="-260,-292 260,-292 230,-352 -230,-352"
            fill="#0284c7"
            stroke={OUTLINE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Signboard: কাদের মোটরস */}
          <g transform="translate(0, -356)">
            <rect x={-150} y={-42} width={300} height={48} rx={8} fill="#fef08a" stroke={OUTLINE} strokeWidth={4} />
            <rect x={-142} y={-34} width={284} height={32} rx={5} fill="#0f172a" />
            <text
              x={0}
              y={-11}
              textAnchor="middle"
              fill="#38bdf8"
              fontSize={25}
              fontWeight="700"
              fontFamily="Hind Siliguri, sans-serif"
            >
              কাদের মোটরস
            </text>
          </g>
          {/* Tool Rack on Shed Wall */}
          <rect x={-185} y={-230} width={160} height={14} rx={3} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
          {[-165, -130, -95, -60].map((tx, idx) => (
            <rect
              key={idx}
              x={tx}
              y={-216}
              width={10}
              height={42 + (idx % 2) * 12}
              rx={4}
              fill={idx === 2 ? "#ef4444" : "#cbd5e1"}
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
          ))}
          {/* Hanging red grease rag */}
          <path d="M 130 -220 L 164 -220 L 170 -168 L 126 -174 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={3} />

          {/* Rural Diesel Tractor Engine Stand (centerpiece for Scene 7 work) */}
          <g transform="translate(-15, 0)">
            <ellipse cx={0} cy={3} rx={115} ry={13} fill="rgba(2, 6, 23, 0.36)" />
            {/* Steel stand frame */}
            <rect x={-82} y={-68} width={164} height={18} rx={4} fill="#475569" stroke={OUTLINE} strokeWidth={3.8} />
            <rect x={-72} y={-50} width={18} height={50} fill="#334155" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={54} y={-50} width={18} height={50} fill="#334155" stroke={OUTLINE} strokeWidth={3.5} />
            {/* Green diesel engine block */}
            <rect x={-58} y={-144} width={112} height={76} rx={10} fill="#15803d" stroke={OUTLINE} strokeWidth={4.2} />
            <rect x={-46} y={-166} width={78} height={24} rx={5} fill="#22c55e" stroke={OUTLINE} strokeWidth={3.5} />
            {/* Flywheel */}
            <circle cx={-66} cy={-106} r={34} fill="#64748b" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={-66} cy={-106} r={14} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
            {/* Nozzle pipe & vertical exhaust */}
            <rect x={36} y={-224} width={14} height={60} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={54} y={-124} width={32} height={14} rx={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3} />
          </g>
        </g>
      )}
    </g>
  );
};

const BambooBenchProp: React.FC<{ x: number; y: number; width?: number }> = ({
  x,
  y,
  width = 250,
}) => {
  const hw = width / 2;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={3} rx={hw + 12} ry={11} fill="rgba(2, 6, 23, 0.28)" />
      {/* Bamboo legs */}
      <rect x={-hw + 18} y={-54} width={16} height={54} rx={4} fill="#a16207" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={hw - 34} y={-54} width={16} height={54} rx={4} fill="#a16207" stroke={OUTLINE} strokeWidth={3.5} />
      {/* Cross brace */}
      <rect x={-hw + 22} y={-24} width={width - 44} height={10} rx={3} fill="#854d0e" stroke={OUTLINE} strokeWidth={2.8} />
      {/* Bamboo seat planks */}
      <rect x={-hw} y={-62} width={width} height={16} rx={6} fill="#eab308" stroke={OUTLINE} strokeWidth={4} />
      <line x1={-hw + 12} y1={-54} x2={hw - 12} y2={-54} stroke="#854d0e" strokeWidth={2.5} opacity={0.65} />
      {/* Bamboo joint rings */}
      {[-hw * 0.45, 0, hw * 0.45].map((jx) => (
        <line key={jx} x1={jx} y1={-62} x2={jx} y2={-46} stroke={OUTLINE} strokeWidth={2.6} />
      ))}
    </g>
  );
};

// ===========================================================================
// 2. VillageRoadYardBackdrop & YellowCngAuto — Scene 2 ("কাঁচা মেঠো পথ ও মতির উঠান")
// ===========================================================================

export const VillageRoadYardBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const tailSwish = Math.sin(frame * 0.18) * 14;
  const shimmerX = Math.sin(frame * 0.08) * 28;

  return (
    <g>
      <defs>
        <linearGradient id="p12-noon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="55%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
        <linearGradient id="p12-dust-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eab308" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
      </defs>

      {/* Scorching Noon Sky + Overhead Sun Glare (0px stroke) */}
      <rect x={0} y={0} width={1920} height={560} fill="url(#p12-noon-sky)" />
      <circle cx={1560} cy={130} r={140} fill="#fef08a" opacity={0.32} />
      <circle cx={1560} cy={130} r={62} fill="#fef9c3" />
      {/* Subtle Heat Shimmer Waves (0px hero stroke) */}
      {[490, 515, 538].map((hy, idx) => (
        <path
          key={idx}
          d={`M ${120 + shimmerX + idx * 140} ${hy} Q ${360 + shimmerX} ${hy - 8} ${600 + shimmerX} ${hy} T ${1080 + shimmerX} ${hy}`}
          fill="none"
          stroke="#fef9c3"
          strokeWidth={4}
          opacity={0.32}
        />
      ))}

      {/* Betel-Nut (`সুপারি`) Grove Silhouette on Horizon */}
      <g>
        {[140, 235, 345, 450, 580, 710, 845].map((px, idx) => {
          const h = 230 + (idx % 3) * 45;
          const sway = Math.sin(frame * 0.05 + idx) * 4;
          return (
            <g key={idx} transform={`translate(${px}, 565)`}>
              <path
                d={`M 0 0 Q ${sway} ${-h * 0.5} ${sway * 1.4} ${-h}`}
                fill="none"
                stroke="#4d7c0f"
                strokeWidth={9}
                strokeLinecap="round"
              />
              {[-38, -14, 14, 38].map((ang, k) => (
                <path
                  key={k}
                  d={`M ${sway * 1.4} ${-h} Q ${sway * 1.4 + ang} ${-h - 18} ${sway * 1.4 + ang * 1.3} ${-h + 12}`}
                  fill="none"
                  stroke="#15803d"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              ))}
            </g>
          );
        })}
      </g>

      {/* Distant Green Bank + Cracked Dusty Mud Road (y = 560..1080) */}
      <rect x={0} y={548} width={1920} height={64} fill="#65a30d" />
      <rect
        x={0}
        y={605}
        width={1920}
        height={475}
        fill="#d4a36a"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <rect x={0} y={605} width={1920} height={475} fill="url(#p12-dust-road)" opacity={0.45} />

      {/* Cracked Noon Mud Lines & Dusty Wheel Ruts */}
      <g stroke="#78350f" strokeWidth={2.5} opacity={0.42} fill="none">
        <path d="M 80 658 L 135 668 L 160 684 M 135 668 L 118 688" />
        <path d="M 740 676 L 795 668 L 835 688 M 795 668 L 812 652" />
        <path d="M 0 708 Q 520 698 1120 712 T 1920 702" strokeWidth={5} opacity={0.28} />
      </g>

      {/* Tethered Village Cow Chewing Cud in Distance (`x = 300, y = 645`) */}
      <g transform="translate(300, 645) scale(0.84)">
        <ellipse cx={0} cy={4} rx={58} ry={10} fill="rgba(2, 6, 23, 0.25)" />
        {/* Wooden tether peg & rope */}
        <rect x={-96} y={-14} width={10} height={20} rx={2} fill="#78350f" stroke={OUTLINE} strokeWidth={2.6} />
        <path d="M -90 -8 Q -64 6 -48 -30" fill="none" stroke="#a16207" strokeWidth={3} />
        {/* Legs */}
        {[-32, -16, 16, 32].map((lx) => (
          <rect key={lx} x={lx - 5} y={-24} width={10} height={28} rx={3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.8} />
        ))}
        {/* Cow body */}
        <ellipse cx={0} cy={-38} rx={44} ry={24} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3.5} />
        <ellipse cx={8} cy={-44} rx={16} ry={11} fill="#334155" />
        <ellipse cx={-20} cy={-32} rx={10} ry={8} fill="#334155" />
        {/* Swishing tail */}
        <path d={`M 42 -42 Q ${58 + tailSwish * 0.4} -26 ${50 + tailSwish} -12`} fill="none" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
        {/* Head */}
        <ellipse cx={-48} cy={-44} rx={17} ry={14} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3.2} />
        <path d="M -54 -56 L -60 -66 M -40 -56 L -34 -66" stroke="#cbd5e1" strokeWidth={4} strokeLinecap="round" />
        <circle cx={-53} cy={-46} r={2.5} fill={OUTLINE} />
      </g>

      {/* Moti's Courtyard Mud/Tin House & Bamboo Gate on Right (`x = 1320..1920`) */}
      <g transform="translate(1620, 695)">
        <ellipse cx={0} cy={4} rx={250} ry={15} fill="rgba(2, 6, 23, 0.25)" />
        {/* House mud walls & tin roof */}
        <rect x={-165} y={-270} width={330} height={210} fill="#d97706" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={-165} y={-110} width={330} height={50} fill="#92400e" opacity={0.45} />
        <polygon
          points="-205,-268 205,-268 175,-334 -175,-334"
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Wooden window & doorway */}
        <rect x={-110} y={-215} width={74} height={64} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={28} y={-220} width={88} height={160} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Woven Bamboo Yard Gate & Fence */}
        <rect x={-310} y={-126} width={150} height={126} fill="#eab308" stroke={OUTLINE} strokeWidth={3.8} />
        {[-285, -260, -235, -210, -185].map((fx) => (
          <line key={fx} x1={fx} y1={-126} x2={fx} y2={0} stroke="#78350f" strokeWidth={3} />
        ))}
        <line x1={-310} y1={-90} x2={-160} y2={-90} stroke="#78350f" strokeWidth={6} />
        <line x1={-310} y1={-36} x2={-160} y2={-36} stroke="#78350f" strokeWidth={6} />
      </g>
    </g>
  );
};

export const YellowCngAuto: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  isMoving?: boolean;
  honking?: boolean;
}> = ({
  x = 520,
  y = 695,
  scale = 1,
  flipX = false,
  isMoving = false,
  honking = false,
}) => {
  const frame = useCurrentFrame();
  const bounce = isMoving ? Math.sin(frame * 0.9) * 3.5 : Math.sin(frame * 0.35) * 1.1;
  const wheelRot = isMoving ? frame * 18 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Ground Contact Shadow */}
      <ellipse cx={0} cy={4} rx={165} ry={16} fill="rgba(2, 6, 23, 0.34)" />

      {/* Exhaust smoke puffs behind rear */}
      {[0, 1, 2].map((i) => {
        const c = ((frame + i * 10) % 30) / 30;
        const speedMul = isMoving ? 1.5 : 0.7;
        return (
          <circle
            key={i}
            cx={-155 - c * 65 * speedMul}
            cy={-24 - c * 28}
            r={7 + c * 14}
            fill="#cbd5e1"
            opacity={(1 - c) * 0.52}
          />
        );
      })}

      <g transform={`translate(0, ${bounce})`}>
        {/* Green CNG Roof Canvas */}
        <path
          d="M -120 -168 C -110 -214, 86 -212, 118 -164 L 112 -142 L -126 -142 Z"
          fill="#15803d"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Iconic Yellow Body Shell */}
        <path
          d="M -132 -142 L -142 -42 C -142 -26, -128 -22, -106 -22 L 128 -22 C 148 -22, 154 -56, 134 -96 L 104 -142 Z"
          fill="#facc15"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Passenger Cutout Window & Green Safety Grill Bars */}
        <path
          d="M -98 -134 L 22 -134 L 22 -52 L -98 -52 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <line x1={-98} y1={-94} x2={22} y2={-94} stroke="#22c55e" strokeWidth={5} />
        <line x1={-58} y1={-134} x2={-58} y2={-52} stroke="#22c55e" strokeWidth={4} />
        <line x1={-18} y1={-134} x2={-18} y2={-52} stroke="#22c55e" strokeWidth={4} />

        {/* Windshield & Driver Cab */}
        <polygon
          points="36,-134 94,-134 114,-86 36,-86"
          fill="#bae6fd"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <line x1={52} y1={-124} x2={72} y2={-94} stroke="#ffffff" strokeWidth={3} opacity={0.75} strokeLinecap="round" />

        {/* Headlight & Chrome Bumper */}
        <circle cx={142} cy={-66} r={12} fill="#fef08a" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={128} y={-40} width={28} height={11} rx={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />

        {/* Red Bulb Horn Accent when Honking */}
        {honking && (
          <g transform="translate(158, -110)">
            <path d="M 8 -14 L 28 -24 M 12 0 L 34 0 M 8 14 L 28 24" stroke="#ef4444" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {/* Wheels (Front + Rear) */}
        {[-92, 98].map((wx, idx) => (
          <g key={idx} transform={`translate(${wx}, -22)`}>
            <path d="M -32 -12 Q 0 -46 32 -12" fill="#eab308" stroke={OUTLINE} strokeWidth={4} />
            <g transform={`rotate(${wheelRot})`}>
              <circle cx={0} cy={0} r={24} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.2} />
              <circle cx={0} cy={0} r={11} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
              <line x1={-11} y1={0} x2={11} y2={0} stroke={OUTLINE} strokeWidth={2.4} />
              <line x1={0} y1={-11} x2={0} y2={11} stroke={OUTLINE} strokeWidth={2.4} />
            </g>
          </g>
        ))}
      </g>
    </g>
  );
};

// ===========================================================================
// 3. MotiVerandaBackdrop — Scene 3 ("মতির বৈঠকখানা")
// ===========================================================================

export const MotiVerandaBackdrop: React.FC = () => {
  return (
    <g>
      <defs>
        <linearGradient id="p12-veranda-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="p12-mud-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {/* Warm Mud-Walled Veranda Back Wall */}
      <rect x={0} y={0} width={1920} height={615} fill="url(#p12-veranda-wall)" />

      {/* Woven Bamboo Upper Lattice Band (`বেড়া`) */}
      <rect x={0} y={0} width={1920} height={155} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      {Array.from({ length: 24 }).map((_, i) => (
        <line
          key={i}
          x1={i * 85}
          y1={0}
          x2={i * 85 + 65}
          y2={155}
          stroke="#78350f"
          strokeWidth={4}
          opacity={0.65}
        />
      ))}

      {/* Wooden Veranda Support Pillars */}
      {[210, 1710].map((px) => (
        <g key={px} transform={`translate(${px}, 0)`}>
          <rect x={-26} y={95} width={52} height={600} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
          <rect x={-36} y={668} width={72} height={27} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        </g>
      ))}

      {/* Open Veranda Window Looking Out to Afternoon Palm Sky */}
      <g transform="translate(650, 225)">
        <rect x={0} y={0} width={620} height={220} rx={8} fill="#7dd3fc" stroke={OUTLINE} strokeWidth={4.5} />
        <path d="M 0 175 Q 160 140 320 170 T 620 160 L 620 220 L 0 220 Z" fill="#15803d" />
        {[155, 310, 465].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={220} stroke="#451a03" strokeWidth={8} />
        ))}
        <rect x={-10} y={214} width={640} height={16} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Hanging Palm-Leaf Hand Fan (`তালপাখা`) & Wall Calendar */}
      <g transform="translate(380, 240)">
        <rect x={0} y={0} width={115} height={145} rx={4} fill="#fefce8" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={10} y={10} width={95} height={55} fill="#dc2626" />
        <line x1={18} y1={85} x2={96} y2={85} stroke="#334155" strokeWidth={4} />
        <line x1={18} y1={108} x2={82} y2={108} stroke="#64748b" strokeWidth={3} />
      </g>
      <PalmHandFanProp x={1440} y={295} scale={0.95} rotation={-18} />

      {/* Packed Mud Veranda Floor (Horizon at y = 695) */}
      <rect
        x={0}
        y={612}
        width={1920}
        height={468}
        fill="url(#p12-mud-floor)"
        stroke={OUTLINE}
        strokeWidth={4}
      />

      {/* Woven `শীতলপাটি` Floor Mat (`y = 656..746`) */}
      <g transform="translate(960, 698)">
        <ellipse cx={0} cy={14} rx={525} ry={22} fill="rgba(2, 6, 23, 0.22)" />
        <polygon
          points="-520,-34 520,-34 565,36 -565,36"
          fill="#fef08a"
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <polygon points="-500,-24 500,-24 538,26 -538,26" fill="none" stroke="#dc2626" strokeWidth={4} />
        {[-360, -180, 0, 180, 360].map((wx) => (
          <line key={wx} x1={wx} y1={-32} x2={wx * 1.07} y2={34} stroke="#ca8a04" strokeWidth={2.5} opacity={0.55} />
        ))}
      </g>

      {/* Center Bamboo `মোড়া` Stool (`x = 960, y = 695`) */}
      <g transform="translate(960, 695)">
        <ellipse cx={0} cy={4} rx={68} ry={12} fill="rgba(2, 6, 23, 0.34)" />
        <path
          d="M -48 -78 C -30 -40, -30 -35, -52 0 L 52 0 C 30 -35, 30 -40, 48 -78 Z"
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <ellipse cx={0} cy={-78} rx={48} ry={13} fill="#fbbf24" stroke={OUTLINE} strokeWidth={4} />
        <line x1={-38} y1={-52} x2={38} y2={-14} stroke="#78350f" strokeWidth={3} />
        <line x1={38} y1={-52} x2={-38} y2={-14} stroke="#78350f" strokeWidth={3} />
      </g>

      {/* Brass Spittoon (`পিকদানি`) near Zohra's corner */}
      <g transform="translate(340, 695)">
        <ellipse cx={0} cy={3} rx={32} ry={8} fill="rgba(2, 6, 23, 0.3)" />
        <path
          d="M -18 0 L -12 -24 L -24 -40 L 24 -40 L 12 -24 L 18 0 Z"
          fill="#fbbf24"
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      </g>

      {/* Side Wooden Table with Clay Water Pitcher (`মাটির কলসি`) & Brass Glass */}
      <g transform="translate(1545, 695)">
        <ellipse cx={0} cy={4} rx={88} ry={12} fill="rgba(2, 6, 23, 0.3)" />
        <rect x={-64} y={-78} width={14} height={78} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={50} y={-78} width={14} height={78} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={-76} y={-88} width={152} height={16} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
        {/* Clay pitcher */}
        <ellipse cx={-20} cy={-114} rx={28} ry={26} fill="#9a3412" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={-32} y={-148} width={24} height={14} rx={3} fill="#7c2d12" stroke={OUTLINE} strokeWidth={3} />
        {/* Brass glass */}
        <polygon points="24,-88 46,-88 50,-116 20,-116" fill="#fbbf24" stroke={OUTLINE} strokeWidth={3} />
      </g>
    </g>
  );
};

// ===========================================================================
// 4. BambooMachaBackdrop — Scene 4 ("চায়ের স্টলের পেছনের মাচা")
// ===========================================================================

export const BambooMachaBackdrop: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <g>
      <defs>
        <linearGradient id="p12-afternoon-grove-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#bef264" />
          <stop offset="100%" stopColor="#4d7c0f" />
        </linearGradient>
      </defs>

      {/* Filtered Late-Afternoon Bamboo Grove Sky */}
      <rect x={0} y={0} width={1920} height={630} fill="url(#p12-afternoon-grove-sky)" />

      {/* Dense Swaying Bamboo Stalks (`বাঁশঝাড়`) */}
      {[120, 210, 310, 440, 1480, 1590, 1695, 1805].map((bx, idx) => {
        const lean = (idx % 2 === 0 ? -1 : 1) * (4 + (idx % 3) * 2);
        const sway = Math.sin(frame * 0.045 + idx) * 2.2;
        return (
          <g key={idx} transform={`translate(${bx}, 635) rotate(${lean + sway})`}>
            <rect x={-11} y={-660} width={22} height={660} fill={idx % 2 === 0 ? "#4d7c0f" : "#65a30d"} stroke={OUTLINE} strokeWidth={3.2} />
            {[-120, -240, -360, -480].map((jy) => (
              <g key={jy}>
                <line x1={-13} y1={jy} x2={13} y2={jy} stroke="#365314" strokeWidth={5} />
                <ellipse cx={26} cy={jy - 18} rx={22} ry={6} fill="#3f6212" stroke={OUTLINE} strokeWidth={2} />
                <ellipse cx={-24} cy={jy - 32} rx={20} ry={5.5} fill="#4d7c0f" stroke={OUTLINE} strokeWidth={2} />
              </g>
            ))}
          </g>
        );
      })}

      {/* Shaded Mud Clearing Ground (`y = 620..1080`) */}
      <rect
        x={0}
        y={620}
        width={1920}
        height={460}
        fill="#78512d"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse cx={960} cy={695} rx={760} ry={42} fill="#5c3a1e" opacity={0.45} />

      {/* Elevated Bamboo `মাচা` Platform (`x = 560..1360, deck at y = 625, feet at y = 695`) */}
      <g transform="translate(960, 695)">
        <ellipse cx={0} cy={5} rx={425} ry={16} fill="rgba(2, 6, 23, 0.34)" />
        {/* Support posts */}
        {[-350, -120, 120, 350].map((lx) => (
          <rect
            key={lx}
            x={lx - 12}
            y={-72}
            width={24}
            height={72}
            rx={4}
            fill="#854d0e"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        ))}
        {/* Bamboo crossbeam & slatted platform */}
        <rect x={-390} y={-84} width={780} height={20} rx={6} fill="#eab308" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={-375} y={-68} width={750} height={12} rx={3} fill="#a16207" stroke={OUTLINE} strokeWidth={3} />
        {[-300, -200, -100, 0, 100, 200, 300].map((sx) => (
          <line key={sx} x1={sx} y1={-84} x2={sx} y2={-64} stroke={OUTLINE} strokeWidth={2.5} />
        ))}
      </g>

      {/* Open Iron Mechanic Toolbox (`x = 840, y = 625`) */}
      <g transform="translate(840, 615)">
        <ellipse cx={0} cy={2} rx={58} ry={8} fill="rgba(2, 6, 23, 0.32)" />
        {/* Open lid behind */}
        <rect x={-46} y={-62} width={92} height={24} rx={4} fill="#991b1b" stroke={OUTLINE} strokeWidth={3.5} />
        {/* Toolbox body */}
        <rect x={-48} y={-40} width={96} height={40} rx={5} fill="#dc2626" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-16} y={-24} width={32} height={10} rx={2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.5} />
        {/* Protruding wrenches & screwdriver */}
        <rect x={-32} y={-58} width={9} height={26} rx={3} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
        <rect x={14} y={-60} width={8} height={28} rx={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
      </g>

      {/* Old Broken Vintage Radio (`x = 1170, y = 615`) */}
      <g transform="translate(1170, 615)">
        <ellipse cx={0} cy={2} rx={44} ry={7} fill="rgba(2, 6, 23, 0.3)" />
        <line x1={22} y1={-46} x2={44} y2={-86} stroke="#94a3b8" strokeWidth={3.5} strokeLinecap="round" />
        <rect x={-38} y={-46} width={76} height={46} rx={7} fill="#475569" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={-28} y={-36} width={34} height={26} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.4} />
        <circle cx={20} cy={-26} r={7} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
        <circle cx={20} cy={-12} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
      </g>
    </g>
  );
};

// ===========================================================================
// 5. CourtyardDuskBackdrop — Scenes 5 & 6 (Locked Dusk/Night Location Continuity)
// ===========================================================================

export const CourtyardDuskBackdrop: React.FC<{
  phase?: "dusk" | "smoke" | "aftermath";
}> = ({ phase = "dusk" }) => {
  const frame = useCurrentFrame();
  const flicker = 0.86 + Math.sin(frame * 0.55) * 0.14;

  return (
    <g>
      <defs>
        <linearGradient id="p12-night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="p12-lantern-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.52 * flicker} />
          <stop offset="45%" stopColor="#f59e0b" stopOpacity={0.22 * flicker} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Locked Dusk/Night Sky (`#0f172a` / `#1e293b`) */}
      <rect x={0} y={0} width={1920} height={600} fill="url(#p12-night-sky)" />

      {/* Crescent Moon & Quiet Stars (0px stroke) */}
      <circle cx={280} cy={125} r={34} fill="#fef3c7" />
      <circle cx={294} cy={116} r={28} fill="#020617" />
      {[
        [140, 90],
        [460, 75],
        [780, 110],
        [1120, 82],
        [1450, 125],
        [1760, 70],
      ].map(([sx, sy], idx) => (
        <circle key={idx} cx={sx} cy={sy} r={2.4} fill="#f8fafc" opacity={0.65} />
      ))}

      {/* Moti's Mud House Facade in Night Background */}
      <g transform="translate(520, 610)">
        <rect x={-260} y={-230} width={520} height={230} fill="#334155" stroke={OUTLINE} strokeWidth={4.2} />
        <polygon points="-295,-228 295,-228 255,-295 -255,-295" fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Warm lit window & shadowed doorway */}
        <rect x={-180} y={-165} width={78} height={66} rx={4} fill="#f59e0b" opacity={0.75} stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={25} y={-180} width={96} height={180} rx={4} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.8} />
      </g>

      {/* Bamboo Boundary Fence */}
      <rect x={0} y={505} width={1920} height={95} fill="#1e293b" opacity={0.55} />
      <line x1={0} y1={545} x2={1920} y2={545} stroke="#0f172a" strokeWidth={6} />

      {/* Packed Mud Courtyard Floor (`y = 600..1080`, Horizon at `y = 695`) */}
      <rect
        x={0}
        y={600}
        width={1920}
        height={480}
        fill="#291d14"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse cx={960} cy={695} rx={680} ry={48} fill="#3f2e21" opacity={0.62} />

      {/* Haystack (`খড়ের গাদা`) on Far Right (`x = 1605, y = 685`) */}
      <g transform="translate(1605, 685)">
        <ellipse cx={0} cy={5} rx={175} ry={18} fill="rgba(2, 6, 23, 0.45)" />
        {/* Central bamboo pole */}
        <rect x={-8} y={-270} width={16} height={270} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
        {/* Conical straw mound */}
        <path
          d="M -155 0 C -145 -115, -65 -215, 0 -238 C 65 -215, 145 -115, 155 0 Z"
          fill="#a16207"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path
          d="M -110 -52 Q 0 -38 110 -52 M -78 -118 Q 0 -106 78 -118"
          fill="none"
          stroke="#78350f"
          strokeWidth={4}
        />

        {/* Smoke / Charred Base behind haystack in `smoke` or `aftermath` */}
        {phase !== "dusk" && (
          <g transform="translate(-88, -12)">
            {/* Charred wet leaf pile anchored solidly on ground (no floating flames!) */}
            <ellipse cx={0} cy={6} rx={62} ry={14} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
            <ellipse cx={0} cy={2} rx={42} ry={9} fill="#334155" />
            {phase === "smoke" && (
              <>
                <ellipse cx={-12} cy={0} rx={16} ry={7} fill="#ea580c" opacity={0.78 * flicker} />
                <ellipse cx={14} cy={1} rx={12} ry={6} fill="#f59e0b" opacity={0.72 * flicker} />
              </>
            )}
            {/* Multi-variant billowing smoke plumes (0px stroke) */}
            {Array.from({ length: phase === "smoke" ? 8 : 3 }).map((_, idx) => {
              const speed = phase === "smoke" ? 2.4 : 1.1;
              const cycle = ((frame * speed + idx * 18) % 120) / 120;
              const sy = -18 - cycle * (phase === "smoke" ? 290 : 175);
              const sx = Math.sin(cycle * Math.PI * 2 + idx) * 26 - cycle * 22;
              const r = (phase === "smoke" ? 24 : 14) + cycle * 38;
              return (
                <circle
                  key={idx}
                  cx={sx}
                  cy={sy}
                  r={r}
                  fill={phase === "smoke" ? "#cbd5e1" : "#94a3b8"}
                  opacity={(1 - cycle) * (phase === "smoke" ? 0.56 : 0.28)}
                />
              );
            })}
          </g>
        )}
      </g>

      {/* Glowing Central Kerosene Hurricane Lantern (`হ্যারিকেন`, `x = 960, y = 695`) */}
      <g transform="translate(960, 695)">
        {/* Warm radial floor & air pool (0px stroke) */}
        <circle cx={0} cy={-58} r={260} fill="url(#p12-lantern-glow)" />
        <ellipse cx={0} cy={4} rx={52} ry={11} fill="rgba(2, 6, 23, 0.48)" />
        {/* Wooden stand block */}
        <rect x={-34} y={-20} width={68} height={20} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3.2} />
        {/* Lantern fuel base */}
        <ellipse cx={0} cy={-24} rx={24} ry={10} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.2} />
        {/* Glass chimney + flickering flame */}
        <path
          d="M -16 -32 C -22 -48, -22 -66, -12 -78 L 12 -78 C 22 -66, 22 -48, 16 -32 Z"
          fill="#fef3c7"
          opacity={0.82}
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <path
          d={`M 0 ${-42} Q -7 ${-56 * flicker} 0 ${-66 * flicker} Q 7 ${-56 * flicker} 0 -42 Z`}
          fill="#f97316"
        />
        <ellipse cx={0} cy={-50} rx={3.5} ry={6 * flicker} fill="#fef08a" />
        {/* Top cap & wire handle */}
        <path d="M -22 -84 Q 0 -114 22 -84" fill="none" stroke="#94a3b8" strokeWidth={3.2} />
        <rect x={-16} y={-86} width={32} height={9} rx={3} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
      </g>
    </g>
  );
};

// ===========================================================================
// 6. STORY-SPECIFIC MULTI-PART PROPS
// ===========================================================================

/** Oversized red-blue striped airmail letter `"FROM LONDON"` for Scene 1 */
export const AirmailEnvelopeProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <ellipse cx={0} cy={30} rx={58} ry={8} fill="rgba(2, 6, 23, 0.25)" />
    <rect x={-56} y={-34} width={112} height={68} rx={5} fill="#fefce8" stroke={OUTLINE} strokeWidth={3.8} />
    {/* Alternating red & blue airmail edge stripes */}
    {[-44, -22, 0, 22, 44].map((sx, idx) => (
      <g key={idx}>
        <rect x={sx - 7} y={-32} width={12} height={7} fill={idx % 2 === 0 ? "#dc2626" : "#1d4ed8"} />
        <rect x={sx - 7} y={25} width={12} height={7} fill={idx % 2 === 0 ? "#1d4ed8" : "#dc2626"} />
      </g>
    ))}
    {/* Envelope flap lines */}
    <polyline points="-54,-24 0,6 54,-24" fill="none" stroke={OUTLINE} strokeWidth={2.6} />
    {/* Royal stamp */}
    <rect x={26} y={-20} width={20} height={22} rx={2} fill="#e11d48" stroke={OUTLINE} strokeWidth={2} />
    <text x={-14} y={20} textAnchor="middle" fill="#1e3a8a" fontSize={10.5} fontWeight="800" fontFamily="sans-serif">
      FROM LONDON
    </text>
  </g>
);

/** Giant shiny red briefcase — supports `"closed" | "popping" | "spilledOpen"` */
export const RedBriefcaseProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  state?: "closed" | "popping" | "spilledOpen";
}> = ({ x, y, scale = 1, rotation = 0, state = "closed" }) => {
  if (state === "spilledOpen") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
        <ellipse cx={0} cy={12} rx={165} ry={22} fill="rgba(2, 6, 23, 0.38)" />
        {/* Open upper lid resting back */}
        <rect x={-72} y={-88} width={144} height={62} rx={8} fill="#b91c1c" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-62} y={-78} width={124} height={44} rx={5} fill="#fee2e2" stroke={OUTLINE} strokeWidth={2.5} />
        {/* Lower open shell */}
        <rect x={-76} y={-28} width={152} height={54} rx={8} fill="#dc2626" stroke={OUTLINE} strokeWidth={4} />

        {/* 4 Old Patched Burmese Lungis spilling across dirt */}
        <g>
          <path d="M -126 12 Q -88 -12 -46 8 L -52 34 Q -92 22 -128 32 Z" fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3} />
          <rect x={-96} y={10} width={18} height={14} fill="#93c5fd" stroke={OUTLINE} strokeWidth={2} />
          <path d="M -52 14 Q -10 -4 34 18 L 28 40 Q -12 32 -54 38 Z" fill="#0f766e" stroke={OUTLINE} strokeWidth={3} />
          <path d="M 38 4 Q 82 -14 128 12 L 122 36 Q 82 26 36 32 Z" fill="#7c2d12" stroke={OUTLINE} strokeWidth={3} />
          <path d="M -16 -24 Q 24 -42 66 -18 L 58 6 Q 18 -4 -18 2 Z" fill="#4338ca" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* 2 Worn Soap Bars + 1 Salt Packet ("লবণ") + Old Newspapers */}
        <rect x={-96} y={-14} width={28} height={16} rx={5} fill="#f472b6" stroke={OUTLINE} strokeWidth={2.6} />
        <rect x={76} y={-12} width={28} height={16} rx={5} fill="#86efac" stroke={OUTLINE} strokeWidth={2.6} />
        <g transform="translate(-32, -8)">
          <rect x={-20} y={-14} width={40} height={28} rx={3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.6} />
          <text x={0} y={5} textAnchor="middle" fill="#0284c7" fontSize={12} fontWeight="700" fontFamily="Hind Siliguri, sans-serif">
            লবণ
          </text>
        </g>
        {/* Crumpled newspapers */}
        <polygon points="10,-26 52,-34 62,-8 14,-2" fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.4} />
        <line x1={18} y1={-22} x2={48} y2={-26} stroke="#64748b" strokeWidth={2} />

        {/* Yellow Rubber Dishwashing Gloves & Dishwashing Apron on Top */}
        <g transform="translate(8, -44)">
          <path d="M -38 -12 L 34 -12 L 42 22 L -44 22 Z" fill="#fef08a" stroke={OUTLINE} strokeWidth={2.8} />
          {/* Distinct glove fingers */}
          <path
            d="M -26 10 L -26 -10 C -26 -15 -19 -15 -19 -10 L -19 2 L -14 -12 C -14 -17 -7 -17 -7 -12 L -7 2 L -2 -10 C -2 -15 5 -15 5 -10 L 5 10 Z"
            fill="#facc15"
            stroke={OUTLINE}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
        </g>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={68} ry={11} fill="rgba(2, 6, 23, 0.34)" />
      {/* Handle */}
      <path d="M -20 -82 L -20 -98 Q 0 -106 20 -98 L 20 -82" fill="none" stroke="#1e293b" strokeWidth={7} strokeLinecap="round" />
      {/* Popping lid gap */}
      {state === "popping" && (
        <g>
          <path d="M -68 -54 L -88 -74 M 68 -54 L 88 -74 M 0 -92 L 0 -116" stroke="#fde047" strokeWidth={4} strokeLinecap="round" />
          <rect x={-62} y={-88} width={124} height={24} rx={6} fill="#991b1b" stroke={OUTLINE} strokeWidth={3.8} transform="rotate(-12)" />
        </g>
      )}
      {/* Red hard-shell body */}
      <rect x={-62} y={-82} width={124} height={82} rx={10} fill="#dc2626" stroke={OUTLINE} strokeWidth={4.2} />
      {/* Chrome corner guards & brass latches */}
      <rect x={-62} y={-82} width={16} height={16} rx={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
      <rect x={46} y={-82} width={16} height={16} rx={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
      <rect x={-34} y={-85} width={16} height={12} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
      <rect x={18} y={-85} width={16} height={12} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
      {/* Glossy highlight */}
      <line x1={-46} y1={-62} x2={-18} y2={-62} stroke="#fca5a5" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

export const TeaCupProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  hasSteam?: boolean;
  malaiFoam?: boolean;
}> = ({ x, y, scale = 1, hasSteam = true, malaiFoam = true }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={14} rx={24} ry={6} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.8} />
      <path d="M 14 -10 C 26 -10, 26 8, 13 8" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={-16} y={-14} width={32} height={26} rx={5} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3.2} />
      <ellipse cx={0} cy={-14} rx={14} ry={4.5} fill={malaiFoam ? "#fef3c7" : "#92400e"} stroke={OUTLINE} strokeWidth={2} />
      {hasSteam &&
        [0, 1].map((i) => {
          const c = ((frame + i * 18) % 36) / 36;
          return (
            <path
              key={i}
              d={`M ${(i - 0.5) * 8} ${-20 - c * 22} Q ${(i - 0.5) * 8 - 5} ${-28 - c * 22} ${(i - 0.5) * 8} ${-36 - c * 22}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth={2.5}
              opacity={(1 - c) * 0.7}
              strokeLinecap="round"
            />
          );
        })}
    </g>
  );
};

export const BiscuitDropProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  soggyProgress?: number;
}> = ({ x, y, scale = 1, soggyProgress = 0 }) => {
  const split = Math.max(0, Math.min(1, soggyProgress));
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g transform={`translate(${-split * 6}, ${split * 4}) rotate(${-split * 18})`}>
        <rect x={-14} y={-10} width={14} height={20} rx={3} fill="#d97706" stroke={OUTLINE} strokeWidth={2.5} />
      </g>
      <g transform={`translate(${split * 6}, ${split * 5}) rotate(${split * 22})`}>
        <rect x={0} y={-10} width={14} height={20} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={2.5} />
      </g>
      {split > 0.25 && (
        <g fill="#fef3c7" opacity={0.85}>
          <circle cx={-18} cy={-8 - split * 10} r={3.5} />
          <circle cx={19} cy={-6 - split * 12} r={4} />
        </g>
      )}
    </g>
  );
};

export const MuddyBucketProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  tiltDeg?: number;
  splashing?: boolean;
}> = ({ x, y, scale = 1, tiltDeg = 0, splashing = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${tiltDeg}) scale(${scale})`}>
    <path d="M -26 -38 Q 0 -64 26 -38" fill="none" stroke="#1e293b" strokeWidth={4} />
    <polygon points="-28,-38 28,-38 22,8 -22,8" fill="#64748b" stroke={OUTLINE} strokeWidth={3.8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-38} rx={28} ry={7} fill="#57361a" stroke={OUTLINE} strokeWidth={3} />
    {splashing && (
      <g fill="#78350f" stroke={OUTLINE} strokeWidth={2}>
        <path d="M 22 -36 Q 58 -52 78 -22 Q 48 -18 22 -30 Z" />
        <circle cx={84} cy={-12} r={6} />
        <circle cx={68} cy={-44} r={5} />
      </g>
    )}
  </g>
);

export const WrenchProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <path
      d="M -28 -6 L 24 -6 C 32 -14 44 -10 42 -2 L 32 -2 L 32 4 L 42 4 C 44 12 32 14 24 6 L -28 6 C -34 12 -44 10 -44 0 C -44 -10 -34 -12 -28 -6 Z"
      fill="#cbd5e1"
      stroke={OUTLINE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
  </g>
);

export const PalmHandFanProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <rect x={-4} y={0} width={8} height={36} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={2.8} />
    <path
      d="M 0 4 C -36 -4, -38 -56, 0 -64 C 38 -56, 36 -4, 0 4 Z"
      fill="#eab308"
      stroke="#dc2626"
      strokeWidth={5}
    />
    <path
      d="M 0 4 C -36 -4, -38 -56, 0 -64 C 38 -56, 36 -4, 0 4 Z"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    {[-18, 0, 18].map((rx) => (
      <line key={rx} x1={0} y1={-4} x2={rx} y2={-52} stroke="#a16207" strokeWidth={2} />
    ))}
  </g>
);

export const TossedVelvetCoatProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <ellipse cx={0} cy={12} rx={72} ry={12} fill="rgba(2, 6, 23, 0.36)" />
    {/* Crumpled black-indigo velvet coat */}
    <path
      d="M -66 8 C -60 -18, -16 -26, 8 -14 L 68 -8 C 76 6, 54 24, 18 20 L -56 22 Z"
      fill="#1e1b4b"
      stroke={OUTLINE}
      strokeWidth={3.8}
      strokeLinejoin="round"
    />
    {/* Bright red tie trailing across coat */}
    <polygon points="-14,-12 10,-6 24,18 6,22" fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
    {/* Cheap sunglasses resting next to coat */}
    <g transform="translate(52, 16) rotate(18)">
      <rect x={-16} y={-6} width={14} height={9} rx={2} fill="#020617" stroke="#38bdf8" strokeWidth={2} />
      <rect x={2} y={-6} width={14} height={9} rx={2} fill="#020617" stroke="#38bdf8" strokeWidth={2} />
    </g>
  </g>
);

export const WalkingCaneProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <path d="M -8 -94 Q 4 -108 16 -94" fill="none" stroke="#451a03" strokeWidth={8} strokeLinecap="round" />
    <line x1={-8} y1={-94} x2={-8} y2={0} stroke="#78350f" strokeWidth={7} strokeLinecap="round" />
    <rect x={-12} y={-8} width={8} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
  </g>
);
