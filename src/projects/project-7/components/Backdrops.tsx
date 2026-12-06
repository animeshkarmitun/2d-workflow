import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";

export const PROJECT7_COORDINATES = {
  groundY: 695,
  verandaPlinthTopY: 668,
  wheelPos: { x: 470, y: 695 },
  machaPos: { x: 745, y: 695, shelfSurfaceY: 539 },
  puddlePos: { x: 965, y: 714 },
  kilnPos: { x: 1310, y: 695 },
  strawPos: { x: 1366, y: 695 },
  brokenFencePos: { x: 1700, y: 695 },
  courtyardCenter: { x: 960, y: 695 },
  workshopWheelPos: { x: 720, y: 695 },
  workshopTroughPos: { x: 1540, y: 695 },
  pedestalPos: { x: 960, y: 695 },
} as const;

export interface AmbientSceneConfig {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  /** False when the scene uses bespoke sunbeams + DustMotes instead of AmbientSceneLayer */
  enableAmbient?: boolean;
  lampPos?: { x: number; y: number };
  steamPos?: { x: number; y: number };
  fanPos?: { x: number; y: number };
}

export type SceneAmbientKey =
  | "Scene1_CourtyardDawn"
  | "Scene2_CourtyardMorning"
  | "Scene3_CourtyardLateMorning"
  | "Scene4_CourtyardNoon"
  | "Scene5_CourtyardSoftNoon"
  | "Scene6_WorkshopInterior"
  | "Scene7_BoishakhiMela";

export const SCENE_AMBIENT_MAP: Record<SceneAmbientKey, AmbientSceneConfig> = {
  Scene1_CourtyardDawn: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 605,
    groundY: 695,
  },
  Scene2_CourtyardMorning: {
    setting: "village-morning",
    mood: "calm",
    wallY: 605,
    groundY: 695,
  },
  Scene3_CourtyardLateMorning: {
    setting: "village-morning",
    mood: "sad",
    wallY: 605,
    groundY: 695,
  },
  Scene4_CourtyardNoon: {
    setting: "mansion-day",
    mood: "tense",
    wallY: 605,
    groundY: 695,
  },
  Scene5_CourtyardSoftNoon: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 605,
    groundY: 695,
  },
  // Rustic mud pottery workshop uses WorkshopInteriorBackdrop sunbeams + DustMotes
  // rather than an electric ceiling fan (`enableAmbient: false`; positions kept offscreen
  // as a fallback when spread directly into AmbientSceneLayer).
  Scene6_WorkshopInterior: {
    setting: "interior-modest",
    mood: "hopeful",
    wallY: 580,
    groundY: 695,
    enableAmbient: false,
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
  },
  Scene7_BoishakhiMela: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 590,
    groundY: 695,
  },
};

export type CourtyardTimeOfDay =
  | "dawn"
  | "morning"
  | "lateMorning"
  | "noon"
  | "softNoon";

export interface PotterCourtyardBackdropProps {
  timeOfDay?: CourtyardTimeOfDay;
  /** Broken bamboo fence on right edge revealing jackfruit leaves (default true) */
  brokenFence?: boolean;
  /** Rows of drying clay pots & nakshi plates along the courtyard edge (default true) */
  showDryingPots?: boolean;
}

const COURTYARD_PALETTES: Record<
  CourtyardTimeOfDay,
  {
    skyTop: string;
    skyMid: string;
    skyBot: string;
    sunX: number;
    sunY: number;
    sunColor: string;
    mistOpacity: number;
    wallFill: string;
    earthTop: string;
    earthBot: string;
    grassFill: string;
  }
