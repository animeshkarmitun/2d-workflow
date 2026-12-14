import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { ParallaxLayer } from "../../../components/CameraRig";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import {
  HurricaneLanternProp,
  KeroseneStoveProp,
  OmegaWatchProp,
  RotaryPhoneProp,
  SteelTrunkProp,
  WhiteSedanProp,
} from "./Props";

const OUTLINE = "#0f172a";
const MAJOR_STROKE = 4.2;
const INNER_STROKE = 2.4;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

// ===========================================================================
// 1. SHARED COORDINATES & AMBIENT CONFIG
// ===========================================================================

export const PROJECT18_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // 2026 Gridlock Sedan
  sedanInteriorDriverX: 545,
  sedanInteriorPassengerX: 1320,
  sedanInteriorSeatY: 675,
  sedanDashBellPos: { x: 1085, y: 658 },
  sedanExteriorCenterX: 960,

  // 1996 Old Dhaka Lane
  oldDhakaCycleX: 920,
  oldDhakaCycleY: 695,
  oldDhakaRickshawX: 1460,

  // 1996 Ground-Floor Veranda & Kitchen Corner
  verandaFloorY: 672,
  verandaPirhiX: 560,
  verandaPirhiSeatY: 642,
  verandaStovePos: { x: 705, y: 672 },
  verandaTapX: 1480,
  verandaCycleX: 1080,

  // 1996 Motijheel Stairs & Watch Stall
  motijheelStepSeatX: 780,
  motijheelStepSeatY: 595,
  motijheelRunnerX: 1220,
  watchStallCounterX: 960,
  watchStallWatchmakerX: 1080,
  watchStallArunX: 720,
  watchStallTapX: 1580,

  // 1996 Rooftop Night & Landline Hallway
  rooftopMatLeftX: 620,
  rooftopMatCenterX: 890,
  rooftopMatRightX: 1180,
  rooftopMatSeatY: 665,
  rooftopLanternPos: { x: 1030, y: 665 },
  hallwayPhonePos: { x: 1120, y: 540 },
  hallwayMitaX: 980,
  hallwayArunX: 720,

  // 1998 School Gate Monsoon
  schoolShedOyonX: 720,
  schoolPajeroX: 1240,
  schoolGateX: 480,

  // 2005-2020 Montage & 2025 Moving Day
  montageCycleX: 580,
  montageOyonX: 1120,
  montageArunX: 1380,
  movingTruckX: 1280,
  movingDoorwayX: 380,
  movingMitaX: 740,
  movingOyonX: 940,
  movingDarowanX: 1140,

  // 2025-2026 Bashundhara Flat
  flatSofaX: 680,
  flatSofaSeatY: 595,
  flatBalconyX: 1440,
  flatTableX: 1080,
  flatTrunkPos: { x: 960, y: 695 },

  // 2026 Hospital ER & ICU
  erDoorwayX: 960,
  erKneelX: 840,
  erStretcherX: 1180,
  icuDoctorX: 1120,
  icuOyonX: 760,
  icuMitaX: 590,

  // 2026 Friday Dawn
  dawnGarageGateX: 460,
  dawnFatherX: 820,
  dawnSonX: 980,
  dawnCycleX: 1160,
} as const;

export type Project18AmbientKey =
  | "gridlockNight"
  | "oldDhakaDawn"
  | "verandaMorning"
  | "verandaRain"
  | "motijheelDay"
  | "rooftopNight"
  | "hallwayModest"
  | "schoolMonsoon"
  | "urbanMontage"
  | "movingDay"
  | "bashundharaFlat"
  | "hospitalErNight"
  | "hospitalIcu"
  | "fridayDawn";

export interface Project18AmbientSpec {
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
}

export const PROJECT18_AMBIENT: Record<
  Project18AmbientKey,
  Project18AmbientSpec
