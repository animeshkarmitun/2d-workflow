import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import { CinematicVignette } from "../../../components/Atmosphere";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";
import {
  END_CARD_TEXT,
  FPS,
  SIGNBOARD_TEXT,
  STORY_TITLE,
} from "../storyData";

const OUTLINE = "#0f172a";
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

export const PROJECT9_COORDINATES = {
  groundY: 695,
  verandahTopY: 668,
  // Scene 1 & 6: Canal & Bund
  bambooPostPos: { x: 540, y: 695 },
  bundBreachPos: { x: 1180, y: 642 },
  seedbedCenter: { x: 1545, y: 668 },
  // Scene 2: Dispensary Interior
  curtainDoorCenter: { x: 275, y: 695 },
  anatomyChartPos: { x: 700, y: 275 },
  dispensaryTableTopY: 565,
  dispensaryTableCenter: { x: 960, y: 565 },
  medicineCabinetPos: { x: 1510, y: 695 },
  // Scene 3: Fazlu Courtyard
  courtyardDoorX: 295,
  verandahChainPostPos: { x: 458, y: 425 },
  machaCenter: { x: 645, y: 652 },
  guavaTreePos: { x: 1580, y: 605 },
  dovePerchPos: { x: 1515, y: 368 },
  // Scene 4 & 5: Beel Border
  freshCanalCenterX: 220,
  oldChalkLineCenter: { x: 760, y: 682 },
  highMoundCenter: { x: 1340, y: 642 },
  salineCanalCenterX: 1710,
  // Scene 7: Dispensary Verandah Night
  hangingLanternPos: { x: 1160, y: 265 },
  verandahChowkiTopY: 618,
  verandahChowkiCenter: { x: 960, y: 618 },
} as const;

export interface Project9AmbientConfig {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  enableAmbient: boolean;
}

export type Project9SceneKey =
  | "scene1"
  | "scene2"
  | "scene3"
  | "scene4"
  | "scene5"
  | "scene6"
  | "scene7";

