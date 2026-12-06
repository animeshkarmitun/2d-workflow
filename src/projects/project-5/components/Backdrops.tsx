import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import {
  BambooCaneProp,
  ChalkBoxProp,
  DentedTinMugProp,
  FoldedPaperProp,
  HurricaneLanternProp,
  MontuToolTinProp,
  PocketRadioProp,
  ScrewdriverProp,
  SolderingIronProp,
  SparkleStars,
  SpringProp,
  SugarSaltJarsProp,
  TeaCupProp,
  TweezersProp,
} from "./Props";

export {
  BambooCaneProp,
  BambooMicProp,
  ChalkBoxProp,
  ChalkPieceProp,
  DentedTinMugProp,
  FoldedPaperProp,
  HurricaneLanternProp,
  MasterWoodenRadioProp,
  MontuToolTinProp,
  NewspaperProp,
  NotebookWithTallyProp,
  OldTorchProp,
  PocketRadioProp,
  RedRibbonProp,
  ScrewdriverProp,
  SlateProp,
  SolderingIronProp,
  SparkleStars,
  SpringProp,
  SugarSaltJarsProp,
  TeaCupProp,
  TiffinCarrierProp,
  TinCashboxProp,
  TweezersProp,
  UmbrellaProp,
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
  | "BG07_day"
  | "BG07_evening"
  | "BG07_night"
  | "BG08_morning"
  | "BG08_afternoon"
  | "BG09"
  | "BG02"
  | "BG05"
  | "BG06";

export const AMBIENT_LOCATIONS: Record<AmbientLocationKey, AmbientLocationPreset> = {
  BG07_day: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 110, y: 355 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 520, y: 475 },
  },
  BG07_evening: {
    setting: "village-morning",
    mood: "calm",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 110, y: 355 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 520, y: 475 },
  },
  BG07_night: {
    setting: "night-alley",
    mood: "calm",
    wallY: 515,
    groundY: 695,
    lampPos: { x: 110, y: 355 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 520, y: 475 },
  },
  BG08_morning: {
    setting: "interior-modest",
    mood: "hopeful",
    wallY: 520,
    groundY: 695,
    lampPos: { x: 1580, y: 260 },
    fanPos: { x: 960, y: 95 },
    steamPos: { x: 960, y: -120 },
  },
  BG08_afternoon: {
    setting: "interior-modest",
    mood: "calm",
    wallY: 520,
    groundY: 695,
    lampPos: { x: 1580, y: 260 },
    fanPos: { x: 960, y: 95 },
    steamPos: { x: 960, y: -120 },
  },
  BG09: {
    setting: "interior-modest",
    mood: "calm",
    wallY: 510,
    groundY: 695,
    lampPos: { x: 960, y: 175 },
    fanPos: { x: 960, y: -120 },
    steamPos: { x: 740, y: 510 },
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
}> = ({ x, y, scale = 1, dark = false }) => {
  const trunk = dark ? "#3f6212" : "#65a30d";
  const leafDark = dark ? "#14532d" : "#15803d";
  const leafLight = dark ? "#166534" : "#22c55e";
  const stroke = dark ? "#0f172a" : "#1e293b";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={142} rx={36} ry={8} fill="rgba(2, 6, 23, 0.22)" />
      <path d="M -11 142 L -8 -20 L 8 -20 L 11 142 Z" fill={trunk} stroke={stroke} strokeWidth={2.4} />
      <path d="M 0 -22 C -46 -68, -110 -44, -124 8 C -86 -18, -36 -18, 0 -6 Z" fill={leafDark} stroke={stroke} strokeWidth={2.2} />
      <path d="M 0 -22 C 46 -68, 110 -44, 124 8 C 86 -18, 36 -18, 0 -6 Z" fill={leafLight} stroke={stroke} strokeWidth={2.2} />
      <path d="M 0 -26 C -34 -92, -88 -90, -108 -44 C -68 -60, -26 -46, 0 -18 Z" fill={leafLight} stroke={stroke} strokeWidth={2.2} />
      <path d="M 0 -26 C 34 -92, 88 -90, 108 -44 C 68 -60, 26 -46, 0 -18 Z" fill={leafDark} stroke={stroke} strokeWidth={2.2} />
      <path d="M 0 -26 C -14 -98, 18 -108, 36 -74 C 16 -64, 4 -44, 0 -20 Z" fill={leafLight} stroke={stroke} strokeWidth={2.2} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 1. TwoStallsRoadBackdrop (BG07) — দুই দোকানের রাস্তা (হা-কা চা ঘর + যুক্ত লাল ঘুড়ি)
// ---------------------------------------------------------------------------

export interface TwoStallsRoadBackdropProps {
  lighting?: "day" | "afternoon" | "evening" | "night";
  victoryDay?: boolean;
  medalState?: "none" | "springOnly" | "both" | "removed";
  montuTinUnderBench?: boolean;
}

export const TwoStallsRoadBackdrop: React.FC<TwoStallsRoadBackdropProps> = ({
  lighting = "day",
  victoryDay = false,
  medalState = "none",
  montuTinUnderBench = false,
}) => {
  const frame = useCurrentFrame();
  const isNight = lighting === "night";
  const isEvening = lighting === "evening";
  const isAfternoon = lighting === "afternoon";
  const kiteSway = Math.sin(frame * 0.065) * 4.5;
  const tailSway = Math.sin(frame * 0.14) * 8;
  const emberPulse = 0.78 + Math.sin(frame * 0.45) * 0.16;

  const skyColors = isNight
    ? ["#020617", "#0f172a", "#1e1b4b"]
    : isEvening
      ? ["#312e81", "#9d174d", "#fb923c"]
      : isAfternoon
        ? ["#0284c7", "#fdba74", "#fef3c7"]
        : ["#38bdf8", "#bae6fd", "#fef9c3"];

  const earthTop = isNight ? "#3b2313" : isEvening ? "#78350f" : "#b45309";
  const earthBot = isNight ? "#24140a" : isEvening ? "#451a03" : "#78350f";

  return (
    <g>
      <defs>
        <linearGradient id="p5-bg07-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyColors[0]} />
          <stop offset="65%" stopColor={skyColors[1]} />
          <stop offset="100%" stopColor={skyColors[2]} />
        </linearGradient>
        <radialGradient id="p5-bg07-lantern" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.55} />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="p5-bg07-sunbeam" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#fef08a" stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p5-bg07-sky)" />

      {/* Sky Sun / Moon & Stars */}
      {isNight ? (
        <g>
          {[
            [240, 100],
            [480, 75],
            [790, 115],
            [1140, 80],
            [1480, 120],
            [1740, 90],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={2.2} fill="#fef9c3" opacity={0.6 + Math.sin(frame * 0.08 + i) * 0.25} />
          ))}
          <circle cx={960} cy={130} r={30} fill="#fef9c3" opacity={0.92} />
          <circle cx={974} cy={122} r={26} fill={skyColors[0]} />
        </g>
      ) : (
        <g>
          <circle
            cx={960}
            cy={isEvening ? 280 : isAfternoon ? 210 : 155}
            r={58}
            fill="#fef08a"
            opacity={0.88}
          />
          {victoryDay && (
            <polygon points="960,155 1520,695 400,695" fill="url(#p5-bg07-sunbeam)" />
          )}
        </g>
      )}

      {/* Distant village treeline */}
      <path
        d="M 0 570 Q 240 505 520 555 Q 820 495 1080 550 Q 1380 495 1680 545 Q 1820 520 1920 555 L 1920 695 L 0 695 Z"
        fill={isNight ? "#0f2419" : isEvening ? "#1e1b4b" : "#166534"}
        opacity={0.78}
      />
      <BananaTree x={700} y={553} scale={0.95} dark={isNight || isEvening} />
      <BananaTree x={1220} y={553} scale={0.98} dark={isNight || isEvening} />

      {/* Earthen village road ground (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill={earthTop} />
      <path d="M 0 742 Q 640 720 1280 744 Q 1620 758 1920 734 L 1920 1080 L 0 1080 Z" fill={earthBot} opacity={0.78} />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={3.5} />

      {/* ===================================================================== */}
      {/* LEFT STALL: Habib's Tea Stall (হাবিবের টিনের চা-দোকান)                 */}
      {/* ===================================================================== */}
      <g>
        <ellipse cx={335} cy={700} rx={295} ry={14} fill="rgba(2, 6, 23, 0.34)" />
        {/* Woven bamboo back wall */}
        <rect
          x={65}
          y={275}
          width={530}
          height={420}
          fill={isNight ? "#422a16" : isEvening ? "#5c381c" : "#926239"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <g stroke={isNight ? "#2a190c" : "#6b4423"} strokeWidth={2} opacity={0.48}>
          {[320, 385, 450, 515, 580, 645].map((wy) => (
            <line key={wy} x1={65} y1={wy} x2={595} y2={wy} />
          ))}
          {[150, 250, 350, 450, 550].map((wx) => (
            <line key={wx} x1={wx} y1={275} x2={wx} y2={695} />
          ))}
        </g>

        {/* Bamboo support posts */}
        {[65, 330, 585].map((px) => (
          <rect
            key={px}
            x={px - 10}
            y={260}
            width={20}
            height={435}
            rx={3}
            fill={isNight ? "#5c3b1e" : "#b4834c"}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        ))}

        {/* Corrugated Tin Roof */}
        <path
          d="M 28 272 L 55 208 L 615 224 L 635 282 Z"
          fill={isNight ? "#475569" : isEvening ? "#64748b" : "#94a3b8"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect x={38} y={268} width={586} height={16} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />

        {/* Wall Shelf with Cups, Dented Mug & Pocket Radio */}
        <rect x={165} y={385} width={330} height={14} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
        <TeaCupProp x={200} y={367} scale={0.78} hasTea={false} />
        <TeaCupProp x={245} y={367} scale={0.78} hasTea={false} />
        <DentedTinMugProp x={315} y={365} scale={0.78} dented={true} hasTea={false} />
        <PocketRadioProp x={425} y={368} scale={0.82} playing={false} />

        {/* Habib's Wooden Counter */}
        <rect x={85} y={536} width={390} height={159} rx={3} fill={isNight ? "#5c3317" : "#92400e"} stroke={OUTLINE} strokeWidth={4} />
        <rect x={75} y={522} width={410} height={18} rx={4} fill={isNight ? "#78421b" : "#b45309"} stroke={OUTLINE} strokeWidth={4} />

        {/* Glass Biscuit Jar + Labeled 'চিনি'/'লবন' Jars + Cups */}
        <g transform="translate(135, 488) scale(0.82)">
          <rect x={-26} y={-28} width={52} height={68} rx={10} fill="rgba(224, 242, 254, 0.65)" stroke={OUTLINE} strokeWidth={3.4} />
          <rect x={-22} y={-38} width={44} height={13} rx={3} fill="#dc2626" stroke={OUTLINE} strokeWidth={3} />
        </g>
        <SugarSaltJarsProp x={245} y={492} scale={0.78} labeled={true} />
        <TeaCupProp x={360} y={504} scale={0.8} hasTea={true} steam={true} />
        <TeaCupProp x={405} y={504} scale={0.8} hasTea={false} />

        {/* Clay Stove & Black Kettle */}
        <path d="M 485 695 L 495 570 L 570 570 L 580 695 Z" fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <path d="M 512 695 L 515 642 C 518 624, 546 624, 549 642 L 552 695 Z" fill="#1e1b18" stroke={OUTLINE} strokeWidth={3.2} />
        <ellipse cx={532} cy={684} rx={14} ry={7} fill="#f97316" opacity={emberPulse} />
        <g transform="translate(532, 542) scale(0.82)">
          <path d="M -24 -20 C -28 -50, 28 -50, 24 -20" fill="none" stroke={OUTLINE} strokeWidth={6.5} />
          <path d="M -30 34 C -36 8, -32 -22, 0 -24 C 32 -22, 36 8, 30 34 Z" fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={0} cy={-23} rx={20} ry={6} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Front Bamboo Bench */}
        <rect x={95} y={638} width={350} height={15} rx={5} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.6} />
        <line x1={120} y1={653} x2={114} y2={695} stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" />
        <line x1={415} y1={653} x2={421} y2={695} stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" />

        {/* Evening/Night Hurricane Lantern */}
        {(isEvening || isNight) && (
          <g>
            <circle cx={110} cy={385} r={240} fill="url(#p5-bg07-lantern)" />
            <line x1={110} y1={284} x2={110} y2={322} stroke={OUTLINE} strokeWidth={2.6} />
            <HurricaneLanternProp x={110} y={355} scale={0.78} lit={true} />
          </g>
        )}
      </g>

      {/* ===================================================================== */}
      {/* CENTER: Shared "হা-কা চা ঘর" Signboard + ONE Joined Red Kite + Bench  */}
      {/* ===================================================================== */}
      <g>
        {/* Two bamboo poles behind the middle bench */}
        <rect x={832} y={248} width={16} height={447} rx={3} fill="#a16207" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={1072} y={248} width={16} height={447} rx={3} fill="#a16207" stroke={OUTLINE} strokeWidth={3.8} />
        {[340, 440, 540, 630].map((ny) => (
          <g key={ny} stroke="#451a03" strokeWidth={2.6}>
            <line x1={832} y1={ny} x2={848} y2={ny} />
            <line x1={1072} y1={ny} x2={1088} y2={ny} />
          </g>
        ))}

        {/* Small dark-green tin board (~half size of old signboards) */}
        <g transform="translate(960, 392) rotate(-1.2)">
          <rect
            x={-118}
            y={-36}
            width={236}
            height={72}
            rx={4}
            fill="#14532d"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <rect x={-111} y={-29} width={222} height={58} rx={2} fill="none" stroke="#166534" strokeWidth={2} />
          {/* Nail heads */}
          <circle cx={-105} cy={0} r={3.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.6} />
          <circle cx={105} cy={0} r={3.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.6} />

          {/* Montu's uneven hand-painted lettering: 'হা' (#C0392B), 'কা' (#F7C600), 'চা ঘর' (#FFFFFF) */}
          <text
            x={-72}
            y={12}
            textAnchor="middle"
            fill="#C0392B"
            stroke="#0f172a"
            strokeWidth={1.2}
            fontSize={34}
            fontWeight={900}
            fontFamily="Hind Siliguri, sans-serif"
            transform="rotate(-3 -72 0)"
          >
            হা
          </text>
          <text
            x={-48}
            y={10}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={28}
            fontWeight={800}
            fontFamily="Hind Siliguri, sans-serif"
          >
            -
          </text>
          <text
            x={-22}
            y={13}
            textAnchor="middle"
            fill="#F7C600"
            stroke="#0f172a"
            strokeWidth={1.2}
            fontSize={34}
            fontWeight={900}
            fontFamily="Hind Siliguri, sans-serif"
            transform="rotate(2.5 -22 0)"
          >
            কা
          </text>
          <text
            x={52}
            y={12}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={29}
            fontWeight={800}
            fontFamily="Hind Siliguri, sans-serif"
            transform="rotate(-1.5 52 0)"
          >
            চা ঘর
          </text>
        </g>

        {/* ONE Joined Red Kite tied to top of right pole (x = 1080, y = 250) */}
        <g transform={`translate(1080, 250)`}>
          {/* Twine string to pole top */}
          <path d="M 0 0 Q 6 -16 14 -26" fill="none" stroke="#fef3c7" strokeWidth={2.4} />
          <g transform={`translate(14, -26) rotate(${(12 + kiteSway).toFixed(1)})`}>
            {/* Short swaying paper tail */}
            <path
              d={`M 0 38 Q ${(-10 + tailSway).toFixed(1)} 58 ${(4 + tailSway * 1.2).toFixed(1)} 82`}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <path
              d={`M 0 38 Q ${(-10 + tailSway).toFixed(1)} 58 ${(4 + tailSway * 1.2).toFixed(1)} 82`}
              fill="none"
              stroke="#fef2f2"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            {/* Diamond kite body */}
            <polygon
              points="0,-40 34,0 0,40 -34,0"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            {/* Bamboo cross-spine & vertical glue seam down the middle */}
            <line x1={-32} y1={0} x2={32} y2={0} stroke="#fde68a" strokeWidth={2.2} />
            <line x1={0} y1={-38} x2={0} y2={38} stroke="#fef3c7" strokeWidth={4} opacity={0.85} />
            <line x1={0} y1={-38} x2={0} y2={38} stroke="#7f1d1d" strokeWidth={1.6} strokeDasharray="4 3" />
            {/* 'হা' on left half, 'কা' on right half */}
            <text
              x={-13}
              y={8}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={16}
              fontWeight={900}
              fontFamily="Hind Siliguri, sans-serif"
            >
              হা
            </text>
            <text
              x={14}
              y={8}
              textAnchor="middle"
              fill="#F7C600"
              fontSize={16}
              fontWeight={900}
              fontFamily="Hind Siliguri, sans-serif"
            >
              কা
            </text>
          </g>
        </g>

        {/* Optional Medal & Grocery List Hanging on Two Nails on the Pole (S31, S55, S78) */}
        {medalState === "springOnly" && (
          <g>
            <circle cx={840} cy={444} r={3.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.8} />
            <SpringProp x={840} y={468} scale={0.9} rot={4} sprung={false} withMedalTag={true} />
          </g>
        )}
        {medalState === "both" && (
          <g>
            {/* Nail 1: Spring + 'মিস্তিরির মেডেল' tag */}
            <circle cx={840} cy={444} r={3.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.8} />
            <SpringProp x={840} y={468} scale={0.9} rot={4} sprung={false} withMedalTag={true} />
            {/* Nail 2 right beside it: Habib's grocery list ('চিনি ২ সের') */}
            <circle cx={1080} cy={444} r={3.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.8} />
            <FoldedPaperProp x={1080} y={482} scale={0.75} rot={3} opened={true} variant="marketList" />
          </g>
        )}

        {/* Old Wooden Middle Bench (y = 695 grounded) */}
        <g>
          <ellipse cx={960} cy={698} rx={190} ry={11} fill="rgba(2, 6, 23, 0.32)" />
          <rect x={808} y={644} width={18} height={51} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={1094} y={644} width={18} height={51} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={782} y={626} width={356} height={22} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
          <line x1={792} y1={636} x2={1128} y2={636} stroke="#451a03" strokeWidth={2.2} opacity={0.5} />

          {/* Montu's old tool tin tucked neatly under the middle bench */}
          {montuTinUnderBench && (
            <MontuToolTinProp x={960} y={672} scale={0.85} open={false} />
          )}
        </g>
      </g>

      {/* ===================================================================== */}
      {/* RIGHT STALL: Kashem's Stall (কাশেমের দোকান — NO old signboard!)        */}
      {/* ===================================================================== */}
      <g>
        <ellipse cx={1585} cy={700} rx={295} ry={14} fill="rgba(2, 6, 23, 0.34)" />
        {/* Colorful painted tin back wall (#0f766e + #eab308 trim) */}
        <rect
          x={1325}
          y={275}
          width={530}
          height={420}
          fill={isNight ? "#114440" : isEvening ? "#0d5751" : "#0f766e"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect x={1325} y={275} width={530} height={42} fill="#eab308" stroke={OUTLINE} strokeWidth={3.5} opacity={0.85} />
        <g stroke="#134e4a" strokeWidth={2.4} opacity={0.5}>
          {[1400, 1490, 1580, 1670, 1760].map((tx) => (
            <line key={tx} x1={tx} y1={317} x2={tx} y2={695} />
          ))}
        </g>

        {/* Painted timber posts */}
        {[1330, 1595, 1845].map((px) => (
          <rect key={px} x={px - 10} y={260} width={20} height={435} rx={3} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.8} />
        ))}

        {/* Corrugated Tin Roof (NO 'কাশেমের মালাই চা' signboard!) */}
        <path
          d="M 1295 282 L 1315 224 L 1875 208 L 1900 272 Z"
          fill={isNight ? "#334155" : "#64748b"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect x={1304} y={268} width={586} height={16} rx={3} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.8} />

        {/* Colorful paper bunting intact along eaves */}
        <path d="M 1315 286 Q 1600 318 1875 284" fill="none" stroke={OUTLINE} strokeWidth={2.5} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => {
          const bx = 1345 + idx * 48;
          const by = 294 + Math.sin((idx / 10) * Math.PI) * 14;
          const colors = ["#ef4444", "#facc15", "#38bdf8", "#22c55e", "#f472b6"];
          return (
            <polygon
              key={idx}
              points={`${bx - 12},${by} ${bx + 12},${by} ${bx},${by + 24}`}
              fill={colors[idx % colors.length]}
              stroke={OUTLINE}
              strokeWidth={2}
            />
          );
        })}

        {/* Upper Shelf: Golden-tinted glasses + 2-in-1 Radio-Cassette Player */}
        <rect x={1415} y={385} width={340} height={14} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
        {[1445, 1485, 1525].map((gx, i) => (
          <g key={i} transform={`translate(${gx}, 367) scale(0.78)`}>
            <path d="M -16 -18 L 16 -18 L 12 18 C 12 21, -12 21, -12 18 Z" fill="rgba(253, 224, 71, 0.72)" stroke={OUTLINE} strokeWidth={3.4} />
            <ellipse cx={0} cy={-18} rx={16} ry={3.8} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        ))}

        {/* 2-in-1 Radio-Cassette Player on shelf */}
        <g transform="translate(1665, 360)">
          <rect x={-46} y={-22} width={92} height={44} rx={5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.4} />
          <path d="M -24 -22 L -20 -31 L 20 -31 L 24 -22" fill="none" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={-26} cy={2} r={13} fill="#334155" stroke="#94a3b8" strokeWidth={2} />
          <circle cx={26} cy={2} r={13} fill="#334155" stroke="#94a3b8" strokeWidth={2} />
          <rect x={-10} y={-8} width={20} height={18} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2} />
          <rect x={-6} y={-3} width={12} height={6} fill="#e2e8f0" />
        </g>

        {/* Kashem's Counter & Brass Kettle */}
        <rect x={1445} y={536} width={390} height={159} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
        <rect x={1435} y={522} width={410} height={18} rx={4} fill="#eab308" stroke={OUTLINE} strokeWidth={4} />
        <TeaCupProp x={1515} y={504} scale={0.82} hasTea={true} steam={true} />
        <TeaCupProp x={1565} y={504} scale={0.82} hasTea={false} />

        {/* Brass/Steel Samovar/Kettle on stove */}
        <path d="M 1345 695 L 1355 570 L 1430 570 L 1440 695 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <g transform="translate(1392, 542) scale(0.84)">
          <path d="M -24 -20 C -28 -50, 28 -50, 24 -20" fill="none" stroke={OUTLINE} strokeWidth={6.5} />
          <path d="M -30 34 C -36 8, -32 -22, 0 -24 C 32 -22, 36 8, 30 34 Z" fill="#d97706" stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={0} cy={-23} rx={20} ry={6} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Front Bench */}
        <rect x={1475} y={638} width={350} height={15} rx={5} fill="#0d9488" stroke={OUTLINE} strokeWidth={3.6} />
        <line x1={1500} y1={653} x2={1494} y2={695} stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" />
        <line x1={1795} y1={653} x2={1801} y2={695} stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" />
      </g>

      {victoryDay && (
        <SparkleStars
          positions={[
            { x: 960, y: 315, scale: 0.95, phase: 0.2 },
            { x: 1094, y: 205, scale: 0.85, phase: 1.1 },
            { x: 830, y: 365, scale: 0.75, phase: 1.9 },
          ]}
        />
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. ClassroomBackdrop (BG08) — টিনের চালার স্কুলঘর
// ---------------------------------------------------------------------------

export interface ClassroomBackdropProps {
  boardMode?: "wrong54" | "fixed56" | "erased";
  chalkBoxPresent?: boolean;
  chalkBoxEmpty?: boolean;
  lighting?: "morning" | "afternoon";
}

export const ClassroomBackdrop: React.FC<ClassroomBackdropProps> = ({
  boardMode = "wrong54",
  chalkBoxPresent = true,
  chalkBoxEmpty = false,
  lighting = "morning",
}) => {
  const isAfternoon = lighting === "afternoon";
  const wallTop = isAfternoon ? "#fef3c7" : "#f1f5f9";
  const wallBottom = isAfternoon ? "#d97706" : "#64748b";
  const sunColor = isAfternoon ? "#fb923c" : "#fef08a";

  return (
    <g>
      <defs>
        <linearGradient id="p5-bg08-window-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isAfternoon ? "#f97316" : "#38bdf8"} />
          <stop offset="100%" stopColor={isAfternoon ? "#fef08a" : "#bae6fd"} />
        </linearGradient>
        <linearGradient id="p5-bg08-sunbeam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sunColor} stopOpacity={isAfternoon ? 0.34 : 0.26} />
          <stop offset="100%" stopColor={sunColor} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Classroom upper plaster wall & lower wainscot */}
      <rect width={1920} height={1080} fill={wallTop} />
      <rect x={0} y={485} width={1920} height={210} fill={wallBottom} opacity={0.28} />
      <line x1={0} y1={485} x2={1920} y2={485} stroke={OUTLINE} strokeWidth={3} opacity={0.45} />

      {/* Corrugated tin roof slope & timber rafters at top */}
      <rect x={0} y={0} width={1920} height={86} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
      <g stroke="#334155" strokeWidth={3}>
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1={i * 85} y1={0} x2={i * 85} y2={86} />
        ))}
      </g>
      <rect x={0} y={76} width={1920} height={22} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />

      {/* Bangladesh Map Poster (left wall) */}
      <g transform="translate(150, 175)">
        <rect x={0} y={0} width={155} height={205} rx={3} fill="#fefce8" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={8} y={8} width={139} height={26} fill="#15803d" />
        <text x={77} y={26} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight={800} fontFamily="Hind Siliguri, sans-serif">
          বাংলাদেশ
        </text>
        <path
          d="M 52 52 L 96 48 L 110 88 L 98 118 L 114 162 L 96 178 L 78 148 L 48 160 L 42 114 L 56 86 Z"
          fill="#22c55e"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <circle cx={78} cy={104} r={10} fill="#dc2626" />
      </g>

      {/* Multiplication Chart ('নামতা') */}
      <g transform="translate(345, 195)">
        <rect x={0} y={0} width={145} height={175} rx={3} fill="#fef9c3" stroke={OUTLINE} strokeWidth={3.4} />
        <text x={72} y={26} textAnchor="middle" fill="#b91c1c" fontSize={16} fontWeight={800} fontFamily="Hind Siliguri, sans-serif">
          নামতা চার্ট
        </text>
        <line x1={12} y1={36} x2={133} y2={36} stroke={OUTLINE} strokeWidth={2} />
        {[58, 82, 106, 130, 154].map((ry) => (
          <line key={ry} x1={16} y1={ry} x2={128} y2={ry} stroke="#475569" strokeWidth={2.2} />
        ))}
      </g>

      {/* Center Blackboard with boardMode ("wrong54" | "fixed56" | "erased") */}
      <g transform="translate(555, 160)">
        <rect x={0} y={0} width={660} height={310} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={18} y={18} width={624} height={274} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
        {/* Chalk ledge */}
        <rect x={10} y={298} width={640} height={18} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3.4} />

        {boardMode === "wrong54" && (
          <g>
            <text x={330} y={88} textAnchor="middle" fill="#cbd5e1" fontSize={28} fontWeight={700} fontFamily="Hind Siliguri, sans-serif">
              ৭-এর ঘরের নামতা
            </text>
            <text x={330} y={185} textAnchor="middle" fill="#f8fafc" fontSize={68} fontWeight={800} fontFamily="Hind Siliguri, sans-serif">
              ৭ × ৮ = ৫৪
            </text>
          </g>
        )}

        {boardMode === "fixed56" && (
          <g>
            <text x={330} y={88} textAnchor="middle" fill="#cbd5e1" fontSize={28} fontWeight={700} fontFamily="Hind Siliguri, sans-serif">
              ৭-এর ঘরের নামতা
            </text>
            <text x={330} y={185} textAnchor="middle" fill="#f8fafc" fontSize={68} fontWeight={800} fontFamily="Hind Siliguri, sans-serif">
              ৭ × ৮ = ৫৬
            </text>
            <ellipse cx={455} cy={166} rx={62} ry={46} fill="none" stroke="#fde047" strokeWidth={4} opacity={0.85} />
          </g>
        )}

        {boardMode === "erased" && (
          <g opacity={0.18}>
            <ellipse cx={260} cy={155} rx={120} ry={42} fill="#e2e8f0" />
            <ellipse cx={410} cy={175} rx={105} ry={34} fill="#cbd5e1" />
          </g>
        )}
      </g>

      {/* Open Right Window with Banana Tree outside & Sunbeam */}
      <g transform="translate(1430, 170)">
        <rect x={0} y={0} width={330} height={265} rx={4} fill="url(#p5-bg08-window-sky)" stroke={OUTLINE} strokeWidth={4.5} />
        <BananaTree x={210} y={150} scale={0.95} />
        {/* Window bars */}
        {[82, 165, 248].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={265} stroke="#451a03" strokeWidth={7} />
        ))}
        <line x1={0} y1={132} x2={330} y2={132} stroke="#451a03" strokeWidth={6} />
        {/* Open shutters on sides */}
        <polygon points="0,0 -48,18 -48,248 0,265" fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
        <polygon points="330,0 378,18 378,248 330,265" fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
      </g>
      <polygon points="1430,170 1760,170 1320,695 820,695" fill="url(#p5-bg08-sunbeam)" />

      {/* Floor (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill={isAfternoon ? "#92400e" : "#78350f"} />
      <rect x={0} y={695} width={1920} height={18} fill="rgba(2, 6, 23, 0.28)" />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={4} />

      {/* Blurred / Soft Background Student Benches (low-contrast silhouette depth) */}
      <g opacity={0.34}>
        {[120, 440, 760].map((bx) => (
          <g key={bx} transform={`translate(${bx}, 585)`}>
            <rect x={0} y={0} width={250} height={16} rx={3} fill="#475569" />
            <rect x={22} y={16} width={14} height={94} fill="#334155" />
            <rect x={214} y={16} width={14} height={94} fill="#334155" />
            <rect x={-10} y={42} width={270} height={14} rx={3} fill="#475569" />
          </g>
        ))}
      </g>

      {/* Front Wooden Student Bench (grounded at y = 695) */}
      <g transform="translate(220, 560)">
        <ellipse cx={270} cy={138} rx={290} ry={12} fill="rgba(2, 6, 23, 0.32)" />
        {/* Bench desk & seat */}
        <rect x={35} y={40} width={20} height={95} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={485} y={40} width={20} height={95} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={0} y={24} width={540} height={22} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
        <rect x={15} y={78} width={510} height={18} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
      </g>

      {/* Master's Wooden Table (right, grounded at y = 695) */}
      <g transform="translate(1150, 520)">
        <ellipse cx={165} cy={178} rx={185} ry={13} fill="rgba(2, 6, 23, 0.35)" />
        <rect x={20} y={22} width={22} height={153} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={4} />
        <rect x={288} y={22} width={22} height={153} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={4} />
        <rect x={42} y={22} width={246} height={74} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={0} y={0} width={330} height={24} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4.2} />

        {/* Chalk Box & Bamboo Cane on Master's Table */}
        {chalkBoxPresent && <ChalkBoxProp x={88} y={-20} scale={0.85} empty={chalkBoxEmpty} />}
        <g transform="translate(225, -8) rotate(86)">
          <BambooCaneProp x={0} y={0} scale={0.78} />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. NitaiShopBackdrop (BG09) — নিতাই মিস্ত্রির দোকান (শহরের রেডিও মেরামত ঘর)
