import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import { BrickHeapProp, LazyCowProp, RedFlagProp } from "./Props";

const OUTLINE = "#0f172a";

export const PROJECT6_COORDINATES = {
  groundY: 695,
  mudDitch: { xStart: 920, xEnd: 1240, centerX: 1080, surfaceY: 718 },
  courtyard: {
    wallY: 585,
    plinthTopY: 668,
    takhtaposh: { xStart: 1220, xEnd: 1580, centerX: 1400, seatY: 640 },
    brickTarpCorner: { xStart: 90, xEnd: 410, groundY: 695 },
  },
  baithakCloseup: {
    wallY: 560,
    takhtaposh: { xStart: 1120, xEnd: 1620, centerX: 1370, seatY: 640 },
  },
  teaStall: {
    wallY: 570,
    counterTopY: 565,
    kettlePos: { x: 430, y: 515 },
    bench: { xStart: 1120, xEnd: 1580, centerX: 1350, seatY: 640 },
    posterCenter: { x: 430, y: 400 },
  },
  sunsetRoad: {
    signboardX: 460,
    signboardY: 695,
    roadCenterX: 1020,
    roadLeftX: 560,
    roadRightX: 1560,
  },
} as const;

export interface AmbientLocationPreset {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
}

export type AmbientLocationKey =
  | "Scene1_MudRoad"
  | "Scene2_Courtyard"
  | "Scene3_BaithakCloseup"
  | "Scene4_CourtyardNoon"
  | "Scene5_Construction"
  | "Scene6_TeaStall"
  | "Scene7_SunsetRoad"
  | "Scene6_SunsetRoad";

export const AMBIENT_LOCATIONS: Record<AmbientLocationKey, AmbientLocationPreset> = {
  Scene1_MudRoad: {
    setting: "village-morning",
    mood: "calm",
    wallY: 560,
    groundY: 695,
  },
  Scene2_Courtyard: {
    setting: "mansion-day",
    mood: "calm",
    wallY: 585,
    groundY: 695,
  },
  Scene3_BaithakCloseup: {
    setting: "mansion-day",
    mood: "tense",
    wallY: 560,
    groundY: 695,
  },
  Scene4_CourtyardNoon: {
    setting: "mansion-day",
    mood: "hopeful",
    wallY: 585,
    groundY: 695,
  },
  Scene5_Construction: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 540,
    groundY: 695,
  },
  Scene6_TeaStall: {
    setting: "village-morning",
    mood: "calm",
    wallY: 570,
    groundY: 695,
  },
  Scene7_SunsetRoad: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 560,
    groundY: 695,
  },
  Scene6_SunsetRoad: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 560,
    groundY: 695,
  },
};

/**
 * Reusable distant betel-nut palm (`সুপারি গাছ`) silhouette/detail.
 */
const BetelPalm: React.FC<{ x: number; y: number; h?: number; opacity?: number }> = ({
  x,
  y,
  h = 220,
  opacity = 1,
}) => (
  <g transform={`translate(${x}, ${y})`} opacity={opacity}>
    <path d={`M -4 0 Q 2 ${-h * 0.5} -2 ${-h}`} fill="none" stroke="#365314" strokeWidth={7} strokeLinecap="round" />
    {[-36, -12, 12, 36].map((ang, i) => (
      <path
        key={i}
        d={`M -2 ${-h} Q ${ang * 0.9} ${-h - 24} ${ang * 1.4} ${-h + 8}`}
        fill="none"
        stroke="#15803d"
        strokeWidth={5.5}
        strokeLinecap="round"
      />
    ))}
  </g>
);

// ---------------------------------------------------------------------------
// 1. UttarParaMudRoadBackdrop — Scene 1: Misty morning muddy village road
// ---------------------------------------------------------------------------

