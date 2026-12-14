import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import { END_CARD_TEXT, STORY_SUBTITLE, STORY_TITLE } from "../storyData";
import {
  GuardGreenFlagProp,
  HurricaneLanternProp,
  LeatherDiaryProp,
} from "./TrainProps";

export * from "./TrainProps";

const OUTLINE = "#0f172a";
const INNER_STROKE = 2.6;
const MAJOR_STROKE = 4.2;

// ===========================================================================
// 1. SHARED COORDINATES & AMBIENT_CONFIG
// ===========================================================================

export const PROJECT15_COORDINATES = {
  groundY: 692,
  subtitleClearY: 780,

  // Night & Day Shalbon Platform
  trainCoachEndX: 740,
  trainDoorwayX: 540,
  trainFootboardY: 650,
  trainWindowCenterX: 330,
  trainWindowSillY: 465,
  platformBenchX: 900,
  platformBenchSeatY: 618,
  stationSignX: 1120,
  stationCabinDoorX: 1365,
  stationLanternPos: { x: 1460, y: 405 },

  // Train Interior (Scenes 2 & 6)
  interiorLeftBenchX: 540,
  interiorRightBenchX: 1380,
  interiorSeatTopY: 595,
  interiorSeatedCharY: 505, // hips sit cleanly at y=597, feet rest at y=687
  interiorWindowCenterX: 960,
  interiorFanPos: { x: 960, y: 112 },

  // Nana Chandimandap (Scene 4)
  dawaBenchX: 620,
  dawaSeatTopY: 608,
  dawaSeatedCharY: 518,
  courtyardWalkX: 1120,
  tulsiManchaX: 1415,
  shiuliTreeX: 1690,
} as const;

export type AmbientLocationKey =
  | "nightPlatform"
  | "morningPlatform"
  | "trainInterior"
  | "chandimandap"
  | "sunsetPlatform";

export interface Project15AmbientSpec {
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
}

export const AMBIENT_CONFIG: Record<AmbientLocationKey, Project15AmbientSpec> = {
  nightPlatform: {
    setting: "night-alley",
    mood: "sad",
    wind: 0.25,
    wallY: 500,
    groundY: 692,
    lampPos: { x: 1460, y: 405 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  morningPlatform: {
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.32,
    wallY: 510,
    groundY: 692,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  trainInterior: {
    setting: "interior-modest",
    mood: "calm",
    wind: 0.2,
    wallY: 480,
    groundY: 692,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: 960, y: 112 },
    steamPos: { x: -400, y: -400 },
  },
  chandimandap: {
    setting: "village-morning",
    mood: "calm",
    wind: 0.28,
    wallY: 515,
    groundY: 692,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 1080, y: 590 },
  },
  sunsetPlatform: {
    setting: "village-morning",
    mood: "sad",
    wind: 0.42,
    wallY: 510,
    groundY: 692,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
};

// ===========================================================================
// Shared Sub-Drawings (Sal Forest, Station Board, Bench, Train Coach)
// ===========================================================================

const SalForestSilhouetteLayer: React.FC<{
  trunkColor: string;
  canopyBack: string;
  canopyFront: string;
  horizonY?: number;
}> = ({ trunkColor, canopyBack, canopyFront, horizonY = 692 }) => {
  const trunks = [
    70, 185, 310, 440, 580, 725, 860, 1020, 1175, 1320, 1470, 1615, 1775, 1875,
  ];
  return (
    <g>
      {/* Distant rolling forest canopy */}
      <path
        d={`M 0 ${horizonY} L 0 420 Q 140 360 280 415 Q 430 340 590 405 Q 760 355 920 410 Q 1080 345 1250 405 Q 1430 350 1600 415 Q 1760 355 1920 405 L 1920 ${horizonY} Z`}
        fill={canopyBack}
      />
      {/* Slender tall Sal/Gajari trunks */}
      {trunks.map((tx, idx) => {
        const w = 12 + (idx % 3) * 5;
        const topY = 210 + (idx % 4) * 35;
        return (
          <g key={tx}>
            <rect
              x={tx - w / 2}
              y={topY}
              width={w}
              height={horizonY - topY}
              fill={trunkColor}
            />
            <ellipse
              cx={tx}
              cy={topY + 18}
              rx={46 + (idx % 3) * 14}
              ry={34 + (idx % 2) * 10}
              fill={canopyFront}
              opacity={0.86}
            />
          </g>
        );
      })}
    </g>
  );
};

const ShalbonSignboard: React.FC<{
  x: number;
  y?: number;
  weathered?: boolean;
  nightDim?: boolean;
}> = ({ x, y = 692, weathered = false, nightDim = false }) => {
  const boardBg = nightDim
    ? "#ca8a04"
    : weathered
      ? "#a16207"
      : "#facc15";
  const borderBg = nightDim ? "#1e293b" : "#0f172a";
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={2} rx={78} ry={8} fill="rgba(2, 6, 23, 0.38)" />
      {/* Steel H-posts */}
      <rect
        x={-68}
        y={-255}
        width={10}
        height={255}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <rect
        x={58}
        y={-255}
        width={10}
        height={255}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Classic Bangladesh Railway yellow signboard */}
      <rect
        x={-96}
        y={-292}
        width={192}
        height={72}
        rx={6}
        fill={boardBg}
        stroke={borderBg}
        strokeWidth={MAJOR_STROKE}
      />
      <rect
        x={-88}
        y={-284}
        width={176}
        height={56}
        rx={3}
        fill="none"
        stroke={borderBg}
        strokeWidth={2.4}
      />
      {/* Rust / moss patches when weathered (Scenes 6-7) */}
      {weathered && (
        <g opacity={0.58}>
          <path
            d="M -88 -284 L -48 -284 Q -56 -264 -76 -268 L -88 -254 Z"
            fill="#3f6212"
          />
          <path
            d="M 52 -228 L 88 -228 L 88 -254 Q 68 -248 52 -228 Z"
            fill="#78350f"
          />
          <circle cx={-35} cy={-236} r={6} fill="#78350f" />
          <circle cx={42} cy={-272} r={5} fill="#3f6212" />
        </g>
      )}
      <text
        x={0}
        y={-248}
        textAnchor="middle"
        fontSize={31}
        fontWeight="bold"
        fill={nightDim ? "#0f172a" : "#0f172a"}
        opacity={weathered ? 0.78 : 0.96}
        fontFamily="Hind Siliguri, sans-serif"
      >
        শালবন
      </text>
      <text
        x={0}
        y={-232}
        textAnchor="middle"
        fontSize={11}
        fontWeight="bold"
        fill="#1e293b"
        letterSpacing={2}
        opacity={weathered ? 0.65 : 0.85}
        fontFamily="sans-serif"
      >
        SHALBON
      </text>
    </g>
  );
};