// ---------------------------------------------------------------------------

export const NitaiShopBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const bulbGlow = 0.88 + Math.sin(frame * 0.28) * 0.08;
  const secondAngle = (frame * 6) % 360;

  return (
    <g>
      <defs>
        <radialGradient id="p5-bg09-bulb-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={0.55} />
          <stop offset="45%" stopColor="#f59e0b" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="p5-bg09-window" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
      </defs>

      {/* Narrow warm timber/plaster shop wall */}
      <rect width={1920} height={1080} fill="#4a3525" />
      <rect x={0} y={0} width={1920} height={695} fill="#3b281b" opacity={0.45} />
      {[280, 620, 1280, 1490].map((px) => (
        <rect key={px} x={px} y={0} width={24} height={695} fill="#2d1c11" stroke={OUTLINE} strokeWidth={3.6} />
      ))}

      {/* Back Wall Wooden Shelves with Tagged Vintage Radios */}
      {[210, 355].map((sy, shelfIdx) => (
        <g key={sy}>
          <rect x={120} y={sy} width={1090} height={18} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
          {[190, 360, 540, 740, 940, 1110].map((rx, idx) => (
            <g key={rx} transform={`translate(${rx}, ${sy - 26})`}>
              {/* Vintage shelf radio */}
              <rect
                x={-36}
                y={-22}
                width={72}
                height={48}
                rx={5}
                fill={(idx + shelfIdx) % 2 === 0 ? "#92400e" : "#475569"}
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              <rect x={-28} y={-14} width={30} height={30} rx={3} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
              <circle cx={18} cy={6} r={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.8} />
              {/* Hanging paper repair tag */}
              <g transform="translate(26, -16) rotate(8)">
                <rect x={-6} y={0} width={12} height={18} rx={1.5} fill="#fef08a" stroke={OUTLINE} strokeWidth={1.6} />
                <line x1={-3} y1={7} x2={3} y2={7} stroke="#b91c1c" strokeWidth={1.4} />
              </g>
            </g>
          ))}
        </g>
      ))}

      {/* Ticking Wall Clocks on Right Back Wall */}
      {[
        { x: 1350, y: 185, r: 44, pendulum: true },
        { x: 1455, y: 270, r: 32, pendulum: false },
      ].map((clk, idx) => (
        <g key={idx} transform={`translate(${clk.x}, ${clk.y})`}>
          {clk.pendulum && (
            <g transform={`rotate(${(Math.sin(frame * 0.22) * 10).toFixed(1)})`}>
              <line x1={0} y1={clk.r - 4} x2={0} y2={clk.r + 48} stroke={OUTLINE} strokeWidth={4} />
              <circle cx={0} cy={clk.r + 50} r={9} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
            </g>
          )}
          <circle cx={0} cy={0} r={clk.r} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={0} cy={0} r={clk.r - 8} fill="#fefce8" stroke={OUTLINE} strokeWidth={2.4} />
          <line x1={0} y1={0} x2={0} y2={-clk.r + 16} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
          <line x1={0} y1={0} x2={clk.r - 22} y2={8} stroke={OUTLINE} strokeWidth={2.6} strokeLinecap="round" />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-clk.r + 12}
            stroke="#dc2626"
            strokeWidth={1.8}
            transform={`rotate(${secondAngle + idx * 90})`}
          />
        </g>
      ))}

      {/* Side Street Window on Far Right */}
      <g transform="translate(1545, 175)">
        <rect x={0} y={0} width={265} height={240} rx={4} fill="url(#p5-bg09-window)" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Distant town roof silhouettes */}
        <polygon points="10,240 10,165 95,140 155,165 155,240" fill="#1e293b" opacity={0.75} />
        <polygon points="145,240 145,155 255,155 255,240" fill="#0f172a" opacity={0.85} />
        {[66, 132, 198].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={240} stroke="#2d1c11" strokeWidth={7} />
        ))}
        <line x1={0} y1={120} x2={265} y2={120} stroke="#2d1c11" strokeWidth={6} />
      </g>

      {/* Hanging Overhead Warm Bulb */}
      <g>
        <circle cx={960} cy={220} r={440 * bulbGlow} fill="url(#p5-bg09-bulb-glow)" />
        <line x1={960} y1={0} x2={960} y2={145} stroke={OUTLINE} strokeWidth={4} />
        <path d="M 926 165 L 994 165 L 976 142 L 944 142 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={3.6} />
        <circle cx={960} cy={173} r={12} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Shop Floor (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="#332216" />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={4} />
    </g>
  );
};