export const UttarParaMudRoadBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const mistDrift = Math.sin(frame * 0.025) * 18;

  return (
    <g>
      <defs>
        <linearGradient id="p6-s1-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="55%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="p6-s1-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="55%" stopColor="#57361a" />
          <stop offset="100%" stopColor="#3b2313" />
        </linearGradient>
        <linearGradient id="p6-s1-canal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f6212" />
          <stop offset="100%" stopColor="#1e3a2f" />
        </linearGradient>
      </defs>

      {/* Misty Dawn Sky & Soft Morning Sun */}
      <rect width={1920} height={1080} fill="url(#p6-s1-sky)" />
      <circle cx={420} cy={220} r={95} fill="#fef08a" opacity={0.45} />
      <circle cx={420} cy={220} r={54} fill="#fef9c3" opacity={0.85} />

      {/* Distant Misty Bamboo Grove & Betel-nut Palms */}
      <g opacity={0.62}>
        {[120, 170, 210, 260, 1520, 1580, 1650, 1730].map((bx, i) => (
          <path
            key={i}
            d={`M ${bx} 615 Q ${bx + (i % 2 === 0 ? 18 : -16)} 410 ${bx + (i % 2 === 0 ? 34 : -28)} 250`}
            fill="none"
            stroke="#4d7c0f"
            strokeWidth={6}
            strokeLinecap="round"
          />
        ))}
        <BetelPalm x={680} y={615} h={210} />
        <BetelPalm x={740} y={615} h={245} />
        <BetelPalm x={1360} y={615} h={230} />
      </g>

      {/* Distant Rural Thatched Huts in Horizon Haze */}
      <g opacity={0.78}>
        <rect x={490} y={535} width={115} height={65} fill="#b45309" stroke={OUTLINE} strokeWidth={2.5} />
        <polygon points="478,538 548,492 618,538" fill="#a16207" stroke={OUTLINE} strokeWidth={2.8} />
        <rect x={1195} y={542} width={96} height={58} fill="#92400e" stroke={OUTLINE} strokeWidth={2.5} />
        <polygon points="1184,545 1242,504 1300,545" fill="#854d0e" stroke={OUTLINE} strokeWidth={2.8} />
      </g>

      {/* Soft Horizon Mist Ribbon */}
      <ellipse cx={960 + mistDrift} cy={600} rx={980} ry={42} fill="#fef3c7" opacity={0.45} />

      {/* Distant Dirt Track & Meadow Base (y=600..695) */}
      <rect x={0} y={600} width={1920} height={480} fill="#4d7c0f" />
      <path d="M 880 600 L 990 600 L 1220 695 L 680 695 Z" fill="#92400e" opacity={0.85} />

      {/* Left Jute Field (`পাটক্ষেত`) */}
      <g>
        <path d="M 0 605 L 620 635 L 480 960 L 0 960 Z" fill="#365314" stroke={OUTLINE} strokeWidth={2.5} />
        {[80, 150, 230, 310, 390, 470].map((jx, i) => (
          <g key={i} transform={`translate(${jx}, ${685 + (i % 2) * 18})`}>
            <line x1={0} y1={0} x2={-6} y2={-95} stroke="#65a30d" strokeWidth={4.5} strokeLinecap="round" />
            <ellipse cx={-12} cy={-78} rx={12} ry={5} transform="rotate(-24 -12 -78)" fill="#22c55e" stroke={OUTLINE} strokeWidth={2} />
            <ellipse cx={8} cy={-86} rx={12} ry={5} transform="rotate(24 8 -86)" fill="#16a34a" stroke={OUTLINE} strokeWidth={2} />
            <ellipse cx={-4} cy={-56} rx={11} ry={4.5} transform="rotate(-18 -4 -56)" fill="#16a34a" stroke={OUTLINE} strokeWidth={1.8} />
          </g>
        ))}
      </g>

      {/* Right Mossy Canal Slope & Canal Water (`খালপাড়`) */}
      <g>
        <path d="M 1420 620 L 1920 605 L 1920 1080 L 1540 1080 Z" fill="#3f6212" stroke={OUTLINE} strokeWidth={2.8} />
        <path d="M 1560 660 L 1920 650 L 1920 1080 L 1660 1080 Z" fill="url(#p6-s1-canal)" stroke={OUTLINE} strokeWidth={2.8} />
        <line x1={1640} y1={720} x2={1820} y2={720} stroke="#bef264" strokeWidth={3} opacity={0.45} />
        <line x1={1690} y1={770} x2={1880} y2={770} stroke="#bef264" strokeWidth={2.5} opacity={0.38} />
      </g>

      {/* Foreground Deep Muddy Clay Road (`প্যাক-কাদার রাস্তা`, horizon at y=695) */}
      <path
        d="M 620 635 L 1360 635 L 1600 1080 L 280 1080 Z"
        fill="url(#p6-s1-road)"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Wheel Ruts & Muddy Puddles */}
      <path d="M 740 650 Q 680 790 540 1050" fill="none" stroke="#29160a" strokeWidth={16} opacity={0.55} />
      <path d="M 1220 650 Q 1290 790 1420 1050" fill="none" stroke="#29160a" strokeWidth={16} opacity={0.55} />
      <ellipse cx={690} cy={750} rx={88} ry={22} fill="#854d0e" stroke={OUTLINE} strokeWidth={2.5} opacity={0.8} />
      <ellipse cx={680} cy={748} rx={64} ry={12} fill="#cbd5e1" opacity={0.35} />

      {/* Prominent Sunken Mud Ditch (`x = 920..1240, y = 695..765`) for Habul's Bicycle Fall! */}
      <g>
        <ellipse cx={1080} cy={732} rx={165} ry={38} fill="#451a03" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={1080} cy={735} rx={142} ry={28} fill="#78350f" />
        <ellipse cx={1065} cy={732} rx={96} ry={16} fill="#92400e" opacity={0.75} />
        <path d="M 960 726 Q 1030 718 1110 728" fill="none" stroke="#fde68a" strokeWidth={2.5} opacity={0.4} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. MatobborCourtyardBackdrop — Scenes 2 & 4 (Matobbor's Courtyard & Veranda)
// ---------------------------------------------------------------------------

export interface MatobborCourtyardBackdropProps {
  /** Scene 4 high-noon sun glare & sharper shadows */
  highNoon?: boolean;
  /** Subtle pacing cast shadow on veranda/courtyard floor (Scene 4) */
  showPacingShadow?: boolean;
  /** Shows family portrait, mounted deer antlers & antique gun holster on veranda wall */
  showPortraitAndGun?: boolean;
  /** Shows white lime boundary chalk line & stakes on courtyard ground (Scene 2 Mokhles) */
  showBoundaryChalk?: boolean;
}

export const MatobborCourtyardBackdrop: React.FC<MatobborCourtyardBackdropProps> = ({
  highNoon = false,
  showPacingShadow = false,
  showPortraitAndGun = false,
  showBoundaryChalk = false,
}) => {
  const frame = useCurrentFrame();
  const skyTop = highNoon ? "#0284c7" : "#38bdf8";
  const skyBot = highNoon ? "#e0f2fe" : "#fef3c7";
  const wallBase = highNoon ? "#fef9c3" : "#fde68a";
  const paceShift = Math.sin(frame * 0.12) * 35;

  return (
    <g>
      <defs>
        <linearGradient id="p6-s2-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id="p6-s2-tin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="p6-s2-yard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p6-s2-sky)" />

      {/* Distant Coconut Trees & Bamboo */}
      <BetelPalm x={180} y={585} h={260} opacity={0.8} />
      <BetelPalm x={1760} y={585} h={280} opacity={0.8} />

      {/* Courtyard Compound Wall (wallY = 585) */}
      <rect x={0} y={585} width={1920} height={110} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={0} y={575} width={1920} height={14} fill="#64748b" stroke={OUTLINE} strokeWidth={3} />

      {/* Courtyard Earth Floor (groundY = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="url(#p6-s2-yard)" stroke={OUTLINE} strokeWidth={3} />

      {/* Matobbor's Dochala Tin-Roof House & Baithakkhana Veranda (x = 460..1720) */}
      <g>
        {/* Veranda Back Mud Wall */}
        <rect x={490} y={320} width={1180} height={348} fill={wallBase} stroke={OUTLINE} strokeWidth={4} />
        {/* Wooden Shuttered Windows */}
        {[610, 930].map((wx) => (
          <g key={wx} transform={`translate(${wx}, 380)`}>
            <rect x={0} y={0} width={135} height={130} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
            <rect x={-24} y={0} width={24} height={130} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={135} y={0} width={24} height={130} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
            {[32, 68, 102].map((bx) => (
              <line key={bx} x1={bx} y1={0} x2={bx} y2={130} stroke="#92400e" strokeWidth={5} />
            ))}
          </g>
        ))}

        {/* Ancestral Framed Portrait, Mounted Deer Antlers & Antique Gun Holster on Wall */}
        {showPortraitAndGun && (
          <g>
            <rect x={1190} y={375} width={94} height={115} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={1202} y={387} width={70} height={91} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
            <circle cx={1237} cy={418} r={16} fill="#64748b" />
            <path d="M 1212 468 Q 1237 438 1262 468 Z" fill="#334155" />

            {/* Mounted Deer Antlers (`মৃত হরিণের শিং`) */}
            <g transform="translate(1385, 392)">
              <path d="M -22 -14 L 22 -14 L 16 14 L -16 14 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
              <ellipse cx={0} cy={-2} rx={9} ry={11} fill="#92400e" stroke={OUTLINE} strokeWidth={2.5} />
              {/* Left & Right Branching Antlers (#0f172a outer silhouette + ivory inner fill) */}
              <path
                d="M -5 -10 C -18 -26, -34 -34, -44 -54 M -22 -28 L -18 -46 M -34 -38 L -48 -36"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M -5 -10 C -18 -26, -34 -34, -44 -54 M -22 -28 L -18 -46 M -34 -38 L -48 -36"
                fill="none"
                stroke="#fef3c7"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 5 -10 C 18 -26, 34 -34, 44 -54 M 22 -28 L 18 -46 M 34 -38 L 48 -36"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 5 -10 C 18 -26, 34 -34, 44 -54 M 22 -28 L 18 -46 M 34 -38 L 48 -36"
                fill="none"
                stroke="#fef3c7"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Antique Gun Holster */}
            <g transform="translate(1560, 395) rotate(-18)">
              <rect x={-48} y={-8} width={96} height={12} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
              <path d="M -54 -4 L -84 14 L -70 24 L -44 6 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
            </g>
          </g>
        )}

        {/* Corrugated Tin Dochala Roof + Carved Fascia */}
        <polygon points="420,330 1080,150 1740,330" fill="url(#p6-s2-tin)" stroke={OUTLINE} strokeWidth={4.5} />
        {Array.from({ length: 18 }).map((_, i) => (
          <line
            key={i}
            x1={470 + i * 70}
            y1={325}
            x2={1080 + (i - 9) * 30}
            y2={170 + Math.abs(i - 9) * 14}
            stroke="#334155"
            strokeWidth={2.5}
            opacity={0.45}
          />
        ))}
        <rect x={440} y={322} width={1280} height={22} fill="#0f766e" stroke={OUTLINE} strokeWidth={3.5} />

        {/* Carved Wooden Veranda Pillars */}
        {[520, 840, 1180, 1630].map((px) => (
          <g key={px}>
            <rect x={px - 14} y={344} width={28} height={324} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
            <rect x={px - 20} y={644} width={40} height={24} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
          </g>
        ))}

        {/* Raised Mud-Plinth Veranda (`plinthTopY = 668`, base at `695`) */}
        <rect x={470} y={668} width={1220} height={27} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
        <ellipse cx={1080} cy={698} rx={615} ry={10} fill="rgba(2, 6, 23, 0.25)" />

        {/* Clay Water Pitcher (`মাটির কলসি`) */}
        <g transform="translate(565, 695)">
          <ellipse cx={0} cy={2} rx={26} ry={6} fill="rgba(2, 6, 23, 0.3)" />
          <ellipse cx={0} cy={-26} rx={26} ry={26} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.8} />
          <path d="M -12 -48 L 12 -48 L 16 -58 L -16 -58 Z" fill="#991b1b" stroke={OUTLINE} strokeWidth={3.2} />
        </g>

        {/* Polished Teak Takhtaposh (`x = 1220..1580, seatY = 640`) with Shitalpati Mat */}
        <g>
          <ellipse cx={1400} cy={696} rx={190} ry={10} fill="rgba(2, 6, 23, 0.3)" />
          {/* Carved Legs */}
          {[1240, 1560].map((lx) => (
            <rect key={lx} x={lx - 10} y={648} width={20} height={47} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
          ))}
          {/* Teak Platform */}
          <rect x={1220} y={634} width={360} height={22} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          {/* Woven Shitalpati Mat & Bolster Pillow */}
          <rect x={1232} y={628} width={336} height={10} rx={3} fill="#fde68a" stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={1525} cy={618} rx={34} ry={14} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.2} />
        </g>
      </g>

      {/* Dirty Blue Tarpaulin-Covered Red Government Brick Mountain (`ময়লা নীল ত্রিপল`) */}
      <g transform="translate(250, 695)">
        <ellipse cx={0} cy={3} rx={165} ry={14} fill="rgba(2, 6, 23, 0.34)" />
        {/* Peeking Bottom Red Bricks */}
        <BrickHeapProp x={96} y={0} scale={0.95} />
        {/* Dirty Weathered Blue Tarpaulin Mound */}
        <path
          d="M -160 0 L -120 -138 Q 0 -162 110 -128 L 145 0 Z"
          fill="#1e40af"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Dust / Mud Smudge Patches */}
        <path d="M -112 -22 C -65 -42, -25 -12, -45 0 Z" fill="#78350f" opacity={0.42} />
        <path d="M 28 -118 C 68 -110, 88 -74, 48 -68 C 18 -64, 8 -98, 28 -118 Z" fill="#475569" opacity={0.38} />
        <path d="M -85 -140 L -110 0 M 10 -146 L 0 0 M 85 -132 L 105 0" stroke="#0f172a" strokeWidth={3} opacity={0.45} />
        <path d="M -132 -52 Q 0 -38 128 -48" fill="none" stroke="#ca8a04" strokeWidth={4} strokeDasharray="10 6" />
        {/* Subtle UP Government Stamp */}
        <text x={-30} y={-78} fill="#dbeafe" fontFamily="'Hind Siliguri', sans-serif" fontWeight={700} fontSize={18} opacity={0.55}>
          U.P.
        </text>
      </g>

      {/* Optional Scene 2 White Lime Boundary Chalk Line & Bamboo Stakes (Mokhles) */}
      {showBoundaryChalk && (
        <g>
          <line x1={475} y1={722} x2={1160} y2={722} stroke="#f8fafc" strokeWidth={6} strokeLinecap="round" opacity={0.88} />
          {[475, 820, 1160].map((sx) => (
            <g key={sx} transform={`translate(${sx}, 722)`}>
              <rect x={-4} y={-44} width={8} height={46} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={2.5} />
              <path d="M 4 -38 L 18 -32 L 4 -24 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
            </g>
          ))}
        </g>
      )}

      {/* Optional Scene 4 Pacing Shadow */}
      {showPacingShadow && (
        <ellipse cx={820 + paceShift} cy={712} rx={58} ry={12} fill="rgba(2, 6, 23, 0.24)" />
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. MatobborBaithakCloseupBackdrop — Scene 3 (Conspiratorial Veranda Close-up)
// ---------------------------------------------------------------------------

export const MatobborBaithakCloseupBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const frondSway = Math.sin(frame * 0.05) * 7;

  return (
    <g>
      <defs>
        <linearGradient id="p6-s3-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Warm Mud-Plaster Interior Wall */}
      <rect width={1920} height={1080} fill="url(#p6-s3-wall)" />

      {/* Open Shuttered Window (`x = 1300..1760`) showing Coconut Fronds, Chillies & Lazy Cow */}
      <g>
        <rect x={1300} y={140} width={440} height={360} fill="#bae6fd" stroke={OUTLINE} strokeWidth={5} />
        {/* Distant Courtyard Horizon inside Window */}
        <rect x={1300} y={390} width={440} height={110} fill="#84cc16" />
        {/* Swaying Coconut Fronds */}
        <g transform={`translate(1660, 220) rotate(${frondSway})`}>
          {[-45, -18, 12, 38].map((a, idx) => (
            <path
              key={idx}
              d={`M 0 0 Q ${a * 1.4} -40 ${a * 2.2} 14`}
              fill="none"
              stroke="#15803d"
              strokeWidth={11}
              strokeLinecap="round"
            />
          ))}
        </g>
        {/* Distant Lazy Cow Chewing Cud */}
        <LazyCowProp x={1440} y={448} scale={0.55} chewing={true} tailSwat={true} />
        {/* Red Chillies Drying on Mat */}
        <ellipse cx={1620} cy={468} rx={68} ry={18} fill="#fde68a" stroke={OUTLINE} strokeWidth={2.5} />
        {[-35, -15, 5, 25, 42].map((cx, i) => (
          <ellipse key={i} cx={1620 + cx} cy={466 + (i % 2) * 4} rx={8} ry={3.5} fill="#dc2626" />
        ))}
        {/* Open Wooden Window Shutters */}
        <rect x={1258} y={140} width={42} height={360} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={1740} y={140} width={42} height={360} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Old Bangla Calendar (`বাংলা পঞ্জিকা`) & Ornate Brass Mirror on Mud Wall */}
      <g transform="translate(520, 175)">
        <rect x={0} y={0} width={145} height={195} rx={4} fill="#fef9c3" stroke={OUTLINE} strokeWidth={4} />
        <rect x={0} y={0} width={145} height={54} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.5} />
        <text x={72} y={36} textAnchor="middle" fill="#fef08a" fontFamily="'Hind Siliguri', sans-serif" fontWeight={700} fontSize={24}>
          বাংলা ১৪৩৩
        </text>
        {[85, 118, 152].map((ry) => (
          <line key={ry} x1={18} y1={ry} x2={127} y2={ry} stroke="#475569" strokeWidth={3} strokeDasharray="16 10" />
        ))}
      </g>

      {/* Ornate Brass Mirror (`পিতলের আয়না`) */}
      <g transform="translate(940, 260)">
        <ellipse cx={0} cy={0} rx={66} ry={88} fill="#d97706" stroke={OUTLINE} strokeWidth={4.5} />
        <ellipse cx={0} cy={0} rx={52} ry={74} fill="#e0f2fe" stroke={OUTLINE} strokeWidth={3} />
        <line x1={-28} y1={-40} x2={24} y2={20} stroke="#ffffff" strokeWidth={6} opacity={0.65} strokeLinecap="round" />
      </g>

      {/* Framing Carved Pillars */}
      {[120, 1800].map((px) => (
        <rect key={px} x={px - 24} y={0} width={48} height={700} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
      ))}

      {/* Veranda Floor Horizon (`groundY = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />

      {/* Foreground Takhtaposh Bench (`x = 1120..1620, seatY = 640`) */}
      <g>
        <rect x={1120} y={634} width={500} height={26} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={1135} y={626} width={470} height={11} rx={3} fill="#fde68a" stroke={OUTLINE} strokeWidth={3} />
        <rect x={1148} y={660} width={24} height={36} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={1568} y={660} width={24} height={36} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. RoadConstructionBackdrop — Scene 5: Bustling Midday Construction Zone
// ---------------------------------------------------------------------------

export const RoadConstructionBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p6-s5-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="65%" stopColor="#fed7aa" />
        <stop offset="100%" stopColor="#fef3c7" />
      </linearGradient>
    </defs>

    <rect width={1920} height={1080} fill="url(#p6-s5-sky)" />
    <circle cx={1580} cy={175} r={62} fill="#fde047" opacity={0.85} />

    {/* Tall Palmyra Palm Row (`তালগাছ`) along Horizon */}
    {[160, 290, 440, 1460, 1620, 1780].map((tx, i) => (
      <g key={i} transform={`translate(${tx}, 630)`}>
        <path d="M -8 0 L -4 -235 L 4 -235 L 8 0 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        {[-40, -18, 0, 20, 42].map((ang, j) => (
          <path
            key={j}
            d={`M 0 -235 Q ${ang * 1.1} -272 ${ang * 1.7} -222`}
            fill="none"
            stroke="#15803d"
            strokeWidth={9}
            strokeLinecap="round"
          />
        ))}
      </g>
    ))}

    {/* Green Village Field & Grazing Ducks */}
    <rect x={0} y={625} width={1920} height={455} fill="#65a30d" />
    {[340, 390, 1520].map((dx, i) => (
      <g key={i} transform={`translate(${dx}, 662)`}>
        <ellipse cx={0} cy={0} rx={12} ry={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.2} />
        <circle cx={10} cy={-8} r={5} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
        <polygon points="15,-8 21,-6 15,-4" fill="#f59e0b" />
      </g>
    ))}

    {/* Graded Earth + Half-Paved Red Brick Road (`groundY = 695`) */}
    <path d="M 480 630 L 1440 630 L 1820 1080 L 100 1080 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M 560 660 L 1360 660 L 1540 1080 L 380 1080 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={3.5} opacity={0.9} />

    {/* Brick Course Lines */}
    {[710, 750, 800, 860].map((ry) => (
      <line key={ry} x1={460} y1={ry} x2={1460} y2={ry} stroke="#7f1d1d" strokeWidth={3} opacity={0.55} />
    ))}

    {/* Surki, Sand & Brick Heaps */}
    <path d="M 80 695 L 220 585 L 360 695 Z" fill="#eab308" stroke={OUTLINE} strokeWidth={3.5} />
    <BrickHeapProp x={1660} y={695} scale={1.15} />

    {/* Red Boundary Flags (`লাল নিশান`) */}
    <RedFlagProp x={460} y={695} scale={0.95} />
    <RedFlagProp x={1440} y={695} scale={0.95} />
  </g>
);