> = {
  gridlockNight: {
    setting: "rain-street",
    mood: "tense",
    wind: 0.72,
    wallY: 510,
    groundY: 695,
    lampPos: { x: 1580, y: 240 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  oldDhakaDawn: {
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.25,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  verandaMorning: {
    setting: "interior-modest",
    mood: "calm",
    wind: 0.22,
    wallY: 510,
    groundY: 672,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 705, y: 610 },
  },
  verandaRain: {
    setting: "rain-street",
    mood: "sad",
    wind: 0.68,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  motijheelDay: {
    setting: "city-street",
    mood: "sad",
    wind: 0.3,
    wallY: 515,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  rooftopNight: {
    setting: "night-alley",
    mood: "calm",
    wind: 0.3,
    wallY: 545,
    groundY: 665,
    lampPos: { x: 1030, y: 625 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  hallwayModest: {
    setting: "interior-modest",
    mood: "calm",
    wind: 0.1,
    wallY: 160,
    groundY: 695,
    lampPos: { x: 735, y: 520 },
    fanPos: { x: 960, y: 120 },
    steamPos: { x: 1030, y: 560 },
  },
  schoolMonsoon: {
    setting: "rain-street",
    mood: "tense",
    wind: 0.85,
    wallY: 500,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  urbanMontage: {
    setting: "city-street",
    mood: "sad",
    wind: 0.4,
    wallY: 505,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  movingDay: {
    setting: "city-street",
    mood: "tense",
    wind: 0.38,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  bashundharaFlat: {
    setting: "interior-modest",
    mood: "tense",
    wind: 0.14,
    wallY: 510,
    groundY: 695,
    lampPos: { x: 960, y: 210 },
    fanPos: { x: 960, y: 112 },
    steamPos: { x: -400, y: -400 },
  },
  hospitalErNight: {
    setting: "rain-street",
    mood: "scary",
    wind: 0.78,
    wallY: 500,
    groundY: 695,
    lampPos: { x: 960, y: 245 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  hospitalIcu: {
    setting: "interior-modest",
    mood: "hopeful",
    wind: 0.1,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  fridayDawn: {
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.28,
    wallY: 508,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
};

// ===========================================================================
// 2. BACKDROP 1: 2026 GRIDLOCK SEDAN (Interior Dashboard & Exterior Traffic)
// ===========================================================================

export const GridlockSedan2026Backdrop: React.FC<{
  variant?: "interior" | "exterior";
  wiperPhase?: number;
  bellOnDash?: boolean;
  bellRingFrame?: number;
}> = ({
  variant = "interior",
  wiperPhase = 0,
  bellOnDash = true,
  bellRingFrame,
}) => {
  const frame = useCurrentFrame();
  const tailPulse = 0.72 + Math.sin(frame * 0.18) * 0.24;

  if (variant === "interior") {
    return (
      <g>
        <ParallaxLayer depth={0.35}>
          {/* Nighttime Dhaka rain sky + Gulshan-Bashundhara high-rise silhouettes */}
          <rect x={-460} y={-260} width={2840} height={1580} fill="#020617" />
          {[140, 380, 620, 960, 1280, 1520, 1740].map((bx, i) => (
            <g key={bx}>
              <rect
                x={bx}
                y={120 + (i % 3) * 45}
                width={150}
                height={420}
                fill="#0f172a"
                stroke="#1e293b"
                strokeWidth={2}
              />
              {[0, 1, 2, 3].map((row) => (
                <rect
                  key={row}
                  x={bx + 26 + (row % 2) * 58}
                  y={170 + row * 48}
                  width={26}
                  height={16}
                  fill="#fde68a"
                  opacity={0.28}
                />
              ))}
            </g>
          ))}
        </ParallaxLayer>

        <ParallaxLayer depth={1.0}>
          {/* Wet highway asphalt ahead & endless gridlocked red brake-lights */}
          <rect x={-180} y={480} width={2280} height={600} fill="#0f172a" />
          {/* Gridlocked bus + SUV silhouettes blocking every lane */}
          <g>
            <rect x={210} y={340} width={380} height={195} rx={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
            <rect x={240} y={370} width={320} height={65} rx={4} fill="#334155" />
            <circle cx={275} cy={495} r={22} fill="#ef4444" opacity={tailPulse} />
            <circle cx={525} cy={495} r={22} fill="#ef4444" opacity={tailPulse} />
            <circle cx={275} cy={495} r={48} fill="#ef4444" opacity={0.18 * tailPulse} />
            <circle cx={525} cy={495} r={48} fill="#ef4444" opacity={0.18 * tailPulse} />

            <rect x={760} y={385} width={340} height={150} rx={16} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={810} cy={495} r={19} fill="#ef4444" opacity={tailPulse} />
            <circle cx={1050} cy={495} r={19} fill="#ef4444" opacity={tailPulse} />
            <circle cx={810} cy={495} r={42} fill="#ef4444" opacity={0.2 * tailPulse} />
            <circle cx={1050} cy={495} r={42} fill="#ef4444" opacity={0.2 * tailPulse} />

            <rect x={1250} y={365} width={410} height={170} rx={14} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={1310} cy={492} r={20} fill="#ef4444" opacity={tailPulse} />
            <circle cx={1605} cy={492} r={20} fill="#ef4444" opacity={tailPulse} />
          </g>

          {/* Luxury Sedan Dashboard & Windshield */}
          <WhiteSedanProp
            variant="interiorDashboard"
            wiperPhase={wiperPhase}
            bellOnDash={bellOnDash}
            bellCondition="rusty"
            bellRingFrame={bellRingFrame}
          />
        </ParallaxLayer>
      </g>
    );
  }

  return (
    <g>
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="#020617" />
        {[80, 320, 590, 920, 1260, 1580].map((bx, i) => (
          <rect
            key={bx}
            x={bx}
            y={120 + (i % 2) * 55}
            width={195}
            height={520}
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth={2.5}
          />
        ))}
        {/* Elevated metro / flyover deck */}
        <rect x={-260} y={340} width={2440} height={46} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
        {[180, 680, 1180, 1680].map((px) => (
          <rect key={px} x={px} y={386} width={46} height={240} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
        ))}
      </ParallaxLayer>

      <ParallaxLayer depth={1.0}>
        {/* Wet asphalt street */}
        <rect x={-180} y={695} width={2280} height={460} fill="#1e293b" />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Streetlamps */}
        {[260, 960, 1660].map((lx) => (
          <g key={lx}>
            <rect x={lx} y={240} width={14} height={455} fill="#334155" stroke={OUTLINE} strokeWidth={2.8} />
            <circle cx={lx + 7} cy={240} r={24} fill="#fde047" opacity={0.32} />
            <circle cx={lx + 7} cy={240} r={9} fill="#fef08a" />
          </g>
        ))}

        {/* Blocking gridlock vehicles */}
        <g transform="translate(1540, 695)">
          <ellipse cx={0} cy={4} rx={210} ry={16} fill="rgba(2, 6, 23, 0.45)" />
          <rect x={-210} y={-220} width={420} height={185} rx={10} fill="#b91c1c" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={-185} y={-190} width={370} height={58} rx={4} fill="#1e293b" />
          <circle cx={-185} cy={-70} r={16} fill="#ef4444" opacity={tailPulse} />
          <circle cx={-120} cy={-30} r={34} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={120} cy={-30} r={34} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
        </g>

        <g transform="translate(360, 695)">
          <ellipse cx={0} cy={4} rx={180} ry={14} fill="rgba(2, 6, 23, 0.4)" />
          <path d="M -180 -42 L -165 -115 L -75 -162 L 85 -162 L 155 -108 L 180 -42 Z" fill="#334155" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <circle cx={168} cy={-74} r={14} fill="#fef08a" />
          <circle cx={-105} cy={-32} r={30} fill="#0f172a" />
          <circle cx={105} cy={-32} r={30} fill="#0f172a" />
        </g>

        {/* Center hero white sedan */}
        <WhiteSedanProp x={960} y={695} scale={1.08} doorOpen={true} />
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 3. BACKDROP 2: 1996 OLD DHAKA BRICK LANE (Golden Dawn)
// ===========================================================================

export const OldDhakaLane1996Backdrop: React.FC<{
  timeOfDay?: "goldenDawn" | "afternoon";
}> = ({ timeOfDay = "goldenDawn" }) => {
  const skyTop = timeOfDay === "goldenDawn" ? "#f59e0b" : "#0284c7";
  const skyBot = timeOfDay === "goldenDawn" ? "#fef3c7" : "#bae6fd";

  return (
    <g>
      <defs>
        <linearGradient id="p18-dhaka96-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>

      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="url(#p18-dhaka96-sky)" />
        <circle cx={1540} cy={195} r={82} fill="#fef08a" opacity={0.78} />
        {/* Warm brick Old Dhaka rooftops */}
        <rect x={120} y={240} width={380} height={360} fill="#b45309" opacity={0.55} />
        <rect x={1360} y={220} width={440} height={380} fill="#92400e" opacity={0.55} />
      </ParallaxLayer>

      <ParallaxLayer depth={1.0}>
        {/* Cobblestone / brick alley ground */}
        <rect x={-180} y={695} width={2280} height={460} fill="#a8a29e" />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={-180} y={695} width={2280} height={24} fill="#78716c" opacity={0.45} />

        {/* Left 1996 Red-Brick Old Dhaka Building + Wooden Balcony + Sankharibazar Sign */}
        <g>
          <ellipse cx={300} cy={695} rx={320} ry={12} fill="rgba(2, 6, 23, 0.28)" />
          <rect x={-40} y={145} width={640} height={550} fill="#b45309" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          {/* Brick texture lines */}
          {[220, 310, 410, 520].map((ry) => (
            <line key={ry} x1={-20} y1={ry} x2={580} y2={ry} stroke="#78350f" strokeWidth={2} opacity={0.55} />
          ))}
          {/* Green louvered wooden balcony */}
          <rect x={120} y={295} width={380} height={165} fill="#fef3c7" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={100} y={400} width={420} height={60} fill="#15803d" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          {[140, 200, 260, 320, 380, 440].map((bx) => (
            <line key={bx} x1={bx} y1={400} x2={bx} y2={460} stroke={OUTLINE} strokeWidth={2.5} />
          ))}
          {/* Vintage Bangla signboard */}
          <rect x={150} y={495} width={320} height={62} rx={6} fill="#1e3a8a" stroke={OUTLINE} strokeWidth={3.4} />
          <text x={310} y={534} textAnchor="middle" fontFamily={FONT_STACK} fontSize={24} fontWeight={700} fill="#fef08a">
            শাঁখারীবাজার মোড় • ১৯৯৬
          </text>
        </g>

        {/* Right Old Dhaka yellow-plaster building & tea stall */}
        <g>
          <ellipse cx={1620} cy={695} rx={340} ry={12} fill="rgba(2, 6, 23, 0.28)" />
          <rect x={1310} y={175} width={660} height={520} fill="#fde68a" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1375} y={320} width={160} height={155} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={1610} y={320} width={160} height={155} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
          {/* Striped awning */}
          <polygon points="1295,495 1940,495 1960,550 1275,550" fill="#dc2626" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1355} y={550} width={520} height={145} fill="#334155" stroke={OUTLINE} strokeWidth={3.4} />
        </g>

        {/* Distant Cycle Rickshaw in alley */}
        <g transform="translate(1460, 695) scale(0.86)">
          <ellipse cx={0} cy={2} rx={96} ry={10} fill="rgba(2, 6, 23, 0.3)" />
          <circle cx={-56} cy={-44} r={42} fill="none" stroke={OUTLINE} strokeWidth={7} />
          <circle cx={58} cy={-44} r={42} fill="none" stroke={OUTLINE} strokeWidth={7} />
          <path d="M -56 -44 L 30 -120 L 82 -120 L 58 -44 Z" fill="#16a34a" stroke={OUTLINE} strokeWidth={3.6} />
          <path d="M 18 -120 Q 52 -166 94 -120 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={3.4} />
        </g>
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 4. BACKDROP 3: 1996 GROUND-FLOOR VERANDA, KITCHEN & WATER TAP
// ===========================================================================

export const Veranda1996Backdrop: React.FC<{
  timeOfDay?: "morning" | "rain" | "night";
  showStove?: boolean;
  showWaterTap?: boolean;
}> = ({ timeOfDay = "morning", showStove = true, showWaterTap = true }) => {
  const isRain = timeOfDay === "rain";
  const isNight = timeOfDay === "night";
  const skyCol = isRain ? "#334155" : isNight ? "#0f172a" : "#bae6fd";
  const wallCol = isRain ? "#cbd5e1" : isNight ? "#475569" : "#fef3c7";

  return (
    <g>
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill={skyCol} />
        <path
          d="M -420 560 Q 120 420 560 510 Q 1120 420 1680 510 L 2280 540 L 2280 730 L -420 730 Z"
          fill={isRain || isNight ? "#1e293b" : "#15803d"}
          opacity={0.5}
        />
      </ParallaxLayer>

      <ParallaxLayer depth={1.0}>
        {/* Courtyard ground */}
        <rect x={-180} y={695} width={2280} height={460} fill={isRain ? "#475569" : "#a8a29e"} />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

        {/* Two-story Old Dhaka Rented House Veranda */}
        <ellipse cx={760} cy={695} rx={680} ry={14} fill="rgba(2, 6, 23, 0.3)" />
        <rect x={120} y={140} width={1260} height={532} fill={wallCol} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Upper balcony railing line */}
        <rect x={110} y={135} width={1280} height={95} fill="#94a3b8" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={120} y={230} width={1260} height={26} fill="#64748b" stroke={OUTLINE} strokeWidth={3.2} />

        {/* Wooden house door & barred windows */}
        <rect x={280} y={355} width={155} height={317} fill="#1e293b" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={235} y={358} width={45} height={314} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
        <rect x={920} y={375} width={185} height={135} fill="#334155" stroke={OUTLINE} strokeWidth={3.6} />
        {[965, 1012, 1058].map((wx) => (
          <line key={wx} x1={wx} y1={375} x2={wx} y2={510} stroke={OUTLINE} strokeWidth={2.8} />
        ))}

        {/* Veranda plinth (y = 672) */}
        <rect x={100} y={672} width={1300} height={23} fill="#94a3b8" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Veranda pillars */}
        {[160, 815, 1320].map((px) => (
          <rect key={px} x={px} y={256} width={24} height={416} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.4} />
        ))}

        {/* Low wooden pirhi seat (x=515..605, seatY=642) */}
        <g>
          <rect x={515} y={642} width={92} height={16} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
          <rect x={524} y={658} width={14} height={14} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
          <rect x={584} y={658} width={14} height={14} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
        </g>

        {/* Kitchen cooking corner with brass kerosene stove */}
        {showStove && <KeroseneStoveProp x={705} y={672} scale={1.1} lit={!isRain} hasTawa={true} />}

        {/* Courtyard Water Tap (x = 1480, y = 695) */}
        {showWaterTap && (
          <g transform="translate(1480, 695)">
            <ellipse cx={0} cy={2} rx={38} ry={8} fill="rgba(2, 6, 23, 0.28)" />
            <rect x={-10} y={-92} width={20} height={92} fill="#64748b" stroke={OUTLINE} strokeWidth={3.2} />
            <path d="M 10 -82 L 32 -82 L 32 -70" fill="none" stroke="#475569" strokeWidth={8} strokeLinecap="round" />
            <rect x={-32} y={-8} width={64} height={10} rx={3} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.6} />
          </g>
        )}
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 5. BACKDROP 4 & 5: 1996 MOTIJHEEL STAIRS & FOOTPATH WATCH STALL
// ===========================================================================

export const MotijheelStairs1996Backdrop: React.FC<{
  timeOfDay?: "noon" | "afternoon";
}> = ({ timeOfDay = "noon" }) => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill={timeOfDay === "noon" ? "#fef3c7" : "#fed7aa"} />
    </ParallaxLayer>
    <ParallaxLayer depth={1.0}>
      {/* Concrete 1990s government/office stairwell */}
      <rect x={-180} y={-120} width={2280} height={815} fill="#cbd5e1" />
      <rect x={-180} y={520} width={2280} height={175} fill="#94a3b8" />
      <rect x={-180} y={695} width={2280} height={460} fill="#64748b" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* Ascending concrete staircase steps (seat step at y = 595) */}
      {[
        { x: 420, y: 515, w: 460 },
        { x: 540, y: 555, w: 460 },
        { x: 660, y: 595, w: 460 },
        { x: 780, y: 635, w: 460 },
        { x: 900, y: 675, w: 460 },
      ].map((s, i) => (
        <rect
          key={i}
          x={s.x}
          y={s.y}
          width={s.w}
          height={42}
          fill={i % 2 === 0 ? "#cbd5e1" : "#94a3b8"}
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
      ))}
      {/* Iron handrail */}
      <line x1={440} y1={375} x2={1320} y2={585} stroke="#334155" strokeWidth={10} strokeLinecap="round" />
      <line x1={440} y1={375} x2={440} y2={515} stroke="#334155" strokeWidth={7} />
      <line x1={900} y1={485} x2={900} y2={635} stroke="#334155" strokeWidth={7} />
      <line x1={1320} y1={585} x2={1320} y2={695} stroke="#334155" strokeWidth={7} />

      {/* Arched office window casting warm afternoon sun */}
      <rect x={1440} y={160} width={240} height={310} rx={120} fill="#fef08a" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <line x1={1560} y1={160} x2={1560} y2={470} stroke={OUTLINE} strokeWidth={3} />
    </ParallaxLayer>
  </g>
);

export const WatchStall1996Backdrop: React.FC<{
  showWaterTap?: boolean;
  showCounterWatch?: boolean;
}> = ({ showWaterTap = true, showCounterWatch = false }) => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill="#fed7aa" />
      <rect x={120} y={160} width={420} height={460} fill="#94a3b8" opacity={0.55} />
      <rect x={1380} y={140} width={440} height={480} fill="#64748b" opacity={0.55} />
    </ParallaxLayer>
    <ParallaxLayer depth={1.0}>
      <rect x={-180} y={695} width={2280} height={460} fill="#475569" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* Narrow Motijheel footpath wooden watch-repair booth */}
      <ellipse cx={960} cy={695} rx={310} ry={12} fill="rgba(2, 6, 23, 0.34)" />
      <rect x={680} y={240} width={560} height={455} fill="#78350f" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={715} y={325} width={490} height={240} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.6} />

      {/* Hanging clocks & repair tools inside booth */}
      {[785, 895, 1015, 1125].map((cx, i) => (
        <g key={cx} transform={`translate(${cx}, ${385 + (i % 2) * 28})`}>
          <circle cx={0} cy={0} r={24} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.6} />
          <line x1={0} y1={0} x2={0} y2={-13} stroke={OUTLINE} strokeWidth={2.2} />
          <line x1={0} y1={0} x2={10} y2={4} stroke={OUTLINE} strokeWidth={2} />
        </g>
      ))}

      {/* Bangla Stall Signboard */}
      <rect x={715} y={252} width={490} height={58} rx={4} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.2} />
      <text x={960} y={290} textAnchor="middle" fontFamily={FONT_STACK} fontSize={26} fontWeight={700} fill={OUTLINE}>
        ওস্তাদ ঘড়ি মেরামত ঘর
      </text>

      {/* Wooden glass display workbench counter */}
      <rect x={680} y={555} width={560} height={140} fill="#92400e" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={735} y={530} width={450} height={35} rx={3} fill="#e0f2fe" fillOpacity={0.7} stroke={OUTLINE} strokeWidth={3} />
      {showCounterWatch && <OmegaWatchProp x={910} y={546} scale={0.38} openBox={true} />}

      {/* Roadside municipal drinking tap */}
      {showWaterTap && (
        <g transform="translate(1580, 695)">
          <ellipse cx={0} cy={2} rx={36} ry={8} fill="rgba(2, 6, 23, 0.32)" />
          <rect x={-12} y={-95} width={24} height={95} fill="#64748b" stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M -12 -82 L -36 -82 L -36 -70" fill="none" stroke="#334155" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
    </ParallaxLayer>
  </g>
);

// ===========================================================================
// 6. BACKDROP 6 & 7: 1996 STARRY ROOFTOP NIGHT & LANDLINE HALLWAY
// ===========================================================================

export const RooftopNight1996Backdrop: React.FC<{
  loadShedding?: boolean;
}> = ({ loadShedding = true }) => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill={loadShedding ? "#020617" : "#1e293b"} />
      {/* Crescent moon & starry night sky */}
      <circle cx={1540} cy={135} r={34} fill="#fef08a" />
      <circle cx={1555} cy={128} r={30} fill="#020617" />
      {[
        [180, 110],
        [420, 80],
        [690, 145],
        [980, 92],
        [1240, 130],
        [1760, 105],
      ].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={2.6} fill="#f8fafc" opacity={0.8} />
      ))}
      {/* Neighboring darkened Old Dhaka roofs */}
      <rect x={-180} y={365} width={440} height={240} fill="#0f172a" opacity={0.85} />
      <rect x={1480} y={335} width={520} height={270} fill="#0f172a" opacity={0.85} />
    </ParallaxLayer>

    <ParallaxLayer depth={1.0}>
      {/* Parapet wall & rooftop cement floor */}
      <rect x={-180} y={545} width={2280} height={150} fill="#334155" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={-180} y={665} width={2280} height={490} fill="#475569" />
      <line x1={-180} y1={665} x2={2100} y2={665} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* Staircase roof entry (chilerkotha) */}
      <rect x={1520} y={325} width={290} height={340} fill="#1e293b" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={1565} y={405} width={125} height={260} fill="#09090b" stroke={OUTLINE} strokeWidth={3.2} />

      {/* Woven shitalpati mat on rooftop (seatY = 665) */}
      <polygon
        points="510,690 1340,690 1285,650 565,650"
        fill="#fde68a"
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      <polygon
        points="528,684 1322,684 1278,656 572,656"
        fill="none"
        stroke="#dc2626"
        strokeWidth={2.5}
        strokeDasharray="12 6"
      />
      {/* Glowing hurricane lantern & steel bowls of payesh */}
      <HurricaneLanternProp x={1030} y={665} scale={1.15} lit={true} />
      <ellipse cx={825} cy={668} rx={24} ry={7} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
      <ellipse cx={910} cy={670} rx={24} ry={7} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
    </ParallaxLayer>
  </g>
);

export const LandlineHallway1996Backdrop: React.FC<{
  ringing?: boolean;
  phoneOffHook?: boolean;
}> = ({ ringing = true, phoneOffHook = false }) => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill="#0f172a" />
    </ParallaxLayer>
    <ParallaxLayer depth={1.0}>
      {/* Dim load-shedding stairwell & parlor hallway */}
      <rect x={-180} y={-120} width={2280} height={815} fill="#1e293b" />
      <rect x={-180} y={695} width={2280} height={460} fill="#334155" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* Warm lantern pool */}
      <circle cx={960} cy={460} r={340} fill="#fbbf24" opacity={0.14} />

      {/* Wooden telephone stand table */}
      <ellipse cx={1120} cy={695} rx={96} ry={10} fill="rgba(2, 6, 23, 0.36)" />
      <rect x={1045} y={550} width={150} height={145} fill="#78350f" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={1035} y={540} width={170} height={18} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3.2} />
      <RotaryPhoneProp
        x={1120}
        y={536}
        scale={1.35}
        ringing={ringing && !phoneOffHook}
        offHook={phoneOffHook}
      />

      {/* Framed 1996 wall calendar */}
      <rect x={680} y={245} width={145} height={180} rx={3} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.4} />
      <rect x={680} y={245} width={145} height={46} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3} />
      <text x={752} y={276} textAnchor="middle" fontFamily={FONT_STACK} fontSize={22} fontWeight={700} fill="#fef08a">
        ১৯৯৬
      </text>
    </ParallaxLayer>
  </g>
);

