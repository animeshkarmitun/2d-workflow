import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import {
  DentedTinMugProp,
  HurricaneLanternProp,
  MilkPotProp,
  PocketRadioProp,
  SparkleStars,
  SugarSaltJarsProp,
  TeaCupProp,
  TinCashboxProp,
} from "./Props";

export {
  BambooCaneProp,
  BiscuitProp,
  BrokenGlassProp,
  CoinProp,
  DentedTinMugProp,
  HurricaneLanternProp,
  MilkPotProp,
  NewspaperProp,
  PocketRadioProp,
  RedRibbonProp,
  SlateProp,
  SparkleStars,
  SugarSaltJarsProp,
  TeaCupProp,
  TiffinCarrierProp,
  TinCashboxProp,
  UmbrellaProp,
  WaterBucketProp,
} from "./Props";

const OUTLINE = "#0f172a";

export interface AmbientLocationPreset {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
}

export type AmbientLocationKey =
  | "BG01_day"
  | "BG01_evening"
  | "BG01_night"
  | "BG01_sepia"
  | "BG02"
  | "BG03"
  | "BG04"
  | "BG05"
  | "BG06";

export const BG01_KETTLE_POS = { x: 1235, y: 470 } as const;
export const BG01_LANTERN_POS = { x: 490, y: 335 } as const;

export const AMBIENT_LOCATIONS: Record<AmbientLocationKey, AmbientLocationPreset> = {
  BG01_day: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 490, y: 335 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1235, y: 470 },
  },
  BG01_evening: {
    setting: "village-morning",
    mood: "calm",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 490, y: 335 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1235, y: 470 },
  },
  BG01_night: {
    setting: "night-alley",
    mood: "calm",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 490, y: 335 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1235, y: 470 },
  },
  BG01_sepia: {
    setting: "village-morning",
    mood: "calm",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 490, y: 335 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1235, y: 470 },
  },
  BG02: {
    setting: "village-morning",
    mood: "sad",
    wallY: 530,
    groundY: 695,
    lampPos: { x: 1310, y: 605 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1310, y: 590 },
  },
  BG03: {
    setting: "interior-modest",
    mood: "tense",
    wallY: 510,
    groundY: 695,
    lampPos: { x: 1130, y: 295 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1130, y: 270 },
  },
  BG04: {
    setting: "village-morning",
    mood: "sad",
    wallY: 530,
    groundY: 695,
    lampPos: { x: 1480, y: 390 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1200, y: 610 },
  },
  BG05: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 465,
    groundY: 695,
    lampPos: { x: 1420, y: 190 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 1315, y: 355 },
  },
  BG06: {
    setting: "interior-modest",
    mood: "sad",
    wallY: 510,
    groundY: 695,
    lampPos: { x: 560, y: 390 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 265, y: 530 },
  },
};

/**
 * Reusable Banana Tree (`কলাগাছ`) with broad curved leaves.
 */