const PlatformBench: React.FC<{
  x: number;
  y?: number;
  night?: boolean;
  weathered?: boolean;
}> = ({ x, y = 692, night = false, weathered = false }) => {
  const slat = night ? "#475569" : weathered ? "#78350f" : "#92400e";
  const slatHi = night ? "#64748b" : weathered ? "#92400e" : "#b45309";
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={4} rx={124} ry={10} fill="rgba(2, 6, 23, 0.42)" />
      {/* Iron legs */}
      <rect
        x={-96}
        y={-76}
        width={12}
        height={76}
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <rect
        x={84}
        y={-76}
        width={12}
        height={76}
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Backrest slats */}
      <rect
        x={-112}
        y={-122}
        width={224}
        height={16}
        rx={3}
        fill={slat}
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <rect
        x={-112}
        y={-100}
        width={224}
        height={16}
        rx={3}
        fill={slatHi}
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Seat slab */}
      <rect
        x={-118}
        y={-76}
        width={236}
        height={14}
        rx={4}
        fill={slatHi}
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Armrests */}
      <path
        d="M -112 -90 L -112 -72 M 112 -90 L 112 -72"
        stroke={OUTLINE}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </g>
  );
};

const RedGreenLocalTrainCoach: React.FC<{
  x?: number;
  night?: boolean;
  windowShutterOpen?: boolean;
  showGuardFlag?: boolean;
}> = ({
  x = 0,
  night = false,
  windowShutterOpen = true,
  showGuardFlag = false,
}) => {
  const redBody = night ? "#7f1d1d" : "#b91c1c";
  const greenBand = night ? "#14532d" : "#15803d";
  const creamStripe = night ? "#cbd5e1" : "#fef3c7";
  const roofColor = night ? "#1e293b" : "#475569";

  return (
    <g transform={`translate(${x}, 0)`}>
      {/* Undercarriage & bogie contact shadow on rails */}
      <ellipse cx={365} cy={694} rx={395} ry={16} fill="rgba(2, 6, 23, 0.56)" />

      {/* Steel bogies & wheels */}
      <rect
        x={30}
        y={638}
        width={680}
        height={36}
        rx={6}
        fill="#0f172a"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {[120, 215, 585, 675].map((wx) => (
        <g key={wx}>
          <circle
            cx={wx}
            cy={672}
            r={22}
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <circle cx={wx} cy={672} r={9} fill="#64748b" />
        </g>
      ))}

      {/* Coach curved roof */}
      <path
        d="M -30 280 Q 370 250 740 280 L 740 315 L -30 315 Z"
        fill={roofColor}
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Coach lower crimson body + upper green band */}
      <rect
        x={-20}
        y={315}
        width={760}
        height={332}
        rx={12}
        fill={redBody}
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />
      <rect
        x={-18}
        y={317}
        width={756}
        height={145}
        fill={greenBand}
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Iconic Bangladesh Railway yellow-cream waist stripe */}
      <rect x={-18} y={456} width={756} height={14} fill={creamStripe} />

      {/* Coach windows (left closed/half, center wide openable window at x=330) */}
      {[100, 330].map((wx, idx) => {
        const isMainWindow = idx === 1;
        const shutterY = isMainWindow && windowShutterOpen ? 344 : 396;
        return (
          <g key={wx}>
            <rect
              x={wx - 68}
              y={344}
              width={136}
              height={102}
              rx={6}
              fill={night ? "#fef08a" : "#bae6fd"}
              opacity={night ? 0.32 : 0.85}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {/* Warm interior light glow for night */}
            {night && (
              <rect
                x={wx - 64}
                y={348}
                width={128}
                height={94}
                rx={4}
                fill="#fbbf24"
                opacity={0.22}
              />
            )}
            {/* Steel bars */}
            {[-34, 0, 34].map((bx) => (
              <line
                key={bx}
                x1={wx + bx}
                y1={346}
                x2={wx + bx}
                y2={444}
                stroke="#334155"
                strokeWidth={3.5}
              />
            ))}
            {/* Slatted wooden window shutter */}
            <rect
              x={wx - 64}
              y={shutterY}
              width={128}
              height={isMainWindow && windowShutterOpen ? 24 : 48}
              rx={3}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
          </g>
        );
      })}

      {/* Open Train Doorway (x = 475..605) & Stepped Iron Footboard */}
      <rect
        x={476}
        y={336}
        width={128}
        height={302}
        rx={4}
        fill={night ? "#1e1b18" : "#334155"}
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />
      {/* Warm cabin doorway interior spill */}
      <rect
        x={482}
        y={342}
        width={116}
        height={292}
        fill={night ? "#f59e0b" : "#fef3c7"}
        opacity={night ? 0.24 : 0.35}
      />
      {/* Vertical iron grab handles */}
      <line
        x1={482}
        y1={360}
        x2={482}
        y2={610}
        stroke="#facc15"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <line
        x1={598}
        y1={360}
        x2={598}
        y2={610}
        stroke="#facc15"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* Stepped iron footboard (padani) */}
      <rect
        x={468}
        y={638}
        width={144}
        height={14}
        rx={3}
        fill="#475569"
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      <rect
        x={476}
        y={658}
        width={128}
        height={13}
        rx={3}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />

      {/* Coach number badge */}
      <text
        x={670}
        y={525}
        textAnchor="middle"
        fontSize={20}
        fontWeight="bold"
        fill="#fef3c7"
        opacity={0.85}
        fontFamily="Hind Siliguri, sans-serif"
      >
        ২৪১-উ
      </text>

      {/* Optional guard green flag near rear doorway */}
      {showGuardFlag && (
        <GuardGreenFlagProp x={720} y={485} scale={1.1} flutter={true} />
      )}
    </g>
  );
};