/**
 * Foreground repair counter for Nitai's shop (BG09) so Nitai stands behind it
 * while tools & radios rest cleanly on top of the counter surface.
 */
export const NitaiCounterOverlay: React.FC<{
  showRestingTools?: boolean;
}> = ({ showRestingTools = true }) => (
  <g transform="translate(390, 505)">
    <ellipse cx={530} cy={194} rx={560} ry={15} fill="rgba(2, 6, 23, 0.42)" />
    <rect x={25} y={24} width={1010} height={166} rx={4} fill="#5c381c" stroke={OUTLINE} strokeWidth={4.2} />
    {[72, 118, 160].map((cy) => (
      <line key={cy} x1={30} y1={cy} x2={1030} y2={cy} stroke="#2d1c11" strokeWidth={2.5} opacity={0.5} />
    ))}
    <rect x={0} y={0} width={1060} height={26} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4.4} />

    {showRestingTools && (
      <g>
        <SolderingIronProp x={145} y={-10} scale={0.88} rot={-6} hot={true} />
        <TweezersProp x={275} y={-6} scale={0.85} rot={12} />
        <ScrewdriverProp x={365} y={-7} scale={0.88} rot={-8} />
      </g>
    )}
    <rect x={890} y={-34} width={34} height={34} rx={5} fill="rgba(224, 242, 254, 0.68)" stroke={OUTLINE} strokeWidth={3} />
    <rect x={892} y={-42} width={30} height={9} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.2} />
  </g>
);