> = {
  dawn: {
    skyTop: "#64748b",
    skyMid: "#fda4af",
    skyBot: "#fef3c7",
    sunX: 1380,
    sunY: 360,
    sunColor: "#fef08a",
    mistOpacity: 0.42,
    wallFill: "#e7d3b0",
    earthTop: "#c28848",
    earthBot: "#8b5a2b",
    grassFill: "#3f6212",
  },
  morning: {
    skyTop: "#0284c7",
    skyMid: "#7dd3fc",
    skyBot: "#fef3c7",
    sunX: 1460,
    sunY: 220,
    sunColor: "#fef08a",
    mistOpacity: 0.14,
    wallFill: "#fde68a",
    earthTop: "#d99b52",
    earthBot: "#92400e",
    grassFill: "#4d7c0f",
  },
  lateMorning: {
    skyTop: "#0369a1",
    skyMid: "#bae6fd",
    skyBot: "#fde68a",
    sunX: 1220,
    sunY: 165,
    sunColor: "#fde047",
    mistOpacity: 0.08,
    wallFill: "#f5d08a",
    earthTop: "#d49449",
    earthBot: "#854d0e",
    grassFill: "#4d7c0f",
  },
  noon: {
    skyTop: "#0284c7",
    skyMid: "#e0f2fe",
    skyBot: "#fef9c3",
    sunX: 960,
    sunY: 115,
    sunColor: "#fef08a",
    mistOpacity: 0.04,
    wallFill: "#fef3c7",
    earthTop: "#e0a960",
    earthBot: "#92400e",
    grassFill: "#65a30d",
  },
  softNoon: {
    skyTop: "#0ea5e9",
    skyMid: "#fed7aa",
    skyBot: "#fef3c7",
    sunX: 1320,
    sunY: 210,
    sunColor: "#fde68a",
    mistOpacity: 0.12,
    wallFill: "#fde68a",
    earthTop: "#d99b52",
    earthBot: "#78350f",
    grassFill: "#4d7c0f",
  },
};

/**
 * 1. PotterCourtyardBackdrop — Consistent rural pottery courtyard across Scenes 1-5
 * (`groundY = 695`), featuring Moti's thatched mud hut & veranda, broken bamboo fence
 * with jackfruit leaves, neem & palm trees, and drying terracotta pots.
 */
