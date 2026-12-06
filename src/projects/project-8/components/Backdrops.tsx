import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import { FireFloorReflection, FlameCluster } from "../../project-2/components/FireVfx";
import {
  HangingBeamScale,
  OilTinProp,
  StoreSignboard,
} from "./Cast";
import { SIGNBOARD_TEXT } from "../storyData";

const OUTLINE = "#0f172a";

export const PROJECT8_COORDINATES = {
  groundY: 695,
  verandaTopY: 668,
  jilapiStallPos: { x: 340, y: 695 },
  jilapiSteamPos: { x: 420, y: 515 },
  butcherBlockPos: { x: 1585, y: 695 },
  storeDoorwayCenter: { x: 690, y: 668 },
  interiorCounterTopY: 555,
  interiorCounterCenter: { x: 940, y: 555 },
  interiorChestPos: { x: 940, y: 555 },
  shitalpatiCenter: { x: 740, y: 692 },
  fireCornerPos: { x: 215, y: 692 },
  rearFenceGapPos: { x: 1530, y: 695 },
  signboardPos: { x: 960, y: 175 },
} as const;

export interface Project8AmbientConfig {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  /** False when interior fire/moonlight/dust overlays replace outdoor AmbientSceneLayer */
  enableAmbient?: boolean;
}

export type Project8SceneKey =
  | "scene1"
  | "scene2"
  | "scene3"
  | "scene4"
  | "scene5"
  | "scene6"
  | "scene7";