export const PROJECT9_AMBIENT_MAP: Record<Project9SceneKey, Project9AmbientConfig> = {
  scene1: {
    setting: "village-morning",
    mood: "tense",
    wallY: 590,
    groundY: 695,
    lampPos: { x: 1520, y: 200 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene2: {
    setting: "interior-modest",
    mood: "tense",
    wallY: 585,
    groundY: 695,
    lampPos: { x: 275, y: 240 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: false,
  },
  scene3: {
    setting: "village-morning",
    mood: "calm",
    wallY: 595,
    groundY: 695,
    lampPos: { x: 1560, y: 175 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene4: {
    setting: "village-morning",
    mood: "calm",
    wallY: 595,
    groundY: 695,
    lampPos: { x: 1520, y: 190 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene5: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 595,
    groundY: 695,
    lampPos: { x: 1520, y: 190 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene6: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 590,
    groundY: 695,
    lampPos: { x: 1560, y: 245 },
    steamPos: { x: -600, y: -600 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene7: {
    setting: "night-alley",
    mood: "calm",
    wallY: 595,
    groundY: 695,
    lampPos: { x: 1160, y: 278 },
    steamPos: { x: 960, y: 585 },
    fanPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
};

// ---------------------------------------------------------------------------
// Shared Rural Vegetation Helpers
// ---------------------------------------------------------------------------

const KashfulTuft: React.FC<{
  x: number;
  y: number;
  scale?: number;
  phase?: number;
}> = ({ x, y, scale = 1, phase = 0 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.06 + phase) * 7;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {[-14, -4, 6, 16].map((ox, i) => {
        const h = 72 + (i % 2) * 18;
        const tipX = ox * 1.4 + sway * (0.85 + i * 0.1);
        return (
          <g key={i}>
            <path
              d={`M ${ox * 0.4} 0 Q ${ox * 0.8 + sway * 0.4} ${-h * 0.5} ${tipX} ${-h}`}
              fill="none"
              stroke="#3f6212"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <ellipse
              cx={tipX}
              cy={-h - 8}
              rx={6}
              ry={18}
              transform={`rotate(${sway * 0.9}, ${tipX}, ${-h - 8})`}
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth={1.6}
            />
          </g>
        );
      })}
    </g>
  );
};

const PaddyCluster: React.FC<{
  x: number;
  y: number;
  scale?: number;
  scorched?: number; // 0 = lush green, 1 = gray-brown ash
}> = ({ x, y, scale = 1, scorched = 0 }) => {
  const leafColor = scorched > 0.6 ? "#57534e" : scorched > 0.25 ? "#854d0e" : "#16a34a";
  const tipColor = scorched > 0.6 ? "#44403c" : scorched > 0.25 ? "#a16207" : "#4ade80";
  const droop = scorched * 14;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {[-14, -6, 2, 10, 16].map((bx, i) => (
        <path
          key={i}
          d={`M ${bx * 0.3} 0 Q ${bx * 1.1} ${-24 + droop * 0.5} ${bx * 1.6} ${-38 + droop + (i % 2) * 6}`}
          fill="none"
          stroke={i % 2 === 0 ? leafColor : tipColor}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

// ===========================================================================
// 1. CanalBundBackdrop — খালের পাড় ও সেচ নালা (Scenes 1 & 6)
// ===========================================================================

export const CanalBundBackdrop: React.FC<{
  timeOfDay?: "morning" | "dusk";
  bundState?: "breached" | "repaired";
  waterBurstFrame?: number;
}> = ({
  timeOfDay = "morning",
  bundState = "breached",
  waterBurstFrame = 20,
}) => {
  const frame = useCurrentFrame();
  const isDusk = timeOfDay === "dusk";
  const waterShift = (frame * 2.2) % 64;
  const burstElapsed = Math.max(0, frame - waterBurstFrame);
  const burstPulse =
    bundState === "breached"
      ? 1 + Math.sin(burstElapsed * 0.32) * 0.12
      : 1;

  return (
    <g>
      <defs>
        <linearGradient id={`p9-cb-sky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDusk ? "#1e3a8a" : "#0284c7"} />
          <stop offset="52%" stopColor={isDusk ? "#f59e0b" : "#7dd3fc"} />
          <stop offset="100%" stopColor={isDusk ? "#fde68a" : "#fef9c3"} />
        </linearGradient>
        <linearGradient id="p9-cb-canal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDusk ? "#0284c7" : "#0ea5e9"} />
          <stop offset="100%" stopColor={isDusk ? "#0369a1" : "#38bdf8"} />
        </linearGradient>
        <linearGradient id="p9-cb-bund" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
        <linearGradient id="p9-cb-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={isDusk ? "0.26" : "0.22"} />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Sky & Warm Sun */}
      <rect width={1920} height={1080} fill={`url(#p9-cb-sky-${timeOfDay})`} />
      <circle
        cx={isDusk ? 1560 : 1520}
        cy={isDusk ? 255 : 195}
        r={118}
        fill="#fef08a"
        opacity={0.32}
      />
      <circle
        cx={isDusk ? 1560 : 1520}
        cy={isDusk ? 255 : 195}
        r={54}
        fill={isDusk ? "#fbbf24" : "#fef08a"}
        opacity={0.88}
      />

      {/* Distant Village Foliage, Palm Trees & Mud Huts */}
      <g opacity={0.82}>
        <ellipse cx={210} cy={435} rx={195} ry={95} fill="#14532d" />
        <ellipse cx={740} cy={448} rx={210} ry={85} fill="#166534" />
        <ellipse cx={1620} cy={430} rx={230} ry={102} fill="#14532d" />
        {[465, 1180].map((px) => (
          <g key={px} transform={`translate(${px}, 545)`}>
            <path d="M -4 0 Q 2 -95 -2 -180" fill="none" stroke="#365314" strokeWidth={7} />
            {[-28, -8, 12, 32].map((ang, j) => (
              <path
                key={j}
                d={`M -2 -180 Q ${ang} -205 ${ang * 1.45} -166`}
                fill="none"
                stroke="#15803d"
                strokeWidth={5}
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}
        {/* Distant Thatched Hut Silhouette */}
        <path d="M 860 510 L 945 460 L 1030 510 Z" fill="#92400e" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={875} y={510} width={140} height={42} fill="#d6bc96" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Far Kashful Swaying Along Canal Horizon */}
      <KashfulTuft x={140} y={548} scale={0.78} phase={0.4} />
      <KashfulTuft x={330} y={545} scale={0.72} phase={1.5} />
      <KashfulTuft x={720} y={548} scale={0.75} phase={2.2} />
      <KashfulTuft x={980} y={548} scale={0.8} phase={3.1} />

      {/* Curved Irrigation Canal (`সেচ নালা`) */}
      <path
        d="M 0 535 Q 520 512 980 542 Q 1340 562 1920 535 L 1920 622 L 0 622 Z"
        fill="url(#p9-cb-canal)"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Animated Water Ripples */}
      <g stroke="#bae6fd" strokeWidth={2.8} strokeLinecap="round" opacity={0.72}>
        {[120, 380, 660, 940, 1260, 1580].map((rx, idx) => (
          <line
            key={rx}
            x1={(rx + waterShift) % 1920}
            y1={566 + (idx % 2) * 18}
            x2={((rx + waterShift) % 1920) + 52}
            y2={566 + (idx % 2) * 18}
          />
        ))}
      </g>

      {/* Main Earthen Bund & Foreground Ground (`groundY = 695`) */}
      <path
        d="M 0 590 Q 420 582 880 598 Q 1120 606 1300 618 L 1300 695 L 0 695 Z"
        fill="url(#p9-cb-bund)"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill={isDusk ? "#9a6b36" : "#b47d3e"}
        stroke={OUTLINE}
        strokeWidth={3.8}
      />
      {/* Grassy Bund Verge */}
      <path
        d="M 0 676 Q 480 666 960 682 L 960 696 L 0 696 Z"
        fill="#4d7c0f"
        stroke={OUTLINE}
        strokeWidth={2.4}
      />

      {/* Sturdy Bamboo Hitching Post (`বাঁশের খুঁটি`, x = 540) where Fazlu leans */}
      <g transform="translate(540, 695)">
        <ellipse cx={0} cy={3} rx={24} ry={6} fill="rgba(2, 6, 23, 0.3)" />
        <rect
          x={-11}
          y={-195}
          width={22}
          height={195}
          rx={4}
          fill="#ca8a04"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {[-52, -108, -158].map((ny) => (
          <line
            key={ny}
            x1={-12}
            y1={ny}
            x2={12}
            y2={ny}
            stroke="#78350f"
            strokeWidth={3.6}
          />
        ))}
      </g>

      {/* Right Side: Rohmat's Lush Green Paddy Seedbed (`রহমতের বীজতলা`) */}
      <g>
        <path
          d="M 1220 622 L 1920 612 L 1920 695 L 1220 695 Z"
          fill="#3f6212"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        {/* Seedbed Water Sheen */}
        <path
          d="M 1255 645 L 1910 638 L 1910 688 L 1240 688 Z"
          fill={bundState === "breached" ? "#92400e" : "#38bdf8"}
          opacity={bundState === "breached" ? 0.62 : 0.45}
        />
        {/* Lush Green Paddy Seedling Rows */}
        {[1290, 1380, 1470, 1560, 1650, 1740, 1830].map((px, idx) => (
          <PaddyCluster
            key={px}
            x={px}
            y={668 + (idx % 2) * 14}
            scale={0.95}
          />
        ))}
      </g>

      {/* Bund Breach vs Bamboo-Mat & Clay Repair (`x = 1100..1260`) */}
      {bundState === "breached" ? (
        <g transform="translate(1180, 642)">
          {/* Jagged Muddy Rat-Hole Breach Gap */}
          <path
            d="M -68 -40 C -44 -20, -18 -26, 4 -42 L 42 52 L -74 52 Z"
            fill="#57361a"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Gushing Muddy Water Torrent Spilling into Seedbed */}
          <g transform={`scale(${burstPulse})`}>
            <path
              d="M -52 -30 Q -10 -12 36 18 Q 92 42 152 48 L 136 58 Q 62 56 -22 34 Z"
              fill="#a16207"
              stroke={OUTLINE}
              strokeWidth={3}
              opacity={0.9}
            />
            <path
              d={`M -34 -18 Q ${8 + (frame % 12)} 6 72 34`}
              fill="none"
              stroke="#fef3c7"
              strokeWidth={3.2}
              strokeDasharray="10 8"
              opacity={0.78}
            />
            <circle cx={48 + (frame % 16)} cy={12} r={5} fill="#fef3c7" opacity={0.75} />
            <circle cx={82 + (frame % 14)} cy={26} r={4} fill="#fef3c7" opacity={0.7} />
          </g>
        </g>
      ) : (
        <g transform="translate(1180, 642)">
          {/* Packed Dark Clay Base (`এঁটেল মাটি`) */}
          <path
            d="M -78 52 L -66 -32 C -26 -42, 26 -42, 66 -32 L 78 52 Z"
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Woven Bamboo Mat (`বাঁশের চাটাই`) + Stakes */}
          <rect
            x={-58}
            y={-26}
            width={116}
            height={68}
            rx={4}
            fill="#ca8a04"
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          {[-38, -14, 10, 34].map((vx) => (
            <line
              key={vx}
              x1={vx}
              y1={-26}
              x2={vx}
              y2={42}
              stroke="#78350f"
              strokeWidth={3}
            />
          ))}
          {[-8, 12, 30].map((hy) => (
            <line
              key={hy}
              x1={-56}
              y1={hy}
              x2={56}
              y2={hy}
              stroke="#a16207"
              strokeWidth={2.6}
            />
          ))}
          {/* Securing Bamboo Pegs */}
          {[-56, 0, 56].map((px) => (
            <rect
              key={px}
              x={px - 5}
              y={-44}
              width={10}
              height={88}
              rx={3}
              fill="#92400e"
              stroke={OUTLINE}
              strokeWidth={3}
            />
          ))}
        </g>
      )}

      {/* Foreground Framing Kashful & Soft Sunbeam */}
      <KashfulTuft x={92} y={718} scale={1.1} phase={0.8} />
      <KashfulTuft x={1835} y={715} scale={1.08} phase={2.5} />
      <polygon
        points="1460,80 1840,80 1220,820 740,820"
        fill="url(#p9-cb-beam)"
      />
    </g>
  );
};

// ===========================================================================
// 2. DispensaryInteriorBackdrop — মকবুল ডাক্তারের মাটির ডিসপেনসারি (Scene 2)
// ===========================================================================

export const DispensaryInteriorBackdrop: React.FC<{
  bottleShake?: number;
}> = ({ bottleShake = 0 }) => {
  const frame = useCurrentFrame();
  const curtainSway = Math.sin(frame * 0.05) * 5;
  const rattle = bottleShake > 0 ? Math.sin(frame * 1.4) * bottleShake : 0;

  return (
    <g>
      <defs>
        <linearGradient id="p9-disp-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe2cc" />
          <stop offset="100%" stopColor="#cfb58e" />
        </linearGradient>
        <linearGradient id="p9-disp-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b0895e" />
          <stop offset="100%" stopColor="#7c5634" />
        </linearGradient>
        <linearGradient id="p9-disp-sunshaft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Mud-Plaster Walls */}
      <rect width={1920} height={1080} fill="url(#p9-disp-wall)" />
      {/* Subtle Mud Wall Dado Band */}
      <rect
        x={0}
        y={540}
        width={1920}
        height={155}
        fill="#b8986b"
        stroke={OUTLINE}
        strokeWidth={2.5}
      />

      {/* Timber Roof Beams & Vertical Mud-Room Posts */}
      <rect
        x={0}
        y={0}
        width={1920}
        height={58}
        fill="#5c210e"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {[96, 460, 1210, 1825].map((px) => (
        <rect
          key={px}
          x={px - 16}
          y={58}
          width={32}
          height={637}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      ))}

      {/* LEFT CURTAINED DOORWAY: Sunlit Courtyard with Neem & Tulsi Outside (`x=140..410`) */}
      <g>
        <rect
          x={145}
          y={155}
          width={260}
          height={540}
          fill="#bae6fd"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Sunlit Exterior Ground */}
        <rect x={145} y={565} width={260} height={130} fill="#d99b52" />
        {/* Neem Tree Foliage Outside */}
        <path d="M 210 565 L 220 350" stroke="#78350f" strokeWidth={14} />
        <ellipse cx={230} cy={305} rx={115} ry={78} fill="#15803d" stroke={OUTLINE} strokeWidth={3} />
        <ellipse cx={305} cy={340} rx={75} ry={54} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.8} />
        {/* Sacred Tulsi Plant in Terracotta Planter Outside */}
        <g transform="translate(330, 565)">
          <path d="M -22 -42 L 22 -42 L 16 0 L -16 0 Z" fill="#c2410c" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={0} cy={-58} rx={24} ry={18} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.8} />
          <line x1={0} y1={-74} x2={0} y2={-86} stroke="#4d7c0f" strokeWidth={3} />
        </g>

        {/* Swaying Striped Door Curtain (`পর্দা`) */}
        <line x1={138} y1={164} x2={412} y2={164} stroke="#451a03" strokeWidth={6} />
        <path
          d={`M 148 166 L 238 166 Q ${220 + curtainSway} 420 ${202 + curtainSway} 660 L 148 660 Z`}
          fill="#0284c7"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <line x1={174} y1={168} x2={166 + curtainSway * 0.5} y2={658} stroke="#e0f2fe" strokeWidth={6} />
      </g>

      {/* Framed Dispensary Sign Above Table (`x=630..1190, y=95`) */}
      <g transform="translate(910, 118)">
        <rect
          x={-260}
          y={-28}
          width={520}
          height={56}
          rx={8}
          fill="#0369a1"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={-250}
          y={-20}
          width={500}
          height={40}
          rx={5}
          fill="#0284c7"
          stroke="#fbbf24"
          strokeWidth={2.6}
        />
        <text
          x={0}
          y={9}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={23}
          fontWeight={700}
          fontFamily={FONT_STACK}
        >
          {SIGNBOARD_TEXT}
        </text>
      </g>

      {/* Human Skeleton Anatomy Wall Chart (`মানব কঙ্কাল চার্ট`, x = 600..780) */}
      <g transform="translate(690, 295)">
        <rect
          x={-78}
          y={-110}
          width={156}
          height={216}
          rx={4}
          fill="#fefce8"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect x={-82} y={-114} width={164} height={12} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={2.8} />
        {/* Crisp Vector Skeleton Silhouette */}
        <g stroke="#334155" strokeWidth={2.8} fill="#e2e8f0" strokeLinecap="round">
          <circle cx={0} cy={-66} r={16} />
          <circle cx={-5} cy={-68} r={2.5} fill="#0f172a" />
          <circle cx={5} cy={-68} r={2.5} fill="#0f172a" />
          <line x1={0} y1={-50} x2={0} y2={16} strokeWidth={4} />
          {[-38, -28, -18, -8].map((ry) => (
            <path key={ry} d={`M -20 ${ry} Q 0 ${ry + 5} 20 ${ry}`} fill="none" />
          ))}
          <ellipse cx={0} cy={18} rx={18} ry={8} />
          <path d="M -24 -42 L -36 -10 L -32 24 M 24 -42 L 36 -10 L 32 24" fill="none" />
          <path d="M -12 24 L -16 74 M 12 24 L 16 74" fill="none" />
        </g>
        <text
          x={0}
          y={94}
          textAnchor="middle"
          fill="#0f172a"
          fontSize={13}
          fontWeight={700}
          fontFamily={FONT_STACK}
        >
          মানব দেহ-তত্ত্ব
        </text>
      </g>

      {/* Glass-Front Medicine Showcase (`কাচের আলমারি`, x = 1290..1740) */}
      <g transform="translate(1515, 695)">
        {/* Wooden Cabinet Frame */}
        <rect
          x={-215}
          y={-490}
          width={430}
          height={490}
          rx={6}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={-195}
          y={-470}
          width={390}
          height={335}
          fill="#3f1408"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {/* Lower Wooden Drawers */}
        <rect x={-195} y={-120} width={190} height={105} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={5} y={-120} width={190} height={105} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
        <circle cx={-100} cy={-68} r={6} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={100} cy={-68} r={6} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />

        {/* 3 Shelves of Colorful Syrup Bottles & Ointment Jars */}
        {[-370, -260, -145].map((sy, sIdx) => (
          <g key={sy}>
            <rect
              x={-195}
              y={sy}
              width={390}
              height={12}
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            {[-150, -90, -30, 30, 90, 150].map((bx, bIdx) => {
              const colors = ["#b45309", "#15803d", "#dc2626", "#0284c7", "#d97706", "#7c3aed"];
              const isJar = (sIdx + bIdx) % 3 === 2;
              const shakeRot = rattle * ((bIdx % 2 === 0 ? 1 : -1) * 4.5);
              return (
                <g
                  key={bx}
                  transform={`translate(${bx}, ${sy}) rotate(${shakeRot})`}
                >
                  {isJar ? (
                    <>
                      <rect
                        x={-16}
                        y={-34}
                        width={32}
                        height={34}
                        rx={5}
                        fill="#e2e8f0"
                        stroke={OUTLINE}
                        strokeWidth={2.8}
                      />
                      <rect
                        x={-17}
                        y={-41}
                        width={34}
                        height={8}
                        rx={2}
                        fill="#0f172a"
                      />
                      <rect x={-11} y={-24} width={22} height={14} fill="#fef08a" stroke={OUTLINE} strokeWidth={1.6} />
                    </>
                  ) : (
                    <>
                      <rect
                        x={-12}
                        y={-52}
                        width={24}
                        height={52}
                        rx={4}
                        fill={colors[(sIdx + bIdx) % colors.length]}
                        stroke={OUTLINE}
                        strokeWidth={2.8}
                      />
                      <rect
                        x={-6}
                        y={-64}
                        width={12}
                        height={12}
                        fill={colors[(sIdx + bIdx) % colors.length]}
                        stroke={OUTLINE}
                        strokeWidth={2.4}
                      />
                      <rect x={-8} y={-69} width={16} height={6} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
                      <rect x={-9} y={-38} width={18} height={22} fill="#fefce8" stroke={OUTLINE} strokeWidth={1.6} />
                    </>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {/* Glass Door Sheen */}
        <polygon
          points="-185,-465 -90,-465 -190,-145 -195,-145"
          fill="#ffffff"
          opacity={0.11}
        />
        <line x1={0} y1={-470} x2={0} y2={-135} stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Floor (`groundY = 695`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p9-disp-floor)"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />

      {/* Rickety Wooden Consultation Table (`কাঠের টেবিল`, top y = 565, x = 780..1140) */}
      <g transform="translate(960, 0)">
        <ellipse cx={0} cy={698} rx={195} ry={12} fill="rgba(2, 6, 23, 0.25)" />
        {/* Table Legs */}
        <rect x={-165} y={580} width={18} height={115} fill="#5c210e" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={147} y={580} width={18} height={115} fill="#5c210e" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Table Apron & Drawer */}
        <rect x={-160} y={578} width={320} height={36} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Table Top */}
        <rect x={-185} y={565} width={370} height={18} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />

        {/* Old Register Book, Inkpot & Pen */}
        <g transform="translate(-45, 565)">
          <polygon points="-44,0 -34,-12 46,-12 38,0" fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
          <polygon points="-38,-2 -30,-11 40,-11 33,-2" fill="#fefce8" stroke={OUTLINE} strokeWidth={2} />
          <line x1={2} y1={-11} x2={2} y2={-2} stroke="#94a3b8" strokeWidth={2} />
        </g>
        <g transform="translate(75, 565)">
          <rect x={-12} y={-18} width={24} height={18} rx={3} fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} />
          <rect x={-7} y={-23} width={14} height={6} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
        </g>
      </g>

      {/* Warm Diagonal Sunlight Shaft from Doorway (`0px` stroke) */}
      <polygon
        points="150,160 400,160 1120,820 560,820"
        fill="url(#p9-disp-sunshaft)"
      />
    </g>
  );
};

// ===========================================================================
// 3. FazluCourtyardBackdrop — ফজলু মিয়ার উঠান ও বারান্দা (Scene 3)
// ===========================================================================

export const FazluCourtyardBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const doveBob = Math.sin(frame * 0.1) * 1.8;

  return (
    <g>
      <defs>
        <linearGradient id="p9-fc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="55%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="p9-fc-courtyard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d99b52" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="p9-fc-sunbeam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Bright Blazing Noon Sky & Sun */}
      <rect width={1920} height={1080} fill="url(#p9-fc-sky)" />
      <circle cx={1580} cy={155} r={120} fill="#fef08a" opacity={0.34} />
      <circle cx={1580} cy={155} r={54} fill="#fef08a" opacity={0.92} />

      {/* Distant Bamboo Clump & Village Horizon */}
      <g opacity={0.78}>
        <ellipse cx={1040} cy={470} rx={210} ry={95} fill="#15803d" />
        <ellipse cx={1310} cy={480} rx={170} ry={82} fill="#166534" />
      </g>
      <rect
        x={0}
        y={595}
        width={1920}
        height={100}
        fill="#65a30d"
        stroke={OUTLINE}
        strokeWidth={2.4}
      />

      {/* Sun-Baked Cracked Earthen Courtyard (`groundY = 695`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p9-fc-courtyard)"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />
      {/* Dry Mud Cracks */}
      <g stroke="#78350f" strokeWidth={2.4} fill="none" opacity={0.45}>
        <path d="M 880 730 L 940 742 L 980 732 M 940 742 L 955 765" />
        <path d="M 1180 722 L 1235 738 L 1285 726 M 1235 738 L 1215 760" />
        <path d="M 1460 745 L 1520 755 L 1560 740" />
      </g>

      {/* Humble Mud House & Shaded Verandah (`মাটির ঘর ও দাওয়া`, x=60..860) */}
      <g>
        {/* Main Mud Wall */}
        <rect
          x={110}
          y={330}
          width={680}
          height={338}
          fill="#d6bc96"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Dark Wooden Doorway */}
        <rect
          x={220}
          y={420}
          width={145}
          height={248}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Thatched Straw Roof (`খড়ের চাল`) */}
        <path
          d="M 55 348 L 175 190 L 725 190 L 855 348 Z"
          fill="#a16207"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {[200, 310, 420, 530, 640, 750].map((sx) => (
          <line
            key={sx}
            x1={sx}
            y1={194}
            x2={sx - 18}
            y2={346}
            stroke="#78350f"
            strokeWidth={3}
          />
        ))}
        {/* Verandah Timber Posts */}
        <rect x={125} y={348} width={22} height={320} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={446} y={348} width={22} height={320} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={775} y={348} width={22} height={320} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />

        {/* Hanging Rusty Iron Survey Chain & Measuring Tape on Post (`x=458, y=425`) */}
        <g transform="translate(458, 425)">
          <circle cx={0} cy={0} r={5} fill="#0f172a" />
          {/* Rusty Iron Survey Chain Loops */}
          <path
            d="M 0 0 C -18 28, -14 68, 0 82 C 14 68, 18 28, 0 0 Z"
            fill="none"
            stroke="#7c2d12"
            strokeWidth={6.5}
            strokeDasharray="8 5"
          />
          <path
            d="M 0 0 C -18 28, -14 68, 0 82 C 14 68, 18 28, 0 0 Z"
            fill="none"
            stroke="#b45309"
            strokeWidth={2.4}
            strokeDasharray="8 5"
          />
          {/* Coiled Yellow/Leather Measuring Tape */}
          <g transform="translate(18, 28)">
            <circle cx={0} cy={0} r={16} fill="#eab308" stroke={OUTLINE} strokeWidth={3.2} />
            <circle cx={0} cy={0} r={6} fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
          </g>
        </g>

        {/* Verandah Raised Mud Plinth (`দাওয়া`, top y = 668, base y = 695) */}
        <rect
          x={85}
          y={668}
          width={740}
          height={27}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Bamboo Macha Bench (`বাঁশের মাচা`, x = 515..775, seat y = 652) */}
        <g transform="translate(645, 695)">
          <rect x={-105} y={-42} width={14} height={42} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
          <rect x={91} y={-42} width={14} height={42} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
          <rect
            x={-125}
            y={-56}
            width={250}
            height={16}
            rx={4}
            fill="#ca8a04"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <line x1={-110} y1={-48} x2={110} y2={-48} stroke="#854d0e" strokeWidth={2.5} />
        </g>
      </g>

      {/* Right Side: Leafy Guava Tree (`পেয়ারা গাছ`) with Perched Spotted Dove (`ঘুঘু`) */}
      <g transform="translate(1615, 695)">
        <ellipse cx={-25} cy={3} rx={125} ry={16} fill="rgba(2, 6, 23, 0.24)" />
        {/* Gnarled Guava Trunk & Branch */}
        <path
          d="M -22 0 C -18 -95, -14 -195, -24 -290 L 18 -290 C 12 -195, 16 -95, 22 0 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <path
          d="M -16 -245 Q -95 -290 -145 -315"
          fill="none"
          stroke="#78350f"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <path
          d="M -16 -245 Q -95 -290 -145 -315"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={16}
          strokeLinecap="round"
          opacity={0.22}
        />
        {/* Multi-Lobe Lush Canopy */}
        <ellipse cx={-75} cy={-350} rx={145} ry={96} fill="#15803d" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={85} cy={-340} rx={130} ry={88} fill="#166534" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={0} cy={-410} rx={155} ry={98} fill="#16a34a" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Ripening Guavas (`পেয়ারা`) */}
        {[
          [-110, -295],
          [-25, -335],
          [75, -285],
          [125, -335],
        ].map(([gx, gy], i) => (
          <circle
            key={i}
            cx={gx}
            cy={gy}
            r={11}
            fill="#bef264"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
        ))}
        {/* Resting Spotted Dove (`ঘুঘু পাখি`) Perched on Left Branch */}
        <g transform={`translate(-100, -314) translate(0, ${doveBob})`}>
          <ellipse cx={0} cy={0} rx={16} ry={10} fill="#a8a29e" stroke={OUTLINE} strokeWidth={2.5} />
          <circle cx={12} cy={-9} r={7.5} fill="#d6d3d1" stroke={OUTLINE} strokeWidth={2.5} />
          <polygon points="18,-9 25,-7 18,-5" fill="#475569" />
          <polygon points="-14,2 -28,10 -16,9" fill="#78716c" stroke={OUTLINE} strokeWidth={2} />
          <circle cx={14} cy={-10} r={1.8} fill="#0f172a" />
          <path d="M 4 -4 Q 9 -1 4 2" fill="none" stroke="#1e293b" strokeWidth={2} />
        </g>
      </g>

      {/* Blazing Noon Sunbeam */}
      <polygon
        points="1520,95 1860,95 1120,840 620,840"
        fill="url(#p9-fc-sunbeam)"
      />
    </g>
  );
};

// ===========================================================================
// 4. BeelBorderBackdrop — ফজলুর নিচু জমির সীমানা (Scenes 4 & 5)
// ===========================================================================

export const BeelBorderBackdrop: React.FC<{
  lineState?: "old" | "corrected";
}> = ({ lineState = "old" }) => {
  const frame = useCurrentFrame();
  const flagFlutter = Math.sin(frame * 0.18) * 4;
  const egretPeck = Math.sin(frame * 0.08) * 6;

  return (
    <g>
      <defs>
        <linearGradient id="p9-beel-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0369a1" />
          <stop offset="56%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="p9-beel-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c29b61" />
          <stop offset="100%" stopColor="#7c562c" />
        </linearGradient>
      </defs>

      {/* Late-Afternoon Sky */}
      <rect width={1920} height={1080} fill="url(#p9-beel-sky)" />
      <circle cx={1520} cy={190} r={96} fill="#fef08a" opacity={0.3} />
      <circle cx={1520} cy={190} r={46} fill="#fef08a" opacity={0.86} />

      {/* Distant Beel Embankment Foliage */}
      <g opacity={0.78}>
        <ellipse cx={290} cy={455} rx={210} ry={85} fill="#14532d" />
        <ellipse cx={960} cy={470} rx={240} ry={78} fill="#15803d" />
        <ellipse cx={1630} cy={455} rx={210} ry={88} fill="#14532d" />
      </g>

      {/* Far Mudbank Horizon (y = 535..615) */}
      <rect
        x={0}
        y={540}
        width={1920}
        height={75}
        fill="#65a30d"
        stroke={OUTLINE}
        strokeWidth={2.4}
      />

      {/* Distant Two White Egrets (`দুটি সাদা বক`) Pecking Near Shallow Bank (1.8px soft strokes) */}
      <g stroke="#334155" strokeWidth={1.8} opacity={0.86}>
        {/* Egret 1 */}
        <g transform="translate(460, 568)">
          <line x1={-4} y1={0} x2={-4} y2={24} />
          <line x1={4} y1={0} x2={4} y2={24} />
          <ellipse cx={0} cy={-4} rx={16} ry={9} fill="#f8fafc" />
          <path d={`M 12 -6 Q 18 -22 ${20 + egretPeck * 0.4} -26`} fill="none" stroke="#f8fafc" strokeWidth={4.5} />
          <path d={`M 12 -6 Q 18 -22 ${20 + egretPeck * 0.4} -26`} fill="none" />
          <circle cx={20 + egretPeck * 0.4} cy={-27} r={4.5} fill="#f8fafc" />
          <polygon points={`${24 + egretPeck * 0.4},-28 ${34 + egretPeck * 0.4},-25 ${24 + egretPeck * 0.4},-24`} fill="#f59e0b" stroke="none" />
        </g>
        {/* Egret 2 */}
        <g transform="translate(530, 578) scale(0.9)">
          <line x1={-4} y1={0} x2={-4} y2={22} />
          <line x1={4} y1={0} x2={4} y2={22} />
          <ellipse cx={0} cy={-4} rx={15} ry={8} fill="#f8fafc" />
          <path d={`M -10 -6 Q -18 -16 ${-22 - egretPeck * 0.5} 4`} fill="none" stroke="#f8fafc" strokeWidth={4} />
          <circle cx={-22 - egretPeck * 0.5} cy={5} r={4} fill="#f8fafc" />
        </g>
      </g>

      {/* Main Beel Ground (`groundY = 695`) */}
      <rect
        x={0}
        y={615}
        width={1920}
        height={465}
        fill="url(#p9-beel-ground)"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />

      {/* LEFT: Sweet Freshwater Irrigation Canal (`মিঠা পানির নালা`) */}
      <path
        d="M 0 605 L 340 605 C 390 665, 360 760, 290 860 L 0 860 Z"
        fill="#38bdf8"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />
      <path
        d="M 55 648 Q 160 638 265 654 M 35 712 Q 145 700 245 718"
        fill="none"
        stroke="#e0f2fe"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.75}
      />

      {/* RIGHT: Darker Brackish Saline Tidal Canal (`দক্ষিণ খালের লোনা জোয়ারের খাল`) */}
      <path
        d="M 1570 605 L 1920 605 L 1920 880 L 1630 880 C 1550 765, 1525 668, 1570 605 Z"
        fill="#134e4a"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <path
        d="M 1615 652 Q 1740 642 1875 658 M 1630 718 Q 1755 708 1885 725"
        fill="none"
        stroke="#5eead4"
        strokeWidth={2.6}
        opacity={0.45}
      />
      {/* Tidal High-Water Gauge Stake */}
      <g transform="translate(1595, 650)">
        <rect x={-5} y={-88} width={10} height={110} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <line x1={-6} y1={-56} x2={6} y2={-56} stroke="#ef4444" strokeWidth={4} />
        <line x1={-6} y1={-32} x2={6} y2={-32} stroke="#fef08a" strokeWidth={3} />
      </g>

      {/* CENTER-RIGHT: Elevated Safe Earthen Mound (`১০ হাত উঁচু ঢিবি`, x = 1140..1520) */}
      <path
        d="M 1080 695 C 1150 635, 1210 622, 1340 622 C 1450 622, 1500 645, 1545 695 Z"
        fill="#a16207"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <path
        d="M 1160 658 Q 1340 644 1485 662"
        fill="none"
        stroke="#65a30d"
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.65}
      />

      {/* Pipeline Chalk Line & Red Survey Flags (`old` low-lying vs `corrected` high-mound) */}
      {lineState === "old" ? (
        <g>
          {/* Low-Lying Chalked Pipeline Trench Line */}
          <path
            d="M 410 688 Q 680 676 1020 688"
            fill="none"
            stroke="#f8fafc"
            strokeWidth={7}
            strokeDasharray="16 10"
            strokeLinecap="round"
          />
          {[560, 880].map((fx) => (
            <g key={fx} transform={`translate(${fx}, 684)`}>
              <rect x={-3} y={-84} width={6} height={88} fill="#ca8a04" stroke={OUTLINE} strokeWidth={2.8} />
              <path
                d={`M 3 -82 Q 22 ${-84 + flagFlutter} 40 -74 L 34 -64 L 42 ${-54 + flagFlutter * 0.6} Q 22 -52 3 -54 Z`}
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
            </g>
          ))}
        </g>
      ) : (
        <g>
          {/* Smudged / Cancelled Old Low Line */}
          <path
            d="M 420 688 Q 680 678 980 688"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={4}
            strokeDasharray="8 14"
            opacity={0.32}
          />
          {/* Freshly Dug Safe Elevated Trench & Chalk Line on High Mound (`১০ হাত উঁচু ঢিবি`) */}
          <path
            d="M 1140 654 Q 1335 636 1500 658"
            fill="none"
            stroke="#57361a"
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M 1140 646 Q 1335 628 1500 650"
            fill="none"
            stroke="#ffffff"
            strokeWidth={6}
            strokeDasharray="14 8"
            strokeLinecap="round"
          />
          {[1225, 1445].map((fx) => (
            <g key={fx} transform={`translate(${fx}, 636)`}>
              <rect x={-3.5} y={-88} width={7} height={92} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3} />
              <path
                d={`M 3.5 -86 Q 24 ${-88 + flagFlutter} 44 -78 L 36 -66 L 45 ${-56 + flagFlutter * 0.6} Q 24 -54 3.5 -56 Z`}
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={3}
              />
            </g>
          ))}
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 5. SalineVisionOverlay — লোনা পানিতে সবুজ ধান পুড়ে ছাই হওয়ার দৃশ্য (Scene 4, seg 57)
// ===========================================================================

export const SalineVisionOverlay: React.FC<{
  progress?: number;
}> = ({ progress }) => {
  const frame = useCurrentFrame();
  const p =
    progress ??
    interpolate(frame, [0, 96], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const chugY = Math.sin(frame * 0.9) * 3.5;

  return (
    <g>
      <defs>
        <linearGradient id="p9-vision-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="55%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
        <radialGradient id="p9-vision-rim" cx="50%" cy="50%" r="70%">
          <stop offset="55%" stopColor="rgba(2, 6, 23, 0)" />
          <stop offset="100%" stopColor="rgba(2, 6, 23, 0.88)" />
        </radialGradient>
      </defs>

      {/* Completely Opaque Vision Backdrop (Zero Cross-Fade Bleed) */}
      <rect width={1920} height={1080} fill="url(#p9-vision-bg)" />

      {/* Dramatic Framed Nightmare Canvas */}
      <rect
        x={140}
        y={100}
        width={1640}
        height={670}
        rx={28}
        fill="#0f172a"
        stroke="#f59e0b"
        strokeWidth={6}
      />

      {/* Poisonous Twilight Sky Inside Vision */}
      <rect
        x={152}
        y={112}
        width={1616}
        height={418}
        rx={20}
        fill="#334155"
        opacity={0.85}
      />
      {/* Scorched Earth Field Inside Vision */}
      <rect
        x={152}
        y={525}
        width={1616}
        height={232}
        rx={16}
        fill="#44403c"
        stroke={OUTLINE}
        strokeWidth={3}
      />

      {/* Shallow Tubewell Pipe Pumping Brackish Saline Water (`স্যালো-টিউবওয়েল`) */}
      <g transform={`translate(340, ${475 + chugY})`}>
        <rect x={-38} y={-95} width={28} height={150} fill="#64748b" stroke={OUTLINE} strokeWidth={4} />
        <path
          d="M -36 -85 L 145 -85 L 145 -52 L -10 -52 Z"
          fill="#94a3b8"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect x={135} y={-92} width={16} height={46} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Murky Brackish Water Surge & Salt Crystals (`লোনা পানি`) */}
      <g>
        <path
          d={`M 488 402 C 620 402, 740 500, 960 560 C 1180 618, 1480 615, 1740 605 L 1740 735 L 480 735 C 485 605, 515 470, 488 402 Z`}
          fill="#0f766e"
          opacity={0.78}
        />
        {/* White Salt Crystal Flecks Sweeping Across */}
        {Array.from({ length: 16 }, (_, i) => {
          const sx = 540 + ((i * 85 + frame * 9) % 1160);
          const sy = 560 + (i % 4) * 36;
          return (
            <polygon
              key={i}
              points={`${sx},${sy - 5} ${sx + 5},${sy} ${sx},${sy + 5} ${sx - 5},${sy}`}
              fill="#f8fafc"
              opacity={0.78}
            />
          );
        })}
      </g>

      {/* Lush Green Paddy Turning Into Scorched Gray Ash (`সবুজ ধান পুইড়া ছাই`) */}
      {[680, 820, 960, 1100, 1240, 1380, 1520, 1650].map((px, idx) => {
        const threshold = idx / 8;
        const scorched = Math.max(0, Math.min(1, (p * 1.25 - threshold) * 2.2));
        return (
          <g key={px}>
            <PaddyCluster
              x={px}
              y={590 + (idx % 2) * 42}
              scale={1.45}
              scorched={scorched}
            />
            {scorched > 0.45 && (
              <path
                d={`M ${px} ${515 - ((frame + idx * 11) % 36)} Q ${px - 10} ${495 - ((frame + idx * 11) % 36)} ${px + 4} ${475 - ((frame + idx * 11) % 36)}`}
                fill="none"
                stroke="#94a3b8"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.55}
              />
            )}
          </g>
        );
      })}

      {/* Warning Caption Stamp Inside Frame */}
      <g transform="translate(960, 185)">
        <rect
          x={-260}
          y={-34}
          width={520}
          height={64}
          rx={14}
          fill="rgba(127, 29, 29, 0.9)"
          stroke="#fbbf24"
          strokeWidth={3.5}
        />
        <text
          x={0}
          y={10}
          textAnchor="middle"
          fill="#fef08a"
          fontSize={32}
          fontWeight={700}
          fontFamily={FONT_STACK}
        >
          লোনা জোয়ারে সবুজ ধান পুইড়া ছাই!
        </text>
      </g>

      {/* Outer Vignette (`0px` stroke) */}
      <rect width={1920} height={1080} fill="url(#p9-vision-rim)" />
    </g>
  );
};

// ===========================================================================
// 6. DispensaryVerandahNightBackdrop — ডিসপেনসারির বারান্দা ও তারাভরা আকাশ (Scene 7)
// ===========================================================================

export const DispensaryVerandahNightBackdrop: React.FC<{
  starrySkyPanProgress?: number;
}> = ({ starrySkyPanProgress = 0 }) => {
  const frame = useCurrentFrame();
  const clampedPan = Math.max(0, Math.min(1, starrySkyPanProgress));
  const flicker = 1 + Math.sin(frame * 0.45) * 0.1;
  const verandahShiftY = clampedPan * 220;

  const stars = React.useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        x: ((i * 193 + 71) % 1840) + 40,
        y: ((i * 97 + 33) % 410) + 28,
        r: 1.5 + (i % 3) * 0.9,
        phase: i * 0.65,
      })),
    []
  );

  return (
    <g>
      <defs>
        <linearGradient id="p9-night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <radialGradient id="p9-lantern-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
          <stop offset="48%" stopColor="#f59e0b" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Starry Rural Night Sky */}
      <rect width={1920} height={1080} fill="url(#p9-night-sky)" />

      {/* Twinkling Starfield */}
      {stars.map((s, idx) => {
        const tw = 0.42 + 0.58 * Math.abs(Math.sin(frame * 0.08 + s.phase));
        return (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fef9c3"
            opacity={tw * (0.68 + clampedPan * 0.32)}
          />
        );
      })}

      {/* Crescent Moon & Halo (`0px` stroke) */}
      <g transform={`translate(1590, ${135 - clampedPan * 28})`}>
        <circle cx={0} cy={0} r={68} fill="rgba(254, 249, 195, 0.14)" />
        <path
          d="M -18 -26 A 28 28 0 1 0 24 22 A 22 22 0 1 1 -18 -26 Z"
          fill="#fef08a"
        />
      </g>

      {/* Distant Night Banyan Silhouette */}
      <g transform={`translate(0, ${verandahShiftY})`} opacity={0.85}>
        <ellipse cx={160} cy={520} rx={190} ry={110} fill="#020617" />
        <ellipse cx={1760} cy={515} rx={195} ry={115} fill="#020617" />
      </g>

      {/* Warm Evening Dispensary Verandah & Courtyard */}
      <g transform={`translate(0, ${verandahShiftY})`}>
        {/* Swept Evening Courtyard (`groundY = 695`) */}
        <rect
          x={0}
          y={695}
          width={1920}
          height={385}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />

        {/* Dispensary Mud Wall & Verandah Porch (`x = 260..1660`) */}
        <rect
          x={310}
          y={285}
          width={1300}
          height={383}
          fill="#8c6d46"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={310}
          y={285}
          width={1300}
          height={383}
          fill="rgba(251, 191, 36, 0.12)"
        />
        {/* Wooden Doorway Behind Chowki */}
        <rect
          x={440}
          y={395}
          width={150}
          height={273}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Sloped Verandah Tin/Thatch Roof */}
        <path
          d="M 235 300 L 365 185 L 1555 185 L 1685 300 Z"
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Dispensary Signboard */}
        <g transform="translate(960, 232)">
          <rect
            x={-240}
            y={-24}
            width={480}
            height={48}
            rx={6}
            fill="#0369a1"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <text
            x={0}
            y={8}
            textAnchor="middle"
            fill="#fef9c3"
            fontSize={22}
            fontWeight={700}
            fontFamily={FONT_STACK}
          >
            {SIGNBOARD_TEXT}
          </text>
        </g>

        {/* Verandah Timber Pillars */}
        <rect x={335} y={300} width={24} height={368} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={1560} y={300} width={24} height={368} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        {/* Verandah Plinth (`top y=668, groundY=695`) */}
        <rect
          x={280}
          y={668}
          width={1360}
          height={27}
          fill="#5c210e"
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Warm Hanging Hurricane Lantern Glow (`0px` stroke) */}
        <circle cx={1160} cy={292} r={340 * flicker} fill="url(#p9-lantern-glow)" />

        {/* Hanging Hurricane Lantern (`হারিকেন`, x=1160, y=265) */}
        <g transform="translate(1160, 265)">
          <line x1={0} y1={-14} x2={0} y2={6} stroke={OUTLINE} strokeWidth={4} />
          <path d="M -12 8 C -12 -6, 12 -6, 12 8" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-16} y={8} width={32} height={8} rx={2} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
          <rect x={-14} y={16} width={28} height={32} rx={6} fill="#fef08a" stroke={OUTLINE} strokeWidth={3} />
          <ellipse cx={0} cy={32} rx={6} ry={9} fill="#f97316" />
          <rect x={-18} y={48} width={36} height={9} rx={2} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
        </g>

        {/* Wooden Chowki Table (`চৌকি`, surface y=618) with Muri Bowl & Hot Peyaju */}
        <g transform="translate(960, 668)">
          <rect x={-155} y={-40} width={16} height={40} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={139} y={-40} width={16} height={40} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
          <rect
            x={-175}
            y={-52}
            width={350}
            height={16}
            rx={4}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Clay Bowl (`মাটির সানকি`) Heaped with White Muri (`মুড়ি`) */}
          <g transform="translate(-58, -52)">
            <path
              d="M -42 -12 C -24 -34, 24 -34, 42 -12 Z"
              fill="#fef3c7"
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
            <path
              d="M -46 -14 L 46 -14 C 40 2, 20 4, 0 4 C -20 4, -40 2, -46 -14 Z"
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
          </g>
          {/* Plate of Crispy Hot Peyaju (`গরম পেঁয়াজু`) + Steam */}
          <g transform="translate(65, -52)">
            <ellipse cx={0} cy={-2} rx={42} ry={8} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3} />
            {[
              [-14, -10],
              [12, -10],
              [-2, -16],
              [18, -14],
            ].map(([px, py], i) => (
              <ellipse
                key={i}
                cx={px}
                cy={py}
                rx={11}
                ry={6}
                fill={i % 2 === 0 ? "#d97706" : "#b45309"}
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            ))}
            {[0, 1].map((i) => {
              const cyc = ((frame + i * 22) % 44) / 44;
              const sy = -26 - cyc * 30;
              const sx = (i === 0 ? -8 : 10) + Math.sin(cyc * Math.PI * 2) * 4;
              return (
                <path
                  key={i}
                  d={`M ${sx} ${sy} Q ${sx - 5} ${sy - 9} ${sx} ${sy - 18}`}
                  fill="none"
                  stroke="#fef9c3"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  opacity={Math.sin(cyc * Math.PI) * 0.65}
                />
              );
            })}
          </g>
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 7. MoralEndCard — "বেইজ্জতির দাওয়াই" সমাপনী নীতিবাক্য কার্ড
// ===========================================================================

export interface MoralEndCardProps {
  title?: string;
  subtitle?: string;
  proverb?: string;
  badgeText?: string;
}

export const MoralEndCard: React.FC<MoralEndCardProps> = ({
  title = STORY_TITLE,
  subtitle = "Call attention to people's mistakes indirectly",
  proverb = END_CARD_TEXT,
  badgeText = "সমাপ্ত",
}) => {
  const frame = useCurrentFrame();
  const titlePop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const subReveal = interpolate(frame, [6, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const moralReveal = interpolate(frame, [12, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgeReveal = spring({
    frame: Math.max(0, frame - 24),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "54px 78px",
          borderRadius: 32,
          background:
            "linear-gradient(155deg, rgba(30, 41, 59, 0.96), rgba(15, 23, 42, 0.98))",
          border: "4px solid #fbbf24",
          boxShadow: "0 28px 64px rgba(2, 6, 23, 0.72)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            color: "#fbbf24",
            marginBottom: 10,
            transform: `scale(${0.86 + titlePop * 0.14})`,
            opacity: Math.min(1, titlePop * 1.2),
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.02em",
            marginBottom: 26,
            opacity: subReveal,
            transform: `translateY(${(1 - subReveal) * 10}px)`,
          }}
        >
          {subtitle}
        </div>

        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: "#fef9c3",
            lineHeight: 1.5,
            opacity: moralReveal,
            transform: `translateY(${(1 - moralReveal) * 14}px)`,
            marginBottom: 38,
          }}
        >
          {proverb}
        </div>

        <div
          style={{
            display: "inline-block",
            padding: "12px 52px",
            borderRadius: 999,
            backgroundColor: "#fbbf24",
            color: "#0f172a",
            fontSize: 32,
            fontWeight: 700,
            border: "3px solid #fef3c7",
            transform: `scale(${0.75 + badgeReveal * 0.25})`,
            opacity: Math.min(1, badgeReveal * 1.3),
          }}
        >
          {badgeText}
        </div>
      </div>
      <CinematicVignette strength={0.34} />
    </AbsoluteFill>
  );
};