export const PotterCourtyardBackdrop: React.FC<PotterCourtyardBackdropProps> = ({
  timeOfDay = "morning",
  brokenFence = true,
  showDryingPots = true,
}) => {
  const frame = useCurrentFrame();
  const pal = COURTYARD_PALETTES[timeOfDay];
  const mistShift = Math.sin(frame * 0.022) * 20;

  return (
    <g>
      <defs>
        <linearGradient id={`p7-cy-sky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="55%" stopColor={pal.skyMid} />
          <stop offset="100%" stopColor={pal.skyBot} />
        </linearGradient>
        <linearGradient id={`p7-cy-earth-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.earthTop} />
          <stop offset="100%" stopColor={pal.earthBot} />
        </linearGradient>
      </defs>

      {/* Sky & Sun */}
      <rect width={1920} height={1080} fill={`url(#p7-cy-sky-${timeOfDay})`} />
      <circle cx={pal.sunX} cy={pal.sunY} r={105} fill={pal.sunColor} opacity={0.32} />
      <circle cx={pal.sunX} cy={pal.sunY} r={54} fill={pal.sunColor} opacity={0.82} />

      {/* Distant Village Horizon Foliage & Betel-Nut Palms (0.35 detail density) */}
      <g opacity={0.68}>
        {[820, 880, 1210, 1810].map((px, i) => (
          <g key={px} transform={`translate(${px}, 605)`}>
            <path
              d={`M -4 0 Q 2 -110 -2 ${-200 - (i % 2) * 35}`}
              fill="none"
              stroke="#365314"
              strokeWidth={7}
              strokeLinecap="round"
            />
            {[-34, -12, 12, 34].map((ang, j) => (
              <path
                key={j}
                d={`M -2 ${-200 - (i % 2) * 35} Q ${ang * 0.9} ${-224 - (i % 2) * 35} ${ang * 1.4} ${-192 - (i % 2) * 35}`}
                fill="none"
                stroke="#15803d"
                strokeWidth={5.5}
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}

        {/* Distant Village Hut Silhouette */}
        <rect x={990} y={538} width={110} height={67} fill="#a16207" stroke={OUTLINE} strokeWidth={2.5} />
        <polygon points="976,540 1045,496 1114,540" fill="#854d0e" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Tall Village Neem Tree (`নিমগাছ`) behind Right Courtyard */}
      <g transform="translate(1520, 610)">
        <path
          d="M -22 0 C -18 -95, -14 -175, -24 -245 L 24 -245 C 14 -175, 18 -95, 22 0 Z"
          fill="#57361a"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <ellipse cx={0} cy={-295} rx={170} ry={95} fill="#14532d" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={-75} cy={-265} rx={105} ry={66} fill="#15803d" stroke={OUTLINE} strokeWidth={3.2} />
        <ellipse cx={80} cy={-270} rx={110} ry={68} fill="#166534" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Dawn Mist Layer */}
      {pal.mistOpacity > 0.1 && (
        <ellipse
          cx={960 + mistShift}
          cy={600}
          rx={1020}
          ry={46}
          fill="#fef3c7"
          opacity={pal.mistOpacity}
        />
      )}

      {/* Midground Green Verge (y = 605..695) */}
      <rect x={0} y={605} width={1920} height={90} fill={pal.grassFill} stroke={OUTLINE} strokeWidth={2.5} />

      {/* Courtyard Packed Earthen Floor (groundY = 695) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill={`url(#p7-cy-earth-${timeOfDay})`}
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Subtle Courtyard Ground Texture Lines */}
      <g stroke="#78350f" strokeWidth={2.2} opacity={0.28}>
        <path d="M 180 740 Q 420 732 680 745" fill="none" />
        <path d="M 860 765 Q 1120 755 1420 770" fill="none" />
      </g>

      {/* Moti's Thatched-Roof Mud Hut (`খড়ের ছাউনি দেওয়া মাটির ঘর`) & Veranda (Left x=40..700) */}
      <g>
        {/* Main Mud Wall */}
        <rect x={60} y={310} width={610} height={358} fill={pal.wallFill} stroke={OUTLINE} strokeWidth={4.2} />
        {/* Mud Plaster Base Skirting */}
        <rect x={60} y={610} width={610} height={58} fill="#b45309" opacity={0.35} />

        {/* Bamboo Lattice Window (`বাঁশের জাফরি জানালা`) */}
        <g transform="translate(185, 390)">
          <rect x={0} y={0} width={125} height={115} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
          {[25, 50, 75, 100].map((wx) => (
            <line key={wx} x1={wx} y1={0} x2={wx} y2={115} stroke="#ca8a04" strokeWidth={5} />
          ))}
          {[38, 76].map((wy) => (
            <line key={wy} x1={0} y1={wy} x2={125} y2={wy} stroke="#a16207" strokeWidth={4.5} />
          ))}
        </g>

        {/* Wooden Hut Doorway */}
        <g transform="translate(420, 385)">
          <rect x={0} y={0} width={135} height={283} fill="#451a03" stroke={OUTLINE} strokeWidth={4.2} />
          <rect x={12} y={12} width={111} height={268} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
          <line x1={67} y1={12} x2={67} y2={280} stroke={OUTLINE} strokeWidth={3} />
          <circle cx={56} cy={145} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
        </g>

        {/* Thick Golden-Brown Thatched Roof (`খড়ের ছাউনি`) */}
        <path
          d="M 10 330 L 365 135 L 720 330 C 660 342, 70 342, 10 330 Z"
          fill="#ca8a04"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Thatch Straw Rib Lines */}
        {[120, 210, 300, 390, 480, 570].map((rx, idx) => (
          <line
            key={rx}
            x1={rx}
            y1={328}
            x2={365 + (idx - 2.5) * 42}
            y2={155 + Math.abs(idx - 2.5) * 28}
            stroke="#854d0e"
            strokeWidth={3}
            opacity={0.55}
          />
        ))}
        {/* Roof Ridge Cap */}
        <path d="M 335 142 Q 365 128 395 142" fill="none" stroke="#78350f" strokeWidth={8} strokeLinecap="round" />

        {/* Veranda Wooden Pillars */}
        {[95, 365, 645].map((px) => (
          <g key={px}>
            <rect x={px - 12} y={332} width={24} height={336} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
            <rect x={px - 17} y={644} width={34} height={24} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
          </g>
        ))}

        {/* Raised Mud-Plinth Veranda (`দাওয়া`, top y=668, base y=695) */}
        <rect x={45} y={668} width={645} height={27} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
        <ellipse cx={368} cy={698} rx={325} ry={9} fill="rgba(2, 6, 23, 0.24)" />
      </g>

      {/* Rows of Drying Clay Pots & Nakshi Plates (`শুকানো হাঁড়ি-পাতিল`) */}
      {showDryingPots && (
        <g>
          {/* Woven Drying Mat along Courtyard Mid-Back (x = 960..1240, y = 682) */}
          <ellipse cx={1110} cy={684} rx={138} ry={16} fill="#eab308" stroke={OUTLINE} strokeWidth={3} />
          <line x1={985} y1={684} x2={1235} y2={684} stroke="#a16207" strokeWidth={2} strokeDasharray="8 6" />
          {[1015, 1075, 1135, 1195].map((px, i) => (
            <g key={px} transform={`translate(${px}, 682)`}>
              {i % 2 === 0 ? (
                <>
                  <ellipse cx={0} cy={-16} rx={18} ry={17} fill="#b45309" stroke={OUTLINE} strokeWidth={3.2} />
                  <ellipse cx={0} cy={-32} rx={10} ry={3.5} fill="#7c2d12" stroke={OUTLINE} strokeWidth={2.5} />
                </>
              ) : (
                <>
                  <path d="M -18 -20 L 18 -20 L 12 0 L -12 0 Z" fill="#c2410c" stroke={OUTLINE} strokeWidth={3.2} />
                  <ellipse cx={0} cy={-20} rx={18} ry={4.5} fill="#9a3412" stroke={OUTLINE} strokeWidth={2.5} />
                </>
              )}
            </g>
          ))}
        </g>
      )}

      {/* Broken Bamboo Fence (`ভাঙা বেড়া`) & Jackfruit Leaves (`কাঁঠাল পাতা`) on Far Right */}
      {brokenFence && (
        <g>
          {/* Lush Broad Jackfruit Foliage peeking behind/through the broken fence */}
          <g transform="translate(1785, 595)">
            {[
              { x: -70, y: -35, r: -28 },
              { x: -35, y: -55, r: -10 },
              { x: 10, y: -50, r: 15 },
              { x: 50, y: -32, r: 34 },
              { x: -15, y: -22, r: 6 },
            ].map((lf, idx) => (
              <g key={idx} transform={`translate(${lf.x}, ${lf.y}) rotate(${lf.r})`}>
                <ellipse cx={0} cy={0} rx={26} ry={13} fill="#15803d" stroke={OUTLINE} strokeWidth={2.8} />
                <line x1={-20} y1={0} x2={20} y2={0} stroke="#86efac" strokeWidth={1.6} opacity={0.55} />
              </g>
            ))}
          </g>

          {/* Left Intact Section of Bamboo Fence (`x = 1480..1640`) */}
          <g>
            {[1495, 1545, 1595, 1635].map((fx) => (
              <rect
                key={fx}
                x={fx - 6}
                y={585}
                width={12}
                height={110}
                rx={2}
                fill="#ca8a04"
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
            ))}
            <line x1={1485} y1={615} x2={1642} y2={615} stroke={OUTLINE} strokeWidth={8} />
            <line x1={1485} y1={615} x2={1642} y2={615} stroke="#a16207" strokeWidth={4} />
            <line x1={1485} y1={660} x2={1642} y2={660} stroke={OUTLINE} strokeWidth={8} />
            <line x1={1485} y1={660} x2={1642} y2={660} stroke="#a16207" strokeWidth={4} />
          </g>

          {/* Broken Slanted Bamboo Slats creating Goat Entry Gap (`x = 1645..1790`) */}
          <g transform="translate(1670, 695) rotate(-32)">
            <rect x={-5} y={-82} width={10} height={82} rx={2} fill="#a16207" stroke={OUTLINE} strokeWidth={3} />
          </g>
          <g transform="translate(1780, 695) rotate(24)">
            <rect x={-5} y={-88} width={10} height={88} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3} />
          </g>

          {/* Right Fence End Post (`x = 1820..1910`) */}
          {[1835, 1885].map((fx) => (
            <rect
              key={fx}
              x={fx - 6}
              y={585}
              width={12}
              height={110}
              rx={2}
              fill="#ca8a04"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
          ))}
          <line x1={1822} y1={615} x2={1920} y2={615} stroke={OUTLINE} strokeWidth={8} />
          <line x1={1822} y1={615} x2={1920} y2={615} stroke="#a16207" strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

/**
 * 2. WorkshopInteriorBackdrop — Scene 6 (`কারখানার ভেতর`)
 * Sunlit pottery workshop interior with diagonal golden sunbeams slicing through
 * bamboo lattice window, shelves of bisque/glazed pots, clay mixing trough, and mud floor (`y = 695`).
 */
export const WorkshopInteriorBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p7-ws-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#92400e" />
        <stop offset="65%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id="p7-ws-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a16207" />
        <stop offset="100%" stopColor="#57361a" />
      </linearGradient>
      <linearGradient id="p7-ws-beam" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0.02" />
      </linearGradient>
    </defs>

    {/* Warm Mud-Plaster Interior Wall */}
    <rect width={1920} height={1080} fill="url(#p7-ws-wall)" />

    {/* Overhead Bamboo Rafters & Posts */}
    <rect x={0} y={0} width={1920} height={68} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
    {[160, 620, 1080, 1740].map((px) => (
      <rect key={px} x={px - 18} y={68} width={36} height={627} fill="#57361a" stroke={OUTLINE} strokeWidth={4} />
    ))}

    {/* Bamboo Lattice Window (`x = 1140..1580`) */}
    <g transform="translate(1140, 165)">
      <rect x={0} y={0} width={440} height={310} fill="#bae6fd" stroke={OUTLINE} strokeWidth={5} />
      <rect x={0} y={220} width={440} height={90} fill="#65a30d" />
      {/* Distant Palm Outside */}
      <line x1={320} y1={240} x2={315} y2={95} stroke="#365314" strokeWidth={8} />
      <path d="M 315 95 Q 270 72 245 110 M 315 95 Q 355 72 385 108" fill="none" stroke="#15803d" strokeWidth={7} strokeLinecap="round" />
      {/* Bamboo Lattice Bars */}
      {[88, 176, 264, 352].map((bx) => (
        <line key={bx} x1={bx} y1={0} x2={bx} y2={310} stroke="#ca8a04" strokeWidth={8} />
      ))}
      {[104, 208].map((by) => (
        <line key={by} x1={0} y1={by} x2={440} y2={by} stroke="#a16207" strokeWidth={7} />
      ))}
    </g>

    {/* Wooden Wall Shelves Stocked with Bisque & Glazed Pots (Left Wall x = 220..920) */}
    {[240, 410].map((sy, rowIdx) => (
      <g key={sy}>
        <rect x={220} y={sy} width={700} height={18} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        {[280, 390, 510, 640, 770, 860].map((px, i) => (
          <g key={px} transform={`translate(${px}, ${sy})`}>
            {(i + rowIdx) % 2 === 0 ? (
              <>
                <ellipse cx={0} cy={-24} rx={22} ry={24} fill="#c2410c" stroke={OUTLINE} strokeWidth={3.5} />
                <ellipse cx={0} cy={-48} rx={12} ry={4} fill="#9a3412" stroke={OUTLINE} strokeWidth={2.8} />
              </>
            ) : (
              <>
                <path d="M -18 0 L -22 -42 L -10 -56 L 10 -56 L 22 -42 L 18 0 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.5} />
                <ellipse cx={0} cy={-56} rx={11} ry={3.5} fill="#7c2d12" stroke={OUTLINE} strokeWidth={2.5} />
              </>
            )}
          </g>
        ))}
      </g>
    ))}

    {/* Packed Earthen Workshop Floor (`groundY = 695`) */}
    <rect x={0} y={695} width={1920} height={385} fill="url(#p7-ws-floor)" stroke={OUTLINE} strokeWidth={3.8} />

    {/* Clay Mixing Trough (`মাটি ছানার গামলা` at `x = 1540, y = 695`) */}
    <g transform="translate(1540, 695)">
      <ellipse cx={0} cy={3} rx={118} ry={14} fill="rgba(2, 6, 23, 0.3)" />
      <path d="M -105 -52 L 105 -52 L 82 0 L -82 0 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
      <ellipse cx={0} cy={-52} rx={105} ry={16} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      <ellipse cx={0} cy={-50} rx={86} ry={11} fill="#57361a" />
      <path d="M -45 -52 Q 0 -64 42 -50" fill="none" stroke="#b45309" strokeWidth={5} strokeLinecap="round" />
    </g>

    {/* Golden Sunbeams Slicing Diagonally Through Lattice Window (`0px` stroke!) */}
    <polygon points="1160,175 1560,175 1280,820 560,820" fill="url(#p7-ws-beam)" />
    <polygon points="1220,175 1420,175 960,820 680,820" fill="url(#p7-ws-beam)" />
  </g>
);

/**
 * 3. BoishakhiMelaBackdrop — Scene 7 (`বৈশাখী মেলার প্রাঙ্গণ ও স্টল — পড়ন্ত বিকেল`)
 * Vibrant crimson late-afternoon fairground with animated Ferris wheel (`নাগরদোলা`),
 * swaying colorful paper buntings (`রঙিন কাগজের ঝালর`), floating balloons, festive stalls,
 * and Moti's decorated pottery stall (`groundY = 695`).
 */
export const BoishakhiMelaBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const ferrisAngle = frame * 0.45;
  const buntingSway = Math.sin(frame * 0.08) * 5;

  const pennantColors = ["#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#ec4899", "#f97316"];

  return (
    <g>
      <defs>
        <linearGradient id="p7-mela-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="42%" stopColor="#ea580c" />
          <stop offset="78%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="p7-mela-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {/* Crimson Sunset Sky & Glowing Sun */}
      <rect width={1920} height={1080} fill="url(#p7-mela-sky)" />
      <circle cx={1540} cy={390} r={115} fill="#fef08a" opacity={0.28} />
      <circle cx={1540} cy={390} r={66} fill="#ef4444" opacity={0.85} />

      {/* Distant Animated Ferris Wheel (`নাগরদোলা` at x = 1540, y = 590) */}
      <g transform="translate(1540, 420)" opacity={0.86}>
        {/* Support A-Frame */}
        <line x1={0} y1={0} x2={-95} y2={200} stroke="#451a03" strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={0} x2={95} y2={200} stroke="#451a03" strokeWidth={10} strokeLinecap="round" />

        {/* Spinning Rim & Gondolas */}
        <g transform={`rotate(${ferrisAngle})`}>
          <circle cx={0} cy={0} r={148} fill="none" stroke={OUTLINE} strokeWidth={8} />
          <circle cx={0} cy={0} r={148} fill="none" stroke="#fbbf24" strokeWidth={4} />
          {[0, 45, 90, 135].map((deg) => (
            <line
              key={deg}
              x1={-148}
              y1={0}
              x2={148}
              y2={0}
              stroke="#78350f"
              strokeWidth={4}
              transform={`rotate(${deg})`}
            />
          ))}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const gx = Math.cos(rad) * 148;
            const gy = Math.sin(rad) * 148;
            return (
              <g key={deg} transform={`translate(${gx}, ${gy}) rotate(${-ferrisAngle})`}>
                <line x1={0} y1={0} x2={0} y2={14} stroke={OUTLINE} strokeWidth={2.5} />
                <rect
                  x={-11}
                  y={14}
                  width={22}
                  height={16}
                  rx={4}
                  fill={pennantColors[idx % pennantColors.length]}
                  stroke={OUTLINE}
                  strokeWidth={2.5}
                />
              </g>
            );
          })}
        </g>
        <circle cx={0} cy={0} r={12} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Distant Festive Village Fair Stalls & Trees (`y = 590` horizon) */}
      <g opacity={0.78}>
        <rect x={0} y={590} width={1920} height={105} fill="#3f6212" />
        {/* Left Toy/Bangle Stall */}
        <rect x={90} y={470} width={220} height={140} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3} />
        <polygon points="72,472 200,420 328,472" fill="#dc2626" stroke={OUTLINE} strokeWidth={3.2} />
        {/* Right Sweet/Jalebi Stall */}
        <rect x={1600} y={480} width={230} height={130} fill="#fed7aa" stroke={OUTLINE} strokeWidth={3} />
        <polygon points="1582,482 1715,432 1848,482" fill="#0284c7" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Gently Bobbing Floating Balloons */}
      {[
        { x: 240, y: 240, c: "#ef4444" },
        { x: 278, y: 272, c: "#fbbf24" },
        { x: 1680, y: 225, c: "#38bdf8" },
        { x: 1720, y: 258, c: "#ec4899" },
      ].map((b, i) => {
        const bob = Math.sin(frame * 0.08 + i * 1.4) * 9;
        return (
          <g key={i} transform={`translate(${b.x}, ${b.y + bob})`}>
            <line x1={0} y1={24} x2={0} y2={78} stroke="#fef3c7" strokeWidth={2} opacity={0.75} />
            <ellipse cx={0} cy={0} rx={18} ry={24} fill={b.c} stroke={OUTLINE} strokeWidth={2.8} />
            <ellipse cx={-5} cy={-8} rx={4} ry={7} fill="#ffffff" opacity={0.5} />
          </g>
        );
      })}

      {/* Fairground Packed Earth (`groundY = 695`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p7-mela-ground)"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Moti's Decorated Boishakhi Mela Pottery Stall (`x = 460..1460`) */}
      <g>
        {/* Bamboo Stall Pillars */}
        {[485, 1435].map((px) => (
          <rect key={px} x={px - 14} y={240} width={28} height={455} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        ))}

        {/* Festive Crimson & Gold Striped Awning */}
        <path
          d="M 435 255 L 540 165 L 1380 165 L 1485 255 Z"
          fill="#b91c1c"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {[610, 780, 960, 1140, 1310].map((sx) => (
          <line key={sx} x1={sx} y1={165} x2={sx} y2={255} stroke="#fbbf24" strokeWidth={12} opacity={0.85} />
        ))}

        {/* Mango-Leaf Toran (`আমপাতার তোরণ`) Garland along Stall Beam */}
        <g transform="translate(0, 258)">
          {Array.from({ length: 24 }).map((_, i) => (
            <path
              key={i}
              d={`M ${495 + i * 39} 0 Q ${505 + i * 39} 26 ${515 + i * 39} 0 Z`}
              fill={i % 3 === 0 ? "#f97316" : "#15803d"}
              stroke={OUTLINE}
              strokeWidth={2}
            />
          ))}
        </g>

        {/* Decorated Wooden Signboard Header */}
        <g transform="translate(960, 195)">
          <rect x={-260} y={-28} width={520} height={54} rx={8} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-250} y={-21} width={500} height={40} rx={5} fill="#78350f" />
          <text
            x={0}
            y={8}
            textAnchor="middle"
            fill="#fef08a"
            fontFamily="'Hind Siliguri', sans-serif"
            fontWeight={700}
            fontSize={24}
          >
            মতি মিয়ার মৃৎশিল্প স্টল — বৈশাখী মেলা
          </text>
        </g>

        {/* Side Display Counter Tables (leaving center x=820..1100 clear for KhomaKolosh pedestal!) */}
        {[
          { x: 520, w: 220 },
          { x: 1180, w: 220 },
        ].map((tbl, idx) => (
          <g key={idx}>
            <rect x={tbl.x} y={620} width={tbl.w} height={16} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={tbl.x + 14} y={636} width={16} height={59} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
            <rect x={tbl.x + tbl.w - 30} y={636} width={16} height={59} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
            {/* Small Display Pots on Side Counters */}
            {[tbl.x + 55, tbl.x + 115, tbl.x + 170].map((px, j) => (
              <g key={px} transform={`translate(${px}, 620)`}>
                <ellipse cx={0} cy={-16} rx={16} ry={16} fill={j % 2 === 0 ? "#c2410c" : "#b45309"} stroke={OUTLINE} strokeWidth={3} />
                <ellipse cx={0} cy={-32} rx={9} ry={3} fill="#7c2d12" stroke={OUTLINE} strokeWidth={2.2} />
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* Overhead Swaying Colorful Paper Buntings (`রঙিন কাগজের ঝালর`) */}
      <g>
        <path
          d={`M -20 75 Q 480 ${135 + buntingSway} 960 90 Q 1440 ${140 - buntingSway} 1940 75`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        {Array.from({ length: 28 }).map((_, i) => {
          const px = 20 + i * 68;
          const sag =
            px < 960
              ? Math.sin((px / 960) * Math.PI) * (52 + buntingSway)
              : Math.sin(((px - 960) / 960) * Math.PI) * (55 - buntingSway);
          const py = 82 + sag;
          return (
            <polygon
              key={i}
              points={`${px - 18},${py} ${px + 18},${py} ${px},${py + 36}`}
              fill={pennantColors[i % pennantColors.length]}
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          );
        })}
      </g>
    </g>
  );
};