export const PROJECT8_AMBIENT_MAP: Record<Project8SceneKey, Project8AmbientConfig> = {
  scene1: {
    setting: "village-morning",
    mood: "tense",
    wallY: 595,
    groundY: 695,
    lampPos: { x: 1480, y: 320 },
    steamPos: { x: 420, y: 515 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene2: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 605,
    groundY: 695,
    lampPos: { x: 690, y: 270 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene3: {
    setting: "interior-modest",
    mood: "tense",
    wallY: 590,
    groundY: 695,
    lampPos: { x: 960, y: 215 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: false,
  },
  scene4: {
    setting: "interior-modest",
    mood: "scary",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 645, y: 625 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: false,
  },
  scene5: {
    setting: "fire-chaos",
    mood: "scary",
    wallY: 560,
    groundY: 695,
    lampPos: { x: 215, y: 610 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: false,
  },
  scene6: {
    setting: "village-morning",
    mood: "sad",
    wallY: 605,
    groundY: 695,
    lampPos: { x: 690, y: 270 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene7: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 595,
    groundY: 695,
    lampPos: { x: 960, y: 265 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
};

/**
 * Shared Burlap Sack Cluster (`তেল, ডাল ও লবণের বস্তা`) with stenciled Bangla labels.
 */
const SackStack: React.FC<{
  x: number;
  y: number;
  scale?: number;
  labels?: string[];
  tint?: string;
}> = ({
  x,
  y,
  scale = 1,
  labels = ["মসুর ডাল", "লবণ", "চাল"],
  tint = "#c29b61",
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={4} rx={126} ry={14} fill="rgba(2, 6, 23, 0.28)" />
    {/* Back Row Upright Sacks */}
    {[-62, 16].map((sx, idx) => (
      <g key={sx} transform={`translate(${sx}, 0)`}>
        <path
          d="M -38 0 C -44 -32, -40 -74, -24 -94 L -30 -106 L 30 -106 L 24 -94 C 40 -74, 44 -32, 38 0 Z"
          fill={idx === 0 ? tint : "#b08950"}
          stroke={OUTLINE}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        <path d="M -22 -92 Q 0 -86 22 -92" fill="none" stroke="#78350f" strokeWidth={4} />
        <text
          x={0}
          y={-46}
          textAnchor="middle"
          fill="#451a03"
          fontSize={16}
          fontWeight={700}
          fontFamily="'Hind Siliguri', sans-serif"
        >
          {labels[idx % labels.length]}
        </text>
      </g>
    ))}
    {/* Front Angled Sack */}
    <g transform="translate(56, 8)">
      <path
        d="M -42 0 C -46 -28, -36 -60, -18 -72 L 22 -72 C 40 -58, 46 -26, 40 0 Z"
        fill="#d4ad72"
        stroke={OUTLINE}
        strokeWidth={4.2}
        strokeLinejoin="round"
      />
      <text
        x={0}
        y={-30}
        textAnchor="middle"
        fill="#451a03"
        fontSize={15}
        fontWeight={700}
        fontFamily="'Hind Siliguri', sans-serif"
      >
        {labels[2 % labels.length]}
      </text>
    </g>
  </g>
);

// ===========================================================================
// 1. ChawkBazaarMorningBG — চকবাজারের প্রকাশ্য মেঠো পথ (Scene 1)
// ===========================================================================

export const ChawkBazaarMorningBG: React.FC<{
  timeOfDay?: "morning" | "dawn";
}> = ({ timeOfDay = "morning" }) => {
  const frame = useCurrentFrame();
  const isDawn = timeOfDay === "dawn";
  const mistShift = Math.sin(frame * 0.025) * 18;

  return (
    <g>
      <defs>
        <linearGradient id={`p8-cb-sky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDawn ? "#475569" : "#0284c7"} />
          <stop offset="55%" stopColor={isDawn ? "#f9a8d4" : "#7dd3fc"} />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="p8-cb-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d99b52" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
      </defs>

      {/* Morning Sky & Sun */}
      <rect width={1920} height={1080} fill={`url(#p8-cb-sky-${timeOfDay})`} />
      <circle cx={1480} cy={isDawn ? 310 : 210} r={108} fill="#fef08a" opacity={0.32} />
      <circle cx={1480} cy={isDawn ? 310 : 210} r={52} fill="#fef08a" opacity={0.85} />

      {/* Distant Banyan, Neem & Palm Silhouettes */}
      <g opacity={0.78}>
        <ellipse cx={260} cy={430} rx={210} ry={115} fill="#14532d" />
        <ellipse cx={960} cy={450} rx={240} ry={105} fill="#166534" />
        <ellipse cx={1660} cy={425} rx={215} ry={115} fill="#14532d" />
        {[610, 1290].map((px, i) => (
          <g key={px} transform={`translate(${px}, 595)`}>
            <path d="M -5 0 Q 2 -110 -2 -210" fill="none" stroke="#365314" strokeWidth={7} />
            {[-32, -10, 12, 34].map((ang, j) => (
              <path
                key={j}
                d={`M -2 -210 Q ${ang * 0.9} -235 ${ang * 1.4} ${-196 - i * 8}`}
                fill="none"
                stroke="#15803d"
                strokeWidth={5.5}
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}
      </g>

      {/* Morning Haze Layer */}
      <ellipse
        cx={960 + mistShift}
        cy={590}
        rx={1060}
        ry={44}
        fill="#fef3c7"
        opacity={isDawn ? 0.45 : 0.24}
      />

      {/* Midground Green Verge (y = 595..695) */}
      <rect x={0} y={595} width={1920} height={100} fill="#4d7c0f" stroke={OUTLINE} strokeWidth={2.5} />

      {/* Dusty Village Market Road (groundY = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="url(#p8-cb-road)" stroke={OUTLINE} strokeWidth={3.8} />
      <g stroke="#78350f" strokeWidth={2.5} opacity={0.28} fill="none">
        <path d="M 120 742 Q 480 730 880 748" />
        <path d="M 1020 755 Q 1380 740 1820 760" />
      </g>

      {/* LEFT SHOP: Jilapi Frying Stall (`গরম জিলাপির দোকান`, x = 70..560) */}
      <g>
        <rect x={95} y={390} width={440} height={278} fill="#e7d3b0" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Corrugated Tin Roof */}
        <path d="M 60 398 L 145 318 L 520 318 L 560 398 Z" fill="#64748b" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        {[170, 260, 350, 440].map((rx) => (
          <line key={rx} x1={rx} y1={320} x2={rx} y2={398} stroke="#334155" strokeWidth={3.5} />
        ))}
        {/* Bamboo Posts */}
        <rect x={105} y={398} width={18} height={297} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={505} y={398} width={18} height={297} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Mud Counter & Clay Chula */}
        <rect x={145} y={575} width={350} height={120} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
        {/* Wide Iron Kadhai (`কড়াই`) with Glowing Embers & Golden Jilapi Coils */}
        <g transform="translate(420, 575)">
          <ellipse cx={0} cy={-2} rx={58} ry={16} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={0} cy={-4} rx={48} ry={11} fill="#f59e0b" />
          {/* Golden Spiral Jilapis */}
          {[-20, 4, 24].map((jx, idx) => (
            <circle key={idx} cx={jx} cy={-6} r={9} fill="none" stroke="#fef08a" strokeWidth={4} />
          ))}
          {/* Rising Hot Steam Wisps */}
          {[0, 1, 2].map((i) => {
            const cyc = ((frame + i * 20) % 60) / 60;
            const sy = -18 - cyc * 65;
            const sx = (i - 1) * 18 + Math.sin(cyc * Math.PI * 2) * 8;
            return (
              <path
                key={i}
                d={`M ${sx} ${sy} Q ${sx - 8} ${sy - 14} ${sx} ${sy - 28}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={Math.sin(cyc * Math.PI) * 0.6}
              />
            );
          })}
        </g>
        {/* Brass Tray of Stacked Jilapis */}
        <ellipse cx={255} cy={572} rx={52} ry={11} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />
        <path d="M 218 570 C 232 544, 278 544, 292 570 Z" fill="#ea580c" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* CENTER-LEFT STALL: Golpata-Shaded Vegetable Stall (`সবজির ঝুড়ি`, x = 620..1120) */}
      <g>
        {/* Bamboo Posts */}
        <rect x={645} y={420} width={16} height={275} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={1085} y={420} width={16} height={275} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Sloped Golpata Palm-Leaf Roof (`গোলপাতার ছাউনি`) */}
        <path d="M 605 430 L 685 352 L 1065 352 L 1140 430 Z" fill="#854d0e" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        {[690, 770, 850, 930, 1010].map((gx) => (
          <line key={gx} x1={gx} y1={354} x2={gx - 12} y2={428} stroke="#451a03" strokeWidth={3} />
        ))}
        {/* Bamboo Macha Display Bench */}
        <rect x={635} y={596} width={475} height={18} rx={3} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={665} y={614} width={14} height={81} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <rect x={1060} y={614} width={14} height={81} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        {/* Wicker Vegetable Baskets (Tomatoes, Lau Gourds, Brinjals) */}
        <g transform="translate(725, 596)">
          <path d="M -42 -26 L 42 -26 L 32 0 L -32 0 Z" fill="#a16207" stroke={OUTLINE} strokeWidth={3.4} />
          {[-18, -4, 10, 22, -10, 4].map((tx, i) => (
            <circle key={i} cx={tx} cy={-30 - (i % 2) * 7} r={9} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.2} />
          ))}
        </g>
        <g transform="translate(875, 596)">
          <path d="M -46 -26 L 46 -26 L 36 0 L -36 0 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} />
          {[-18, 4, 22].map((lx, i) => (
            <ellipse key={i} cx={lx} cy={-34} rx={15} ry={9} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.4} />
          ))}
        </g>
        <g transform="translate(1015, 596)">
          <path d="M -40 -26 L 40 -26 L 30 0 L -30 0 Z" fill="#a16207" stroke={OUTLINE} strokeWidth={3.4} />
          {[-14, 0, 14].map((bx, i) => (
            <ellipse key={i} cx={bx} cy={-32} rx={9} ry={12} fill="#6d28d9" stroke={OUTLINE} strokeWidth={2.2} />
          ))}
        </g>
      </g>

      {/* RIGHT SHOP: Gafur's Butcher Shop (`গফুরের কসাইখানা`, x = 1280..1860) */}
      <g>
        <rect x={1310} y={370} width={520} height={325} fill="#f5d0a9" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Red-and-Cream Striped Tin Awning */}
        <path d="M 1275 380 L 1345 292 L 1815 292 L 1875 380 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        {[1410, 1520, 1630, 1740].map((sx) => (
          <line key={sx} x1={sx} y1={294} x2={sx} y2={380} stroke="#fef3c7" strokeWidth={14} opacity={0.82} />
        ))}
        {/* Open Stall Window with Iron Hanging Hooks */}
        <rect x={1375} y={420} width={380} height={155} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <line x1={1395} y1={450} x2={1735} y2={450} stroke="#cbd5e1" strokeWidth={5} />
        {[1455, 1565, 1675].map((hx) => (
          <path key={hx} d={`M ${hx} 450 L ${hx} 478 C ${hx} 490, ${hx + 14} 490, ${hx + 14} 478`} fill="none" stroke="#e2e8f0" strokeWidth={4} />
        ))}
        {/* Heavy Tree-Trunk Butcher Chopping Block (`কাঠের গুঁড়ি`) */}
        <g transform="translate(1585, 695)">
          <ellipse cx={0} cy={3} rx={64} ry={11} fill="rgba(2, 6, 23, 0.34)" />
          <rect x={-52} y={-92} width={104} height={92} rx={8} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
          <ellipse cx={0} cy={-92} rx={52} ry={12} fill="#d97706" stroke={OUTLINE} strokeWidth={3.6} />
          <path d="M -22 -94 L 18 -88" stroke="#991b1b" strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 2. MalekStoreExteriorBG — মালেক মাস্টারের দোকানের সামনে (Scenes 2 & 6)
// ===========================================================================

export const MalekStoreExteriorBG: React.FC<{
  timeOfDay?: "lateMorning" | "dawn";
  brokenFence?: boolean;
  stains?: boolean;
}> = ({ timeOfDay = "lateMorning", brokenFence = false, stains = false }) => {
  const frame = useCurrentFrame();
  const isDawn = timeOfDay === "dawn";
  const fogDrift = Math.sin(frame * 0.022) * 22;

  return (
    <g>
      <defs>
        <linearGradient id={`p8-ext-sky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDawn ? "#334155" : "#0369a1"} />
          <stop offset="55%" stopColor={isDawn ? "#94a3b8" : "#bae6fd"} />
          <stop offset="100%" stopColor={isDawn ? "#fed7aa" : "#fde68a"} />
        </linearGradient>
        <linearGradient id={`p8-ext-ground-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDawn ? "#b8844c" : "#d99b52"} />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {/* Sky & Sun */}
      <rect width={1920} height={1080} fill={`url(#p8-ext-sky-${timeOfDay})`} />
      <circle cx={1520} cy={isDawn ? 340 : 180} r={104} fill="#fef08a" opacity={isDawn ? 0.24 : 0.34} />
      <circle cx={1520} cy={isDawn ? 340 : 180} r={52} fill="#fef08a" opacity={0.82} />

      {/* Village Trees & Amloki Canopy on Right */}
      <g transform="translate(1540, 605)">
        <path d="M -22 0 L -16 -240 L 22 -240 L 26 0 Z" fill="#57361a" stroke={OUTLINE} strokeWidth={4} />
        <ellipse cx={0} cy={-290} rx={180} ry={96} fill={isDawn ? "#1e293b" : "#14532d"} stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={-88} cy={-258} rx={105} ry={66} fill={isDawn ? "#334155" : "#15803d"} stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Dawn Fog Banks (Scene 6) */}
      {isDawn && (
        <ellipse cx={960 + fogDrift} cy={595} rx={1100} ry={58} fill="#e2e8f0" opacity={0.44} />
      )}

      {/* Midground Verge & Packed Earthen Forecourt (`groundY = 695`) */}
      <rect x={0} y={605} width={1920} height={90} fill={isDawn ? "#3f6212" : "#4d7c0f"} stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={0} y={695} width={1920} height={385} fill={`url(#p8-ext-ground-${timeOfDay})`} stroke={OUTLINE} strokeWidth={3.8} />

      {/* Malek Master's Traditional Wooden Wholesale Store Front (`x = 120..1240`) */}
      <g>
        {/* Main Timber & Lime-Plaster Store Wall */}
        <rect x={140} y={245} width={1040} height={423} fill="#f5e6c8" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Vertical Timber Planks along Lower Dado */}
        <rect x={140} y={530} width={1040} height={138} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        {[240, 340, 440, 880, 980, 1080].map((vx) => (
          <line key={vx} x1={vx} y1={530} x2={vx} y2={668} stroke={OUTLINE} strokeWidth={2.4} opacity={0.55} />
        ))}

        {/* Open Double-Doorway Revealing Dark Warehouse Interior & Counter Edge */}
        <g transform="translate(520, 330)">
          <rect x={0} y={0} width={340} height={338} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
          {/* Inner Wooden Shelves Glimpse */}
          <rect x={28} y={65} width={284} height={12} fill="#78350f" />
          <rect x={28} y={145} width={284} height={12} fill="#78350f" />
          {/* Open Timber Doors Pinned Back */}
          <rect x={-48} y={4} width={48} height={334} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
          <rect x={340} y={4} width={48} height={334} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        </g>

        {/* Hanging Iron Beam Scale Under Veranda Eaves */}
        <HangingBeamScale x={965} y={338} scale={0.78} tiltDeg={0} leftWeight={true} rightDal={false} />

        {/* Corrugated Tin Roof & Overhanging Sun-Shade Awning */}
        <path d="M 85 262 L 210 135 L 1120 135 L 1245 262 Z" fill="#475569" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        {[240, 360, 480, 600, 720, 840, 960, 1080].map((rx) => (
          <line key={rx} x1={rx} y1={137} x2={rx} y2={260} stroke="#1e293b" strokeWidth={3.5} />
        ))}

        {/* Classic Wooden Store Signboard */}
        <g transform="translate(690, 212)">
          <rect x={-165} y={-24} width={330} height={46} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          <text
            x={0}
            y={8}
            textAnchor="middle"
            fill="#fef08a"
            fontSize={22}
            fontWeight={700}
            fontFamily="'Hind Siliguri', sans-serif"
          >
            মালেক মাস্টারের মুদি ভান্ডার
          </text>
        </g>

        {/* Stacked Oil, Dal & Salt Sacks + Oil Tins on Veranda Left & Right */}
        <SackStack x={315} y={668} scale={0.86} />
        <OilTinProp x={1025} y={668} scale={0.85} />
        <OilTinProp x={1100} y={668} scale={0.85} />

        {/* Raised Wooden/Brick Shop Veranda Steps (`সিঁড়ি`, top y=668, base y=695) */}
        <rect x={125} y={668} width={1075} height={27} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <rect x={540} y={681} width={300} height={14} fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Side Bamboo Warehouse Fence (`brokenFence` reveals pried burglary gap in Scene 6) */}
      <g>
        {[1285, 1345, 1405].map((fx) => (
          <rect key={fx} x={fx - 7} y={565} width={14} height={130} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.4} />
        ))}
        <line x1={1245} y1={605} x2={1420} y2={605} stroke={OUTLINE} strokeWidth={8} />
        <line x1={1245} y1={605} x2={1420} y2={605} stroke="#a16207" strokeWidth={4} />

        {brokenFence ? (
          <g>
            {/* Dark Burglary Gap & Snapped Jagged Bamboo Slats */}
            <g transform="translate(1455, 695) rotate(-32)">
              <rect x={-6} y={-95} width={12} height={95} rx={2} fill="#a16207" stroke={OUTLINE} strokeWidth={3.2} />
            </g>
            <g transform="translate(1620, 695) rotate(26)">
              <rect x={-6} y={-98} width={12} height={98} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.2} />
            </g>
          </g>
        ) : (
          <g>
            {[1465, 1525, 1585, 1645].map((fx) => (
              <rect key={fx} x={fx - 7} y={565} width={14} height={130} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.4} />
            ))}
            <line x1={1420} y1={605} x2={1720} y2={605} stroke={OUTLINE} strokeWidth={8} />
            <line x1={1420} y1={605} x2={1720} y2={605} stroke="#a16207" strokeWidth={4} />
          </g>
        )}
        {[1705, 1765, 1830].map((fx) => (
          <rect key={fx} x={fx - 7} y={565} width={14} height={130} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.4} />
        ))}
      </g>

      {/* Scene 6 Dawn Aftermath: Spilled Oil Streaks & Dried Bloodstains on Threshold */}
      {stains && (
        <g opacity={0.86}>
          <ellipse cx={645} cy={708} rx={52} ry={10} fill="#451a03" />
          <ellipse cx={710} cy={712} rx={36} ry={8} fill="#991b1b" />
          <circle cx={755} cy={704} r={6} fill="#7f1d1d" />
          <ellipse cx={1495} cy={712} rx={32} ry={7} fill="#57361a" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 3. MalekStoreInteriorDayBG — দুপুরের নিস্তব্ধ দোকান (Scene 3)
// ===========================================================================

export const MalekStoreInteriorDayBG: React.FC = () => {
  const frame = useCurrentFrame();
  const secondAngle = (frame * 6) % 360;

  return (
    <g>
      <defs>
        <linearGradient id="p8-intday-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="70%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id="p8-intday-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a16207" />
          <stop offset="100%" stopColor="#57361a" />
        </linearGradient>
        <linearGradient id="p8-intday-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Warm Timber & Mud-Plaster Interior Wall */}
      <rect width={1920} height={1080} fill="url(#p8-intday-wall)" />

      {/* Overhead Dark Ceiling Beams & Vertical Posts */}
      <rect x={0} y={0} width={1920} height={72} fill="#451a03" stroke={OUTLINE} strokeWidth={4.2} />
      {[120, 620, 1290, 1790].map((px) => (
        <rect key={px} x={px - 18} y={72} width={36} height={623} fill="#57361a" stroke={OUTLINE} strokeWidth={4} />
      ))}

      {/* Back Wall Wooden Shelves with Oil Jars, Muri-Gur Pots & Spice Canisters */}
      {[215, 385].map((sy, rIdx) => (
        <g key={sy}>
          <rect x={165} y={sy} width={580} height={18} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          {[225, 325, 425, 535, 655].map((jx, i) => (
            <g key={jx} transform={`translate(${jx}, ${sy})`}>
              {(i + rIdx) % 2 === 0 ? (
                <>
                  <rect x={-18} y={-52} width={36} height={52} rx={8} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.2} opacity={0.9} />
                  <rect x={-14} y={-32} width={28} height={26} rx={4} fill="#eab308" opacity={0.75} />
                  <rect x={-13} y={-60} width={26} height={9} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.5} />
                </>
              ) : (
                <>
                  <ellipse cx={0} cy={-24} rx={22} ry={24} fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} />
                  <ellipse cx={0} cy={-48} rx={12} ry={4} fill="#7c2d12" stroke={OUTLINE} strokeWidth={2.5} />
                </>
              )}
            </g>
          ))}
        </g>
      ))}

      {/* Ticking Round Wooden Wall Clock (`দেয়াল ঘড়ি`, x = 960, y = 148) */}
      <g transform="translate(960, 148)">
        <circle cx={0} cy={0} r={44} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <circle cx={0} cy={0} r={34} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.8} />
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={-28}
            x2={0}
            y2={-22}
            stroke={OUTLINE}
            strokeWidth={3}
            transform={`rotate(${deg})`}
          />
        ))}
        <line x1={0} y1={0} x2={0} y2={-18} stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" transform="rotate(35)" />
        <line x1={0} y1={0} x2={0} y2={-25} stroke="#dc2626" strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${secondAngle})`} />
        <circle cx={0} cy={0} r={4} fill={OUTLINE} />
      </g>

      {/* Hanging Old Hurricane Lantern (`পুরানো হারিকেন`, x = 960, y = 225) */}
      <g transform="translate(960, 215)">
        <line x1={0} y1={-143} x2={0} y2={0} stroke={OUTLINE} strokeWidth={4} />
        <path d="M -18 14 C -18 -8, 18 -8, 18 14" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={-16} y={14} width={32} height={10} rx={3} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3} />
        <ellipse cx={0} cy={42} rx={18} ry={22} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.4} opacity={0.85} />
        <rect x={-20} y={60} width={40} height={12} rx={3} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Afternoon Window Showing Sunny Village Green Outside (x = 1350..1720) */}
      <g transform="translate(1350, 170)">
        <rect x={0} y={0} width={370} height={290} fill="#bae6fd" stroke={OUTLINE} strokeWidth={5} />
        <rect x={0} y={205} width={370} height={85} fill="#4d7c0f" />
        <ellipse cx={280} cy={135} rx={65} ry={48} fill="#15803d" />
        {[92, 185, 278].map((wx) => (
          <line key={wx} x1={wx} y1={0} x2={wx} y2={290} stroke="#451a03" strokeWidth={8} />
        ))}
        <line x1={0} y1={145} x2={370} y2={145} stroke="#451a03" strokeWidth={7} />
      </g>

      {/* Wooden Warehouse Floor (`groundY = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="url(#p8-intday-floor)" stroke={OUTLINE} strokeWidth={4} />

      {/* Stacked Rice/Dal Sacks & Oil Tins Flanking Counter */}
      <SackStack x={335} y={695} scale={0.94} />
      <OilTinProp x={1485} y={695} scale={0.96} />
      <OilTinProp x={1580} y={695} scale={0.96} />

      {/* Mahogany Cash Counter Desk (`x = 640..1240`, top y=555, base y=695) */}
      <g>
        <ellipse cx={940} cy={698} rx={315} ry={12} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={645} y={568} width={590} height={127} fill="#7c2d12" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={670} y={592} width={250} height={84} rx={4} fill="#5c210e" stroke={OUTLINE} strokeWidth={3} />
        <rect x={960} y={592} width={250} height={84} rx={4} fill="#5c210e" stroke={OUTLINE} strokeWidth={3} />
        {/* Countertop Surface Slab (`y = 555`) */}
        <rect x={625} y={555} width={630} height={18} rx={4} fill="#9a3412" stroke={OUTLINE} strokeWidth={4.2} />
      </g>

      {/* Afternoon Sunbeams through Window (`0px` stroke) */}
      <polygon points="1365,180 1705,180 1240,860 680,860" fill="url(#p8-intday-beam)" />
    </g>
  );
};

// ===========================================================================
// 4. MalekStoreInteriorNightBG — রাতের গভীর অন্ধকার গুদাম (Scenes 4 & 5)
// ===========================================================================

export const MalekStoreInteriorNightBG: React.FC<{
  fenceBroken?: boolean;
  fireCorner?: boolean;
  dawnBreak?: number;
}> = ({ fenceBroken = false, fireCorner = false, dawnBreak = 0 }) => {
  const clampedDawn = Math.max(0, Math.min(1, dawnBreak));

  return (
    <g>
      <defs>
        <linearGradient id="p8-intnight-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="65%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="p8-intnight-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="p8-dawn-shaft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" stopOpacity={0.48 * clampedDawn} />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity={0.04 * clampedDawn} />
        </linearGradient>
      </defs>

      {/* Pitch-Black Amavasya Interior Wall */}
      <rect width={1920} height={1080} fill="url(#p8-intnight-wall)" />

      {/* Dark Timber Roof Beams & Posts */}
      <rect x={0} y={0} width={1920} height={70} fill="#020617" stroke={OUTLINE} strokeWidth={4} />
      {[120, 620, 1240, 1790].map((px) => (
        <rect key={px} x={px - 18} y={70} width={36} height={625} fill="#0f172a" stroke={OUTLINE} strokeWidth={4} />
      ))}

      {/* High Narrow Window Slit (`x = 340..520`) */}
      <g transform="translate(340, 165)">
        <rect x={0} y={0} width={180} height={125} fill="#020617" stroke={OUTLINE} strokeWidth={4.5} />
        <line x1={60} y1={0} x2={60} y2={125} stroke="#334155" strokeWidth={6} />
        <line x1={120} y1={0} x2={120} y2={125} stroke="#334155" strokeWidth={6} />
      </g>

      {/* Back Shelves in Deep Shadow */}
      <rect x={680} y={240} width={480} height={16} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
      {[740, 840, 950, 1080].map((jx) => (
        <rect key={jx} x={jx - 16} y={194} width={32} height={46} rx={6} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
      ))}

      {/* Rear Wooden Planks (`x = 1320..1740`) — Intact vs Pried Open Burglary Gap */}
      <g>
        {fenceBroken ? (
          <g>
            {/* Midnight Sky Opening + Amloki Branch Outside */}
            <rect x={1340} y={260} width={380} height={435} fill="#020617" stroke={OUTLINE} strokeWidth={4.5} />
            <path d="M 1690 290 Q 1580 340 1480 390" fill="none" stroke="#1e293b" strokeWidth={8} />
            {/* Pried Jagged Planks */}
            <g transform="translate(1355, 695) rotate(-24)">
              <rect x={-14} y={-360} width={28} height={360} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
            </g>
            <g transform="translate(1705, 695) rotate(18)">
              <rect x={-14} y={-370} width={28} height={370} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
            </g>
          </g>
        ) : (
          <g>
            {[1340, 1410, 1480, 1550, 1620, 1690].map((bx) => (
              <rect key={bx} x={bx} y={260} width={64} height={435} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
            ))}
            <rect x={1330} y={380} width={430} height={22} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={1330} y={560} width={430} height={22} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.5} />
          </g>
        )}
      </g>

      {/* Dark Floor Planks (`groundY = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="url(#p8-intnight-floor)" stroke={OUTLINE} strokeWidth={4} />

      {/* Left-Corner Sacks & Oil Tins (darkened tint) */}
      <SackStack x={215} y={695} scale={0.9} tint="#475569" />
      <OilTinProp x={380} y={695} scale={0.9} />

      {/* Woven Shitalpati Mat (`শীতলপাটি`) on Floor for Ratan */}
      <g transform="translate(740, 695)">
        <polygon points="-210,18 -165,-10 190,-10 155,18" fill="#a16207" stroke={OUTLINE} strokeWidth={3.8} />
        <line x1={-175} y1={4} x2={165} y2={4} stroke="#78350f" strokeWidth={2.5} strokeDasharray="10 6" />
        {/* Rolled Bamboo Pillow (`বালিশ`) */}
        <ellipse cx={-135} cy={-4} rx={32} ry={12} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Mahogany Cash Counter Desk on Right-Center */}
      <g transform="translate(1060, 0)">
        <rect x={-160} y={568} width={320} height={127} fill="#3f1408" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={-175} y={555} width={350} height={18} rx={4} fill="#5c210e" stroke={OUTLINE} strokeWidth={4.2} />
      </g>

      {/* Corner Spilled-Oil Fire Grounded on Floor/Sack Base (`charredBase={true}` at floor y=692, never floating!) */}
      {fireCorner && (
        <g>
          <FireFloorReflection x={235} y={712} rx={215} />
          <FlameCluster x={185} y={692} scale={1.08} variant={1} charredBase={true} />
          <FlameCluster x={255} y={692} scale={1.02} variant={2} charredBase={true} />
          <FlameCluster x={315} y={692} scale={0.86} variant={0} charredBase={true} />
        </g>
      )}

      {/* Pre-Dawn Light Shaft Creeping Across Floor & Counter at End of Scene 5 */}
      {clampedDawn > 0.01 && (
        <polygon
          points="345,170 515,170 1160,840 780,840"
          fill="url(#p8-dawn-shaft)"
        />
      )}
    </g>
  );
};

// ===========================================================================
// 5. NewMalekRatanStoreBG — নতুন সাজানো মালেক ও রতন স্টোর (Scene 7)
// ===========================================================================

export const NewMalekRatanStoreBG: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p8-new-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="55%" stopColor="#7dd3fc" />
        <stop offset="100%" stopColor="#fef9c3" />
      </linearGradient>
      <linearGradient id="p8-new-ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e0a960" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="p8-new-beam" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0.02" />
      </linearGradient>
    </defs>

    {/* Crisp Peaceful Sky & Golden Sun */}
    <rect width={1920} height={1080} fill="url(#p8-new-sky)" />
    <circle cx={1620} cy={175} r={112} fill="#fef08a" opacity={0.34} />
    <circle cx={1620} cy={175} r={54} fill="#fef08a" opacity={0.85} />

    {/* Lush Village Foliage Flanking the Expanded Store */}
    <g transform="translate(150, 605)">
      <ellipse cx={0} cy={-260} rx={170} ry={105} fill="#15803d" stroke={OUTLINE} strokeWidth={3.6} />
      <ellipse cx={95} cy={-225} rx={110} ry={70} fill="#16a34a" stroke={OUTLINE} strokeWidth={3.2} />
    </g>
    <g transform="translate(1775, 605)">
      <ellipse cx={0} cy={-265} rx={165} ry={105} fill="#15803d" stroke={OUTLINE} strokeWidth={3.6} />
      <ellipse cx={-95} cy={-230} rx={105} ry={68} fill="#16a34a" stroke={OUTLINE} strokeWidth={3.2} />
    </g>

    {/* Clean Verge & Swept Earthen Courtyard (`groundY = 695`) */}
    <rect x={0} y={605} width={1920} height={90} fill="#65a30d" stroke={OUTLINE} strokeWidth={2.5} />
    <rect x={0} y={695} width={1920} height={385} fill="url(#p8-new-ground)" stroke={OUTLINE} strokeWidth={3.8} />

    {/* Expanded Freshly Painted Storefront (`x = 220..1700`) */}
    <g>
      {/* Cream-Ivory Wall & Rich Teak Trim */}
      <rect x={250} y={225} width={1420} height={443} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4.5} />
      <rect x={250} y={530} width={1420} height={138} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />

      {/* Wide Open Storefront Bay (`x = 560..1360`) */}
      <rect x={560} y={295} width={800} height={373} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
      {/* Clean Lit Inner Wall & Stocked Display Shelves */}
      <rect x={578} y={310} width={764} height={358} fill="#fde68a" opacity={0.22} />
      <rect x={610} y={365} width={700} height={16} fill="#92400e" stroke={OUTLINE} strokeWidth={3.4} />
      {[660, 760, 860, 1060, 1160, 1260].map((jx, i) => (
        <rect
          key={jx}
          x={jx - 16}
          y={318}
          width={32}
          height={47}
          rx={6}
          fill={i % 2 === 0 ? "#eab308" : "#dc2626"}
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
      ))}

      {/* Clean Teak Service Counter (`x = 680..1240`, top y = 555) */}
      <rect x={690} y={568} width={540} height={100} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
      <rect x={675} y={555} width={570} height={16} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />

      {/* Hanging Polished Brass Beam Scale Over Counter */}
      <HangingBeamScale x={960} y={325} scale={0.86} tiltDeg={0} leftWeight={true} rightDal={true} />

      {/* Bright Royal-Blue Corrugated Awning */}
      <path d="M 195 240 L 295 130 L 1625 130 L 1725 240 Z" fill="#0369a1" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
      {[340, 480, 620, 760, 900, 1040, 1180, 1320, 1460, 1580].map((rx) => (
        <line key={rx} x1={rx} y1={132} x2={rx} y2={238} stroke="#075985" strokeWidth={3.5} />
      ))}

      {/* Iconic Blue & Gold Signboard (`"মালেক ও রতন স্টোর — সততাই মূলধন"`) */}
      <StoreSignboard x={960} y={176} scale={0.96} text={SIGNBOARD_TEXT} />

      {/* Neatly Stacked Labeled Sacks & Gleaming Mustard Oil Tins */}
      <SackStack x={395} y={668} scale={0.88} labels={["মসুর ডাল", "লবণ", "চাল"]} />
      <OilTinProp x={1440} y={668} scale={0.86} />
      <OilTinProp x={1515} y={668} scale={0.86} />
      <OilTinProp x={1590} y={668} scale={0.86} />

      {/* Potted Marigold Plants (`গাঁদা ফুল`) Flanking Storefront */}
      {[295, 1625].map((px) => (
        <g key={px} transform={`translate(${px}, 695)`}>
          <path d="M -20 -34 L 20 -34 L 15 0 L -15 0 Z" fill="#c2410c" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={0} cy={-46} rx={24} ry={16} fill="#15803d" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={-9} cy={-50} r={6} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2} />
          <circle cx={8} cy={-48} r={6} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
          <circle cx={0} cy={-58} r={5.5} fill="#f97316" stroke={OUTLINE} strokeWidth={2} />
        </g>
      ))}

      {/* Clean Swept Veranda Plinth (`top y=668, base y=695`) */}
      <rect x={230} y={668} width={1460} height={27} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
    </g>

    {/* Warm Golden Afternoon Sunbeams (`0px` stroke) */}
    <polygon points="1540,120 1840,120 1280,820 820,820" fill="url(#p8-new-beam)" />
  </g>
);
