import React from "react";
import { useCurrentFrame } from "remotion";
import { ParallaxLayer } from "../../../components/CameraRig";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";
const MAJOR_STROKE = 4.2;
const INNER_STROKE = 2.4;

// ===========================================================================
// 1. SHARED COORDINATE LANDMARKS & AMBIENT CONFIG
// ===========================================================================

export const PROJECT17_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // Scenes 1 & 6: Twilight Brick Lane
  laneBrickCenterX: 960,
  laneTripBrickX: 835,
  laneTripBrickY: 684,
  laneKochuBushLeftX: 310,
  laneKochuBushRightX: 1620,
  laneRimiFallX: 890,
  laneMiniLeapX: 1030,
  laneDogX: 1230,

  // Scene 2A: Rainy Roadside Fence & Broken Wicker Basket
  roadBasketX: 1290,
  roadBasketY: 695,
  roadFenceStartX: 140,
  roadFenceEndX: 1780,
  roadPuddleCenterX: 780,

  // Scenes 2B, 3C, 7: Village Courtyard & Veranda
  courtyardGroundY: 695,
  verandaFloorY: 665,
  verandaDoorwayX: 430,
  shoeRackX: 255,
  tulsiAltarX: 1480,
  guavaTreeX: 1670,
  guavaBasketX: 1560,
  clotheslineStartX: 580,
  clotheslineEndX: 1280,
  clotheslineTopY: 385,
  // Scene 7 Portrait Chairs & Stool
  photoChairLeftX: 770,
  photoChairRightX: 1150,
  photoChairSeatY: 595,
  photoStoolX: 960,
  photoStoolTopY: 632,
  photoPhotographerX: 1520,

  // Scene 3A & 3B: Living Table & Clay-Stove Kitchen
  livingTableCenterX: 960,
  livingTableTopY: 572,
  livingChairX: 745,
  livingChairSeatY: 595,
  livingWindowX: 360,
  kitchenStoveX: 1180,
  kitchenStoveTopY: 585,
  kitchenPotX: 1180,
  kitchenFishPlateX: 880,
  kitchenFishPlateY: 618,
  kitchenLidDropX: 1035,
  kitchenLidDropY: 690,

  // Scene 4: Bamboo Grove & Rickety Bridge (সাঁকো)
  bridgeLeftBankX: 500,
  bridgeRightBankX: 1420,
  bridgeDeckY: 635,
  bridgeWaterY: 718,
  bridgeMiniGrassX: 360,
  bridgeSalmaMidX: 1040,
  bridgeMitaMidX: 1040,

  // Scene 5: Warm Hurricane-Lantern Interior Room
  interiorLanternPos: { x: 410, y: 335 },
  interiorKanthaCenterX: 760,
  interiorKanthaY: 695,
  interiorMilkBowlX: 925,
  interiorMilkBowlY: 690,
  interiorChairX: 1290,
  interiorChairSeatY: 595,
  interiorWindowX: 1490,
} as const;

export type Project17AmbientKey =
  | "twilightLane"
  | "rainyRoad"
  | "courtyardRainy"
  | "courtyardMorning"
  | "courtyardGolden"
  | "livingTable"
  | "clayKitchen"
  | "bambooBridgeDusk"
  | "bambooBridgeStorm"
  | "warmInterior";

export interface Project17AmbientSpec {
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
}

/**
 * Validated AmbientSceneLayer configs (never uses "city-street" or "rain-street"
 * so background StrayDog never clashes with hero BlackDog or MiniCat).
 */
export const PROJECT17_AMBIENT_CONFIG: Record<
  Project17AmbientKey,
  Project17AmbientSpec
