import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";

export const PROJECT10_COORDINATES = {
  groundY: 695,
  // Scene 1: Desert Construction Site
  sunCenter: { x: 380, y: 145 },
  scaffoldingShadeX: 1310,
  rebarStackPos: { x: 255, y: 695 },
  palletStackPos: { x: 1680, y: 695 },
  sumonSiteWorkPos: { x: 650, y: 695 },
  sumonSiteShadePos: { x: 1380, y: 695 },
  kaderSiteShadePos: { x: 1595, y: 695 },
  // Scene 2 & 6: Village Brick Home
  dirtRoadY: 656,
  motorbikeRoadStartX: -140,
  motorbikeRoadEndX: 2060,
  verandahFloorY: 668,
  verandahPillarLeftX: 590,
  verandahPillarRightX: 1210,
  aramKedaraPos: { x: 705, y: 668 },
  takhtoposhCenter: { x: 1390, y: 668 },
  takhtoposhTopY: 622,
  courtyardLeftPos: { x: 460, y: 695 },
  courtyardCenterPos: { x: 930, y: 695 },
  courtyardRightPos: { x: 1470, y: 695 },
  cycleVanStopPos: { x: 1620, y: 695 },
  // Scene 3-left & 4: Worker Mess Room
  bunkBedCenter: { x: 300, y: 695 },
  messWindowCenter: { x: 960, y: 245 },
  pedestalFanPos: { x: 1625, y: 695 },
  clotheslineY: 165,
  sumonMessPos: { x: 880, y: 695 },
  sumonCornerKneelPos: { x: 640, y: 695 },
  kaderMessPos: { x: 820, y: 695 },
  // Scene 5: Underground Basement Pit
  pitTrenchTopY: 545,
  pitFloorY: 695,
  hangingBulbPos: { x: 960, y: 120 },
  sparksOriginPos: { x: 1510, y: 405 },
  sumonPitPos: { x: 940, y: 695 },
  kaderPitHidePos: { x: 250, y: 695 },
  // Scene 7: Ocean Sunset Park
  parkBenchCenter: { x: 960, y: 695 },
  parkBenchSeatY: 632,
  coastalRailingY: 575,
  sumonParkPos: { x: 865, y: 695 },
  kaderParkPos: { x: 1085, y: 695 },
} as const;

export interface Project10AmbientConfig {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  fanPos: { x: number; y: number };
  lampPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  enableAmbient: boolean;
}

export type Project10SceneKey =
  | "scene1"
  | "scene2"
  | "scene3Left"
  | "scene3Right"
  | "scene4"
  | "scene5Left"
  | "scene5Right"
  | "scene6"
  | "scene7";

export const PROJECT10_AMBIENT_MAP: Record<
  Project10SceneKey,
  Project10AmbientConfig
> = {
  scene1: {
    setting: "city-street",
    mood: "tense",
    wallY: 520,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 380, y: 145 },
    steamPos: { x: 1380, y: 620 },
    enableAmbient: true,
  },
  scene2: {
    setting: "village-morning",
    mood: "calm",
    wallY: 560,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 1580, y: 165 },
    steamPos: { x: 740, y: 590 },
    enableAmbient: true,
  },
  scene3Left: {
    setting: "interior-modest",
    mood: "sad",
    wallY: 540,
    groundY: 695,
    fanPos: { x: 1625, y: 415 },
    lampPos: { x: 960, y: 245 },
    steamPos: { x: 895, y: 605 },
    enableAmbient: true,
  },
  scene3Right: {
    setting: "village-morning",
    mood: "tense",
    wallY: 560,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 1540, y: 185 },
    steamPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene4: {
    setting: "interior-modest",
    mood: "sad",
    wallY: 540,
    groundY: 695,
    fanPos: { x: 1625, y: 415 },
    lampPos: { x: 960, y: 245 },
    steamPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene5Left: {
    setting: "fire-chaos",
    mood: "tense",
    wallY: 545,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 960, y: 120 },
    steamPos: { x: 940, y: 555 },
    enableAmbient: false,
  },
  scene5Right: {
    setting: "village-morning",
    mood: "sad",
    wallY: 560,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 1540, y: 185 },
    steamPos: { x: 725, y: 615 },
    enableAmbient: true,
  },
  scene6: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 560,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 260, y: 180 },
    steamPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene7: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 575,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 960, y: 415 },
    steamPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
};

// ===========================================================================
// 1. DesertConstructionBackdrop — Scene 1 ("অচিন দেশের কনস্ট্রাকশন সাইট")
// ===========================================================================