// ---------------------------------------------------------------------------
// 5. SunsetBrickRoadBackdrop — Scene 6: Golden Sunset Herringbone Brick Road
// ---------------------------------------------------------------------------

export const SunsetBrickRoadBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p6-s6-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4c1d95" />
        <stop offset="38%" stopColor="#db2777" />
        <stop offset="72%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#fde047" />
      </linearGradient>
      <linearGradient id="p6-s6-beel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fb923c" />
        <stop offset="100%" stopColor="#7c2d12" />
      </linearGradient>
    </defs>

    <rect width={1920} height={1080} fill="url(#p6-s6-sky)" />

    {/* Glowing Crimson Sunset Sun */}
    <circle cx={1420} cy={470} r={96} fill="#fde047" opacity={0.35} />
    <circle cx={1420} cy={470} r={64} fill="#ef4444" opacity={0.9} />

    {/* Wide `বিল` Beel Marshland Reflecting Sunset on Right */}
    <rect x={0} y={605} width={1920} height={475} fill="#15803d" />
    <path d="M 1180 605 L 1920 605 L 1920 1080 L 1460 1080 Z" fill="url(#p6-s6-beel)" opacity={0.88} />
    {/* Sun Reflection Shimmer */}
    {[630, 655, 682, 712].map((ry, i) => (
      <line
        key={ry}
        x1={1370 - i * 12}
        y1={ry}
        x2={1470 + i * 14}
        y2={ry}
        stroke="#fef08a"
        strokeWidth={4}
        opacity={0.75 - i * 0.12}
      />
    ))}

    {/* Gleaming Herringbone Red-Brick Road (`x = 560..1560`, `groundY = 695`) */}
    <path d="M 880 605 L 1140 605 L 1580 1080 L 480 1080 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={4} />
    {/* Green Durba Grass Verges */}
    <path d="M 850 605 L 880 605 L 480 1080 L 380 1080 Z" fill="#16a34a" stroke={OUTLINE} strokeWidth={3} />
    <path d="M 1140 605 L 1170 605 L 1660 1080 L 1580 1080 Z" fill="#16a34a" stroke={OUTLINE} strokeWidth={3} />

    {/* Crisp Brick Herringbone Perspective Courses */}
    {[640, 685, 735, 795, 865, 950].map((ry) => (
      <line key={ry} x1={520} y1={ry} x2={1520} y2={ry} stroke="#7f1d1d" strokeWidth={2.8} opacity={0.62} />
    ))}
    <line x1={1010} y1={605} x2={1010} y2={1080} stroke="#fca5a5" strokeWidth={2} opacity={0.28} />

    {/* Grand Banyan Tree (`বটগাছ`) Shading Left Verge (`x = 120..520`) */}
    <g transform="translate(215, 695)">
      <ellipse cx={10} cy={4} rx={125} ry={16} fill="rgba(2, 6, 23, 0.34)" />
      {/* Gnarled Trunk & Aerial Roots (`ঝুরি`) */}
      <path d="M -42 0 C -36 -110, -28 -220, -48 -320 L 42 -320 C 26 -220, 34 -110, 48 0 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
      {[-88, -56, 74, 118, 165].map((rx, idx) => (
        <path
          key={idx}
          d={`M ${rx} -310 Q ${rx + (idx % 2 === 0 ? 8 : -8)} -160 ${rx} -40`}
          fill="none"
          stroke="#92400e"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      ))}
      {/* Layered Leaf Canopy */}
      <ellipse cx={20} cy={-380} rx={270} ry={125} fill="#14532d" stroke={OUTLINE} strokeWidth={4.5} />
      <ellipse cx={-95} cy={-350} rx={155} ry={88} fill="#15803d" stroke={OUTLINE} strokeWidth={3.8} />
      <ellipse cx={135} cy={-345} rx={170} ry={92} fill="#166534" stroke={OUTLINE} strokeWidth={3.8} />
      <ellipse cx={25} cy={-430} rx={175} ry={86} fill="#22c55e" opacity={0.32} />
    </g>
  </g>
);