// ===========================================================================
// 7. BACKDROP 8: 1998 SCHOOL GATE MONSOON
// ===========================================================================

export const SchoolGate1998Backdrop: React.FC = () => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill="#334155" />
      <rect x={140} y={145} width={660} height={420} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
      <text x={470} y={225} textAnchor="middle" fontFamily={FONT_STACK} fontSize={34} fontWeight={700} fill="#e2e8f0">
        ঢাকা সরকারি উচ্চ বিদ্যালয়
      </text>
    </ParallaxLayer>

    <ParallaxLayer depth={1.0}>
      {/* Wet monsoon road & puddles */}
      <rect x={-180} y={695} width={2280} height={460} fill="#1e293b" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <ellipse cx={960} cy={732} rx={210} ry={14} fill="#38bdf8" opacity={0.22} />
      <ellipse cx={1420} cy={726} rx={170} ry={11} fill="#38bdf8" opacity={0.2} />

      {/* Iron school gate & boundary pillars */}
      <rect x={120} y={325} width={45} height={370} fill="#94a3b8" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={510} y={325} width={45} height={370} fill="#94a3b8" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={165} y={395} width={345} height={300} fill="none" stroke="#0f172a" strokeWidth={5} />
      {[215, 275, 335, 395, 455].map((gx) => (
        <line key={gx} x1={gx} y1={395} x2={gx} y2={695} stroke={OUTLINE} strokeWidth={5} />
      ))}

      {/* Narrow Corrugated Tin Rain Shed (x = 580..910) */}
      <ellipse cx={745} cy={695} rx={165} ry={10} fill="rgba(2, 6, 23, 0.34)" />
      <rect x={595} y={405} width={16} height={290} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
      <rect x={875} y={405} width={16} height={290} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
      <polygon points="565,410 925,410 895,355 595,355" fill="#64748b" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
    </ParallaxLayer>
  </g>
);