// ---------------------------------------------------------------------------
// 4. CourtyardBackdrop (BG02) — হাবিবের বাড়ির উঠান (ported with p5- IDs)
// ---------------------------------------------------------------------------

export interface CourtyardBackdropProps {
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
        <linearGradient id="p5-bg02-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="48%" stopColor="#9d174d" />
          <stop offset="82%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fdba74" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p5-bg02-sky)" />
      <path d="M 0 560 Q 220 470 460 530 Q 820 460 1180 540 Q 1520 470 1920 535 L 1920 695 L 0 695 Z" fill="#1e1b4b" opacity={0.62} />
      <BananaTree x={165} y={553} scale={1.1} dark={true} />
      <BananaTree x={1815} y={553} scale={1.05} dark={true} />

      <rect x={0} y={695} width={1920} height={385} fill="#854d0e" />
      <path d="M 0 760 Q 640 735 1280 760 Q 1640 775 1920 755 L 1920 1080 L 0 1080 Z" fill="#713f12" opacity={0.75} />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={3.5} />

      {showWovenMat && (
        <g transform="translate(720, 704)">
          <ellipse cx={180} cy={46} rx={210} ry={10} fill="rgba(2, 6, 23, 0.25)" />
          <polygon points="35,0 325,0 375,46 -15,46" fill="#eab308" stroke={OUTLINE} strokeWidth={3.4} />
          {[10, 20, 30, 38].map((my) => (
            <line key={my} x1={25 - my * 0.8} y1={my} x2={335 + my * 0.8} y2={my} stroke="#78350f" strokeWidth={1.6} opacity={0.45} />
          ))}
        </g>
      )}

      <g>
        <ellipse cx={720} cy={700} rx={450} ry={16} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={280} y={648} width={880} height={47} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={310} y={320} width={820} height={328} fill="#7c5333" stroke={OUTLINE} strokeWidth={4.5} />
        <polygon points="250,332 720,185 1190,332" fill="#64748b" stroke={OUTLINE} strokeWidth={4.5} />
        <g transform="translate(830, 390)">
          <rect x={0} y={0} width={170} height={135} rx={4} fill="#fde68a" stroke={OUTLINE} strokeWidth={4} />
          <line x1={56} y1={0} x2={56} y2={135} stroke="#451a03" strokeWidth={5} />
          <line x1={114} y1={0} x2={114} y2={135} stroke="#451a03" strokeWidth={5} />
          <line x1={0} y1={68} x2={170} y2={68} stroke="#451a03" strokeWidth={4} />
        </g>
        <rect x={470} y={405} width={150} height={243} rx={4} fill="#1e1b18" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={476} y={411} width={65} height={231} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
      </g>

      <g>
        <rect x={1750} y={325} width={18} height={370} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <path d="M 1130 342 Q 1440 375 1758 345" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
        <g transform={`translate(1310, 358) rotate(${clothSway.toFixed(1)})`}>
          <path d="M -65 0 L 65 0 L 72 155 Q 0 162 -72 155 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={3.5} />
          <line x1={-69} y1={142} x2={69} y2={142} stroke="#dc2626" strokeWidth={6} />
        </g>
      </g>

      <g transform="translate(1310, 625)">
        <ellipse cx={0} cy={72} rx={52} ry={10} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={-38} y={36} width={76} height={34} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={-28} y={4} width={56} height={34} rx={3} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={3.8} />
        <path d="M 0 4 L 0 -30" stroke="#78350f" strokeWidth={4} />
        <ellipse cx={-12} cy={-18} rx={12} ry={7} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.2} transform="rotate(-25 -12 -18)" />
        <ellipse cx={12} cy={-20} rx={12} ry={7} fill="#22c55e" stroke={OUTLINE} strokeWidth={2.2} transform="rotate(25 12 -20)" />
        <circle cx={-15} cy={31} r={4 * diyaPulse} fill="#fde047" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. VillageRoadBackdrop (BG05) — গ্রামের মেঠো পথ (ported with p5- IDs)