const BananaTree: React.FC<{
  x: number;
  y: number;
  scale?: number;
  dark?: boolean;
  sepia?: boolean;
}> = ({ x, y, scale = 1, dark = false, sepia = false }) => {
  const trunk = sepia ? "#b45309" : dark ? "#3f6212" : "#65a30d";
  const leafDark = sepia ? "#78350f" : dark ? "#14532d" : "#15803d";
  const leafLight = sepia ? "#92400e" : dark ? "#166534" : "#22c55e";
  const stroke = sepia ? "#451a03" : dark ? "#0f172a" : "#1e293b";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={142} rx={36} ry={8} fill="rgba(2, 6, 23, 0.22)" />
      <path
        d="M -11 142 L -8 -20 L 8 -20 L 11 142 Z"
        fill={trunk}
        stroke={stroke}
        strokeWidth={2.4}
      />
      <line x1={-3} y1={-15} x2={-4} y2={140} stroke={stroke} strokeWidth={1.5} opacity={0.45} />
      <path
        d="M 0 -22 C -46 -68, -110 -44, -124 8 C -86 -18, -36 -18, 0 -6 Z"
        fill={leafDark}
        stroke={stroke}
        strokeWidth={2.2}
      />
      <path
        d="M 0 -22 C 46 -68, 110 -44, 124 8 C 86 -18, 36 -18, 0 -6 Z"
        fill={leafLight}
        stroke={stroke}
        strokeWidth={2.2}
      />
      <path
        d="M 0 -26 C -34 -92, -88 -90, -108 -44 C -68 -60, -26 -46, 0 -18 Z"
        fill={leafLight}
        stroke={stroke}
        strokeWidth={2.2}
      />
      <path
        d="M 0 -26 C 34 -92, 88 -90, 108 -44 C 68 -60, 26 -46, 0 -18 Z"
        fill={leafDark}
        stroke={stroke}
        strokeWidth={2.2}
      />
      <path
        d="M 0 -26 C -14 -98, 18 -108, 36 -74 C 16 -64, 4 -44, 0 -20 Z"
        fill={leafLight}
        stroke={stroke}
        strokeWidth={2.2}
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 1. TeaStallBackdrop (BG01) — হাবিবের চা-দোকান
// ---------------------------------------------------------------------------

export interface TeaStallBackdropProps {
  lighting?: "morning" | "afternoon" | "evening" | "morningWarm" | "night" | "sepia";
  cleanStall?: boolean;
  cupsOnShelf?: number;
  showDentedMugOnShelf?: boolean;
  jarLabels?: boolean;
  showCashbox?: boolean;
  cashboxOpen?: boolean;
  milkBoiling?: boolean;
  showRadio?: boolean;
  radioOff?: boolean;
}

export const TeaStallBackdrop: React.FC<TeaStallBackdropProps> = ({
  lighting = "morning",
  cleanStall = false,
  cupsOnShelf = 5,
  showDentedMugOnShelf = false,
  jarLabels = false,
  showCashbox = false,
  cashboxOpen = false,
  milkBoiling = false,
  showRadio = true,
  radioOff = false,
}) => {
  const frame = useCurrentFrame();
  const isNight = lighting === "night";
  const isEvening = lighting === "evening";
  const isSepia = lighting === "sepia";
  const hasLantern = isNight || isEvening;
  const emberPulse = 0.78 + Math.sin(frame * 0.45) * 0.16;

  const skyColors = isNight
    ? ["#020617", "#0f172a", "#1e1b4b"]
    : isEvening
      ? ["#312e81", "#9d174d", "#fb923c"]
      : isSepia
        ? ["#fef3c7", "#fde68a", "#d97706"]
        : lighting === "afternoon"
          ? ["#0284c7", "#fdba74", "#fef3c7"]
          : lighting === "morningWarm"
            ? ["#0369a1", "#fde68a", "#fef9c3"]
            : ["#38bdf8", "#bae6fd", "#fef3c7"];

  const earthTop = isSepia ? "#d97706" : isNight ? "#3b2313" : isEvening ? "#78350f" : "#b45309";
  const earthBot = isSepia ? "#92400e" : isNight ? "#24140a" : isEvening ? "#451a03" : "#78350f";

  const wallFill = isSepia ? "#b45309" : isNight ? "#422a16" : isEvening ? "#5c381c" : "#926239";
  const wallWeave = isSepia ? "#78350f" : isNight ? "#2a190c" : "#6b4423";
  const postFill = isSepia ? "#d97706" : isNight ? "#5c3b1e" : "#b4834c";
  const roofFill = isSepia ? "#92400e" : isNight ? "#475569" : isEvening ? "#64748b" : "#94a3b8";
  const counterFront = isSepia ? "#78350f" : isNight ? "#5c3317" : "#92400e";
  const counterTop = isSepia ? "#92400e" : isNight ? "#78421b" : "#b45309";
  const benchTop = isSepia ? "#b45309" : isNight ? "#713f12" : "#ca8a04";

  return (
    <g>
      <defs>
        <linearGradient id="p4-bg01-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyColors[0]} />
          <stop offset="65%" stopColor={skyColors[1]} />
          <stop offset="100%" stopColor={skyColors[2]} />
        </linearGradient>
        <radialGradient id="p4-bg01-lantern-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.55} />
          <stop offset="48%" stopColor="#f59e0b" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="p4-bg01-sunbeam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#fef08a" stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p4-bg01-sky)" />

      {/* Sun / Moon */}
      {isNight ? (
        <g>
          {[
            [240, 120],
            [420, 85],
            [740, 110],
            [1160, 75],
            [1440, 130],
            [1760, 95],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={2.2 + (i % 2)}
              fill="#fef9c3"
              opacity={0.55 + Math.sin(frame * 0.08 + i) * 0.3}
            />
          ))}
          <circle cx={1620} cy={145} r={34} fill="#fef9c3" opacity={0.92} />
          <circle cx={1636} cy={135} r={30} fill={skyColors[0]} />
        </g>
      ) : (
        <g>
          <circle
            cx={1620}
            cy={isEvening ? 310 : lighting === "afternoon" ? 240 : 185}
            r={64}
            fill={isSepia ? "#fef3c7" : isEvening ? "#fde047" : lighting === "morningWarm" ? "#fde047" : "#fef08a"}
            opacity={0.85}
          />
          {(lighting === "morningWarm" || isSepia) && (
            <polygon
              points="1620,185 1920,380 960,720 420,720"
              fill="url(#p4-bg01-sunbeam)"
            />
          )}
        </g>
      )}

      {/* Distant village treeline */}
      <path
        d="M 0 580 Q 180 510 380 560 Q 620 495 880 555 Q 1140 500 1420 550 Q 1680 490 1920 555 L 1920 695 L 0 695 Z"
        fill={isSepia ? "#78350f" : isNight ? "#0f2419" : isEvening ? "#1e1b4b" : "#166534"}
        opacity={0.78}
      />

      {/* Banana trees behind stall */}
      <BananaTree x={190} y={553} scale={1.15} dark={isNight || isEvening} sepia={isSepia} />
      <BananaTree x={1650} y={553} scale={1.2} dark={isNight || isEvening} sepia={isSepia} />
      <BananaTree x={1805} y={565} scale={0.95} dark={isNight || isEvening} sepia={isSepia} />

      {/* Dirt road & packed earth ground (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill={earthTop} />
      <path
        d="M 0 740 Q 520 715 980 738 Q 1480 760 1920 732 L 1920 1080 L 0 1080 Z"
        fill={earthBot}
        opacity={0.75}
      />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={3.5} />

      {/* Grass tufts along road edge */}
      {[95, 290, 1520, 1740].map((gx, idx) => (
        <path
          key={idx}
          d={`M ${gx - 18} 695 Q ${gx - 12} 675 ${gx - 4} 695 Q ${gx + 2} 670 ${gx + 8} 695 Q ${gx + 14} 678 ${gx + 20} 695`}
          fill={isSepia ? "#78350f" : isNight || isEvening ? "#14532d" : "#15803d"}
          stroke={OUTLINE}
          strokeWidth={2}
        />
      ))}

      {/* Tea Stall Structure (grounded at y = 695) */}
      <g>
        <ellipse cx={945} cy={700} rx={520} ry={16} fill="rgba(2, 6, 23, 0.34)" />

        {/* Back woven bamboo wall */}
        <rect
          x={465}
          y={245}
          width={960}
          height={450}
          fill={wallFill}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <g stroke={wallWeave} strokeWidth={2} opacity={0.48}>
          {[285, 345, 405, 465, 525, 585, 645].map((wy) => (
            <line key={wy} x1={465} y1={wy} x2={1425} y2={wy} />
          ))}
          {[540, 660, 780, 900, 1020, 1140, 1260, 1380].map((wx) => (
            <line key={wx} x1={wx} y1={245} x2={wx} y2={695} />
          ))}
        </g>

        {/* Bamboo support posts */}
        {[465, 955, 1405].map((px) => (
          <rect
            key={px}
            x={px - 12}
            y={230}
            width={24}
            height={465}
            rx={4}
            fill={postFill}
            stroke={OUTLINE}
            strokeWidth={4}
          />
        ))}

        {/* Corrugated Tin Roof */}
        <path
          d="M 405 245 L 445 170 L 1455 190 L 1485 262 Z"
          fill={roofFill}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <g stroke={isSepia ? "#78350f" : isNight ? "#334155" : "#64748b"} strokeWidth={2.6}>
          {Array.from({ length: 16 }, (_, i) => {
            const rx = 465 + i * 62;
            return <line key={i} x1={rx} y1={174 + i * 1.1} x2={rx - 14} y2={248 + i * 0.8} />;
          })}
        </g>
        <rect
          x={420}
          y={240}
          width={1050}
          height={20}
          rx={3}
          fill={isSepia ? "#451a03" : isNight ? "#451a03" : "#78350f"}
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Upper Wooden Wall Shelf with Cups, Optional Dented Mug, & Pocket Radio */}
        <g>
          <rect
            x={820}
            y={378}
            width={480}
            height={16}
            rx={3}
            fill={isSepia ? "#451a03" : isNight ? "#451a03" : "#78350f"}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <polygon points="845,394 865,394 845,420" fill="#451a03" stroke={OUTLINE} strokeWidth={2.5} />
          <polygon points="1275,394 1255,394 1275,420" fill="#451a03" stroke={OUTLINE} strokeWidth={2.5} />

          {Array.from({ length: Math.min(5, cupsOnShelf) }, (_, i) => (
            <TeaCupProp
              key={i}
              x={860 + i * 52}
              y={358}
              scale={0.95}
              hasTea={false}
              sparkling={cleanStall && i % 2 === 0}
            />
          ))}

          {showDentedMugOnShelf && (
            <DentedTinMugProp
              x={1142}
              y={355}
              scale={0.92}
              dented={!isSepia}
              hasTea={false}
            />
          )}

          {showRadio && (
            <PocketRadioProp
              x={1235}
              y={356}
              scale={0.95}
              playing={!radioOff}
            />
          )}
        </g>

        {/* Main Wooden Counter */}
        <g>
          <ellipse cx={835} cy={698} rx={360} ry={12} fill="rgba(2, 6, 23, 0.34)" />
          <rect
            x={495}
            y={522}
            width={670}
            height={173}
            rx={4}
            fill={counterFront}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {[565, 610, 655].map((cy) => (
            <line key={cy} x1={498} y1={cy} x2={1162} y2={cy} stroke={OUTLINE} strokeWidth={2.4} opacity={0.45} />
          ))}
          <rect
            x={482}
            y={508}
            width={696}
            height={22}
            rx={4}
            fill={counterTop}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {cleanStall && (
            <line x1={505} y1={515} x2={1150} y2={515} stroke="#fef3c7" strokeWidth={3} opacity={0.75} />
          )}

          {/* Glass Biscuit Jar */}
          <g transform="translate(570, 464)">
            <ellipse cx={0} cy={43} rx={34} ry={6} fill="rgba(2, 6, 23, 0.25)" />
            <rect
              x={-30}
              y={-32}
              width={60}
              height={74}
              rx={12}
              fill="rgba(224, 242, 254, 0.65)"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            {[22, 8, -6].map((by, idx) => (
              <g key={idx}>
                <ellipse cx={-8} cy={by} rx={12} ry={5} fill="#d97706" stroke={OUTLINE} strokeWidth={1.6} />
                <ellipse cx={10} cy={by - 3} rx={12} ry={5} fill="#f59e0b" stroke={OUTLINE} strokeWidth={1.6} />
              </g>
            ))}
            <rect x={-26} y={-44} width={52} height={15} rx={4} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.2} />
          </g>

          {/* Sugar & Salt Jars (unlabeled vs 'চিনি' / 'লবন') */}
          <SugarSaltJarsProp x={744} y={470} labeled={jarLabels} />

          {/* Counter Tea Tray & Cups */}
          <rect
            x={875}
            y={496}
            width={150}
            height={12}
            rx={3}
            fill="#64748b"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <TeaCupProp x={915} y={476} scale={0.95} hasTea={!cleanStall} sparkling={cleanStall} />
          <TeaCupProp x={965} y={476} scale={0.95} hasTea={false} sparkling={cleanStall} />
          <TeaCupProp x={1012} y={476} scale={0.95} hasTea={false} sparkling={cleanStall} />

          {/* Optional Tin Cashbox on Counter */}
          {showCashbox && (
            <TinCashboxProp
              x={1102}
              y={486}
              scale={0.95}
              openLid={cashboxOpen}
              coinsInside={cashboxOpen}
            />
          )}
        </g>

        {/* Clay Stove & Black Kettle (or Boiling-Over Milk Pot!) */}
        <g>
          <ellipse cx={1275} cy={696} rx={72} ry={12} fill="rgba(2, 6, 23, 0.35)" />
          <path
            d="M 1210 695 L 1222 552 L 1328 552 L 1340 695 Z"
            fill={isSepia ? "#78350f" : isNight ? "#5c3419" : "#92400e"}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          <path
            d="M 1245 695 L 1248 632 C 1252 608, 1298 608, 1302 632 L 1305 695 Z"
            fill="#1e1b18"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <ellipse cx={1275} cy={684} rx={22} ry={10} fill="#f97316" opacity={emberPulse} />
          <ellipse cx={1275} cy={682} rx={12} ry={6} fill="#fef08a" opacity={emberPulse} />
          <ellipse cx={1275} cy={552} rx={53} ry={9} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />

          {milkBoiling ? (
            <MilkPotProp x={1275} y={528} scale={1.08} boilingOver={true} foamLevel={1.15} />
          ) : (
            <g transform="translate(1275, 514)">
              <path
                d="M -28 2 C -42 -8, -44 -26, -40 -40 L -32 -38 C -34 -26, -32 -14, -22 -6 Z"
                fill="#334155"
                stroke={OUTLINE}
                strokeWidth={3.5}
              />
              <path
                d="M -24 -20 C -28 -52, 28 -52, 24 -20"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={7}
                strokeLinecap="round"
              />
              <path
                d="M -24 -20 C -28 -52, 28 -52, 24 -20"
                fill="none"
                stroke="#64748b"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <path
                d="M -30 34 C -36 8, -32 -22, 0 -24 C 32 -22, 36 8, 30 34 Z"
                fill="#1e293b"
                stroke={OUTLINE}
                strokeWidth={4}
              />
              <ellipse cx={0} cy={-23} rx={20} ry={6} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={0} cy={-30} r={4.5} fill="#0f172a" stroke={OUTLINE} strokeWidth={2} />
            </g>
          )}
        </g>

        {/* Long Bamboo Bench */}
        <g>
          <ellipse cx={740} cy={698} rx={255} ry={11} fill="rgba(2, 6, 23, 0.3)" />
          {[525, 740, 955].map((lx) => (
            <g key={lx}>
              <line x1={lx} y1={642} x2={lx - 10} y2={695} stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" />
              <line x1={lx} y1={642} x2={lx - 10} y2={695} stroke="#a16207" strokeWidth={6} strokeLinecap="round" />
              <line x1={lx + 18} y1={642} x2={lx + 26} y2={695} stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" />
              <line x1={lx + 18} y1={642} x2={lx + 26} y2={695} stroke="#854d0e" strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
          <rect
            x={495}
            y={628}
            width={495}
            height={18}
            rx={7}
            fill={benchTop}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <line x1={502} y1={636} x2={982} y2={636} stroke={OUTLINE} strokeWidth={2.2} opacity={0.4} />
        </g>

        {/* Hanging Hurricane Lantern in Evening & Night */}
        {hasLantern && (
          <g>
            <circle
              cx={BG01_LANTERN_POS.x}
              cy={BG01_LANTERN_POS.y + 40}
              r={340}
              fill="url(#p4-bg01-lantern-glow)"
            />
            <line
              x1={BG01_LANTERN_POS.x}
              y1={260}
              x2={BG01_LANTERN_POS.x}
              y2={BG01_LANTERN_POS.y - 44}
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <HurricaneLanternProp x={BG01_LANTERN_POS.x} y={BG01_LANTERN_POS.y} scale={0.95} lit={true} />
          </g>
        )}

        {/* Warm nostalgic sepia glaze (purely warm amber tint, never muddy black) */}
        {isSepia && (
          <rect
            width={1920}
            height={1080}
            fill="#d97706"
            opacity={0.14}
            pointerEvents="none"
          />
        )}

        {cleanStall && (
          <SparkleStars
            positions={[
              { x: 925, y: 342, scale: 0.9, phase: 0.2 },
              { x: 1035, y: 348, scale: 0.8, phase: 1.4 },
              { x: 955, y: 452, scale: 1.0, phase: 2.1 },
              { x: 565, y: 422, scale: 0.75, phase: 0.9 },
            ]}
          />
        )}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. CourtyardBackdrop (BG02) — হাবিবের বাড়ির উঠান + পাটি
// ---------------------------------------------------------------------------

export interface CourtyardBackdropProps {
  /** Woven straw mat (পাটি) on courtyard ground for Nupur's slate in S08 */
  showWovenMat?: boolean;
}

export const CourtyardBackdrop: React.FC<CourtyardBackdropProps> = ({
  showWovenMat = true,
}) => {
  const frame = useCurrentFrame();
  const clothSway = Math.sin(frame * 0.07) * 3.5;
  const diyaPulse = 0.8 + Math.sin(frame * 0.5) * 0.16;

  return (
    <g>
      <defs>
        <linearGradient id="p4-bg02-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="48%" stopColor="#9d174d" />
          <stop offset="82%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fdba74" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p4-bg02-sky)" />

      <path
        d="M 0 560 Q 220 470 460 530 Q 820 460 1180 540 Q 1520 470 1920 535 L 1920 695 L 0 695 Z"
        fill="#1e1b4b"
        opacity={0.62}
      />
      <BananaTree x={165} y={553} scale={1.1} dark={true} />
      <BananaTree x={1815} y={553} scale={1.05} dark={true} />

      {/* Plastered mud courtyard (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="#854d0e" />
      <path
        d="M 0 760 Q 640 735 1280 760 Q 1640 775 1920 755 L 1920 1080 L 0 1080 Z"
        fill="#713f12"
        opacity={0.75}
      />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={3.5} />

      {/* Woven Patii Mat (পাটি) on courtyard ground above y=780 */}
      {showWovenMat && (
        <g transform="translate(720, 704)">
          <ellipse cx={180} cy={46} rx={210} ry={10} fill="rgba(2, 6, 23, 0.25)" />
          <polygon
            points="35,0 325,0 375,46 -15,46"
            fill="#eab308"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          <polygon points="48,6 312,6 355,40 5,40" fill="#ca8a04" opacity={0.45} />
          {/* Woven reed stripes */}
          {[10, 20, 30, 38].map((my) => (
            <line key={my} x1={25 - my * 0.8} y1={my} x2={335 + my * 0.8} y2={my} stroke="#78350f" strokeWidth={1.6} opacity={0.45} />
          ))}
          <line x1={38} y1={4} x2={-8} y2={44} stroke="#dc2626" strokeWidth={4} opacity={0.8} />
          <line x1={322} y1={4} x2={368} y2={44} stroke="#dc2626" strokeWidth={4} opacity={0.8} />
        </g>
      )}

      {/* Tin-and-bamboo house */}
      <g>
        <ellipse cx={720} cy={700} rx={450} ry={16} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={280} y={648} width={880} height={47} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={310} y={320} width={820} height={328} fill="#7c5333" stroke={OUTLINE} strokeWidth={4.5} />
        <g stroke="#4a301b" strokeWidth={2.2} opacity={0.45}>
          {[370, 430, 490, 550, 610].map((wy) => (
            <line key={wy} x1={310} y1={wy} x2={1130} y2={wy} />
          ))}
          {[430, 560, 720, 860, 1000].map((wx) => (
            <line key={wx} x1={wx} y1={320} x2={wx} y2={648} />
          ))}
        </g>

        <polygon
          points="250,332 720,185 1190,332"
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <g stroke="#334155" strokeWidth={2.4}>
          {Array.from({ length: 14 }, (_, i) => {
            const rx = 310 + i * 62;
            const topY = 326 - Math.min(rx - 250, 1190 - rx) * 0.31;
            return <line key={i} x1={rx} y1={topY} x2={rx} y2={332} />;
          })}
        </g>

        <g transform="translate(830, 390)">
          <rect x={0} y={0} width={170} height={135} rx={4} fill="#fde68a" stroke={OUTLINE} strokeWidth={4} />
          <line x1={56} y1={0} x2={56} y2={135} stroke="#451a03" strokeWidth={5} />
          <line x1={114} y1={0} x2={114} y2={135} stroke="#451a03" strokeWidth={5} />
          <line x1={0} y1={68} x2={170} y2={68} stroke="#451a03" strokeWidth={4} />
        </g>

        <rect x={470} y={405} width={150} height={243} rx={4} fill="#1e1b18" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={476} y={411} width={65} height={231} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Clothesline */}
      <g>
        <rect x={1750} y={325} width={18} height={370} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <path d="M 1130 342 Q 1440 375 1758 345" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
        <g transform={`translate(1310, 358) rotate(${clothSway.toFixed(1)})`}>
          <path d="M -65 0 L 65 0 L 72 155 Q 0 162 -72 155 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={3.5} />
          <line x1={-69} y1={142} x2={69} y2={142} stroke="#dc2626" strokeWidth={6} />
        </g>
        <g transform={`translate(1545, 356) rotate(${(clothSway * 1.25).toFixed(1)})`}>
          <path d="M -42 0 L 42 0 L 46 112 Q 0 118 -46 112 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={3.5} />
          <line x1={-40} y1={35} x2={40} y2={35} stroke="#fef2f2" strokeWidth={3} opacity={0.75} />
          <line x1={-42} y1={72} x2={42} y2={72} stroke="#fef2f2" strokeWidth={3} opacity={0.75} />
        </g>
      </g>

      {/* Tulsi Mancha */}
      <g transform="translate(1310, 625)">
        <ellipse cx={0} cy={72} rx={52} ry={10} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={-38} y={36} width={76} height={34} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={-28} y={4} width={56} height={34} rx={3} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={3.8} />
        <path d="M 0 4 L 0 -30" stroke="#78350f" strokeWidth={4} />
        <ellipse cx={-12} cy={-18} rx={12} ry={7} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.2} transform="rotate(-25 -12 -18)" />
        <ellipse cx={12} cy={-20} rx={12} ry={7} fill="#22c55e" stroke={OUTLINE} strokeWidth={2.2} transform="rotate(25 12 -20)" />
        <ellipse cx={0} cy={-34} rx={10} ry={7} fill="#15803d" stroke={OUTLINE} strokeWidth={2.2} />
        <path d="M -22 36 L -8 36 L -12 42 L -18 42 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={-15} cy={31} r={4 * diyaPulse} fill="#fde047" />
        <circle cx={-15} cy={31} r={14 * diyaPulse} fill="rgba(253, 224, 71, 0.32)" />
      </g>

      {/* Tube-well */}
      <g transform="translate(1585, 620)">
        <ellipse cx={0} cy={76} rx={68} ry={11} fill="rgba(2, 6, 23, 0.36)" />
        <rect x={-58} y={54} width={116} height={22} rx={4} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={-14} y={-48} width={28} height={104} rx={5} fill="#15803d" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-18} y={-58} width={36} height={14} rx={4} fill="#166534" stroke={OUTLINE} strokeWidth={3.5} />
        <path d="M 14 -44 L 68 -66 L 78 -62" fill="none" stroke={OUTLINE} strokeWidth={11} strokeLinecap="round" />
        <path d="M 14 -44 L 68 -66 L 78 -62" fill="none" stroke="#475569" strokeWidth={5.5} strokeLinecap="round" />
        <path d="M -14 -24 L -38 -20 L -38 -10" fill="none" stroke={OUTLINE} strokeWidth={11} strokeLinecap="round" />
        <path d="M -14 -24 L -38 -20 L -38 -10" fill="none" stroke="#15803d" strokeWidth={5.5} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. BedroomNightBackdrop (BG03) — হাবিবের ঘরের রাত + খোলা দরজা (S60)
// ---------------------------------------------------------------------------

export const BedroomNightBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const lampPulse = 0.88 + Math.sin(frame * 0.48) * 0.1;

  return (
    <g>
      <defs>
        <radialGradient id="p4-bg03-lantern-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.44} />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Bamboo-woven interior wall */}
      <rect width={1920} height={1080} fill="#3a2718" />
      <g stroke="#26180d" strokeWidth={3} opacity={0.58}>
        {[90, 180, 270, 360, 450, 540, 630].map((wy) => (
          <line key={wy} x1={0} y1={wy} x2={1920} y2={wy} />
        ))}
        {[160, 320, 480, 640, 800, 960, 1120, 1280, 1440, 1600, 1760].map((wx) => (
          <line key={wx} x1={wx} y1={0} x2={wx} y2={695} />
        ))}
      </g>

      {/* Open Doorway on Left Side (for Dadu standing in doorway S60!) */}
      <g>
        {/* Night courtyard visible through open doorway */}
        <rect x={28} y={245} width={175} height={450} fill="#0f172a" stroke={OUTLINE} strokeWidth={4.5} />
        <circle cx={145} cy={310} r={2.2} fill="#fef9c3" opacity={0.7} />
        <circle cx={90} cy={285} r={1.8} fill="#fef9c3" opacity={0.6} />
        {/* Wooden doorframe & threshold */}
        <rect x={16} y={230} width={16} height={465} fill="#451a03" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={198} y={230} width={16} height={465} fill="#451a03" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={16} y={222} width={198} height={24} fill="#451a03" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Ajar wooden door leaf swung inward on left jamb */}
        <polygon
          points="32,246 84,264 84,682 32,695"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <line x1={38} y1={370} x2={78} y2={380} stroke="#451a03" strokeWidth={3} />
        <line x1={38} y1={520} x2={78} y2={522} stroke="#451a03" strokeWidth={3} />
      </g>

      {/* Wooden support posts */}
      {[920, 1745].map((px) => (
        <rect
          key={px}
          x={px}
          y={0}
          width={28}
          height={695}
          fill="#2b1b10"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      ))}

      {/* Plastered dark earthen floor (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="#261910" />
      <rect x={0} y={695} width={1920} height={22} fill="rgba(2, 6, 23, 0.35)" />
      {/* Moonlight spill onto floor from open doorway */}
      <polygon points="32,695 198,695 290,785 20,785" fill="rgba(147, 197, 253, 0.1)" />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={4} />

      {/* Night Window with bamboo bars */}
      <g transform="translate(1320, 155)">
        <rect x={0} y={0} width={250} height={220} rx={5} fill="#0f172a" stroke={OUTLINE} strokeWidth={4.5} />
        <circle cx={185} cy={62} r={24} fill="#fef9c3" opacity={0.9} />
        <circle cx={196} cy={55} r={21} fill="#0f172a" />
        {[62, 125, 188].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={220} stroke="#451a03" strokeWidth={8} />
        ))}
        <line x1={0} y1={110} x2={250} y2={110} stroke="#451a03" strokeWidth={7} />
      </g>
      <polygon points="1320,155 1570,155 1190,710 860,710" fill="rgba(147, 197, 253, 0.08)" />

      {/* Old Wall Calendar */}
      <g transform="translate(650, 195)">
        <rect x={0} y={0} width={120} height={156} rx={4} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={10} y={12} width={100} height={54} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.2} />
        <circle cx={60} cy={38} r={14} fill="#fde047" />
        {[82, 102, 122, 140].map((cy) => (
          <line key={cy} x1={16} y1={cy} x2={104} y2={cy} stroke="#475569" strokeWidth={2.2} />
        ))}
      </g>

      {/* Wooden Chowki */}
      <g transform="translate(275, 505)">
        <ellipse cx={320} cy={195} rx={340} ry={16} fill="rgba(2, 6, 23, 0.48)" />
        <rect x={24} y={96} width={28} height={94} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={588} y={96} width={28} height={94} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={0} y={66} width={640} height={42} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={16} y={44} width={608} height={24} rx={8} fill="#b45309" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={240} y={24} width={280} height={30} rx={10} fill="#991b1b" stroke={OUTLINE} strokeWidth={3.6} />
        <line x1={260} y1={38} x2={500} y2={38} stroke="#fde68a" strokeWidth={2} strokeDasharray="8 6" opacity={0.65} />
        <ellipse cx={95} cy={32} rx={64} ry={20} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.6} />
      </g>

      {/* Wall Shelf + Glowing Hurricane Lantern */}
      <g>
        <circle cx={1130} cy={310} r={420 * lampPulse} fill="url(#p4-bg03-lantern-pool)" />
        <rect x={1040} y={332} width={185} height={16} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <polygon points="1065,348 1085,348 1065,374" fill="#451a03" stroke={OUTLINE} strokeWidth={2.4} />
        <polygon points="1200,348 1180,348 1200,374" fill="#451a03" stroke={OUTLINE} strokeWidth={2.4} />
        <HurricaneLanternProp x={1130} y={295} scale={0.95} lit={true} />
      </g>

      {/* Tin Trunk */}
      <g transform="translate(1525, 585)">
        <ellipse cx={95} cy={112} rx={110} ry={12} fill="rgba(2, 6, 23, 0.45)" />
        <rect x={0} y={0} width={190} height={110} rx={6} fill="#334155" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={0} y={0} width={190} height={24} rx={5} fill="#475569" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={84} y={16} width={22} height={24} rx={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. PondGhatBackdrop (BG04) — পুকুর ঘাট (গোধূলি)
// ---------------------------------------------------------------------------

export const PondGhatBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const bambooSway = Math.sin(frame * 0.055) * 2.2;

  return (
    <g>
      <defs>
        <linearGradient id="p4-bg04-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="42%" stopColor="#be123c" />
          <stop offset="78%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="p4-bg04-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="35%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p4-bg04-sky)" />

      <circle cx={1480} cy={390} r={74} fill="#fde047" opacity={0.86} />
      <circle cx={1480} cy={390} r={118} fill="#fb923c" opacity={0.28} />

      <path
        d="M 0 470 Q 320 420 680 465 Q 1080 420 1440 465 Q 1680 425 1920 460 L 1920 510 L 0 510 Z"
        fill="#1e293b"
      />
      <BananaTree x={160} y={375} scale={0.95} dark={true} />
      <BananaTree x={1750} y={385} scale={1.0} dark={true} />

      <g transform={`translate(1590, 480) rotate(${bambooSway.toFixed(2)})`}>
        {[-55, -20, 15, 48, 82].map((bx, i) => (
          <path
            key={i}
            d={`M ${bx} 0 Q ${bx - 22 + i * 7} -140 ${bx - 48 + i * 16} -280`}
            fill="none"
            stroke="#14532d"
            strokeWidth={7}
            strokeLinecap="round"
          />
        ))}
      </g>

      <rect x={0} y={495} width={1920} height={585} fill="url(#p4-bg04-water)" />
      {Array.from({ length: 10 }, (_, i) => {
        const sy = 515 + i * 24;
        const sw = 190 - i * 11 + Math.sin(frame * 0.08 + i) * 18;
        return (
          <ellipse
            key={i}
            cx={1480 + Math.cos(frame * 0.06 + i) * 14}
            cy={sy}
            rx={sw}
            ry={4.5}
            fill="#fb923c"
            opacity={0.42 - i * 0.028}
          />
        );
      })}

      {[
        { x: 1180, y: 615, bloom: true },
        { x: 1365, y: 668, bloom: false },
        { x: 1585, y: 598, bloom: true },
        { x: 1735, y: 710, bloom: true },
      ].map((wl, i) => (
        <g key={i} transform={`translate(${wl.x}, ${wl.y})`}>
          <ellipse cx={0} cy={4} rx={36} ry={11} fill="#14532d" stroke={OUTLINE} strokeWidth={2.2} />
          <polygon points="0,4 34,0 32,8" fill="#1e293b" opacity={0.45} />
          {wl.bloom && (
            <g transform="translate(0, -6)">
              <path d="M -12 4 Q -8 -16 0 -18 Q 8 -16 12 4 Z" fill="#f472b6" stroke={OUTLINE} strokeWidth={2} />
              <path d="M -6 4 Q 0 -20 6 4 Z" fill="#fdf2f8" stroke={OUTLINE} strokeWidth={1.6} />
            </g>
          )}
        </g>
      ))}

      <path
        d="M 0 475 L 540 485 L 490 1080 L 0 1080 Z"
        fill="#365314"
        stroke={OUTLINE}
        strokeWidth={4}
      />

      <g>
        <ellipse cx={580} cy={704} rx={420} ry={16} fill="rgba(2, 6, 23, 0.36)" />
        <rect x={140} y={530} width={520} height={42} rx={4} fill="#991b1b" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={140} y={505} width={44} height={195} rx={4} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={4.2} />
        {[0, 1, 2, 3].map((step) => {
          const sx = 184 + step * 35;
          const sy = 572 + step * 34;
          const sw = 540 + step * 48;
          return (
            <g key={step}>
              <rect
                x={sx}
                y={sy}
                width={sw}
                height={34}
                rx={3}
                fill={step % 2 === 0 ? "#b91c1c" : "#991b1b"}
                stroke={OUTLINE}
                strokeWidth={4}
              />
              <line x1={sx + 40} y1={sy + 14} x2={sx + sw - 40} y2={sy + 14} stroke="#450a0a" strokeWidth={2} opacity={0.4} />
              <rect x={sx + sw - 120} y={sy + 2} width={85} height={8} rx={3} fill="#3f6212" opacity={0.55} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. VillageRoadBackdrop (BG05) — গ্রামের মেঠো পথ + স্কুল + দূরের দোকান
// ---------------------------------------------------------------------------

export interface VillageRoadBackdropProps {
  /** Softly blurs the backdrop for End Card readability */
  blurred?: boolean;
  /** Subtle rising tea-stall smoke over distant shops */
  showTeaSmoke?: boolean;
  /** Adds subtle warm sky contrast framing for title cards */
  titleCardMode?: boolean;
}

export const VillageRoadBackdrop: React.FC<VillageRoadBackdropProps> = ({
  blurred = false,
  showTeaSmoke = true,
  titleCardMode = false,
}) => {
  const frame = useCurrentFrame();

  const content = (
    <g>
      <defs>
        <linearGradient id="p4-bg05-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p4-bg05-sky)" />

      <circle cx={1420} cy={190} r={66} fill="#fef08a" opacity={0.9} />
      <circle cx={1420} cy={190} r={112} fill="#fef9c3" opacity={0.28} />

      <path
        d="M 0 460 Q 240 400 480 445 Q 820 390 1160 440 Q 1540 395 1920 450 L 1920 510 L 0 510 Z"
        fill="#15803d"
        opacity={0.78}
      />

      {/* Distant Red-Brick Primary School */}
      <g transform="translate(460, 355)">
        <rect x={0} y={32} width={220} height={85} rx={3} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.2} />
        <polygon points="-14,34 110,-6 234,34" fill="#64748b" stroke={OUTLINE} strokeWidth={3.4} />
        {[24, 72, 120, 168].map((ax) => (
          <rect key={ax} x={ax} y={56} width={28} height={54} rx={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.2} />
        ))}
        <line x1={260} y1={-15} x2={260} y2={115} stroke={OUTLINE} strokeWidth={3} />
        <rect x={260} y={-12} width={34} height={22} fill="#15803d" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={277} cy={-1} r={6} fill="#dc2626" />
      </g>

      {/* Distant Row of Tin Shops */}
      <g transform="translate(1150, 380)">
        <rect x={0} y={24} width={135} height={68} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
        <polygon points="-10,24 145,24 138,4 0,4" fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
        <rect x={148} y={30} width={155} height={64} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <polygon points="140,30 315,30 302,10 150,10" fill="#64748b" stroke={OUTLINE} strokeWidth={3} />

        {showTeaSmoke && (
          <g opacity={0.48}>
            {[0, 1, 2].map((i) => {
              const cyc = ((frame + i * 24) % 72) / 72;
              const sy = -8 - cyc * 58;
              const sx = 195 + i * 6 + Math.sin(cyc * Math.PI * 2) * 8;
              const alpha = Math.sin(cyc * Math.PI);
              return (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={7 + cyc * 12}
                  fill="#f8fafc"
                  opacity={alpha * 0.65}
                />
              );
            })}
          </g>
        )}
      </g>

      <rect x={0} y={470} width={1920} height={610} fill="#65a30d" />
      <path
        d="M 0 560 L 760 520 M 0 680 L 660 610 M 1160 520 L 1920 565 M 1260 610 L 1920 685"
        stroke="#4d7c0f"
        strokeWidth={6}
      />
      {[180, 340, 520, 1420, 1620, 1790].map((px, i) => (
        <path
          key={i}
          d={`M ${px - 18} 635 Q ${px - 10} 605 ${px} 635 Q ${px + 10} 602 ${px + 18} 635`}
          fill="#84cc16"
          stroke="#3f6212"
          strokeWidth={1.8}
        />
      ))}

      <path
        d="M 885 470 Q 940 560 760 720 L 420 1080 L 1490 1080 L 1160 720 Q 995 560 955 470 Z"
        fill="#ca8a04"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <path d="M 908 485 Q 945 580 795 745 L 620 1080" fill="none" stroke="#a16207" strokeWidth={14} opacity={0.55} />
      <path d="M 936 485 Q 975 580 1080 745 L 1285 1080" fill="none" stroke="#a16207" strokeWidth={14} opacity={0.55} />

      <BananaTree x={150} y={553} scale={1.15} />
      <BananaTree x={1765} y={553} scale={1.15} />

      {titleCardMode && (
        <rect
          x={0}
          y={0}
          width={1920}
          height={420}
          fill="rgba(15, 23, 42, 0.24)"
        />
      )}
    </g>
  );

  if (blurred) {
    return (
      <g>
        <defs>
          <filter id="p4-bg05-blur">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <g filter="url(#p4-bg05-blur)">{content}</g>
        <rect width={1920} height={1080} fill="rgba(15, 23, 42, 0.36)" />
      </g>
    );
  }

  return content;
};

// ---------------------------------------------------------------------------
// 6. MontuHomeBackdrop (BG06 — NEW) — মন্টুর দরিদ্র কুঁড়েঘর (সন্ধ্যা)
// ---------------------------------------------------------------------------

export const MontuHomeBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const emberPulse = 0.72 + Math.sin(frame * 0.42) * 0.2;
  const lampPulse = 0.86 + Math.sin(frame * 0.5) * 0.12;

  return (
    <g>
      <defs>
        <linearGradient id="p4-bg06-window-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="55%" stopColor="#9d174d" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <radialGradient id="p4-bg06-kupi-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.45} />
          <stop offset="55%" stopColor="#ea580c" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#ea580c" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="p4-bg06-ember-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#fb923c" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Modest mud-plastered interior wall */}
      <rect width={1920} height={1080} fill="#4a3121" />
      {/* Subtle plaster texture & age cracks */}
      <path d="M 0 500 Q 480 490 960 505 Q 1440 520 1920 495 L 1920 695 L 0 695 Z" fill="#3c2618" opacity={0.55} />
      <path d="M 380 280 L 405 330 L 392 375" fill="none" stroke="#29180d" strokeWidth={3} opacity={0.55} />
      <path d="M 1520 340 L 1495 395 L 1510 435" fill="none" stroke="#29180d" strokeWidth={2.5} opacity={0.5} />

      {/* Bamboo wall support posts */}
      {[120, 1020, 1780].map((px) => (
        <rect
          key={px}
          x={px}
          y={75}
          width={26}
          height={620}
          fill="#2d1b10"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      ))}

      {/* Thatched Straw Roof Overhang (খড়ের চাল) at top */}
      <path
        d="M 0 0 L 1920 0 L 1920 112 Q 1440 132 960 116 Q 480 100 0 118 Z"
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={4.5}
      />
      {/* Straw texture & bamboo rafters */}
      <g stroke="#451a03" strokeWidth={2.8} opacity={0.65}>
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1={40 + i * 80} y1={8} x2={22 + i * 80} y2={112} />
        ))}
      </g>
      <rect x={0} y={88} width={1920} height={22} fill="#5c381c" stroke={OUTLINE} strokeWidth={3.8} />

      {/* Small Bamboo-Barred Window showing dim orange evening sky */}
      <g transform="translate(1240, 185)">
        <rect x={0} y={0} width={220} height={185} rx={4} fill="url(#p4-bg06-window-sky)" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Distant palm silhouette outside window */}
        <path d="M 165 185 L 170 115 M 170 115 Q 145 102 128 118 M 170 115 Q 195 100 208 116" stroke="#1e1b4b" strokeWidth={4} fill="none" />
        {[55, 110, 165].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={185} stroke="#3c2618" strokeWidth={7} />
        ))}
        <line x1={0} y1={92} x2={220} y2={92} stroke="#3c2618" strokeWidth={6} />
      </g>

      {/* Old Faded Wall Calendar */}
      <g transform="translate(815, 200)">
        <rect x={0} y={0} width={110} height={142} rx={3} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.4} opacity={0.86} />
        <rect x={10} y={10} width={90} height={46} rx={2} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2} />
        {[74, 92, 110, 126].map((cy) => (
          <line key={cy} x1={16} y1={cy} x2={94} y2={cy} stroke="#64748b" strokeWidth={2} />
        ))}
      </g>

      {/* Modest Kerosene Bottle Lamp (কুপি বাতি) on wall shelf */}
      <g>
        <circle cx={560} cy={385} r={240 * lampPulse} fill="url(#p4-bg06-kupi-glow)" />
        <rect x={515} y={405} width={90} height={12} rx={2} fill="#5c381c" stroke={OUTLINE} strokeWidth={3.2} />
        <g transform="translate(560, 382)">
          <rect x={-11} y={0} width={22} height={22} rx={4} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.8} />
          <rect x={-5} y={-8} width={10} height={8} fill="#475569" stroke={OUTLINE} strokeWidth={2} />
          <path d="M 0 -22 C -5 -14, -4 -8, 0 -7 C 4 -8, 5 -14, 0 -22 Z" fill="#f97316" />
          <path d="M 0 -18 C -2.5 -12, -2 -8, 0 -7 C 2 -8, 2.5 -12, 0 -18 Z" fill="#fef08a" />
        </g>
      </g>

      {/* Packed Mud Floor (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="#362113" />
      <path d="M 0 745 Q 620 725 1240 748 Q 1620 760 1920 740 L 1920 1080 L 0 1080 Z" fill="#2b190e" opacity={0.78} />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={4} />

      {/* Left Clay Stove (মাটির চুলা) with crackling wood embers */}
      <g>
        <circle cx={265} cy={650} r={190 * emberPulse} fill="url(#p4-bg06-ember-glow)" />
        <ellipse cx={265} cy={698} rx={96} ry={14} fill="rgba(2, 6, 23, 0.42)" />
        {/* Mud stove mound */}
        <path
          d="M 180 695 L 195 572 C 202 558, 328 558, 335 572 L 350 695 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Stove rim prongs */}
        <ellipse cx={265} cy={568} rx={68} ry={10} fill="#5c2b0e" stroke={OUTLINE} strokeWidth={3.6} />
        {/* Fire opening & crackling embers */}
        <path
          d="M 228 695 L 232 632 C 238 608, 292 608, 298 632 L 302 695 Z"
          fill="#1c140e"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        {/* Half-burnt wood sticks */}
        <line x1={238} y1={686} x2={288} y2={676} stroke="#451a03" strokeWidth={8} strokeLinecap="round" />
        <line x1={246} y1={674} x2={294} y2={688} stroke="#291509" strokeWidth={7} strokeLinecap="round" />
        {/* Glowing embers */}
        <ellipse cx={265} cy={684} rx={24} ry={9} fill="#ea580c" opacity={emberPulse} />
        <ellipse cx={262} cy={682} rx={13} ry={5} fill="#fde047" opacity={emberPulse} />
        {/* Tiny spark ember dots */}
        <circle cx={255} cy={664 - ((frame * 1.4) % 24)} r={2.2} fill="#fde047" opacity={0.8} />
        <circle cx={276} cy={668 - ((frame * 1.1 + 12) % 24)} r={2} fill="#fb923c" opacity={0.75} />
      </g>

      {/* Upside-down Empty Aluminium/Clay Rice Pot (উল্টানো খালি ভাতের হাঁড়ি) beside stove */}
      <g transform="translate(465, 658)">
        <ellipse cx={0} cy={38} rx={52} ry={10} fill="rgba(2, 6, 23, 0.38)" />
        {/* Upside-down upturned rice pot resting rim-down on floor */}
        <path
          d="M -44 35 L -48 16 C -46 -22, 46 -22, 48 16 L 44 35 Z"
          fill="#94a3b8"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Soot-darkened upturned belly */}
        <path
          d="M -36 -6 C -18 -20, 18 -20, 36 -6 C 24 6, -24 6, -36 -6 Z"
          fill="#334155"
          opacity={0.65}
        />
        <ellipse cx={0} cy={35} rx={44} ry={7} fill="#64748b" stroke={OUTLINE} strokeWidth={3.4} />
      </g>

      {/* Wooden Piri (কাঠের পিঁড়ি / low stool) for Morjina */}
      <g transform="translate(745, 676)">
        <ellipse cx={0} cy={22} rx={72} ry={9} fill="rgba(2, 6, 23, 0.36)" />
        <rect x={-54} y={8} width={18} height={14} rx={2} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
        <rect x={36} y={8} width={18} height={14} rx={2} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
        <rect x={-64} y={-4} width={128} height={14} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <line x1={-56} y1={2} x2={56} y2={2} stroke="#451a03" strokeWidth={2} opacity={0.55} />
      </g>

      {/* Modest Torn Reed Mat (ছেঁড়া পাটি) on right floor (above y=780) */}
      <g transform="translate(1150, 704)">
        <ellipse cx={210} cy={46} rx={235} ry={10} fill="rgba(2, 6, 23, 0.32)" />
        <path
          d="M 28 0 L 395 0 L 425 22 L 408 32 L 442 46 L -14 46 L 12 24 L -4 14 Z"
          fill="#a16207"
          stroke={OUTLINE}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        {[12, 24, 36].map((my) => (
          <line key={my} x1={18} y1={my} x2={402} y2={my} stroke="#451a03" strokeWidth={1.8} opacity={0.55} />
        ))}
        {/* Frayed tear patch */}
        <path d="M 380 18 L 415 24 M 384 26 L 422 30" stroke="#78350f" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    </g>
  );
};