// ===========================================================================
// 8. BACKDROP 9 & 10: 2005-2020 URBAN MONTAGE & 2025 MOVING DAY PICKUP
// ===========================================================================

export const UrbanMontageBackdrop: React.FC<{
  /** 0 = 2005 Old Dhaka brick lane, 1 = 2020 concrete high-rise apartments */
  progress?: number;
}> = ({ progress = 0.5 }) => {
  const glassOp = interpolate(progress, [0, 1], [0.15, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const towerY = interpolate(progress, [0, 1], [320, 95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g>
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="#bae6fd" />
        {/* Rising concrete apartment towers */}
        <g opacity={glassOp}>
          <rect x={240} y={towerY} width={290} height={600} fill="#64748b" stroke={OUTLINE} strokeWidth={3.4} />
          <rect x={1350} y={towerY - 30} width={330} height={630} fill="#475569" stroke={OUTLINE} strokeWidth={3.4} />
          <rect x={820} y={towerY + 45} width={280} height={550} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3.4} />
        </g>
      </ParallaxLayer>

      <ParallaxLayer depth={1.0}>
        <rect x={-180} y={695} width={2280} height={460} fill="#475569" />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Left stairwell alcove where black Phoenix cycle gathers dust */}
        <rect x={360} y={320} width={440} height={375} fill="#334155" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <polygon points="360,320 790,560 790,695 360,695" fill="#1e293b" stroke={OUTLINE} strokeWidth={3.2} />
      </ParallaxLayer>
    </g>
  );
};

export const MovingDay2025Backdrop: React.FC = () => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill="#bae6fd" />
    </ParallaxLayer>
    <ParallaxLayer depth={1.0}>
      <rect x={-180} y={695} width={2280} height={460} fill="#64748b" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* Old House Doorway (Arun watches silently from half-open doorframe) */}
      <rect x={140} y={175} width={420} height={520} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={285} y={335} width={160} height={360} fill="#0f172a" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={235} y={338} width={56} height={357} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />

      {/* Moving Pickup Truck loaded with modern furniture */}
      <g transform="translate(1320, 695)">
        <ellipse cx={0} cy={4} rx={275} ry={18} fill="rgba(2, 6, 23, 0.36)" />
        {/* Truck bed & furniture cargo */}
        <rect x={-230} y={-235} width={260} height={115} rx={4} fill="#d97706" stroke={OUTLINE} strokeWidth={3.4} />
        <rect x={-205} y={-275} width={110} height={60} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
        <rect x={-240} y={-145} width={285} height={105} fill="#0284c7" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Cab */}
        <path d="M 45 -195 L 175 -195 L 220 -125 L 225 -40 L 45 -40 Z" fill="#0369a1" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <polygon points="75,-180 165,-180 198,-128 75,-128" fill="#bae6fd" stroke={OUTLINE} strokeWidth={2.8} />
        <circle cx={-135} cy={-38} r={38} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.4} />
        <circle cx={145} cy={-38} r={38} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.4} />
      </g>
    </ParallaxLayer>
  </g>
);