// ---------------------------------------------------------------------------

export interface VillageRoadBackdropProps {
  blurred?: boolean;
  showTeaSmoke?: boolean;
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
        <linearGradient id="p5-bg05-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="url(#p5-bg05-sky)" />
      <circle cx={1420} cy={190} r={66} fill="#fef08a" opacity={0.9} />
      <circle cx={1420} cy={190} r={112} fill="#fef9c3" opacity={0.28} />

      <path d="M 0 460 Q 240 400 480 445 Q 820 390 1160 440 Q 1540 395 1920 450 L 1920 510 L 0 510 Z" fill="#15803d" opacity={0.78} />

      <g transform="translate(460, 355)">
        <rect x={0} y={32} width={220} height={85} rx={3} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.2} />
        <polygon points="-14,34 110,-6 234,34" fill="#64748b" stroke={OUTLINE} strokeWidth={3.4} />
        {[24, 72, 120, 168].map((ax) => (
          <rect key={ax} x={ax} y={56} width={28} height={54} rx={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.2} />
        ))}
      </g>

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
              return <circle key={i} cx={sx} cy={sy} r={7 + cyc * 12} fill="#f8fafc" opacity={alpha * 0.65} />;
            })}
          </g>
        )}
      </g>

      <rect x={0} y={470} width={1920} height={610} fill="#65a30d" />
      <path d="M 885 470 Q 940 560 760 720 L 420 1080 L 1490 1080 L 1160 720 Q 995 560 955 470 Z" fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.5} />

      <BananaTree x={150} y={553} scale={1.15} />
      <BananaTree x={1765} y={553} scale={1.15} />

      {titleCardMode && <rect x={0} y={0} width={1920} height={420} fill="rgba(15, 23, 42, 0.24)" />}
    </g>
  );

  if (blurred) {
    return (
      <g>
        <defs>
          <filter id="p5-bg05-blur">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <g filter="url(#p5-bg05-blur)">{content}</g>
        <rect width={1920} height={1080} fill="rgba(15, 23, 42, 0.36)" />
      </g>
    );
  }

  return content;
};