// ---------------------------------------------------------------------------
// 6. TeaStallBackdrop — Scene 6: Union Parishad Junction Tea Stall (`চায়ের দোকান`)
// ---------------------------------------------------------------------------

export const TeaStallBackdrop: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <g>
      <defs>
        <linearGradient id="p6-s6tea-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="58%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="p6-s6tea-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {/* Warm Golden Afternoon Sky */}
      <rect width={1920} height={1080} fill="url(#p6-s6tea-sky)" />
      <circle cx={1620} cy={220} r={74} fill="#fef08a" opacity={0.65} />

      {/* Distant Village Trees & Junction Horizon */}
      <BetelPalm x={140} y={620} h={240} opacity={0.85} />
      <BetelPalm x={1760} y={620} h={255} opacity={0.85} />
      <ellipse cx={1520} cy={595} rx={210} ry={85} fill="#15803d" stroke={OUTLINE} strokeWidth={3.5} opacity={0.85} />

      {/* Earth Ground Horizon (`groundY = 695`) */}
      <rect x={0} y={620} width={1920} height={75} fill="#65a30d" />
      <rect x={0} y={695} width={1920} height={385} fill="url(#p6-s6tea-ground)" stroke={OUTLINE} strokeWidth={3.5} />

      {/* Rural Bamboo-and-Tin Tea Stall (`x = 240..1080`) */}
      <g>
        {/* Woven Bamboo Back Wall (`দরমা বেড়া`) */}
        <rect x={280} y={300} width={760} height={395} fill="#d97706" stroke={OUTLINE} strokeWidth={4} />
        {/* Woven Bamboo Grid Lines */}
        {[350, 410, 470, 530, 590].map((wy) => (
          <line key={wy} x1={280} y1={wy} x2={1040} y2={wy} stroke="#92400e" strokeWidth={2.5} opacity={0.55} />
        ))}
        {[380, 480, 580, 680, 780, 880, 980].map((wx) => (
          <line key={wx} x1={wx} y1={300} x2={wx} y2={695} stroke="#92400e" strokeWidth={2.5} opacity={0.45} />
        ))}

        {/* Printed Election Poster on Back Bamboo Wall (`"মেম্বার পদপ্রার্থী তমিজ শিকদার"`) */}
        <g transform="translate(430, 400) scale(0.9)">
          <rect x={-110} y={-92} width={220} height={184} rx={4} fill="#fef9c3" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-110} y={-92} width={220} height={38} fill="#dc2626" stroke={OUTLINE} strokeWidth={3} />
          <text
            x={0}
            y={-66}
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="'Hind Siliguri', sans-serif"
            fontWeight={700}
            fontSize={20}
          >
            মেম্বার পদপ্রার্থী
          </text>
          {/* Stylized Candidate Portrait + Election Symbol */}
          <rect x={-88} y={-42} width={78} height={86} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.4} />
          <circle cx={-49} cy={-14} r={16} fill="#334155" />
          <path d="M -76 34 Q -49 6 -22 34 Z" fill="#0f172a" />
          {/* Election Symbol (Ceiling Fan / Star Badge) */}
          <circle cx={46} cy={0} r={30} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.6} />
          <path d="M 46 -20 L 52 -4 L 68 -4 L 55 6 L 60 22 L 46 12 L 32 22 L 37 6 L 24 -4 L 40 -4 Z" fill="#0f766e" stroke={OUTLINE} strokeWidth={2} />
          <text
            x={0}
            y={74}
            textAnchor="middle"
            fill="#0f172a"
            fontFamily="'Hind Siliguri', sans-serif"
            fontWeight={700}
            fontSize={23}
          >
            তমিজ শিকদার
          </text>
        </g>

        {/* Bamboo Vertical Support Posts */}
        {[270, 640, 1050].map((bx) => (
          <rect key={bx} x={bx - 11} y={285} width={22} height={410} rx={3} fill="#a16207" stroke={OUTLINE} strokeWidth={3.8} />
        ))}

        {/* Slanted Corrugated Tin Roof */}
        <polygon points="210,305 260,235 1110,255 1090,315" fill="#64748b" stroke={OUTLINE} strokeWidth={4.2} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={270 + i * 72} y1={242} x2={250 + i * 72} y2={308} stroke="#334155" strokeWidth={2.5} opacity={0.5} />
        ))}

        {/* Wooden Serving Counter (`x = 340..840, topY = 565, baseY = 695`) */}
        <rect x={340} y={565} width={500} height={130} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <rect x={328} y={558} width={524} height={16} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={3.8} />

        {/* Glass Jars of Biscuits & Chanachur on Counter */}
        {[
          { jx: 560, fill: "#fbbf24" },
          { jx: 622, fill: "#ef4444" },
          { jx: 684, fill: "#f59e0b" },
        ].map((jar, idx) => (
          <g key={idx} transform={`translate(${jar.jx}, 558)`}>
            <rect x={-18} y={-48} width={36} height={48} rx={6} fill="#e0f2fe" stroke={OUTLINE} strokeWidth={3} />
            <rect x={-14} y={-34} width={28} height={30} rx={3} fill={jar.fill} opacity={0.85} />
            <rect x={-15} y={-55} width={30} height={8} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        ))}

        {/* Kerosene Stove + Steaming Aluminum Tea Kettle (`কেটলি`) */}
        <g transform="translate(430, 558)">
          {/* Stove Body & Blue Flame */}
          <rect x={-26} y={-34} width={52} height={34} rx={4} fill="#334155" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={0} cy={-38} rx={18} ry={6} fill="#38bdf8" opacity={0.85} />
          {/* Aluminum Kettle */}
          <path d="M -24 -42 C -28 -74, 28 -74, 24 -42 Z" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.5} />
          <path d="M 22 -52 L 42 -66 L 44 -58 L 24 -44 Z" fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
          <path d="M -18 -64 C -18 -90, 18 -90, 18 -64" fill="none" stroke={OUTLINE} strokeWidth={4} />
          {/* Rising Steam Wisps */}
          {[0, 1, 2].map((i) => {
            const cyc = ((frame + i * 16) % 48) / 48;
            const sy = -74 - cyc * 48;
            const sx = 42 + Math.sin(cyc * Math.PI * 2 + i) * 6;
            return (
              <path
                key={i}
                d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 6).toFixed(1)} ${(sy - 10).toFixed(1)} ${sx.toFixed(1)} ${(sy - 20).toFixed(1)}`}
                fill="none"
                stroke="#f8fafc"
                strokeWidth={2.8}
                strokeLinecap="round"
                opacity={(Math.sin(cyc * Math.PI) * 0.72).toFixed(2)}
              />
            );
          })}
        </g>
      </g>

      {/* Wooden Customer Bench on Right (`x = 1120..1580, seatY = 640`) */}
      <g>
        <ellipse cx={1350} cy={697} rx={240} ry={11} fill="rgba(2, 6, 23, 0.3)" />
        {[1155, 1545].map((lx) => (
          <rect key={lx} x={lx - 10} y={648} width={20} height={48} rx={2} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
        ))}
        <rect x={1120} y={636} width={460} height={18} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <line x1={1130} y1={643} x2={1570} y2={643} stroke="#78350f" strokeWidth={2.5} />
      </g>
    </g>
  );
};