// ===========================================================================
// 9. BACKDROP 11: 2025-2026 BASHUNDHARA LUXURY APARTMENT
// ===========================================================================

export const BashundharaFlatBackdrop: React.FC<{
  room?: "livingRoom" | "trunkRoom";
  trunkOpen?: boolean;
  shatteredGlass?: boolean;
}> = ({ room = "livingRoom", trunkOpen = true, shatteredGlass = false }) => {
  if (room === "trunkRoom") {
    return (
      <g>
        <ParallaxLayer depth={0.35}>
          <rect x={-460} y={-260} width={2840} height={1580} fill="#1e293b" />
        </ParallaxLayer>
        <ParallaxLayer depth={1.0}>
          {/* Guest room walls, baseboard & floor */}
          <rect x={-180} y={-120} width={2280} height={815} fill="#e2e8f0" />
          <rect x={-180} y={668} width={2280} height={27} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
          <rect x={-180} y={695} width={2280} height={460} fill="#94a3b8" />
          <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

          {/* Subtle window light shaft & bedroom door trim */}
          <polygon points="1520,-40 1940,-40 1620,695 1120,695" fill="#fef3c7" opacity={0.16} />
          <rect x={140} y={240} width={190} height={225} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={156} y={256} width={158} height={193} fill="#bae6fd" stroke={OUTLINE} strokeWidth={2.2} />
          <line x1={235} y1={256} x2={235} y2={449} stroke={OUTLINE} strokeWidth={2.6} />

          {/* Left detailed stacked cardboard moving boxes */}
          <g transform="translate(390, 695)">
            <ellipse cx={12} cy={3} rx={115} ry={12} fill="rgba(2, 6, 23, 0.28)" />
            {/* Lower wide carton + cel-shaded side face */}
            <rect x={-82} y={-136} width={144} height={136} rx={3} fill="#d97706" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
            <polygon points="62,-136 96,-148 96,-12 62,0" fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} strokeLinejoin="round" />
            <polygon points="-82,-136 -48,-148 96,-148 62,-136" fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.2} strokeLinejoin="round" />
            {/* Packing tape strips & shipping label */}
            <rect x={-16} y={-136} width={28} height={32} fill="#fef3c7" opacity={0.85} stroke={OUTLINE} strokeWidth={1.8} />
            <rect x={-62} y={-88} width={64} height={34} rx={2} fill="#fefce8" stroke={OUTLINE} strokeWidth={2} />
            <text x={-30} y={-66} textAnchor="middle" fontFamily={FONT_STACK} fontSize={15} fontWeight={700} fill={OUTLINE}>
              বই-খাতা
            </text>
            {/* Open upper carton with folded flaps */}
            <g transform="translate(-8, -136)">
              <rect x={-52} y={-84} width={104} height={84} rx={2} fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.6} />
              <polygon points="52,-84 74,-94 74,-10 52,0" fill="#b45309" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
              <polygon points="-52,-84 -74,-62 -20,-62 -10,-84" fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.8} strokeLinejoin="round" />
              <polygon points="52,-84 78,-64 26,-64 12,-84" fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} strokeLinejoin="round" />
              <rect x={-12} y={-84} width={24} height={24} fill="#fef3c7" opacity={0.82} stroke={OUTLINE} strokeWidth={1.6} />
            </g>
          </g>

          {/* Right detailed cardboard moving boxes */}
          <g transform="translate(1520, 695)">
            <ellipse cx={-8} cy={3} rx={120} ry={13} fill="rgba(2, 6, 23, 0.28)" />
            <rect x={-96} y={-158} width={160} height={158} rx={3} fill="#d97706" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
            <polygon points="-96,-158 -128,-146 -128,12 -96,0" fill="#92400e" stroke={OUTLINE} strokeWidth={3.4} strokeLinejoin="round" />
            <polygon points="-96,-158 -128,-146 32,-146 64,-158" fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.2} strokeLinejoin="round" />
            <rect x={-26} y={-158} width={30} height={36} fill="#fef3c7" opacity={0.85} stroke={OUTLINE} strokeWidth={1.8} />
            <rect x={-10} y={-106} width={58} height={36} rx={2} fill="#fefce8" stroke={OUTLINE} strokeWidth={2} />
            <text x={19} y={-83} textAnchor="middle" fontFamily={FONT_STACK} fontSize={14} fontWeight={700} fill={OUTLINE}>
              পুরান ঘর
            </text>
            <line x1={-76} y1={-40} x2={44} y2={-40} stroke="#92400e" strokeWidth={2.4} opacity={0.6} />
          </g>

          {/* Battered heirloom steel trunk */}
          <SteelTrunkProp x={960} y={695} scale={1.35} open={trunkOpen} />
        </ParallaxLayer>
      </g>
    );
  }

  return (
    <g>
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="#0f172a" />
        {/* City skyline headlights outside luxury balcony */}
        <rect x={1280} y={140} width={540} height={510} fill="#020617" />
        {[1340, 1460, 1620, 1740].map((bx, i) => (
          <rect key={bx} x={bx} y={185 + (i % 2) * 55} width={95} height={420} fill="#1e293b" />
        ))}
        <circle cx={1420} cy={590} r={8} fill="#ef4444" opacity={0.8} />
        <circle cx={1540} cy={590} r={8} fill="#fef08a" opacity={0.8} />
      </ParallaxLayer>

      <ParallaxLayer depth={1.0}>
        {/* Cream walls + large sliding glass balcony opening */}
        <path
          d="M -180 -120 L 2100 -120 L 2100 695 L -180 695 Z M 1260 155 L 1260 635 L 1780 635 L 1780 155 Z"
          fill="#fefce8"
          fillRule="evenodd"
        />
        <rect x={-180} y={695} width={2280} height={460} fill="#cbd5e1" />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

        {/* Balcony glass railing */}
        <rect x={1260} y={155} width={520} height={480} fill="none" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={1260} y={485} width={520} height={150} fill="#38bdf8" fillOpacity={0.14} stroke={OUTLINE} strokeWidth={3} />

        {/* Massive wall-mounted Smart TV */}
        <rect x={165} y={185} width={330} height={195} rx={8} fill="#0f172a" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={180} y={198} width={300} height={169} fill="#1e293b" />

        {/* Plush Modern Sofa (seatY = 595) */}
        <ellipse cx={680} cy={695} rx={235} ry={12} fill="rgba(2, 6, 23, 0.28)" />
        <rect x={465} y={475} width={430} height={125} rx={10} fill="#334155" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={450} y={565} width={460} height={85} rx={8} fill="#475569" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={485} y={565} width={390} height={34} rx={6} fill="#64748b" stroke={OUTLINE} strokeWidth={2.6} />

        {/* Coffee / Dining Table (x = 1080) */}
        <ellipse cx={1080} cy={695} rx={125} ry={10} fill="rgba(2, 6, 23, 0.25)" />
        <rect x={975} y={595} width={210} height={18} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={1000} y={613} width={16} height={82} fill="#451a03" stroke={OUTLINE} strokeWidth={2.8} />
        <rect x={1145} y={613} width={16} height={82} fill="#451a03" stroke={OUTLINE} strokeWidth={2.8} />

        {/* Warm pendant lights */}
        {[680, 1080].map((px) => (
          <g key={px}>
            <line x1={px} y1={-40} x2={px} y2={145} stroke={OUTLINE} strokeWidth={3} />
            <polygon points={`${px - 34},175 ${px + 34},175 ${px + 18},140 ${px - 18},140`} fill="#f59e0b" stroke={OUTLINE} strokeWidth={3} />
            <circle cx={px} cy={205} r={85} fill="#fde68a" opacity={0.18} />
          </g>
        ))}

        {/* Shattered glass shards on marble floor */}
        {shatteredGlass && (
          <g transform="translate(1140, 702)">
            <ellipse cx={0} cy={0} rx={58} ry={10} fill="#38bdf8" opacity={0.35} />
            <polygon points="-24,2 -10,-6 -4,4" fill="#e0f2fe" stroke={OUTLINE} strokeWidth={1.6} />
            <polygon points="8,4 22,-5 28,6" fill="#e0f2fe" stroke={OUTLINE} strokeWidth={1.6} />
            <polygon points="-8,8 6,2 10,10" fill="#bae6fd" stroke={OUTLINE} strokeWidth={1.6} />
          </g>
        )}
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 10. BACKDROP 12 & 13: HOSPITAL ER EXTERIOR & ICU MORNING CORRIDOR
// ===========================================================================

export const HospitalErBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const neonPulse = 0.8 + Math.sin(frame * 0.25) * 0.2;

  return (
    <g>
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="#020617" />
      </ParallaxLayer>

      <ParallaxLayer depth={1.0}>
        <rect x={-180} y={695} width={2280} height={460} fill="#1e293b" />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

        {/* Hospital Emergency Canopy & Entrance */}
        <rect x={280} y={145} width={1360} height={550} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={420} y={245} width={1080} height={85} fill="#0f172a" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

        {/* Glowing red EMERGENCY neon sign */}
        <circle cx={960} cy={285} r={160} fill="#ef4444" opacity={0.22 * neonPulse} />
        <text
          x={960}
          y={300}
          textAnchor="middle"
          fontFamily={FONT_STACK}
          fontSize={46}
          fontWeight={700}
          fill="#ef4444"
        >
          EMERGENCY • জরুরি বিভাগ
        </text>

        {/* Glass sliding ER doors */}
        <rect x={755} y={395} width={410} height={300} fill="#bae6fd" fillOpacity={0.62} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <line x1={960} y1={395} x2={960} y2={695} stroke={OUTLINE} strokeWidth={4} />
      </ParallaxLayer>
    </g>
  );
};