> = {
  twilightLane: {
    setting: "mansion-day",
    mood: "scary",
    wind: 0.48,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  rainyRoad: {
    setting: "village-morning",
    mood: "sad",
    wind: 0.55,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  courtyardRainy: {
    setting: "village-morning",
    mood: "sad",
    wind: 0.36,
    wallY: 525,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  courtyardMorning: {
    setting: "village-morning",
    mood: "calm",
    wind: 0.34,
    wallY: 525,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  courtyardGolden: {
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.25,
    wallY: 525,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  livingTable: {
    setting: "interior-modest",
    mood: "calm",
    wind: 0.14,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: 960, y: 110 },
    steamPos: { x: 895, y: 530 },
  },
  clayKitchen: {
    setting: "interior-modest",
    mood: "tense",
    wind: 0.12,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 1180, y: 475 },
  },
  bambooBridgeDusk: {
    setting: "mansion-day",
    mood: "tense",
    wind: 0.62,
    wallY: 540,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  bambooBridgeStorm: {
    setting: "mansion-day",
    mood: "scary",
    wind: 0.92,
    wallY: 540,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  warmInterior: {
    setting: "interior-modest",
    mood: "hopeful",
    wind: 0.08,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 410, y: 335 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 925, y: 660 },
  },
};

// Shared SVG helper for lush heart-shaped kochu (taro) clusters
const KochuCluster: React.FC<{
  x: number;
  y: number;
  scale?: number;
  darkTone?: boolean;
}> = ({ x, y, scale = 1, darkTone = false }) => {
  const leafA = darkTone ? "#14532d" : "#15803d";
  const leafB = darkTone ? "#166534" : "#22c55e";
  const stem = darkTone ? "#052e16" : "#14532d";
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Stems */}
      <path
        d="M -12 0 Q -28 -55 -48 -95 M 0 0 Q 2 -65 -5 -118 M 14 0 Q 34 -50 56 -88"
        fill="none"
        stroke={stem}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M -48 -95 C -82 -118, -104 -78, -82 -44 C -68 -24, -42 -42, -32 -66 C -26 -82, -34 -94, -48 -95 Z"
        fill={leafA}
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <path
        d="M -48 -90 L -75 -56 M -56 -78 L -80 -76 M -50 -68 L -64 -48"
        stroke={leafB}
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={0.7}
      />
      {/* Center tall leaf */}
      <path
        d="M -5 -118 C -42 -152, -48 -100, -24 -64 C -10 -44, 16 -46, 26 -68 C 40 -104, 24 -146, -5 -118 Z"
        fill={leafB}
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      <path
        d="M -4 -112 L -2 -58 M -3 -95 L -24 -86 M -2 -82 L 18 -78"
        stroke="#86efac"
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={0.55}
      />
      {/* Right leaf */}
      <path
        d="M 56 -88 C 88 -108, 102 -68, 76 -40 C 58 -22, 36 -42, 32 -66 C 30 -82, 42 -90, 56 -88 Z"
        fill={leafA}
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
    </g>
  );
};

// Shared SVG helper for segmented swaying bamboo stalks
const BambooCluster: React.FC<{
  x: number;
  y: number;
  height?: number;
  swayOffset?: number;
  dark?: boolean;
}> = ({ x, y, height = 560, swayOffset = 0, dark = false }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.045 + swayOffset) * 2.4;
  const colMain = dark ? "#14532d" : "#3f6212";
  const colHighlight = dark ? "#166534" : "#65a30d";
  const segCount = 6;
  const segH = height / segCount;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${sway})`}>
      {[-28, 0, 26].map((ox, idx) => {
        const lean = (idx - 1) * 5;
        const h = height * (idx === 1 ? 1 : 0.86);
        return (
          <g key={idx} transform={`translate(${ox}, 0) rotate(${lean})`}>
            <rect
              x={-8}
              y={-h}
              width={16}
              height={h}
              rx={4}
              fill={idx === 1 ? colHighlight : colMain}
              stroke={OUTLINE}
              strokeWidth={3}
            />
            {Array.from({ length: segCount }, (_, s) => {
              const ny = -s * (h / segCount);
              return (
                <g key={s}>
                  <line
                    x1={-9}
                    y1={ny}
                    x2={9}
                    y2={ny}
                    stroke={OUTLINE}
                    strokeWidth={2.8}
                  />
                  {s >= 2 && (
                    <g
                      transform={`translate(${s % 2 === 0 ? 8 : -8}, ${ny - segH * 0.2}) scale(${s % 2 === 0 ? 1 : -1}, 1)`}
                    >
                      <path
                        d="M 0 0 Q 32 -18 54 -6 Q 28 12 0 0 Z"
                        fill={colHighlight}
                        stroke={OUTLINE}
                        strokeWidth={2}
                      />
                      <path
                        d="M 0 0 Q 22 -28 42 -26 Q 24 -4 0 0 Z"
                        fill={colMain}
                        stroke={OUTLINE}
                        strokeWidth={1.8}
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

// ===========================================================================
// 2. BACKDROP 1: TWILIGHT LANE BACKDROP (Scenes 1 & 6)
// ===========================================================================

export interface TwilightLaneBackdropProps {
  timeOfDay?: "twilight" | "dusk" | "nightLantern";
  /** Warm lantern pool on road when Neighbor & Jahid arrive in Scene 6 */
  showLanternGlow?: boolean;
}

export const TwilightLaneBackdrop: React.FC<TwilightLaneBackdropProps> = ({
  timeOfDay = "twilight",
  showLanternGlow = false,
}) => {
  const skyTop =
    timeOfDay === "nightLantern"
      ? "#0f172a"
      : timeOfDay === "dusk"
        ? "#1e1b4b"
        : "#2e1065";
  const skyMid =
    timeOfDay === "nightLantern"
      ? "#312e81"
      : timeOfDay === "dusk"
        ? "#7c2d12"
        : "#9a3412";
  const skyBot =
    timeOfDay === "nightLantern"
      ? "#6d28d9"
      : timeOfDay === "dusk"
        ? "#ea580c"
        : "#fdba74";

  return (
    <g>
      <defs>
        <linearGradient id="p17-twilight-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id="p17-brick-lane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="45%" stopColor="#57534e" />
          <stop offset="100%" stopColor="#292524" />
        </linearGradient>
        <radialGradient id="p17-dusk-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#fb923c" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Twilight sky, dying sun glow, distant tin-roof village home & mango tree */}
      <ParallaxLayer depth={0.35}>
        <rect
          x={-460}
          y={-260}
          width={2840}
          height={1580}
          fill="url(#p17-twilight-sky)"
        />
        <circle cx={960} cy={430} r={340} fill="url(#p17-dusk-sun)" />
        <circle
          cx={960}
          cy={435}
          r={68}
          fill="#fed7aa"
          opacity={timeOfDay === "nightLantern" ? 0.28 : 0.72}
        />

        {/* Distant treeline silhouette (0px stroke) */}
        <path
          d="M -460 540 Q -200 450 60 510 Q 260 440 480 515 Q 690 475 880 520 Q 1120 465 1350 515 Q 1580 435 1860 505 L 2380 540 L 2380 700 L -460 700 Z"
          fill="#1e1b4b"
          opacity={0.78}
        />

        {/* Distant tin-roof village house + warm lit window */}
        <g transform="translate(560, 445)" opacity={0.86}>
          <rect x={-95} y={32} width={190} height={82} fill="#312e81" />
          <polygon points="-115,34 0,-28 115,34" fill="#1e1b4b" />
          <rect x={-52} y={54} width={34} height={36} rx={3} fill="#fbbf24" opacity={0.85} />
          <rect x={18} y={54} width={34} height={36} rx={3} fill="#fbbf24" opacity={0.85} />
        </g>

        {/* Distant mango tree silhouette */}
        <g transform="translate(1370, 430)" opacity={0.84}>
          <rect x={-16} y={40} width={32} height={95} fill="#1e1b4b" />
          <ellipse cx={0} cy={15} rx={115} ry={76} fill="#172554" />
          <ellipse cx={-62} cy={42} rx={65} ry={48} fill="#1e1b4b" />
          <ellipse cx={64} cy={40} rx={68} ry={50} fill="#1e1b4b" />
        </g>
      </ParallaxLayer>

      {/* MIDGROUND: Winding village brick lane + bamboo groves + kochu bushes */}
      <rect x={-460} y={620} width={2840} height={700} fill="#14532d" />
      <path
        d="M -460 638 Q 480 622 960 630 Q 1440 638 2380 626 L 2380 1320 L -460 1320 Z"
        fill="url(#p17-brick-lane)"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Brick lane pattern & loose protruding brick for Rimi's stumble */}
      <g opacity={0.55}>
        {[650, 675, 705, 738].map((ry, rIdx) => (
          <g key={ry}>
            {Array.from({ length: 16 }, (_, c) => {
              const bx = 40 + c * 124 + (rIdx % 2) * 58;
              return (
                <rect
                  key={c}
                  x={bx}
                  y={ry}
                  width={96}
                  height={16}
                  rx={3}
                  fill="#9a3412"
                  stroke={OUTLINE}
                  strokeWidth={1.8}
                />
              );
            })}
          </g>
        ))}
      </g>

      {/* Protruding loose brick at laneTripBrickX (835, 684) */}
      <g transform={`translate(${PROJECT17_COORDINATES.laneTripBrickX}, ${PROJECT17_COORDINATES.laneTripBrickY}) rotate(-8)`}>
        <rect
          x={-28}
          y={-12}
          width={56}
          height={22}
          rx={4}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <line x1={-22} y1={-4} x2={20} y2={-4} stroke="#fcd34d" strokeWidth={1.6} opacity={0.4} />
      </g>

      {/* Left & Right bamboo groves */}
      <BambooCluster x={125} y={642} height={580} swayOffset={0.4} dark />
      <BambooCluster x={255} y={646} height={520} swayOffset={1.2} dark />
      <BambooCluster x={1710} y={644} height={570} swayOffset={2.1} dark />
      <BambooCluster x={1835} y={648} height={530} swayOffset={0.9} dark />

      {/* Lush Kochu bushes framing both sides (Mini leaps from left kochu bush!) */}
      <KochuCluster x={195} y={662} scale={1.15} darkTone />
      <KochuCluster x={335} y={672} scale={0.95} darkTone />
      <KochuCluster x={1595} y={668} scale={1.08} darkTone />
      <KochuCluster x={1745} y={660} scale={1.2} darkTone />

      {showLanternGlow && (
        <ellipse
          cx={1450}
          cy={685}
          rx={320}
          ry={85}
          fill="#fbbf24"
          opacity={0.22}
        />
      )}
    </g>
  );
};

// ===========================================================================
// 3. BACKDROP 2: RAINY ROAD BACKDROP (Scene 2 Part A)
// ===========================================================================

export interface RainyRoadBackdropProps {
  /** Whether broken wicker basket sits by bamboo fence */
  showBrokenBasket?: boolean;
}

export const RainyRoadBackdrop: React.FC<RainyRoadBackdropProps> = ({
  showBrokenBasket = true,
}) => {
  return (
    <g>
      <defs>
        <linearGradient id="p17-rain-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="p17-mud-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#57534e" />
          <stop offset="100%" stopColor="#292524" />
        </linearGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Overcast monsoon sky & palm silhouettes */}
      <ParallaxLayer depth={0.35}>
        <rect
          x={-460}
          y={-260}
          width={2840}
          height={1580}
          fill="url(#p17-rain-sky)"
        />
        <path
          d="M -200 180 Q 120 110 420 165 Q 760 95 1120 170 Q 1520 115 1980 185 L 2180 310 L -200 310 Z"
          fill="#475569"
          opacity={0.62}
        />
        <path
          d="M -460 540 Q 80 460 520 520 Q 980 445 1450 518 Q 1820 465 2380 530 L 2380 680 L -460 680 Z"
          fill="#334155"
          opacity={0.75}
        />
      </ParallaxLayer>

      {/* MIDGROUND: Grass verge + Woven bamboo fence */}
      <rect x={-460} y={590} width={2840} height={90} fill="#166534" />

      {/* Woven bamboo fence (বাঁশের বেড়া) */}
      <g>
        <line
          x1={-120}
          y1={495}
          x2={2040}
          y2={495}
          stroke="#92400e"
          strokeWidth={12}
        />
        <line
          x1={-120}
          y1={568}
          x2={2040}
          y2={568}
          stroke="#78350f"
          strokeWidth={12}
        />
        {Array.from({ length: 24 }, (_, i) => {
          const px = 40 + i * 82;
          return (
            <g key={i}>
              <rect
                x={px}
                y={458}
                width={20}
                height={160}
                rx={4}
                fill={i % 2 === 0 ? "#a16207" : "#854d0e"}
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {/* Woven cross slats */}
              <line
                x1={px - 22}
                y1={525}
                x2={px + 42}
                y2={542}
                stroke="#78350f"
                strokeWidth={5}
                opacity={0.85}
              />
            </g>
          );
        })}
      </g>

      {/* Rain-wet village road */}
      <path
        d="M -460 618 Q 520 606 960 614 Q 1460 622 2380 610 L 2380 1320 L -460 1320 Z"
        fill="url(#p17-mud-road)"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Reflective rain puddles */}
      <ellipse
        cx={PROJECT17_COORDINATES.roadPuddleCenterX}
        cy={685}
        rx={165}
        ry={26}
        fill="#64748b"
        stroke="#475569"
        strokeWidth={2.5}
        opacity={0.72}
      />
      <ellipse
        cx={1450}
        cy={718}
        rx={120}
        ry={18}
        fill="#64748b"
        opacity={0.55}
      />

      {/* Roadside wild grass clumps */}
      <KochuCluster x={175} y={632} scale={0.95} darkTone />
      <KochuCluster x={1690} y={635} scale={1.05} darkTone />

      {/* Tilted broken wicker basket (ভাঙা ঝুড়ি) at x=1290, y=695 */}
      {showBrokenBasket && (
        <g
          transform={`translate(${PROJECT17_COORDINATES.roadBasketX}, ${PROJECT17_COORDINATES.roadBasketY})`}
        >
          {/* Contact shadow */}
          <ellipse cx={0} cy={4} rx={78} ry={14} fill="#0f172a" opacity={0.35} />
          <g transform="rotate(-14) translate(0, -18)">
            {/* Basket rear interior */}
            <ellipse
              cx={0}
              cy={-26}
              rx={66}
              ry={26}
              fill="#451a03"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            {/* Damp straw shreds */}
            <path
              d="M -42 -22 L -18 -34 M -12 -24 L 18 -32 M 12 -20 L 44 -30"
              stroke="#ca8a04"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            {/* Wicker shell with jagged broken rim */}
            <path
              d="M -66 -26 L -50 18 Q 0 30 52 16 L 66 -24 L 46 -12 L 26 -24 L 6 -10 L -18 -25 L -40 -14 Z"
              fill="#92400e"
              stroke={OUTLINE}
              strokeWidth={MAJOR_STROKE}
              strokeLinejoin="round"
            />
            {/* Weave grid lines */}
            <path
              d="M -46 -4 Q 0 10 48 -4 M -38 8 Q 0 20 40 8"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2}
              opacity={0.7}
            />
            {/* Fallen broken slats on ground */}
            <rect
              x={-84}
              y={14}
              width={26}
              height={7}
              rx={2}
              transform="rotate(20 -70 17)"
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={2}
            />
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 4. BACKDROP 3: COURTYARD BACKDROP (Scenes 2B, 3C, 7)
// ===========================================================================

export interface CourtyardBackdropProps {
  timeOfDay?: "rainyAfternoon" | "morning" | "goldenMorning";
  /** Clothesline with Salma's crisp or paw-printed white saree (Scene 3C) */
  showClothesline?: boolean;
  sareeMuddy?: boolean;
  /** Old wicker basket with gunny sack under guava tree (Scene 2B) */
  showGuavaBasket?: boolean;
  /** Portrait wooden chairs + small wooden stool + marigold garland (Scene 7) */
  showPhotoChairs?: boolean;
}

export const CourtyardBackdrop: React.FC<CourtyardBackdropProps> = ({
  timeOfDay = "morning",
  showClothesline = false,
  sareeMuddy = false,
  showGuavaBasket = false,
  showPhotoChairs = false,
}) => {
  const skyTop =
    timeOfDay === "rainyAfternoon"
      ? "#475569"
      : timeOfDay === "goldenMorning"
        ? "#0284c7"
        : "#0ea5e9";
  const skyMid =
    timeOfDay === "rainyAfternoon"
      ? "#64748b"
      : timeOfDay === "goldenMorning"
        ? "#fde68a"
        : "#bae6fd";
  const skyBot =
    timeOfDay === "rainyAfternoon"
      ? "#94a3b8"
      : timeOfDay === "goldenMorning"
        ? "#fef9c3"
        : "#e0f2fe";

  const yardFill =
    timeOfDay === "rainyAfternoon"
      ? "#78716c"
      : timeOfDay === "goldenMorning"
        ? "#d9c29c"
        : "#cbb799";

  return (
    <g>
      <defs>
        <linearGradient id="p17-yard-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="55%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Sky & distant lush village treeline */}
      <ParallaxLayer depth={0.35}>
        <rect
          x={-460}
          y={-260}
          width={2840}
          height={1580}
          fill="url(#p17-yard-sky)"
        />
        {timeOfDay === "goldenMorning" && (
          <circle cx={1580} cy={175} r={84} fill="#fef08a" opacity={0.78} />
        )}
        <path
          d="M -460 530 Q -120 420 260 495 Q 640 430 1020 500 Q 1380 425 1740 490 Q 2040 450 2380 515 L 2380 650 L -460 650 Z"
          fill={timeOfDay === "rainyAfternoon" ? "#334155" : "#15803d"}
          opacity={0.55}
        />
      </ParallaxLayer>

      {/* Courtyard earth floor */}
      <rect
        x={-460}
        y={615}
        width={2840}
        height={705}
        fill={yardFill}
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Village house left facade & raised veranda */}
      <g>
        {/* Main cream plaster wall */}
        <rect
          x={-80}
          y={205}
          width={760}
          height={425}
          fill="#fef3c7"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Corrugated tin sloped roof */}
        <polygon
          points="-120,215 720,215 665,120 -120,120"
          fill="#b91c1c"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Tin corrugation ribs */}
        {Array.from({ length: 14 }, (_, i) => (
          <line
            key={i}
            x1={-80 + i * 56}
            y1={122}
            x2={-80 + i * 56}
            y2={214}
            stroke="#7f1d1d"
            strokeWidth={2.5}
          />
        ))}
        {/* Veranda step */}
        <rect
          x={-80}
          y={610}
          width={785}
          height={62}
          fill="#d6b48c"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <rect
          x={-80}
          y={662}
          width={805}
          height={24}
          fill="#b08968"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {/* Wooden doorway */}
        <rect
          x={350}
          y={330}
          width={165}
          height={280}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <rect
          x={362}
          y={342}
          width={140}
          height={268}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={2.6}
        />
        {/* Wooden veranda pillar */}
        <rect
          x={635}
          y={215}
          width={24}
          height={395}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {/* Shoe rack near doorway */}
        <g transform={`translate(${PROJECT17_COORDINATES.shoeRackX}, 610)`}>
          <rect
            x={-55}
            y={-58}
            width={110}
            height={58}
            fill="#92400e"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <line x1={-55} y1={-28} x2={55} y2={-28} stroke={OUTLINE} strokeWidth={2.8} />
          {/* Two pairs of sandals */}
          <ellipse cx={-25} cy={-34} rx={16} ry={5} fill="#0f766e" stroke={OUTLINE} strokeWidth={2} />
          <ellipse cx={16} cy={-34} rx={16} ry={5} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
        </g>
      </g>

      {/* Sacred Tulsi altar (তুলসীতলা) at x=1480 */}
      <g transform={`translate(${PROJECT17_COORDINATES.tulsiAltarX}, 695)`}>
        <ellipse cx={0} cy={4} rx={72} ry={12} fill="#0f172a" opacity={0.22} />
        <rect
          x={-58}
          y={-32}
          width={116}
          height={32}
          fill="#e7e5e4"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        <rect
          x={-40}
          y={-96}
          width={80}
          height={64}
          fill="#f5f5f4"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        <rect
          x={-48}
          y={-108}
          width={96}
          height={14}
          fill="#d6d3d1"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        {/* Tulsi plant leaves */}
        <path
          d="M 0 -108 L 0 -148 M 0 -132 L -18 -144 M 0 -126 L 18 -138"
          stroke="#15803d"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={-18} cy={-146} r={10} fill="#16a34a" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={18} cy={-140} r={10} fill="#16a34a" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={0} cy={-156} r={11} fill="#22c55e" stroke={OUTLINE} strokeWidth={2} />
        {/* Tiny clay prodip */}
        <path
          d="M -28 -32 Q -18 -24 -8 -32 Z"
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={2}
        />
      </g>

      {/* Lush Guava tree (পেয়ারা গাছ) on right */}
      <g transform={`translate(${PROJECT17_COORDINATES.guavaTreeX}, 695)`}>
        <path
          d="M -28 0 Q -20 -180 -12 -330 L 24 -330 Q 16 -180 34 0 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <path
          d="M -8 -260 Q -85 -310 -145 -355 M 10 -285 Q 75 -330 120 -375"
          fill="none"
          stroke="#78350f"
          strokeWidth={18}
          strokeLinecap="round"
        />
        <ellipse cx={-30} cy={-385} rx={165} ry={108} fill="#15803d" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <ellipse cx={-130} cy={-350} rx={95} ry={72} fill="#16a34a" stroke={OUTLINE} strokeWidth={3.5} />
        <ellipse cx={85} cy={-355} rx={100} ry={76} fill="#166534" stroke={OUTLINE} strokeWidth={3.5} />
        {/* Hanging guavas */}
        <circle cx={-110} cy={-322} r={11} fill="#bef264" stroke={OUTLINE} strokeWidth={2.2} />
        <circle cx={-40} cy={-340} r={11} fill="#bef264" stroke={OUTLINE} strokeWidth={2.2} />
        <circle cx={55} cy={-330} r={11} fill="#bef264" stroke={OUTLINE} strokeWidth={2.2} />
      </g>

      {/* Optional Guava tree basket with gunny sack (Scene 2B) */}
      {showGuavaBasket && (
        <g transform={`translate(${PROJECT17_COORDINATES.guavaBasketX}, 695)`}>
          <ellipse cx={0} cy={4} rx={58} ry={10} fill="#0f172a" opacity={0.25} />
          <path
            d="M -52 -42 L -38 0 L 38 0 L 52 -42 Z"
            fill="#92400e"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          <path
            d="M -46 -42 Q 0 -54 46 -42 Q 20 -30 -46 -42 Z"
            fill="#d97706"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
        </g>
      )}

      {/* Optional Clothesline with drying white saree (Scene 3C) */}
      {showClothesline && (
        <g>
          {/* Wooden pole */}
          <rect
            x={1272}
            y={355}
            width={16}
            height={340}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          {/* Rope */}
          <path
            d="M 648 380 Q 960 404 1280 375"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Draped white cotton saree */}
          <g transform="translate(940, 392)">
            <path
              d="M -145 -2 Q 0 10 145 -4 L 154 205 Q 75 215 0 202 Q -75 215 -150 202 Z"
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={3.6}
            />
            {/* Saree maroon-gold border */}
            <rect
              x={-148}
              y={178}
              width={298}
              height={22}
              fill="#be123c"
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
            {/* Clothespins */}
            <rect x={-110} y={-12} width={10} height={20} rx={2} fill="#eab308" stroke={OUTLINE} strokeWidth={2} />
            <rect x={100} y={-14} width={10} height={20} rx={2} fill="#ef4444" stroke={OUTLINE} strokeWidth={2} />

            {/* Muddy pawprints when Mini jumps onto the clean white saree! */}
            {sareeMuddy && (
              <g fill="#451a03" opacity={0.86}>
                {[
                  [-75, 48],
                  [-35, 76],
                  [10, 102],
                  [52, 130],
                  [-12, 148],
                  [84, 72],
                ].map(([px, py], i) => (
                  <g key={i} transform={`translate(${px}, ${py}) rotate(${(i % 2 === 0 ? -15 : 18)})`}>
                    <ellipse cx={0} cy={4} rx={9} ry={7} />
                    <circle cx={-8} cy={-6} r={3.5} />
                    <circle cx={-2} cy={-9} r={3.5} />
                    <circle cx={5} cy={-9} r={3.5} />
                    <circle cx={10} cy={-5} r={3.5} />
                  </g>
                ))}
              </g>
            )}
          </g>
        </g>
      )}

      {/* Optional Scene 7 Family Portrait Wooden Chairs, High Stool & Marigold Garland */}
      {showPhotoChairs && (
        <g>
          {/* Festive marigold garland between veranda pillar & guava tree */}
          <path
            d="M 655 245 Q 1120 335 1580 245"
            fill="none"
            stroke="#15803d"
            strokeWidth={5}
          />
          {Array.from({ length: 15 }, (_, i) => {
            const t = (i + 1) / 16;
            const gx = 655 + (1580 - 655) * t;
            const gy = 245 + Math.sin(t * Math.PI) * 52;
            return (
              <circle
                key={i}
                cx={gx}
                cy={gy}
                r={12}
                fill={i % 2 === 0 ? "#f97316" : "#facc15"}
                stroke={OUTLINE}
                strokeWidth={2}
              />
            );
          })}

          {/* Left wooden portrait chair (Jahid) */}
          {[
            PROJECT17_COORDINATES.photoChairLeftX,
            PROJECT17_COORDINATES.photoChairRightX,
          ].map((cx, idx) => (
            <g key={idx} transform={`translate(${cx}, 695)`}>
              <ellipse cx={0} cy={4} rx={70} ry={12} fill="#0f172a" opacity={0.25} />
              {/* Backrest */}
              <rect
                x={-54}
                y={-225}
                width={108}
                height={128}
                rx={10}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={MAJOR_STROKE}
              />
              <rect
                x={-38}
                y={-206}
                width={76}
                height={90}
                rx={6}
                fill="#92400e"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
              {/* Seat cushion */}
              <rect
                x={-60}
                y={-102}
                width={120}
                height={18}
                rx={5}
                fill="#b45309"
                stroke={OUTLINE}
                strokeWidth={3.5}
              />
              {/* Chair legs */}
              <rect x={-52} y={-84} width={14} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
              <rect x={38} y={-84} width={14} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
            </g>
          ))}

          {/* Center wooden stool (উঁচু টুল) for Mini Hero */}
          <g transform={`translate(${PROJECT17_COORDINATES.photoStoolX}, 695)`}>
            <ellipse cx={0} cy={4} rx={48} ry={9} fill="#0f172a" opacity={0.26} />
            <rect
              x={-36}
              y={-63}
              width={11}
              height={63}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <rect
              x={25}
              y={-63}
              width={11}
              height={63}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <rect
              x={-44}
              y={-75}
              width={88}
              height={16}
              rx={4}
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={3.4}
            />
            {/* Embroidered red cloth topper on stool */}
            <path
              d="M -38 -75 L 38 -75 L 44 -58 L -44 -58 Z"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 5. BACKDROP 4: KITCHEN AND LIVING BACKDROP (Scene 3 Parts A & B)
// ===========================================================================

export interface KitchenAndLivingBackdropProps {
  mode: "livingTable" | "clayKitchen";
  /** For livingTable: spilled tea puddle on table/papers */
  teaSpilled?: boolean;
  /** For clayKitchen: lid knocked onto floor & number of fried Rui fish left */
  lidKnockedOff?: boolean;
  fishCount?: 4 | 2 | 0;
}

export const KitchenAndLivingBackdrop: React.FC<
  KitchenAndLivingBackdropProps
> = ({
  mode,
  teaSpilled = false,
  lidKnockedOff = false,
  fishCount = 4,
}) => {
  const frame = useCurrentFrame();

  if (mode === "livingTable") {
    return (
      <g>
        <defs>
          <linearGradient id="p17-living-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
        </defs>
        <rect
          x={-460}
          y={-260}
          width={2840}
          height={1580}
          fill="url(#p17-living-wall)"
        />
        {/* Lower wall dado */}
        <rect
          x={-460}
          y={495}
          width={2840}
          height={185}
          fill="#d97706"
          opacity={0.22}
        />
        {/* Floor */}
        <rect
          x={-460}
          y={675}
          width={2840}
          height={645}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />

        {/* Open barred morning window */}
        <g transform={`translate(${PROJECT17_COORDINATES.livingWindowX}, 290)`}>
          <rect
            x={-115}
            y={-110}
            width={230}
            height={220}
            fill="#bae6fd"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <path d="M -115 35 Q -20 -10 115 28 L 115 110 L -115 110 Z" fill="#22c55e" />
          {[-60, 0, 60].map((bx) => (
            <line
              key={bx}
              x1={bx}
              y1={-110}
              x2={bx}
              y2={110}
              stroke={OUTLINE}
              strokeWidth={4}
            />
          ))}
        </g>

        {/* Framed wall calendar & bookshelf accent */}
        <rect
          x={1420}
          y={180}
          width={150}
          height={210}
          rx={6}
          fill="#ffffff"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect x={1420} y={180} width={150} height={68} fill="#dc2626" stroke={OUTLINE} strokeWidth={3} />

        {/* Wooden dining/study chair */}
        <g transform={`translate(${PROJECT17_COORDINATES.livingChairX}, 695)`}>
          <rect x={-46} y={-205} width={92} height={110} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-50} y={-100} width={100} height={16} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-42} y={-84} width={12} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
          <rect x={30} y={-84} width={12} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Wooden veranda/living table */}
        <g transform={`translate(${PROJECT17_COORDINATES.livingTableCenterX}, 695)`}>
          <ellipse cx={0} cy={4} rx={210} ry={16} fill="#0f172a" opacity={0.22} />
          {/* Legs */}
          <rect x={-165} y={-120} width={18} height={120} fill="#451a03" stroke={OUTLINE} strokeWidth={3.2} />
          <rect x={147} y={-120} width={18} height={120} fill="#451a03" stroke={OUTLINE} strokeWidth={3.2} />
          {/* Tabletop at y = 572 */}
          <rect
            x={-195}
            y={-136}
            width={390}
            height={22}
            rx={6}
            fill="#92400e"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {/* School notebooks & pen */}
          <rect
            x={45}
            y={-152}
            width={95}
            height={16}
            rx={2}
            fill="#38bdf8"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          {/* Ceramic tea saucer */}
          <ellipse
            cx={-65}
            cy={-138}
            rx={30}
            ry={7}
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          {teaSpilled && (
            <path
              d="M -110 -134 Q -65 -144 -20 -132 Q -5 -114 -55 -112 Q -105 -114 -110 -134 Z"
              fill="#78350f"
              opacity={0.85}
            />
          )}
        </g>
      </g>
    );
  }

  // "clayKitchen" mode (Scene 3 Part B)
  const emberFlicker = 0.72 + Math.sin(frame * 0.25) * 0.2;
  return (
    <g>
      <defs>
        <linearGradient id="p17-kitchen-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d6d3d1" />
          <stop offset="100%" stopColor="#a8a29e" />
        </linearGradient>
      </defs>
      <rect
        x={-460}
        y={-260}
        width={2840}
        height={1580}
        fill="url(#p17-kitchen-wall)"
      />
      {/* Mud kitchen floor */}
      <rect
        x={-460}
        y={670}
        width={2840}
        height={650}
        fill="#78716c"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Wooden spice rack & clay water pitcher (কলসি) */}
      <g transform="translate(360, 290)">
        <rect x={-130} y={0} width={260} height={18} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <rect x={-95} y={-48} width={38} height={48} rx={6} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={-35} y={-44} width={36} height={44} rx={6} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={25} y={-52} width={42} height={52} rx={6} fill="#eab308" stroke={OUTLINE} strokeWidth={2.5} />
      </g>
      <g transform="translate(450, 695)">
        <ellipse cx={0} cy={4} rx={48} ry={10} fill="#0f172a" opacity={0.22} />
        <ellipse cx={0} cy={-44} rx={44} ry={46} fill="#b45309" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={-20} y={-100} width={40} height={18} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Low wooden table / counter with fried Rui fish plate */}
      <g transform={`translate(${PROJECT17_COORDINATES.kitchenFishPlateX}, 695)`}>
        <ellipse cx={0} cy={4} rx={125} ry={12} fill="#0f172a" opacity={0.22} />
        <rect x={-95} y={-76} width={190} height={76} fill="#92400e" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Steel plate */}
        <ellipse
          cx={0}
          cy={-78}
          rx={66}
          ry={14}
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        {/* Fried Rui fish steaks */}
        {Array.from({ length: fishCount }, (_, i) => {
          const fx = -34 + i * 22;
          const fy = -82 - (i % 2) * 4;
          return (
            <ellipse
              key={i}
              cx={fx}
              cy={fy}
              rx={16}
              ry={9}
              fill="#d97706"
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
          );
        })}
      </g>

      {/* Traditional rural clay stove (মাটির চুলা) + Aluminum cooking pot (হাঁড়ি) */}
      <g transform={`translate(${PROJECT17_COORDINATES.kitchenStoveX}, 695)`}>
        <ellipse cx={0} cy={4} rx={118} ry={14} fill="#0f172a" opacity={0.28} />
        <path
          d="M -98 0 L -82 -112 L 82 -112 L 98 0 Z"
          fill="#a8a29e"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Fire mouth & embers */}
        <path
          d="M -38 0 Q 0 -64 38 0 Z"
          fill="#292524"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <ellipse
          cx={0}
          cy={-12}
          rx={24}
          ry={10}
          fill="#f97316"
          opacity={emberFlicker}
        />

        {/* Aluminum pot */}
        <ellipse
          cx={0}
          cy={-146}
          rx={66}
          ry={42}
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <ellipse
          cx={0}
          cy={-174}
          rx={52}
          ry={13}
          fill="#94a3b8"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        {/* Lid either seated on pot or clattered onto the floor */}
        {!lidKnockedOff ? (
          <g transform="translate(0, -176)">
            <path
              d="M -56 0 Q 0 -22 56 0 Z"
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <circle cx={0} cy={-14} r={7} fill="#475569" stroke={OUTLINE} strokeWidth={2.4} />
          </g>
        ) : (
          <g transform="translate(-145, -8) rotate(-18)">
            <path
              d="M -56 0 Q 0 -22 56 0 Z"
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <circle cx={0} cy={-14} r={7} fill="#475569" stroke={OUTLINE} strokeWidth={2.4} />
          </g>
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 6. BACKDROP 5: BAMBOO BRIDGE STORM BACKDROP (Scene 4)
// ===========================================================================

export interface BambooBridgeStormBackdropProps {
  weather?: "gatheringClouds" | "heavyStorm";
}

export const BambooBridgeStormBackdrop: React.FC<
  BambooBridgeStormBackdropProps
> = ({ weather = "gatheringClouds" }) => {
  const isStorm = weather === "heavyStorm";
  const frame = useCurrentFrame();
  const rippleShift = (frame * 2.2) % 90;

  return (
    <g>
      <defs>
        <linearGradient id="p17-bridge-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isStorm ? "#0f172a" : "#1e293b"} />
          <stop offset="55%" stopColor={isStorm ? "#1e293b" : "#475569"} />
          <stop offset="100%" stopColor={isStorm ? "#334155" : "#94a3b8"} />
        </linearGradient>
        <linearGradient id="p17-stream-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Storm clouds & distant bamboo hills */}
      <ParallaxLayer depth={0.35}>
        <rect
          x={-460}
          y={-260}
          width={2840}
          height={1580}
          fill="url(#p17-bridge-sky)"
        />
        <path
          d="M -300 185 Q 80 95 450 170 Q 820 80 1220 165 Q 1600 95 2120 180 L 2220 340 L -300 340 Z"
          fill={isStorm ? "#020617" : "#334155"}
          opacity={0.78}
        />
        <path
          d="M -460 560 Q 120 475 560 540 Q 980 470 1440 535 Q 1860 475 2380 545 L 2380 680 L -460 680 Z"
          fill="#1e293b"
          opacity={0.85}
        />
      </ParallaxLayer>

      {/* Stream / canal water underneath */}
      <rect
        x={-460}
        y={660}
        width={2840}
        height={660}
        fill="url(#p17-stream-water)"
      />
      {/* Water current lines */}
      <g opacity={0.4}>
        {[695, 725, 755].map((wy, idx) => (
          <line
            key={wy}
            x1={440 + rippleShift + idx * 35}
            y1={wy}
            x2={590 + rippleShift + idx * 35}
            y2={wy}
            stroke="#94a3b8"
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Left & Right muddy riverbanks */}
      <path
        d="M -460 640 L 540 650 Q 590 685 520 755 L -460 765 Z"
        fill="#3f3f46"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />
      <path
        d="M 1380 650 L 2380 640 L 2380 765 L 1390 755 Q 1340 685 1380 650 Z"
        fill="#3f3f46"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Tall dense bamboo groves on both banks */}
      <BambooCluster x={115} y={650} height={610} swayOffset={0.2} dark />
      <BambooCluster x={250} y={648} height={560} swayOffset={1.1} dark />
      <BambooCluster x={1650} y={648} height={600} swayOffset={1.9} dark />
      <BambooCluster x={1805} y={652} height={550} swayOffset={0.6} dark />

      {/* Rickety wooden/bamboo bridge (নড়বড়ে সাঁকো) */}
      <g>
        {/* Bridge support stilts into stream */}
        {[610, 840, 1080, 1310].map((px) => (
          <g key={px}>
            <rect
              x={px - 9}
              y={635}
              width={18}
              height={130}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <line
              x1={px - 18}
              y1={645}
              x2={px + 18}
              y2={710}
              stroke="#451a03"
              strokeWidth={6}
            />
          </g>
        ))}

        {/* Bamboo handrail */}
        <path
          d="M 505 538 Q 960 552 1415 538"
          fill="none"
          stroke="#a16207"
          strokeWidth={11}
        />
        <path
          d="M 505 538 Q 960 552 1415 538"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        {[520, 740, 960, 1180, 1400].map((px) => (
          <rect
            key={px}
            x={px - 7}
            y={535}
            width={14}
            height={102}
            fill="#854d0e"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        ))}

        {/* Bridge deck planks */}
        <path
          d="M 485 635 Q 960 644 1435 635 L 1435 654 Q 960 662 485 654 Z"
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {Array.from({ length: 16 }, (_, i) => (
          <line
            key={i}
            x1={520 + i * 58}
            y1={635}
            x2={516 + i * 58}
            y2={654}
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
        ))}
      </g>

      {/* Tall wild grass cluster on left bank where Mini cries */}
      <g transform={`translate(${PROJECT17_COORDINATES.bridgeMiniGrassX}, 695)`}>
        <path
          d="M -65 0 Q -85 -75 -110 -115 Q -70 -85 -48 -15 Q -40 -95 -20 -138 Q -15 -70 0 -10 Q 12 -90 36 -128 Q 32 -65 25 -10 Q 55 -80 82 -108 Q 62 -48 48 0 Z"
          fill="#14532d"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>
    </g>
  );
};

// ===========================================================================
// 7. BACKDROP 6: WARM INTERIOR BACKDROP (Scene 5)
// ===========================================================================

export interface WarmInteriorBackdropProps {
  showKanthaMat?: boolean;
  showMilkBowl?: boolean;
  /** 0..1 remaining milk inside clay bowl */
  milkLevel?: number;
}

export const WarmInteriorBackdrop: React.FC<WarmInteriorBackdropProps> = ({
  showKanthaMat = true,
  showMilkBowl = true,
  milkLevel = 0.85,
}) => {
  const frame = useCurrentFrame();
  const lanternPulse = 0.24 + Math.sin(frame * 0.14) * 0.04;

  return (
    <g>
      <defs>
        <linearGradient id="p17-warm-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#451a03" />
          <stop offset="55%" stopColor="#78350f" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <radialGradient id="p17-lantern-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect
        x={-460}
        y={-260}
        width={2840}
        height={1580}
        fill="url(#p17-warm-wall)"
      />
      {/* Floor */}
      <rect
        x={-460}
        y={672}
        width={2840}
        height={648}
        fill="#451a03"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
      />

      {/* Golden hurricane lantern glow pool */}
      <circle
        cx={PROJECT17_COORDINATES.interiorLanternPos.x}
        cy={PROJECT17_COORDINATES.interiorLanternPos.y}
        r={420}
        fill="url(#p17-lantern-glow)"
        opacity={0.78 + lanternPulse}
      />

      {/* Wall-hung hurricane lantern (হারিকেন) */}
      <g
        transform={`translate(${PROJECT17_COORDINATES.interiorLanternPos.x}, ${PROJECT17_COORDINATES.interiorLanternPos.y})`}
      >
        <line x1={0} y1={-55} x2={0} y2={-28} stroke={OUTLINE} strokeWidth={4} />
        <path
          d="M -22 -28 Q 0 -46 22 -28"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <ellipse
          cx={0}
          cy={2}
          rx={18}
          ry={24}
          fill="#fef08a"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <ellipse cx={0} cy={4} rx={7} ry={12} fill="#f97316" />
        <rect
          x={-24}
          y={24}
          width={48}
          height={18}
          rx={4}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>

      {/* Evening wooden window showing dark rain-cooled night outside */}
      <g transform={`translate(${PROJECT17_COORDINATES.interiorWindowX}, 295)`}>
        <rect
          x={-110}
          y={-115}
          width={220}
          height={230}
          fill="#0f172a"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <circle cx={48} cy={-58} r={18} fill="#fef3c7" opacity={0.75} />
        <line x1={0} y1={-115} x2={0} y2={115} stroke="#78350f" strokeWidth={8} />
        <line x1={-110} y1={0} x2={110} y2={0} stroke="#78350f" strokeWidth={8} />
      </g>

      {/* Wooden chair on right for Jahid / Dadi */}
      <g transform={`translate(${PROJECT17_COORDINATES.interiorChairX}, 695)`}>
        <rect x={-52} y={-205} width={104} height={110} rx={8} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={-56} y={-100} width={112} height={16} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={-46} y={-84} width={13} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
        <rect x={33} y={-84} width={13} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Colorful stitched kantha mat (নরম কাঁথা) on floor */}
      {showKanthaMat && (
        <g
          transform={`translate(${PROJECT17_COORDINATES.interiorKanthaCenterX}, ${PROJECT17_COORDINATES.interiorKanthaY})`}
        >
          <path
            d="M -185 -10 L 175 -14 L 205 16 L -195 20 Z"
            fill="#dc2626"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          <path
            d="M -165 -6 L 155 -9 L 178 10 L -174 13 Z"
            fill="#fbbf24"
            stroke={OUTLINE}
            strokeWidth={2}
          />
          <path
            d="M -135 -1 L 125 -3 M -120 6 L 135 4"
            stroke="#0f766e"
            strokeWidth={2.4}
            strokeDasharray="10 7"
          />
        </g>
      )}

      {/* Warm clay milk bowl (মাটির বাটি) */}
      {showMilkBowl && (
        <g
          transform={`translate(${PROJECT17_COORDINATES.interiorMilkBowlX}, ${PROJECT17_COORDINATES.interiorMilkBowlY})`}
        >
          <ellipse cx={0} cy={4} rx={44} ry={8} fill="#0f172a" opacity={0.3} />
          <path
            d="M -42 -18 Q 0 18 42 -18 Z"
            fill="#b45309"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <ellipse
            cx={0}
            cy={-18}
            rx={42}
            ry={10}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          {milkLevel > 0.05 && (
            <ellipse
              cx={0}
              cy={-16}
              rx={35 * Math.min(1, 0.5 + milkLevel * 0.5)}
              ry={7.5}
              fill="#fffbeb"
            />
          )}
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 8. BACKDROP 7: GOLDEN FRAME OVERLAY (Scene 7 Finale Photo)
// ===========================================================================

export interface GoldenFrameOverlayProps {
  /** 0..1 reveal opacity / border pull-back */
  opacity?: number;
}

export const GoldenFrameOverlay: React.FC<GoldenFrameOverlayProps> = ({
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;
  return (
    <g opacity={opacity} pointerEvents="none">
      <defs>
        <linearGradient id="p17-gold-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#f59e0b" />
          <stop offset="70%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
      </defs>

      {/* Gallery wall mat outside frame */}
      <path
        d="M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z M 130 90 L 130 990 L 1790 990 L 1790 90 Z"
        fill="#fef3c7"
        fillRule="evenodd"
        opacity={0.92}
      />

      {/* Ornate outer golden frame */}
      <rect
        x={106}
        y={66}
        width={1708}
        height={948}
        rx={16}
        fill="none"
        stroke="url(#p17-gold-frame)"
        strokeWidth={44}
      />
      <rect
        x={84}
        y={44}
        width={1752}
        height={992}
        rx={18}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={4.5}
      />
      <rect
        x={128}
        y={88}
        width={1664}
        height={904}
        rx={6}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Corner filigree rosettes */}
      {[
        [114, 74],
        [1806, 74],
        [114, 1006],
        [1806, 1006],
      ].map(([cx, cy], idx) => (
        <g key={idx} transform={`translate(${cx}, ${cy})`}>
          <circle
            cx={0}
            cy={0}
            r={26}
            fill="#fbbf24"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <circle
            cx={0}
            cy={0}
            r={12}
            fill="#fef08a"
            stroke={OUTLINE}
            strokeWidth={2}
          />
        </g>
      ))}
    </g>
  );
};