// ===========================================================================
// 2. ShalbonNightPlatformBackdrop (Scenes 1 & 5)
// ===========================================================================

export interface ShalbonNightPlatformBackdropProps {
  /** 0..1 flickering intensity of cabin lantern/bulb */
  cabinLightFlicker?: number;
  /** Whether the red-green local train carriage is visible on track */
  showTrain?: boolean;
  /** Horizontal offset for train arrival/departure animation */
  trainX?: number;
  /** Renders 2 huddled goats under platform wooden bench (Scene 5) */
  showGoats?: boolean;
  /** Opens wooden station cabin door slightly (Scene 5 Ramzan Master peek) */
  cabinDoorOpen?: boolean;
  /** Renders wooden platform bench (default true) */
  showBench?: boolean;
}

export const ShalbonNightPlatformBackdrop: React.FC<
  ShalbonNightPlatformBackdropProps
> = ({
  cabinLightFlicker,
  showTrain = true,
  trainX = 0,
  showGoats = false,
  cabinDoorOpen = false,
  showBench = true,
}) => {
  const frame = useCurrentFrame();
  const autoFlicker =
    cabinLightFlicker ??
    0.82 + Math.sin(frame * 0.28) * 0.1 + Math.cos(frame * 0.61) * 0.06;

  return (
    <g>
      <defs>
        <linearGradient id="p15NightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="p15NightBulbGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p15NightPlatform" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#451a1a" />
          <stop offset="45%" stopColor="#2e161b" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>

      {/* Midnight indigo-slate sky */}
      <rect x={0} y={0} width={1920} height={700} fill="url(#p15NightSky)" />

      {/* Diffused misty winter moon halo (0px stroke) */}
      <circle cx={420} cy={145} r={140} fill="#93c5fd" opacity={0.07} />
      <circle cx={420} cy={145} r={42} fill="#e2e8f0" opacity={0.22} />

      {/* Layered dark sal/gajari forest */}
      <SalForestSilhouetteLayer
        trunkColor="#070d19"
        canopyBack="#0b1324"
        canopyFront="#132038"
        horizonY={692}
      />

      {/* Rolling pre-dawn milk-white mist bands behind station (0px stroke) */}
      <ellipse
        cx={(520 + frame * 0.5) % 2100 - 150}
        cy={560}
        rx={520}
        ry={72}
        fill="#cbd5e1"
        opacity={0.11}
      />
      <ellipse
        cx={(1350 - frame * 0.4 + 2200) % 2200 - 150}
        cy={615}
        rx={620}
        ry={82}
        fill="#e2e8f0"
        opacity={0.13}
      />

      {/* Station Master's Wooden Cabin & Dripping Tin Roof (x = 1230..1760) */}
      <g>
        {/* Cabin contact shadow */}
        <ellipse cx={1495} cy={694} rx={275} ry={14} fill="rgba(2, 6, 23, 0.52)" />
        {/* Wooden plank cabin body */}
        <rect
          x={1245}
          y={330}
          width={490}
          height={362}
          fill="#2c1810"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Vertical timber siding seams */}
        {[1295, 1345, 1445, 1510, 1575, 1640, 1695].map((lx) => (
          <line
            key={lx}
            x1={lx}
            y1={335}
            x2={lx}
            y2={690}
            stroke="#1a0d08"
            strokeWidth={2.4}
          />
        ))}

        {/* Cabin Door (x = 1310..1420) */}
        <rect
          x={1310}
          y={425}
          width={110}
          height={267}
          fill={cabinDoorOpen ? "#f59e0b" : "#3f2214"}
          opacity={cabinDoorOpen ? 0.35 : 1}
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {cabinDoorOpen && (
          <rect
            x={1312}
            y={427}
            width={42}
            height={263}
            fill="#4a2818"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
        )}

        {/* Misty glass cabin window (x = 1515..1655) */}
        <rect
          x={1515}
          y={395}
          width={140}
          height={112}
          rx={4}
          fill="#fef08a"
          opacity={0.22 + autoFlicker * 0.25}
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <line x1={1585} y1={395} x2={1585} y2={507} stroke={OUTLINE} strokeWidth={3} />
        <line x1={1515} y1={451} x2={1655} y2={451} stroke={OUTLINE} strokeWidth={3} />

        {/* Corrugated tin station roof overhang */}
        <polygon
          points="1135,342 1490,222 1790,342"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
          strokeLinejoin="round"
        />
        {/* Corrugation ribs */}
        {[1200, 1260, 1320, 1380, 1440, 1500, 1560, 1620, 1680, 1735].map((rx) => (
          <line
            key={rx}
            x1={rx}
            y1={340}
            x2={1490 + (rx - 1490) * 0.35}
            y2={240}
            stroke="#334155"
            strokeWidth={2.2}
            opacity={0.6}
          />
        ))}
        {/* Tin overhang support beams */}
        <rect
          x={1165}
          y={342}
          width={14}
          height={350}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />

        {/* Dripping dew droplets from tin roof eaves */}
        {[0, 1, 2, 3].map((i) => {
          const cyc = ((frame + i * 19) % 52) / 52;
          const dx = 1152 + i * 145;
          const dy = 346 + cyc * 140;
          const op = Math.sin(cyc * Math.PI) * 0.65;
          return (
            <ellipse
              key={i}
              cx={dx}
              cy={dy}
              rx={2.4}
              ry={5.5}
              fill="#93c5fd"
              opacity={op}
            />
          );
        })}

        {/* Single dim yellow station bulb under tin roof */}
        <line x1={1225} y1={342} x2={1225} y2={376} stroke={OUTLINE} strokeWidth={3} />
        <circle
          cx={1225}
          cy={386}
          r={110}
          fill="url(#p15NightBulbGlow)"
          opacity={autoFlicker}
        />
        <circle
          cx={1225}
          cy={384}
          r={9}
          fill="#fef08a"
          stroke={OUTLINE}
          strokeWidth={2.4}
        />

        {/* Hanging Hurricane Lantern outside cabin */}
        <line x1={1460} y1={342} x2={1460} y2={376} stroke={OUTLINE} strokeWidth={3} />
        <HurricaneLanternProp
          x={1460}
          y={405}
          scale={0.95}
          glowOpacity={0.78 * autoFlicker}
        />
      </g>

      {/* Weathered Shalbon Signboard */}
      <ShalbonSignboard x={1060} y={692} weathered={true} nightDim={true} />

      {/* Wet Red-Cement Platform (y = 692..772) + Track Ballast below */}
      <rect
        x={0}
        y={692}
        width={1920}
        height={84}
        fill="url(#p15NightPlatform)"
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      {/* Wet yellow lantern sheen & rain puddles on platform */}
      <ellipse
        cx={1460}
        cy={726}
        rx={140}
        ry={16}
        fill="#fbbf24"
        opacity={0.14 * autoFlicker}
      />
      <ellipse
        cx={1225}
        cy={720}
        rx={105}
        ry={12}
        fill="#fde047"
        opacity={0.1 * autoFlicker}
      />
      <ellipse cx={820} cy={732} rx={78} ry={10} fill="#38bdf8" opacity={0.12} />

      {/* Railway steel tracks & sleepers below platform edge */}
      <rect x={0} y={776} width={1920} height={304} fill="#020617" />
      <rect x={0} y={796} width={1920} height={8} fill="#334155" />
      <rect x={0} y={836} width={1920} height={10} fill="#475569" />

      {/* Wooden Platform Bench + optional 2 huddled goats (Scene 5) */}
      {showBench && <PlatformBench x={900} y={692} night={true} weathered={true} />}
      {showGoats && (
        <g transform="translate(900, 692) scale(1.26)">
          {/* Goat 1 (cream-white huddled under left side of bench) */}
          <g transform="translate(-44, -22)">
            <ellipse cx={0} cy={22} rx={26} ry={6} fill="rgba(2, 6, 23, 0.45)" />
            <ellipse
              cx={0}
              cy={6}
              rx={22}
              ry={14}
              fill="#cbd5e1"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <circle
              cx={18}
              cy={-2}
              r={10}
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <path d="M 14 -11 L 10 -19 M 20 -11 L 24 -19" stroke="#475569" strokeWidth={2.6} strokeLinecap="round" />
            <ellipse cx={11} cy={0} rx={4} ry={7} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2} />
            <circle cx={21} cy={-3} r={1.8} fill={OUTLINE} />
          </g>
          {/* Goat 2 (brown-slate huddled closer) */}
          <g transform="translate(36, -20)">
            <ellipse cx={0} cy={20} rx={24} ry={6} fill="rgba(2, 6, 23, 0.45)" />
            <ellipse
              cx={0}
              cy={6}
              rx={20}
              ry={13}
              fill="#78716c"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <circle
              cx={-17}
              cy={-2}
              r={9.5}
              fill="#a8a29e"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <path d="M -14 -10 L -11 -18 M -20 -10 L -23 -18" stroke="#292524" strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={-20} cy={-3} r={1.8} fill={OUTLINE} />
          </g>
        </g>
      )}

      {/* Optional Red-Green Local Train Coach */}
      {showTrain && (
        <g transform={`translate(${trainX}, 0)`}>
          <RedGreenLocalTrainCoach x={0} night={true} windowShutterOpen={true} />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 3. ShalbonDayPlatformBackdrop (Scenes 2 late, 3, and 7 sunset)
// ===========================================================================

export interface ShalbonDayPlatformBackdropProps {
  timeOfDay?: "dawn" | "morning" | "sunset";
  /** Moss/rust weathering on Shalbon sign & platform (Scenes 6-7) */
  weathered?: boolean;
  showTrain?: boolean;
  trainX?: number;
  windowShutterOpen?: boolean;
  showNeemShadow?: boolean;
  showBench?: boolean;
  showGuardFlag?: boolean;
}

export const ShalbonDayPlatformBackdrop: React.FC<
  ShalbonDayPlatformBackdropProps
> = ({
  timeOfDay = "morning",
  weathered = false,
  showTrain = true,
  trainX = 0,
  windowShutterOpen = true,
  showNeemShadow = false,
  showBench = true,
  showGuardFlag = false,
}) => {
  const skyColors =
    timeOfDay === "dawn"
      ? { top: "#334155", mid: "#94a3b8", low: "#fde68a" }
      : timeOfDay === "sunset"
        ? { top: "#7c2d12", mid: "#ea580c", low: "#fbbf24" }
        : { top: "#0ea5e9", mid: "#7dd3fc", low: "#fef08a" };

  const forestColors =
    timeOfDay === "sunset"
      ? { trunk: "#291408", back: "#451a03", front: "#78350f" }
      : timeOfDay === "dawn"
        ? { trunk: "#1e293b", back: "#1e3a3a", front: "#14532d" }
        : { trunk: "#3f200d", back: "#166534", front: "#15803d" };

  const platformTop =
    timeOfDay === "sunset"
      ? "#9a3412"
      : timeOfDay === "dawn"
        ? "#78350f"
        : "#b45309";
  const platformBot =
    timeOfDay === "sunset" ? "#451a03" : "#7c2d12";

  return (
    <g>
      <defs>
        <linearGradient id={`p15DaySky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyColors.top} />
          <stop offset="58%" stopColor={skyColors.mid} />
          <stop offset="100%" stopColor={skyColors.low} />
        </linearGradient>
        <linearGradient id={`p15DayPlat-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={platformTop} />
          <stop offset="100%" stopColor={platformBot} />
        </linearGradient>
      </defs>

      <rect
        x={0}
        y={0}
        width={1920}
        height={700}
        fill={`url(#p15DaySky-${timeOfDay})`}
      />

      {/* Sun disc & warm shafts (0px stroke) */}
      <circle
        cx={timeOfDay === "sunset" ? 1520 : 1480}
        cy={timeOfDay === "sunset" ? 280 : 180}
        r={timeOfDay === "sunset" ? 90 : 65}
        fill={timeOfDay === "sunset" ? "#fef08a" : "#fef9c3"}
        opacity={0.75}
      />
      <polygon
        points="1480,180 760,692 1260,692"
        fill="#fef08a"
        opacity={timeOfDay === "sunset" ? 0.14 : 0.18}
      />

      {/* Sal forest backdrop */}
      <SalForestSilhouetteLayer
        trunkColor={forestColors.trunk}
        canopyBack={forestColors.back}
        canopyFront={forestColors.front}
        horizonY={692}
      />

      {/* Station Master Cabin (closed shutter in early morning, quiet in sunset) */}
      <g>
        <ellipse cx={1530} cy={694} rx={240} ry={12} fill="rgba(2, 6, 23, 0.28)" />
        <rect
          x={1320}
          y={350}
          width={420}
          height={342}
          fill={timeOfDay === "sunset" ? "#5c2d16" : "#78350f"}
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Closed ticket counter wooden shutter */}
        <rect
          x={1450}
          y={435}
          width={125}
          height={95}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        <line x1={1450} y1={465} x2={1575} y2={465} stroke="#291408" strokeWidth={2.5} />
        <line x1={1450} y1={498} x2={1575} y2={498} stroke="#291408" strokeWidth={2.5} />
        <polygon
          points="1230,362 1530,248 1810,362"
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
          strokeLinejoin="round"
        />
      </g>

      {/* Old Neem Tree on right (casts long shadow in Scenes 6-7) */}
      <g transform="translate(1820, 692)">
        <path
          d="M -28 0 Q -20 -180 -35 -390 L 35 -390 Q 22 -180 34 0 Z"
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <circle cx={-75} cy={-390} r={105} fill={forestColors.front} stroke={OUTLINE} strokeWidth={3} />
        <circle cx={15} cy={-430} r={115} fill={forestColors.back} stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Shalbon Signboard */}
      <ShalbonSignboard
        x={1080}
        y={692}
        weathered={weathered}
        nightDim={false}
      />

      {/* Red-earth / cement platform y = 692..776 */}
      <rect
        x={0}
        y={692}
        width={1920}
        height={84}
        fill={`url(#p15DayPlat-${timeOfDay})`}
        stroke={OUTLINE}
        strokeWidth={3.6}
      />

      {/* Long neem shadow across platform */}
      {showNeemShadow && (
        <polygon
          points="1820,692 980,774 1480,774 1920,716"
          fill="#0f172a"
          opacity={0.28}
        />
      )}

      {/* Fallen dry sal leaves scattered cleanly on platform */}
      {[320, 560, 740, 990, 1180, 1370, 1590].map((lx, idx) => (
        <ellipse
          key={lx}
          cx={lx}
          cy={712 + (idx % 3) * 14}
          rx={9}
          ry={3.8}
          transform={`rotate(${(idx * 37) % 60 - 25} ${lx} ${712 + (idx % 3) * 14})`}
          fill={timeOfDay === "sunset" ? "#f59e0b" : "#92400e"}
          stroke={OUTLINE}
          strokeWidth={1.3}
          opacity={0.78}
        />
      ))}

      {/* Track bed below y=776 */}
      <rect x={0} y={776} width={1920} height={304} fill="#1e293b" />
      <rect x={0} y={796} width={1920} height={8} fill="#475569" />
      <rect x={0} y={836} width={1920} height={10} fill="#64748b" />

      {showBench && (
        <PlatformBench x={900} y={692} night={false} weathered={weathered} />
      )}

      {showTrain && (
        <g transform={`translate(${trainX}, 0)`}>
          <RedGreenLocalTrainCoach
            x={0}
            night={false}
            windowShutterOpen={windowShutterOpen}
            showGuardFlag={showGuardFlag}
          />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 4. TrainInteriorBackdrop (Scenes 2 & 6)
// ===========================================================================

export interface TrainInteriorBackdropProps {
  landscapeMode?: "monsoon" | "night" | "twilight_shalbon";
  /** 0 = shutter pulled closed down, 1 = shutter lifted open */
  shutterOpen?: number;
  /** Optional explicit ceiling fan rotation in degrees */
  fanAngle?: number;
  /** Optional explicit outside scenery scroll X */
  scrollOffset?: number;
  /** Scene 6 twilight passing weathered "শালবন" board & neem tree outside window */
  passingShalbonSign?: boolean;
}

export const TrainInteriorBackdrop: React.FC<TrainInteriorBackdropProps> = ({
  landscapeMode = "monsoon",
  shutterOpen = 0.85,
  fanAngle,
  scrollOffset,
  passingShalbonSign = false,
}) => {
  const frame = useCurrentFrame();
  const scrollX = scrollOffset ?? frame * (landscapeMode === "twilight_shalbon" ? 4.5 : 14);
  const clampedShutter = Math.max(0, Math.min(1, shutterOpen));
  const shutterOffsetY = interpolate(clampedShutter, [0, 1], [0, -230]);
  const fanRot = fanAngle ?? frame * 5.2;

  const skyPalette =
    landscapeMode === "night"
      ? { top: "#020617", bot: "#1e293b", ground: "#09111f", hills: "#0f172a" }
      : landscapeMode === "twilight_shalbon"
        ? { top: "#7c2d12", bot: "#fbbf24", ground: "#3f200d", hills: "#451a03" }
        : { top: "#38bdf8", bot: "#bae6fd", ground: "#15803d", hills: "#166534" };

  return (
    <g>
      <defs>
        <clipPath id="p15WindowClipMain">
          <rect x={440} y={185} width={1040} height={310} rx={12} />
        </clipPath>
        <linearGradient id={`p15WinSky-${landscapeMode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyPalette.top} />
          <stop offset="100%" stopColor={skyPalette.bot} />
        </linearGradient>
      </defs>

      {/* Vintage 2nd-class coach painted walls & curved ceiling */}
      <rect x={0} y={0} width={1920} height={692} fill="#cbd5e1" />
      {/* Curved ceiling band */}
      <path
        d="M 0 0 L 1920 0 L 1920 145 Q 960 95 0 145 Z"
        fill="#94a3b8"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Lower coach teal/slate wainscoting */}
      <rect
        x={0}
        y={505}
        width={1920}
        height={187}
        fill="#475569"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Overhead Ribbed Metal Luggage Rack above window */}
      <g>
        <rect
          x={410}
          y={135}
          width={1100}
          height={14}
          rx={5}
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        {[460, 680, 960, 1240, 1460].map((bx) => (
          <path
            key={bx}
            d={`M ${bx} 149 L ${bx} 175`}
            stroke={OUTLINE}
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Rotating Overhead Iron Ceiling Fan at (960, 112) */}
      <g transform="translate(960, 112)">
        <ellipse cx={0} cy={0} rx={112} ry={18} fill="none" stroke="#334155" strokeWidth={2.5} opacity={0.55} />
        <line x1={0} y1={-55} x2={0} y2={0} stroke={OUTLINE} strokeWidth={5} />
        {[0, 120, 240].map((deg) => {
          const rad = ((fanRot + deg) * Math.PI) / 180;
          const bx = Math.cos(rad) * 105;
          const by = Math.sin(rad) * 13;
          return (
            <path
              key={deg}
              d={`M 0 0 L ${bx.toFixed(1)} ${(by - 6).toFixed(1)} L ${bx.toFixed(1)} ${(by + 6).toFixed(1)} Z`}
              fill="#475569"
              stroke={OUTLINE}
              strokeWidth={2}
            />
          );
        })}
        <ellipse cx={0} cy={0} rx={18} ry={8} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Wide Coach Window Opening with Scrolling Outside Scenery */}
      <g clipPath="url(#p15WindowClipMain)">
        <rect
          x={440}
          y={185}
          width={1040}
          height={310}
          fill={`url(#p15WinSky-${landscapeMode})`}
        />
        {/* Distant tree/hill ridge */}
        <path
          d="M 440 495 L 440 375 Q 680 340 940 375 Q 1200 335 1480 370 L 1480 495 Z"
          fill={skyPalette.hills}
        />
        {/* Paddy field / ground strip */}
        <rect x={440} y={405} width={1040} height={90} fill={skyPalette.ground} />

        {/* Parallax scrolling trees & telegraph poles */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const px = 1540 - ((scrollX + i * 260) % 1400);
          return (
            <g key={i} transform={`translate(${px.toFixed(1)}, 405)`}>
              {/* Telegraph pole */}
              <rect x={-3} y={-145} width={6} height={145} fill="#1e293b" />
              <line x1={-14} y1={-130} x2={14} y2={-130} stroke="#1e293b" strokeWidth={3} />
              {/* Passing village / sal tree */}
              <rect x={95} y={-85} width={14} height={85} fill="#291408" />
              <circle
                cx={102}
                cy={-105}
                r={42}
                fill={landscapeMode === "night" ? "#0f172a" : landscapeMode === "twilight_shalbon" ? "#78350f" : "#14532d"}
              />
            </g>
          );
        })}

        {/* Night village lamp dots */}
        {landscapeMode === "night" &&
          [0, 1, 2].map((i) => {
            const lx = 1480 - ((scrollX * 0.4 + i * 420) % 1200);
            return <circle key={i} cx={lx} cy={392} r={4} fill="#fde047" opacity={0.75} />;
          })}

        {/* Scene 6 passing weathered "শালবন" board & neem tree outside window */}
        {passingShalbonSign && (
          <g transform="translate(1150, 445) scale(0.56)">
            <ShalbonSignboard x={0} y={0} weathered={true} />
          </g>
        )}

        {/* Movable slatted wooden shutter inside window frame */}
        <g transform={`translate(0, ${shutterOffsetY.toFixed(1)})`}>
          <rect
            x={445}
            y={220}
            width={1030}
            height={275}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          {[250, 290, 330, 370, 410, 450].map((sy) => (
            <line
              key={sy}
              x1={452}
              y1={sy}
              x2={1468}
              y2={sy}
              stroke="#451a03"
              strokeWidth={3}
            />
          ))}
          <rect x={925} y={468} width={70} height={14} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={2} />
        </g>

        {/* Vertical steel safety window bars */}
        {[600, 780, 960, 1140, 1320].map((bx) => (
          <line
            key={bx}
            x1={bx}
            y1={185}
            x2={bx}
            y2={495}
            stroke="#334155"
            strokeWidth={4.5}
          />
        ))}
      </g>

      {/* Window heavy wooden/steel frame */}
      <rect
        x={440}
        y={185}
        width={1040}
        height={310}
        rx={12}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Coach Floor at y = 692 */}
      <rect
        x={0}
        y={692}
        width={1920}
        height={388}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />
      <rect x={0} y={692} width={1920} height={24} fill="#475569" />

      {/* Iconic Blue Wooden Bench Seats (Left x=180..720, Right x=1200..1740) */}
      {[
        { bx: 180, w: 540 },
        { bx: 1200, w: 540 },
      ].map(({ bx, w }) => (
        <g key={bx}>
          {/* Floor contact shadow */}
          <ellipse
            cx={bx + w / 2}
            cy={695}
            rx={w * 0.48}
            ry={11}
            fill="rgba(2, 6, 23, 0.36)"
          />
          {/* Steel frame legs */}
          <rect
            x={bx + 28}
            y={595}
            width={16}
            height={97}
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          <rect
            x={bx + w - 44}
            y={595}
            width={16}
            height={97}
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          {/* Blue wooden backrest */}
          <rect
            x={bx + 12}
            y={478}
            width={w - 24}
            height={112}
            rx={8}
            fill="#1e40af"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <line
            x1={bx + 22}
            y1={515}
            x2={bx + w - 22}
            y2={515}
            stroke="#1e3a8a"
            strokeWidth={3}
          />
          <line
            x1={bx + 22}
            y1={555}
            x2={bx + w - 22}
            y2={555}
            stroke="#1e3a8a"
            strokeWidth={3}
          />
          {/* Blue wooden bench seat */}
          <rect
            x={bx}
            y={585}
            width={w}
            height={22}
            rx={6}
            fill="#2563eb"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
        </g>
      ))}
    </g>
  );
};

// ===========================================================================
// 5. NanaChandimandapBackdrop (Scene 4)
// ===========================================================================

export interface NanaChandimandapBackdropProps {
  /** 0..1 density of fallen white-orange shiuli flowers in courtyard */
  flowerScatter?: number;
  sunlightWarmth?: number;
}

export const NanaChandimandapBackdrop: React.FC<NanaChandimandapBackdropProps> = ({
  flowerScatter = 1,
  sunlightWarmth = 0.85,
}) => {
  const frame = useCurrentFrame();

  const scatteredFlowers = [
    { x: 380, y: 716 },
    { x: 520, y: 728 },
    { x: 690, y: 712 },
    { x: 870, y: 734 },
    { x: 1010, y: 718 },
    { x: 1180, y: 724 },
    { x: 1295, y: 708 },
    { x: 1475, y: 726 },
    { x: 1580, y: 712 },
    { x: 1660, y: 732 },
    { x: 1750, y: 718 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id="p15ChandiSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>

      {/* Morning courtyard sky */}
      <rect x={0} y={0} width={1920} height={692} fill="url(#p15ChandiSky)" />

      {/* Warm morning sun glow (0px stroke) */}
      <circle
        cx={1580}
        cy={140}
        r={130}
        fill="#fef08a"
        opacity={0.35 * sunlightWarmth}
      />

      {/* Distant village bamboo & mango grove */}
      <path
        d="M 0 692 L 0 430 Q 320 365 650 420 Q 1040 355 1420 420 Q 1680 370 1920 410 L 1920 692 Z"
        fill="#15803d"
        opacity={0.78}
      />

      {/* Mud-walled Chandimandap Verandah (x = 90..1180) */}
      <g>
        <ellipse cx={635} cy={694} rx={560} ry={14} fill="rgba(2, 6, 23, 0.25)" />
        {/* Ochre clay mud back wall */}
        <rect
          x={110}
          y={220}
          width={1030}
          height={395}
          fill="#d6b285"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Traditional dark red-ochre base band along mud wall */}
        <rect
          x={112}
          y={535}
          width={1026}
          height={80}
          fill="#9a3412"
          opacity={0.42}
        />
        {/* Wooden doorway inside verandah */}
        <rect
          x={260}
          y={330}
          width={130}
          height={285}
          fill="#5c2d16"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {/* Small wooden window */}
        <rect
          x={740}
          y={340}
          width={110}
          height={95}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <line x1={795} y1={340} x2={795} y2={435} stroke="#d6b285" strokeWidth={3} />

        {/* Earthen raised Dawa (verandah plinth y = 608..692) */}
        <rect
          x={80}
          y={608}
          width={1090}
          height={84}
          fill="#b98b58"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <rect x={82} y={608} width={1086} height={15} fill="#d6b285" />

        {/* Wooden Verandah Pillars */}
        {[175, 510, 860, 1115].map((px) => (
          <rect
            key={px}
            x={px}
            y={220}
            width={20}
            height={388}
            fill="#5c2d16"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        ))}

        {/* Curved tin & thatch overhang roof */}
        <path
          d="M 40 235 Q 615 110 1210 235 L 1170 170 Q 615 70 80 170 Z"
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
          strokeLinejoin="round"
        />
        <path
          d="M 55 215 Q 615 100 1195 215"
          fill="none"
          stroke="#fbbf24"
          strokeWidth={3}
          opacity={0.45}
        />
      </g>

      {/* Earthen Courtyard Ground y = 692..1080 */}
      <rect
        x={0}
        y={692}
        width={1920}
        height={388}
        fill="#b48a5a"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Traditional Earthen Tulsi Mancha (x = 1415, y = 692) */}
      <g transform="translate(1415, 692)">
        <ellipse cx={0} cy={4} rx={52} ry={10} fill="rgba(2, 6, 23, 0.28)" />
        <rect
          x={-36}
          y={-32}
          width={72}
          height={32}
          fill="#b98b58"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        <rect
          x={-28}
          y={-98}
          width={56}
          height={68}
          fill="#d6b285"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        {/* Red-ochre sacred step border */}
        <rect
          x={-33}
          y={-108}
          width={66}
          height={12}
          fill="#9a3412"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        {/* Diya alcove */}
        <rect x={-10} y={-76} width={20} height={24} rx={3} fill="#451a03" />
        {/* Lush Tulsi plant */}
        <circle cx={-10} cy={-124} r={16} fill="#15803d" stroke={OUTLINE} strokeWidth={2.5} />
        <circle cx={10} cy={-124} r={16} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.5} />
        <circle cx={0} cy={-138} r={18} fill="#22c55e" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Shiuli Tree on right (x = 1690, y = 692) */}
      <g transform="translate(1690, 692)">
        <ellipse cx={0} cy={4} rx={65} ry={12} fill="rgba(2, 6, 23, 0.30)" />
        <path
          d="M -22 0 Q -14 -160 -20 -310 L 20 -310 Q 16 -160 26 0 Z"
          fill="#5c2d16"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <circle cx={-65} cy={-315} r={85} fill="#14532d" stroke={OUTLINE} strokeWidth={3} />
        <circle cx={55} cy={-320} r={80} fill="#166534" stroke={OUTLINE} strokeWidth={3} />
        <circle cx={0} cy={-375} r={92} fill="#15803d" stroke={OUTLINE} strokeWidth={3} />
        {/* Tiny white-orange shiuli blossoms on canopy */}
        {[-55, -20, 25, 65, 0, -40].map((fx, idx) => (
          <circle
            key={idx}
            cx={fx}
            cy={-340 - (idx % 3) * 28}
            r={4.2}
            fill="#ffffff"
          />
        ))}
      </g>

      {/* Scattered white-and-orange Shiuli flowers on courtyard */}
      {flowerScatter > 0 &&
        scatteredFlowers
          .slice(0, Math.round(scatteredFlowers.length * flowerScatter))
          .map((fl, idx) => (
            <g key={idx} transform={`translate(${fl.x}, ${fl.y})`}>
              <circle cx={0} cy={0} r={5.5} fill="#ffffff" stroke="#cbd5e1" strokeWidth={0.8} />
              <circle cx={0} cy={0} r={2.2} fill="#ea580c" />
            </g>
          ))}

      {/* Gentle falling Shiuli blossoms */}
      {[0, 1, 2, 3].map((i) => {
        const cyc = ((frame + i * 28) % 110) / 110;
        const fx = 1560 + i * 65 + Math.sin(cyc * Math.PI * 3) * 18;
        const fy = 390 + cyc * 310;
        const op = Math.sin(cyc * Math.PI) * 0.9;
        return (
          <g key={i} transform={`translate(${fx.toFixed(1)}, ${fy.toFixed(1)})`} opacity={op}>
            <circle cx={0} cy={0} r={5} fill="#ffffff" />
            <circle cx={0} cy={0} r={2} fill="#ea580c" />
          </g>
        );
      })}
    </g>
  );
};

// ===========================================================================
// 6. ShalbonAerialFinaleBackdrop (Scene 7 ending + end card)
// ===========================================================================

export interface ShalbonAerialFinaleBackdropProps {
  /** 0..1 progress of distant local train curving toward sunset sal forest */
  trainProgress?: number;
  /** 0..1 opacity for calm golden end-card overlay with open diary & doll */
  endCardOpacity?: number;
}

export const ShalbonAerialFinaleBackdrop: React.FC<
  ShalbonAerialFinaleBackdropProps
> = ({ trainProgress = 0.55, endCardOpacity = 0 }) => {
  const clampedTrain = Math.max(0, Math.min(1, trainProgress));
  // Cubic curve interpolation along receding track toward horizon bend (1030, 392)
  const tx = interpolate(clampedTrain, [0, 0.5, 1], [760, 910, 1020]);
  const ty = interpolate(clampedTrain, [0, 0.5, 1], [670, 505, 400]);
  const tScale = interpolate(clampedTrain, [0, 1], [0.46, 0.14]);

  return (
    <g>
      <defs>
        <linearGradient id="p15FinaleSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#450a0a" />
          <stop offset="48%" stopColor="#c2410c" />
          <stop offset="82%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
      </defs>

      {/* Golden-crimson sunset sky */}
      <rect x={0} y={0} width={1920} height={420} fill="url(#p15FinaleSky)" />
      {/* Sunset sun disc sinking into sal bend */}
      <circle cx={1020} cy={380} r={140} fill="#fef08a" opacity={0.35} />
      <circle cx={1020} cy={385} r={58} fill="#fef9c3" opacity={0.85} />

      {/* Rolling aerial sal forest flanks */}
      <path
        d="M 0 1080 L 0 360 Q 320 315 680 370 Q 870 390 1020 392 Q 1240 375 1560 325 L 1920 355 L 1920 1080 Z"
        fill="#14532d"
      />
      <path
        d="M 0 1080 L 0 430 Q 420 390 790 420 L 620 1080 Z"
        fill="#0f291e"
      />
      <path
        d="M 1920 1080 L 1920 420 Q 1480 385 1130 415 L 1360 1080 Z"
        fill="#0f291e"
      />

      {/* Receding crushed-stone railway embankment */}
      <path
        d="M 540 1080 Q 820 620 1012 392 L 1038 392 Q 1080 620 1380 1080 Z"
        fill="#44403c"
        stroke={OUTLINE}
        strokeWidth={3}
      />

      {/* Perspective wooden sleepers */}
      {Array.from({ length: 16 }, (_, i) => {
        const u = i / 15;
        const sy = interpolate(u, [0, 1], [405, 980]);
        const cx = interpolate(u, [0, 0.5, 1], [1024, 935, 960]);
        const halfW = interpolate(u, [0, 1], [18, 225]);
        return (
          <line
            key={i}
            x1={cx - halfW}
            y1={sy}
            x2={cx + halfW}
            y2={sy}
            stroke="#291408"
            strokeWidth={2 + u * 8}
            strokeLinecap="round"
          />
        );
      })}

      {/* Two parallel receding steel rails */}
      <path
        d="M 730 1080 Q 870 610 1016 392"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth={5.5}
      />
      <path
        d="M 1190 1080 Q 1045 610 1032 392"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth={5.5}
      />

      {/* Quiet empty red-earth Shalbon platform bench tucked by left bend */}
      <g transform="translate(590, 625) scale(0.55)">
        <rect
          x={-160}
          y={-20}
          width={320}
          height={68}
          rx={8}
          fill="#9a3412"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <PlatformBench x={0} y={18} night={false} weathered={true} />
      </g>

      {/* Distant receding red-green local train curving into sal bend */}
      <g transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${tScale.toFixed(3)})`}>
        {/* Soft golden smoke trail */}
        <ellipse cx={16} cy={-44} rx={26} ry={12} fill="#fef3c7" opacity={0.45} />
        <rect
          x={-48}
          y={-32}
          width={96}
          height={42}
          rx={6}
          fill="#b91c1c"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect x={-46} y={-30} width={92} height={18} fill="#15803d" />
        <line x1={-46} y1={-10} x2={46} y2={-10} stroke="#fef3c7" strokeWidth={4} />
      </g>

      {/* Calm golden end-card overlay with open leather diary & chipped clay doll */}
      {endCardOpacity > 0.01 && (
        <g opacity={endCardOpacity}>
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill="rgba(15, 23, 42, 0.72)"
          />
          <rect
            x={260}
            y={120}
            width={1400}
            height={635}
            rx={24}
            fill="rgba(30, 27, 24, 0.88)"
            stroke="#fbbf24"
            strokeWidth={3.5}
          />
          <rect
            x={276}
            y={136}
            width={1368}
            height={603}
            rx={18}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={1.4}
            opacity={0.45}
          />

          {/* Open Leather Diary cradling chipped Clay Doll */}
          <LeatherDiaryProp
            x={960}
            y={290}
            scale={1.85}
            includeDoll={true}
            chippedDoll={true}
            showShadow={true}
          />

          {/* Story Title, Subtitle & Final Moral */}
          <text
            x={960}
            y={465}
            textAnchor="middle"
            fontSize={52}
            fontWeight="bold"
            fill="#fef08a"
            fontFamily="Hind Siliguri, sans-serif"
          >
            {STORY_TITLE}
          </text>
          <text
            x={960}
            y={512}
            textAnchor="middle"
            fontSize={24}
            fill="#fdba74"
            letterSpacing={2}
            fontFamily="sans-serif"
          >
            {STORY_SUBTITLE}
          </text>
          <line
            x1={560}
            y1={542}
            x2={1360}
            y2={542}
            stroke="#f59e0b"
            strokeWidth={2}
            opacity={0.55}
          />
          <text
            x={960}
            y={605}
            textAnchor="middle"
            fontSize={30}
            fontWeight="600"
            fill="#f8fafc"
            fontFamily="Hind Siliguri, sans-serif"
          >
            {END_CARD_TEXT}
          </text>
        </g>
      )}
    </g>
  );
};