export const DesertConstructionBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const craneSway = Math.sin(frame * 0.045) * 4;
  const heatShimmer = Math.sin(frame * 0.12) * 5;

  return (
    <g>
      <defs>
        <linearGradient id="p10-desert-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="52%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <radialGradient id="p10-desert-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="38%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p10-slab-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="35%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>

      {/* Layer 1: Scorching Heat-Haze Sky & White-Hot Midday Sun */}
      <rect x={0} y={0} width={1920} height={700} fill="url(#p10-desert-sky)" />
      <circle cx={380} cy={145} r={240} fill="url(#p10-desert-sun)" />
      <circle cx={380} cy={145} r={62} fill="#ffffff" opacity={0.96} />

      {/* Distant Atmospheric Heat Haze Bands (0px stroke) */}
      <ellipse
        cx={720 + heatShimmer}
        cy={560}
        rx={780}
        ry={65}
        fill="#fef3c7"
        opacity={0.42}
      />
      <ellipse
        cx={1350 - heatShimmer}
        cy={585}
        rx={620}
        ry={50}
        fill="#e2e8f0"
        opacity={0.36}
      />

      {/* Distant Generic Modern Glass-and-Steel Skyscrapers Under Construction */}
      <g opacity={0.86}>
        {[
          { x: 110, w: 120, h: 360, c: "#94a3b8", glass: "#bae6fd" },
          { x: 260, w: 150, h: 440, c: "#64748b", glass: "#7dd3fc" },
          { x: 465, w: 135, h: 315, c: "#94a3b8", glass: "#cbd5e1" },
          { x: 650, w: 175, h: 485, c: "#475569", glass: "#bae6fd" },
          { x: 870, w: 145, h: 390, c: "#64748b", glass: "#93c5fd" },
          { x: 1060, w: 165, h: 430, c: "#94a3b8", glass: "#bae6fd" },
        ].map((b, idx) => {
          const topY = 620 - b.h;
          return (
            <g key={idx}>
              <rect
                x={b.x}
                y={topY}
                width={b.w}
                height={b.h}
                fill={b.c}
                stroke="#334155"
                strokeWidth={2.2}
              />
              {/* Glass facade vertical strips */}
              {Array.from({ length: 4 }).map((_, gi) => (
                <rect
                  key={gi}
                  x={b.x + 12 + gi * ((b.w - 24) / 4)}
                  y={topY + 34}
                  width={(b.w - 36) / 5}
                  height={b.h - 42}
                  fill={b.glass}
                  opacity={0.55}
                />
              ))}
              {/* Unfinished top rebar crown */}
              <g stroke="#334155" strokeWidth={2}>
                {[0.15, 0.35, 0.55, 0.75, 0.9].map((r, ri) => (
                  <line
                    key={ri}
                    x1={b.x + b.w * r}
                    y1={topY}
                    x2={b.x + b.w * r}
                    y2={topY - 22}
                  />
                ))}
              </g>
            </g>
          );
        })}
      </g>

      {/* Tall Yellow Tower Cranes */}
      {[
        { x: 525, y: 110, jibLeft: 210, jibRight: 290 },
        { x: 1120, y: 78, jibLeft: 185, jibRight: 260 },
      ].map((cr, idx) => (
        <g key={idx}>
          {/* Mast lattice */}
          <rect
            x={cr.x - 10}
            y={cr.y}
            width={20}
            height={620 - cr.y}
            fill="#eab308"
            stroke="#334155"
            strokeWidth={2.4}
          />
          {Array.from({ length: 12 }).map((_, mi) => (
            <line
              key={mi}
              x1={cr.x - 10}
              y1={cr.y + mi * 38}
              x2={cr.x + 10}
              y2={cr.y + mi * 38 + 24}
              stroke="#334155"
              strokeWidth={1.8}
            />
          ))}
          {/* Horizontal Boom & Counterweight */}
          <rect
            x={cr.x - cr.jibLeft}
            y={cr.y - 12}
            width={cr.jibLeft + cr.jibRight}
            height={16}
            fill="#facc15"
            stroke="#334155"
            strokeWidth={2.4}
          />
          <rect
            x={cr.x - cr.jibLeft}
            y={cr.y - 16}
            width={42}
            height={28}
            rx={3}
            fill="#475569"
            stroke="#334155"
            strokeWidth={2}
          />
          <polygon
            points={`${cr.x - 12},${cr.y - 12} ${cr.x},${cr.y - 48} ${cr.x + 12},${cr.y - 12}`}
            fill="#eab308"
            stroke="#334155"
            strokeWidth={2.2}
          />
          <line
            x1={cr.x}
            y1={cr.y - 48}
            x2={cr.x + cr.jibRight - 22}
            y2={cr.y - 12}
            stroke="#334155"
            strokeWidth={1.8}
          />
          {/* Swaying Crane Cable & Hook */}
          <line
            x1={cr.x + cr.jibRight * 0.65}
            y1={cr.y + 4}
            x2={cr.x + cr.jibRight * 0.65 + craneSway}
            y2={cr.y + 150}
            stroke="#1e293b"
            strokeWidth={2.2}
          />
          <path
            d={`M ${cr.x + cr.jibRight * 0.65 + craneSway - 6} ${cr.y + 150} L ${cr.x + cr.jibRight * 0.65 + craneSway + 6} ${cr.y + 150} L ${cr.x + cr.jibRight * 0.65 + craneSway} ${cr.y + 165} Z`}
            fill="#334155"
          />
        </g>
      ))}

      {/* Sand/Dust Distant Ridge */}
      <path
        d="M 0 618 Q 480 596, 980 612 T 1920 608 L 1920 695 L 0 695 Z"
        fill="#d6bc96"
        opacity={0.78}
      />

      {/* Layer 2: Multi-Level Steel Scaffolding & Shaded Overhang on Right */}
      <g>
        {/* Shaded concrete bay under scaffolding */}
        <rect
          x={1300}
          y={205}
          width={620}
          height={490}
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Corrugated shaded roof overhang */}
        <polygon
          points="1245,210 1920,175 1920,235 1265,245"
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Scaffolding vertical steel poles */}
        {[1310, 1525, 1740, 1905].map((sx) => (
          <rect
            key={sx}
            x={sx - 7}
            y={220}
            width={14}
            height={475}
            fill="#475569"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        ))}
        {/* Horizontal catwalk planks & guard rails */}
        {[345, 510].map((py) => (
          <g key={py}>
            <rect
              x={1295}
              y={py}
              width={625}
              height={18}
              rx={3}
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <line
              x1={1295}
              y1={py - 46}
              x2={1920}
              y2={py - 46}
              stroke={OUTLINE}
              strokeWidth={4}
            />
          </g>
        ))}
        {/* Cross braces */}
        <g stroke="#334155" strokeWidth={3.5}>
          <line x1={1310} y1={240} x2={1525} y2={345} />
          <line x1={1525} y1={240} x2={1310} y2={345} />
          <line x1={1525} y1={363} x2={1740} y2={510} />
          <line x1={1740} y1={363} x2={1525} y2={510} />
        </g>
      </g>

      {/* Layer 3: Dusty Concrete Slab Floor (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p10-slab-floor)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Expansion joint lines */}
      <g stroke="#475569" strokeWidth={2.5} opacity={0.6}>
        <line x1={380} y1={695} x2={210} y2={1080} />
        <line x1={880} y1={695} x2={860} y2={1080} />
        <line x1={1360} y1={695} x2={1480} y2={1080} />
      </g>
      {/* Cool shadow cast by scaffolding overhang onto right slab */}
      <polygon
        points="1265,695 1920,695 1920,860 1190,860"
        fill="rgba(15, 23, 42, 0.24)"
      />

      {/* Dusty Sand Drift Patches */}
      <ellipse cx={520} cy={712} rx={155} ry={14} fill="#d6bc96" opacity={0.62} />
      <ellipse cx={1030} cy={726} rx={190} ry={15} fill="#d6bc96" opacity={0.5} />

      {/* Left Midground: Stacked Steel Rebar Bundle */}
      <g transform="translate(255, 695)">
        <ellipse cx={0} cy={4} rx={138} ry={12} fill="rgba(2, 6, 23, 0.28)" />
        {/* Wooden dunnage blocks */}
        <rect x={-95} y={-14} width={28} height={14} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <rect x={68} y={-14} width={28} height={14} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        {/* Rebar rods */}
        {[-28, -20, -12].map((ry, ri) => (
          <rect
            key={ri}
            x={-125}
            y={ry}
            width={250}
            height={10}
            rx={4}
            fill={ri % 2 === 0 ? "#475569" : "#7c2d12"}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
        ))}
        {/* Wire ties */}
        <rect x={-64} y={-32} width={8} height={24} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
        <rect x={56} y={-32} width={8} height={24} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
      </g>

      {/* Right Midground: Wooden Pallets */}
      <g transform="translate(1720, 695)">
        <ellipse cx={0} cy={4} rx={115} ry={11} fill="rgba(2, 6, 23, 0.3)" />
        {[0, -24].map((py, idx) => (
          <g key={idx} transform={`translate(${idx * 6}, ${py})`}>
            <rect
              x={-95}
              y={-22}
              width={190}
              height={10}
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={3.4}
            />
            <rect
              x={-90}
              y={-12}
              width={24}
              height={12}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <rect
              x={-12}
              y={-12}
              width={24}
              height={12}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <rect
              x={66}
              y={-12}
              width={24}
              height={12}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
          </g>
        ))}
      </g>
    </g>
  );
};