export const HospitalIcuBackdrop: React.FC = () => (
  <g>
    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill="#e0f2fe" />
    </ParallaxLayer>
    <ParallaxLayer depth={1.0}>
      <rect x={-180} y={-120} width={2280} height={815} fill="#f1f5f9" />
      <rect x={-180} y={525} width={2280} height={170} fill="#bae6fd" opacity={0.45} />
      <rect x={-180} y={695} width={2280} height={460} fill="#cbd5e1" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* ICU glass observation bay & door */}
      <rect x={1180} y={215} width={520} height={240} rx={6} fill="#bae6fd" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={820} y={285} width={250} height={410} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={865} y={335} width={160} height={135} fill="#7dd3fc" stroke={OUTLINE} strokeWidth={3} />
      <rect x={860} y={210} width={170} height={48} rx={4} fill="#0284c7" stroke={OUTLINE} strokeWidth={3} />
      <text x={945} y={243} textAnchor="middle" fontFamily={FONT_STACK} fontSize={24} fontWeight={700} fill="#ffffff">
        ICU
      </text>
    </ParallaxLayer>
  </g>
);

// ===========================================================================
// 11. BACKDROP 14: 2026 FRIDAY GOLDEN DAWN STREET + LOCKED GARAGE GATE
// ===========================================================================