// ---------------------------------------------------------------------------
// 6. MontuHomeBackdrop (BG06) — মন্টুর দরিদ্র কুঁড়েঘর (ported with p5- IDs)
// ---------------------------------------------------------------------------

export const MontuHomeBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const emberPulse = 0.72 + Math.sin(frame * 0.42) * 0.2;
  const lampPulse = 0.86 + Math.sin(frame * 0.5) * 0.12;

  return (
    <g>
      <defs>
        <linearGradient id="p5-bg06-window-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="55%" stopColor="#9d174d" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <radialGradient id="p5-bg06-kupi-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.45} />
          <stop offset="55%" stopColor="#ea580c" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#ea580c" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="p5-bg06-ember-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#fb923c" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect width={1920} height={1080} fill="#4a3121" />
      <path d="M 0 500 Q 480 490 960 505 Q 1440 520 1920 495 L 1920 695 L 0 695 Z" fill="#3c2618" opacity={0.55} />

      {[120, 1020, 1780].map((px) => (
        <rect key={px} x={px} y={75} width={26} height={620} fill="#2d1b10" stroke={OUTLINE} strokeWidth={4} />
      ))}

      <path d="M 0 0 L 1920 0 L 1920 112 Q 1440 132 960 116 Q 480 100 0 118 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
      <rect x={0} y={88} width={1920} height={22} fill="#5c381c" stroke={OUTLINE} strokeWidth={3.8} />

      <g transform="translate(1240, 185)">
        <rect x={0} y={0} width={220} height={185} rx={4} fill="url(#p5-bg06-window-sky)" stroke={OUTLINE} strokeWidth={4.5} />
        {[55, 110, 165].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={185} stroke="#3c2618" strokeWidth={7} />
        ))}
        <line x1={0} y1={92} x2={220} y2={92} stroke="#3c2618" strokeWidth={6} />
      </g>

      <g>
        <circle cx={560} cy={385} r={240 * lampPulse} fill="url(#p5-bg06-kupi-glow)" />
        <rect x={515} y={405} width={90} height={12} rx={2} fill="#5c381c" stroke={OUTLINE} strokeWidth={3.2} />
        <g transform="translate(560, 382)">
          <rect x={-11} y={0} width={22} height={22} rx={4} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.8} />
          <path d="M 0 -22 C -5 -14, -4 -8, 0 -7 C 4 -8, 5 -14, 0 -22 Z" fill="#f97316" />
          <path d="M 0 -18 C -2.5 -12, -2 -8, 0 -7 C 2 -8, 2.5 -12, 0 -18 Z" fill="#fef08a" />
        </g>
      </g>

      <rect x={0} y={695} width={1920} height={385} fill="#362113" />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={4} />

      <g>
        <circle cx={265} cy={650} r={190 * emberPulse} fill="url(#p5-bg06-ember-glow)" />
        <ellipse cx={265} cy={698} rx={96} ry={14} fill="rgba(2, 6, 23, 0.42)" />
        <path d="M 180 695 L 195 572 C 202 558, 328 558, 335 572 L 350 695 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <path d="M 228 695 L 232 632 C 238 608, 292 608, 298 632 L 302 695 Z" fill="#1c140e" stroke={OUTLINE} strokeWidth={3.6} />
        <ellipse cx={265} cy={684} rx={24} ry={9} fill="#ea580c" opacity={emberPulse} />
      </g>

      <g transform="translate(745, 676)">
        <ellipse cx={0} cy={22} rx={72} ry={9} fill="rgba(2, 6, 23, 0.36)" />
        <rect x={-54} y={8} width={18} height={14} rx={2} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
        <rect x={36} y={8} width={18} height={14} rx={2} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
        <rect x={-64} y={-4} width={128} height={14} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
      </g>

      <g transform="translate(1150, 704)">
        <ellipse cx={210} cy={46} rx={235} ry={10} fill="rgba(2, 6, 23, 0.32)" />
        <path
          d="M 28 0 L 395 0 L 425 22 L 408 32 L 442 46 L -14 46 L 12 24 L -4 14 Z"
          fill="#a16207"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
      </g>
    </g>
  );
};