// ===========================================================================
// 2. VillageBrickHomeBackdrop — Scenes 2 & 6 ("সুমনের পাকা বাড়ি ও উঠান")
// ===========================================================================

export const VillageBrickHomeBackdrop: React.FC<{
  timeOfDay?: "morning" | "lateAfternoon";
}> = ({ timeOfDay = "morning" }) => {
  const frame = useCurrentFrame();
  const frondSway = Math.sin(frame * 0.06) * 3.5;
  const isAfternoon = timeOfDay === "lateAfternoon";

  return (
    <g>
      <defs>
        <linearGradient id="p10-village-sky-morn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="65%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#ecfeff" />
        </linearGradient>
        <linearGradient id="p10-village-sky-aft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="48%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
      </defs>

      {/* Layer 1: Sky */}
      <rect
        x={0}
        y={0}
        width={1920}
        height={670}
        fill={
          isAfternoon
            ? "url(#p10-village-sky-aft)"
            : "url(#p10-village-sky-morn)"
        }
      />

      {/* Sun disk */}
      <circle
        cx={isAfternoon ? 250 : 1620}
        cy={isAfternoon ? 215 : 130}
        r={isAfternoon ? 78 : 56}
        fill={isAfternoon ? "#fde047" : "#fef9c3"}
        opacity={0.92}
      />

      {/* Distant Green Village Foliage Horizon */}
      <path
        d="M 0 560 Q 190 480, 380 540 T 760 535 T 1180 545 T 1560 520 T 1920 550 L 1920 650 L 0 650 Z"
        fill={isAfternoon ? "#166534" : "#15803d"}
      />
      <path
        d="M 0 595 Q 240 545, 520 585 T 1060 580 T 1580 570 T 1920 590 L 1920 655 L 0 655 Z"
        fill={isAfternoon ? "#15803d" : "#22c55e"}
        opacity={0.72}
      />

      {/* Background Dirt Road (for Scene 2 motorbike & Scene 6 van arrival) */}
      <path
        d="M 0 628 Q 520 618, 980 626 T 1920 620 L 1920 676 Q 1000 682, 0 674 Z"
        fill="#d6bc96"
        stroke="#92400e"
        strokeWidth={2.4}
      />
      <path
        d="M 0 648 Q 640 644, 1920 646"
        fill="none"
        stroke="#b45309"
        strokeWidth={2}
        strokeDasharray="18 22"
        opacity={0.45}
      />

      {/* Betel-Nut (`সুপারি`) & Coconut Trees */}
      {[
        { x: 185, topY: 160, lean: -14, type: "betel" },
        { x: 300, topY: 195, lean: 12, type: "betel" },
        { x: 1715, topY: 145, lean: -18, type: "coconut" },
      ].map((tree, idx) => (
        <g key={idx}>
          <path
            d={`M ${tree.x - 10} 640 Q ${tree.x + tree.lean * 0.4} 400, ${tree.x + tree.lean} ${tree.topY} L ${tree.x + tree.lean + 12} ${tree.topY} Q ${tree.x + tree.lean * 0.4 + 14} 400, ${tree.x + 12} 640 Z`}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <g
            transform={`translate(${tree.x + tree.lean + 6}, ${tree.topY}) rotate(${frondSway * (idx % 2 === 0 ? 1 : -1)})`}
          >
            {[-125, -75, -25, 25, 75, 125].map((ang, fi) => (
              <path
                key={fi}
                d={`M 0 0 Q ${Math.cos((ang * Math.PI) / 180) * 65} ${Math.sin((ang * Math.PI) / 180) * 32 - 22}, ${Math.cos((ang * Math.PI) / 180) * (tree.type === "coconut" ? 115 : 82)} ${Math.sin((ang * Math.PI) / 180) * 44 + 28}`}
                fill="none"
                stroke={fi % 2 === 0 ? "#15803d" : "#16a34a"}
                strokeWidth={tree.type === "coconut" ? 14 : 10}
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>
      ))}

      {/* Layer 2: Newly Built Colorful Painted 1-Story Brick House */}
      <g>
        {/* Main house shadow */}
        <ellipse
          cx={1020}
          cy={695}
          rx={600}
          ry={16}
          fill="rgba(2, 6, 23, 0.24)"
        />
        {/* Main cream/coral wall */}
        <rect
          x={445}
          y={255}
          width={1145}
          height={415}
          fill="#fed7aa"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Decorative coral lower dado band */}
        <rect
          x={447}
          y={540}
          width={1141}
          height={128}
          fill="#fb923c"
          opacity={0.42}
        />
        {/* Sky-blue concrete roof parapet & cornice */}
        <rect
          x={415}
          y={215}
          width={1205}
          height={44}
          rx={6}
          fill="#0284c7"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={435}
          y={202}
          width={1165}
          height={16}
          rx={4}
          fill="#38bdf8"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />

        {/* Wooden Front Door */}
        <rect
          x={820}
          y={395}
          width={135}
          height={250}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={838}
          y={415}
          width={42}
          height={95}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <rect
          x={895}
          y={415}
          width={42}
          height={95}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <circle cx={936} cy={525} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />

        {/* Painted Window with Iron Grilles */}
        <g transform="translate(1015, 395)">
          <rect
            x={0}
            y={0}
            width={145}
            height={118}
            fill="#1e293b"
            stroke="#0284c7"
            strokeWidth={6}
          />
          <rect
            x={0}
            y={0}
            width={145}
            height={118}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {[36, 72, 108].map((wx) => (
            <line
              key={wx}
              x1={wx}
              y1={0}
              x2={wx}
              y2={118}
              stroke="#cbd5e1"
              strokeWidth={3}
            />
          ))}
          <line x1={0} y1={59} x2={145} y2={59} stroke="#cbd5e1" strokeWidth={3} />
        </g>

        {/* Verandah Tiled Platform */}
        <rect
          x={430}
          y={645}
          width={1175}
          height={50}
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Tiled floor seams */}
        {[580, 740, 900, 1060, 1220, 1380].map((tx) => (
          <line
            key={tx}
            x1={tx}
            y1={645}
            x2={tx - 18}
            y2={695}
            stroke="#94a3b8"
            strokeWidth={2.4}
          />
        ))}

        {/* Two Sturdy Verandah Pillars (Left Pillar at x=590 for Shimul's kick!) */}
        {[590, 1210].map((px) => (
          <g key={px}>
            <rect
              x={px - 22}
              y={259}
              width={44}
              height={390}
              fill="#fef3c7"
              stroke={OUTLINE}
              strokeWidth={4.5}
            />
            <rect
              x={px - 28}
              y={259}
              width={56}
              height={22}
              fill="#0284c7"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            <rect
              x={px - 28}
              y={626}
              width={56}
              height={24}
              fill="#0284c7"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
          </g>
        ))}

        {/* Wooden Aram-Kedara Rocking Chair (`আড়ামকেদারা`) */}
        <g transform="translate(705, 668)">
          <ellipse cx={0} cy={4} rx={58} ry={8} fill="rgba(2, 6, 23, 0.25)" />
          {/* Curved rocking runners */}
          <path
            d="M -52 0 Q 0 12, 52 0"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M -52 0 Q 0 12, 52 0"
            fill="none"
            stroke="#78350f"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          {/* Legs & sloped backrest */}
          <path
            d="M -36 -2 L -28 -52 L -44 -116 L -30 -118 L -14 -54 L 34 -54 L 38 -2"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          <path
            d="M -36 -2 L -28 -52 L -44 -116 L -30 -118 L -14 -54 L 34 -54 L 38 -2"
            fill="none"
            stroke="#92400e"
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
          {/* Armrest */}
          <path
            d="M -32 -78 L 28 -78 L 32 -54"
            fill="none"
            stroke="#b45309"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M -32 -78 L 28 -78"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        </g>

        {/* Wooden Takhtoposh Bed (`তক্তপোশ`) with Shitalpati Mat */}
        <g transform="translate(1390, 668)">
          <ellipse cx={0} cy={4} rx={145} ry={10} fill="rgba(2, 6, 23, 0.25)" />
          <rect
            x={-130}
            y={-42}
            width={16}
            height={42}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <rect
            x={114}
            y={-42}
            width={16}
            height={42}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <rect
            x={-140}
            y={-56}
            width={280}
            height={18}
            rx={3}
            fill="#92400e"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Woven Shitalpati mat */}
          <rect
            x={-128}
            y={-62}
            width={256}
            height={8}
            rx={2}
            fill="#fde68a"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          {/* Bolster pillow */}
          <ellipse
            cx={92}
            cy={-70}
            rx={24}
            ry={11}
            fill="#fca5a5"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        </g>

        {/* Late Afternoon Long Calm Tree Shadows (Scene 6) */}
        {isAfternoon && (
          <g opacity={0.22}>
            <polygon points="445,420 960,590 960,645 445,495" fill="#7c2d12" />
            <polygon points="185,645 640,780 510,810 155,665" fill="#1e293b" />
            <polygon points="300,645 810,790 710,820 275,660" fill="#1e293b" />
          </g>
        )}
      </g>

      {/* Layer 3: Sunlit Courtyard Ground (`y = 695..1080`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill={isAfternoon ? "#d9b98c" : "#e7cda4"}
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse
        cx={960}
        cy={765}
        rx={780}
        ry={38}
        fill={isAfternoon ? "#c29c6a" : "#d6b484"}
        opacity={0.55}
      />
    </g>
  );
};

// ===========================================================================
// 3. MessRoomBackdrop — Scenes 3-left & 4 ("প্রবাসের মেস রুম")
// ===========================================================================

export const MessRoomBackdrop: React.FC<{
  timeOfDay?: "day" | "night";
  fanSpeed?: number;
  showSleepers?: boolean;
}> = ({ timeOfDay = "day", fanSpeed = 1, showSleepers = false }) => {
  const frame = useCurrentFrame();
  const isNight = timeOfDay === "night";
  const bladeSpin = (frame * 26 * fanSpeed) % 360;
  const clothSway = Math.sin(frame * 0.14 * Math.max(0.4, fanSpeed)) * 5;

  return (
    <g>
      {/* Layer 1: Cramped Plaster Room Walls */}
      <rect
        x={0}
        y={0}
        width={1920}
        height={695}
        fill={isNight ? "#1e293b" : "#64748b"}
      />
      {/* Ceiling beam & corner wall shading */}
      <rect
        x={0}
        y={0}
        width={1920}
        height={48}
        fill={isNight ? "#0f172a" : "#475569"}
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <line
        x1={1740}
        y1={48}
        x2={1740}
        y2={695}
        stroke={OUTLINE}
        strokeWidth={3.5}
        opacity={0.5}
      />
      {/* Damp plaster patches */}
      <ellipse
        cx={680}
        cy={190}
        rx={95}
        ry={44}
        fill={isNight ? "#0f172a" : "#475569"}
        opacity={0.38}
      />
      <ellipse
        cx={1360}
        cy={480}
        rx={82}
        ry={36}
        fill={isNight ? "#0f172a" : "#475569"}
        opacity={0.32}
      />

      {/* Barred Narrow Window with Generic City Skyline Outside */}
      <g transform="translate(835, 145)">
        <rect
          x={0}
          y={0}
          width={250}
          height={195}
          fill={isNight ? "#020617" : "#bae6fd"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Generic Skyline Silhouettes */}
        <rect x={18} y={70} width={45} height={123} fill={isNight ? "#0f172a" : "#94a3b8"} />
        <rect x={72} y={42} width={54} height={151} fill={isNight ? "#1e293b" : "#64748b"} />
        <rect x={138} y={64} width={42} height={129} fill={isNight ? "#0f172a" : "#94a3b8"} />
        <rect x={190} y={88} width={44} height={105} fill={isNight ? "#1e293b" : "#64748b"} />
        {isNight && (
          <g fill="#fef08a" opacity={0.78}>
            <rect x={30} y={88} width={6} height={8} />
            <rect x={44} y={114} width={6} height={8} />
            <rect x={88} y={62} width={6} height={8} />
            <rect x={106} y={96} width={6} height={8} />
            <rect x={152} y={84} width={6} height={8} />
            <rect x={206} y={108} width={6} height={8} />
          </g>
        )}
        {/* Iron Window Bars */}
        {[50, 100, 150, 200].map((bx) => (
          <line
            key={bx}
            x1={bx}
            y1={0}
            x2={bx}
            y2={195}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
        ))}
        <line x1={0} y1={98} x2={250} y2={98} stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Soft Moonlight / Window Light Shaft in Night Scene 4 */}
      {isNight && (
        <polygon
          points="835,340 1085,340 1280,695 620,695"
          fill="#93c5fd"
          opacity={0.12}
        />
      )}

      {/* Layer 2: 3-Tier Metal Bunk Bed (`x = 75..525`) */}
      <g>
        {/* Bunk Ground Contact Shadow */}
        <ellipse
          cx={300}
          cy={696}
          rx={235}
          ry={12}
          fill="rgba(2, 6, 23, 0.36)"
        />
        {/* Vertical Corner Steel Posts */}
        {[85, 515].map((px) => (
          <rect
            key={px}
            x={px - 9}
            y={155}
            width={18}
            height={540}
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
        ))}
        {/* 3 Bunk Tiers */}
        {[
          { y: 220, blanket: "#0f766e" },
          { y: 405, blanket: "#78350f" },
          { y: 590, blanket: "#475569" },
        ].map((tier, idx) => (
          <g key={idx}>
            {/* Mattress & wrinkled dusty blanket */}
            <rect
              x={94}
              y={tier.y - 26}
              width={412}
              height={26}
              rx={6}
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            <path
              d={`M 180 ${tier.y - 28} Q 290 ${tier.y - 36}, 498 ${tier.y - 26} L 502 ${tier.y} L 175 ${tier.y} Z`}
              fill={tier.blanket}
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            {/* Pillow */}
            <ellipse
              cx={135}
              cy={tier.y - 31}
              rx={32}
              ry={11}
              fill="#cbd5e1"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            {/* Metal rail frame */}
            <rect
              x={85}
              y={tier.y}
              width={430}
              height={14}
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={4}
            />
          </g>
        ))}
        {/* Climbing Ladder */}
        <line x1={435} y1={220} x2={435} y2={695} stroke={OUTLINE} strokeWidth={6} />
        <line x1={485} y1={220} x2={485} y2={695} stroke={OUTLINE} strokeWidth={6} />
        {[275, 345, 420, 495, 570, 640].map((ry) => (
          <line
            key={ry}
            x1={435}
            y1={ry}
            x2={485}
            y2={ry}
            stroke="#94a3b8"
            strokeWidth={4.5}
          />
        ))}
      </g>

      {/* Plastic Clothesline with Hanging Sweaty Shirts & Gamcha */}
      <g>
        <path
          d="M 515 150 Q 1160 198, 1840 140"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {/* Hanging Work Shirt 1 */}
        <g transform={`translate(690, 168) rotate(${clothSway * 0.5})`}>
          <path
            d="M -38 0 L 38 0 L 52 38 L 32 45 L 26 24 L 28 96 L -28 96 L -26 24 L -32 45 L -52 38 Z"
            fill={isNight ? "#334155" : "#475569"}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        </g>
        {/* Hanging Checkered Gamcha */}
        <g transform={`translate(1195, 174) rotate(${-clothSway * 0.6})`}>
          <rect
            x={-26}
            y={0}
            width={52}
            height={88}
            rx={3}
            fill={isNight ? "#991b1b" : "#dc2626"}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <line x1={-24} y1={24} x2={24} y2={24} stroke="#fef3c7" strokeWidth={3} />
          <line x1={-24} y1={66} x2={24} y2={66} stroke="#fef3c7" strokeWidth={3} />
        </g>
        {/* Hanging Work Shirt 2 */}
        <g transform={`translate(1410, 162) rotate(${clothSway * 0.4})`}>
          <path
            d="M -34 0 L 34 0 L 46 34 L 28 40 L 24 22 L 24 88 L -24 88 L -24 22 L -28 40 L -46 34 Z"
            fill={isNight ? "#0f766e" : "#14b8a6"}
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
        </g>
      </g>

      {/* Standing Pedestal Fan (`x = 1625, y = 695`) with Animated Blades */}
      <g transform="translate(1625, 695)">
        <ellipse cx={0} cy={4} rx={58} ry={10} fill="rgba(2, 6, 23, 0.35)" />
        {/* Weighted base */}
        <ellipse
          cx={0}
          cy={-6}
          rx={52}
          ry={12}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Vertical pole */}
        <rect
          x={-7}
          y={-280}
          width={14}
          height={272}
          fill="#94a3b8"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {/* Fan Motor & Cage */}
        <g transform="translate(0, -280)">
          <circle
            cx={0}
            cy={0}
            r={78}
            fill="rgba(226, 232, 240, 0.14)"
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          <circle
            cx={0}
            cy={0}
            r={56}
            fill="none"
            stroke="#475569"
            strokeWidth={2.2}
          />
          {/* Animated Spinning Fan Blades */}
          <g transform={`rotate(${bladeSpin})`}>
            {[0, 120, 240].map((ang) => (
              <path
                key={ang}
                d="M 0 0 C -18 -24, -14 -62, 4 -66 C 20 -62, 18 -24, 0 0 Z"
                transform={`rotate(${ang})`}
                fill="#0284c7"
                stroke={OUTLINE}
                strokeWidth={2.6}
                opacity={0.86}
              />
            ))}
          </g>
          <circle
            cx={0}
            cy={0}
            r={16}
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        </g>
      </g>

      {/* Layer 3: Concrete Floor (`y = 695..1080`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill={isNight ? "#1e293b" : "#475569"}
        stroke={OUTLINE}
        strokeWidth={4}
      />

      {/* Scene 4: Exhausted Sleeping Worker Silhouettes on Floor Mats */}
      {showSleepers && (
        <g>
          {/* Sleeper 1 */}
          <g transform="translate(1060, 695)">
            <rect
              x={-115}
              y={-12}
              width={230}
              height={14}
              rx={4}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <path
              d="M -90 -10 C -55 -52, 45 -54, 95 -10 Z"
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
            <circle
              cx={-78}
              cy={-26}
              r={18}
              fill="#946241"
              stroke={OUTLINE}
              strokeWidth={3.4}
            />
          </g>
          {/* Sleeper 2 */}
          <g transform="translate(1355, 718)">
            <rect
              x={-110}
              y={-12}
              width={220}
              height={14}
              rx={4}
              fill="#475569"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <path
              d="M -85 -10 C -40 -48, 52 -50, 92 -10 Z"
              fill="#1e3a8a"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
            <circle
              cx={-74}
              cy={-24}
              r={17}
              fill="#a26d48"
              stroke={OUTLINE}
              strokeWidth={3.4}
            />
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 4. BasementPitBackdrop & ConstructionSparks — Scene 5 ("পাতালপুরী বেসমেন্ট")
// ===========================================================================

export const ConstructionSparks: React.FC<{
  x?: number;
  y?: number;
  intensity?: number;
}> = ({ x = 1510, y = 405, intensity = 12 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Hot weld glow (0px stroke) */}
      <circle
        cx={0}
        cy={0}
        r={24 + Math.sin(frame * 0.9) * 8}
        fill="#fde047"
        opacity={0.45}
      />
      {Array.from({ length: intensity }).map((_, i) => {
        const cycle = ((frame * 1.4 + i * 7) % 18) / 18;
        const angle = ((i * 53) % 180) * (Math.PI / 180) + 0.35;
        const speed = 75 + (i % 4) * 35;
        const sx = Math.cos(angle) * cycle * speed * (i % 2 === 0 ? -1 : 1);
        const sy = Math.sin(angle) * cycle * speed + cycle * cycle * 65;
        const alpha = Math.max(0, 1 - cycle);
        return (
          <line
            key={i}
            x1={sx}
            y1={sy}
            x2={sx * 1.16}
            y2={sy + 8}
            stroke={i % 2 === 0 ? "#fef08a" : "#fb923c"}
            strokeWidth={3.2}
            strokeLinecap="round"
            opacity={alpha}
          />
        );
      })}
    </g>
  );
};

export const BasementPitBackdrop: React.FC<{
  showSparks?: boolean;
}> = ({ showSparks = true }) => {
  const frame = useCurrentFrame();
  const bulbSwing = Math.sin(frame * 0.08) * 3;
  const rippleShift = (frame * 2.2) % 90;

  return (
    <g>
      <defs>
        <linearGradient id="p10-pit-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="58%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="p10-bulb-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.46" />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="p10-mud-trench" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#57361a" />
          <stop offset="100%" stopColor="#2c190a" />
        </linearGradient>
      </defs>

      {/* Layer 1: Dark Concrete Underground Cavern */}
      <rect x={0} y={0} width={1920} height={700} fill="url(#p10-pit-bg)" />

      {/* Distant Reinforced Concrete Wall Panels */}
      {[320, 640, 960, 1280, 1600].map((wx) => (
        <line
          key={wx}
          x1={wx}
          y1={0}
          x2={wx}
          y2={545}
          stroke="#1e293b"
          strokeWidth={4}
        />
      ))}

      {/* Layer 2: Heavy Rusty Iron Pipelines */}
      <g>
        {/* Main horizontal overhead & mid pipes */}
        <rect
          x={0}
          y={205}
          width={1920}
          height={46}
          fill="#7c2d12"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={0}
          y={410}
          width={1920}
          height={64}
          fill="#9a3412"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Bolted pipe flanges */}
        {[360, 820, 1290, 1620].map((fx) => (
          <g key={fx}>
            <rect
              x={fx - 12}
              y={196}
              width={24}
              height={64}
              rx={3}
              fill="#451a03"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            <rect
              x={fx - 14}
              y={400}
              width={28}
              height={84}
              rx={3}
              fill="#451a03"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
          </g>
        ))}
        {/* Vertical drainage pipe */}
        <rect
          x={1485}
          y={0}
          width={52}
          height={545}
          fill="#7c2d12"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
      </g>

      {/* Thick Concrete Support Pillars (Left pillar at x=120 provides Kader's hiding spot!) */}
      {[120, 1740].map((px) => (
        <g key={px}>
          <rect
            x={px - 75}
            y={0}
            width={150}
            height={700}
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <rect
            x={px - 52}
            y={40}
            width={104}
            height={620}
            fill="#475569"
            opacity={0.35}
          />
        </g>
      ))}

      {/* Hanging Cage Work-Bulb & Amber Light Cone */}
      <g transform={`translate(960, 0) rotate(${bulbSwing})`}>
        <line x1={0} y1={0} x2={0} y2={112} stroke={OUTLINE} strokeWidth={4} />
        <polygon
          points="0,122 -520,695 520,695"
          fill="url(#p10-bulb-cone)"
        />
        <path
          d="M -22 108 L 22 108 L 16 122 L -16 122 Z"
          fill="#f59e0b"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <circle cx={0} cy={130} r={14} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Grinder / Welding Sparks */}
      {showSparks && <ConstructionSparks x={1510} y={405} intensity={12} />}

      {/* Layer 3: Waist-Deep Muddy Water Trench (`y = 545..700`) & Concrete Floor Rim */}
      <rect
        x={0}
        y={545}
        width={1920}
        height={155}
        fill="url(#p10-mud-trench)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Animated murky water ripples */}
      <g stroke="#92400e" strokeWidth={3} opacity={0.58}>
        {[240, 560, 880, 1210, 1520].map((rx, idx) => (
          <path
            key={idx}
            d={`M ${rx + rippleShift * 0.4} ${575 + (idx % 2) * 32} Q ${rx + 55 + rippleShift * 0.4} ${567 + (idx % 2) * 32}, ${rx + 110 + rippleShift * 0.4} ${575 + (idx % 2) * 32}`}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Lower Basement Concrete Edge (`y = 695..1080`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={4}
      />
    </g>
  );
};

// ===========================================================================
// 5. OceanParkBackdrop — Scene 7 ("সমুদ্রতীরবর্তী পার্ক ও সূর্যাস্ত")
// ===========================================================================

export const OceanParkBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const waveShift = Math.sin(frame * 0.08) * 14;
  const sunGlowPulse = 1 + Math.sin(frame * 0.06) * 0.05;

  return (
    <g>
      <defs>
        <linearGradient id="p10-sunset-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="42%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="p10-ocean-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="35%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>

      {/* Layer 1: Crimson/Golden Sunset Sky */}
      <rect x={0} y={0} width={1920} height={445} fill="url(#p10-sunset-sky)" />

      {/* Glowing Setting Sun on Horizon */}
      <circle
        cx={960}
        cy={390}
        r={145 * sunGlowPulse}
        fill="#fde047"
        opacity={0.38}
      />
      <circle cx={960} cy={410} r={72} fill="#fef08a" />

      {/* Distant Generic Modern City Skyline Silhouette on Left & Right Horizon */}
      <g fill="#334155" opacity={0.72}>
        {[
          { x: 40, w: 58, h: 120 },
          { x: 105, w: 46, h: 88 },
          { x: 162, w: 68, h: 145 },
          { x: 240, w: 52, h: 95 },
          { x: 1580, w: 62, h: 135 },
          { x: 1652, w: 54, h: 98 },
          { x: 1718, w: 74, h: 150 },
          { x: 1802, w: 60, h: 110 },
        ].map((b, idx) => (
          <rect key={idx} x={b.x} y={442 - b.h} width={b.w} height={b.h} />
        ))}
      </g>

      {/* Layer 2: Calm Ocean Water Reflecting Sunset */}
      <rect
        x={0}
        y={440}
        width={1920}
        height={175}
        fill="url(#p10-ocean-water)"
      />
      {/* Shimmering golden sun reflection bars */}
      {[460, 488, 518, 550, 582].map((ry, idx) => (
        <rect
          key={idx}
          x={960 - (115 - idx * 16) + waveShift * (idx % 2 === 0 ? 0.5 : -0.4)}
          y={ry}
          width={230 - idx * 32}
          height={10}
          rx={5}
          fill="#fef08a"
          opacity={0.76 - idx * 0.1}
        />
      ))}

      {/* Coastal Promenade Railing (`y = 572..620`) */}
      <g>
        <rect
          x={0}
          y={570}
          width={1920}
          height={12}
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {Array.from({ length: 16 }).map((_, idx) => (
          <rect
            key={idx}
            x={60 + idx * 124}
            y={572}
            width={12}
            height={52}
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        ))}
        {/* Promenade Concrete Curb */}
        <rect
          x={0}
          y={614}
          width={1920}
          height={26}
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
      </g>

      {/* Layer 3: Peaceful Green Park Lawn (`y = 638..1080`) */}
      <rect
        x={0}
        y={638}
        width={1920}
        height={442}
        fill="#15803d"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <rect x={0} y={638} width={1920} height={68} fill="#22c55e" opacity={0.45} />

      {/* Framing Park Trees at Left & Right Edges */}
      {[125, 1795].map((tx, idx) => (
        <g key={idx}>
          <rect
            x={tx - 16}
            y={380}
            width={32}
            height={285}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <circle
            cx={tx}
            cy={340}
            r={95}
            fill="#166534"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <circle cx={tx - 48} cy={385} r={68} fill="#15803d" stroke={OUTLINE} strokeWidth={3.8} />
          <circle cx={tx + 48} cy={385} r={68} fill="#15803d" stroke={OUTLINE} strokeWidth={3.8} />
        </g>
      ))}

      {/* Wooden Park Bench (`x = 760..1160, y = 695`, seat top at `y = 632`) */}
      <g transform="translate(960, 695)">
        <ellipse cx={0} cy={4} rx={215} ry={13} fill="rgba(2, 6, 23, 0.28)" />
        {/* Iron legs */}
        {[-165, 165].map((lx) => (
          <rect
            key={lx}
            x={lx - 10}
            y={-64}
            width={20}
            height={64}
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        ))}
        {/* Backrest wooden slats */}
        {[-124, -98].map((by, idx) => (
          <rect
            key={idx}
            x={-190}
            y={by}
            width={380}
            height={18}
            rx={4}
            fill="#b45309"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        ))}
        {/* Bench seat planks */}
        <rect
          x={-200}
          y={-66}
          width={400}
          height={20}
          rx={4}
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Side armrests */}
        <rect
          x={-196}
          y={-88}
          width={16}
          height={28}
          rx={3}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect
          x={180}
          y={-88}
          width={16}
          height={28}
          rx={3}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
      </g>
    </g>
  );
};