export const FridayDawn2026Backdrop: React.FC<{
  garageLocked?: boolean;
}> = ({ garageLocked = true }) => (
  <g>
    <defs>
      <linearGradient id="p18-friday-dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fb7185" />
        <stop offset="45%" stopColor="#fdba74" />
        <stop offset="100%" stopColor="#fef08a" />
      </linearGradient>
    </defs>

    <ParallaxLayer depth={0.35}>
      <rect x={-460} y={-260} width={2840} height={1580} fill="url(#p18-friday-dawn)" />
      {/* Warm rising golden sun */}
      <circle cx={1480} cy={220} r={96} fill="#fef9c3" opacity={0.85} />
      <circle cx={1480} cy={220} r={145} fill="#fef08a" opacity={0.3} />
      {/* Distant Dhaka skyline trees */}
      <path
        d="M -420 560 Q 120 420 560 510 Q 1120 410 1780 510 L 2280 550 L 2280 730 L -420 730 Z"
        fill="#15803d"
        opacity={0.48}
      />
    </ParallaxLayer>

    <ParallaxLayer depth={1.0}>
      {/* Quiet empty dawn street */}
      <rect x={-180} y={695} width={2280} height={460} fill="#64748b" />
      <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

      {/* Apartment building & locked garage gate with white sedan parked inside */}
      <rect x={60} y={145} width={620} height={550} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={135} y={365} width={455} height={330} fill="#1e293b" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      {/* White luxury sedan parked behind iron gate */}
      <g opacity={0.78}>
        <WhiteSedanProp x={365} y={695} scale={0.76} showShadow={false} />
      </g>
      {/* Iron gate bars */}
      {[185, 245, 305, 365, 425, 485, 545].map((gx) => (
        <line key={gx} x1={gx} y1={365} x2={gx} y2={695} stroke={OUTLINE} strokeWidth={5} />
      ))}
      {garageLocked && (
        <g transform="translate(362, 540)">
          <rect x={-16} y={-8} width={32} height={28} rx={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.8} />
          <path d="M -8 -8 L -8 -20 Q 0 -28 8 -20 L 8 -8" fill="none" stroke={OUTLINE} strokeWidth={3.4} />
        </g>
      )}
    </ParallaxLayer>
  </g>
);
