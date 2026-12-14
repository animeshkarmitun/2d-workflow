import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";

// ===========================================================================
// 1. SHARED COORDINATES & AMBIENT LAYER MAP
// ===========================================================================

export const PROJECT14_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // Drawing Room (Scenes 1, 3, 4) — শিকদার বাড়ির বৈঠকখানা
  drawingRoomMirrorPos: { x: 290, y: 420 },
  drawingRoomWindowPos: { x: 620, y: 310 },
  drawingRoomSofaPos: { x: 960, y: 695 },
  drawingRoomSofaSeatY: 605,
  drawingRoomTablePos: { x: 960, y: 650 },
  drawingRoomShatteredBowlPos: { x: 1210, y: 692 },
  drawingRoomDoorwayPos: { x: 1520, y: 695 },
  drawingRoomFestoonY: 110,

  // Shikdar Courtyard & Gate (Scenes 2, 5, 6) — সদর উঠান ও গেট
  courtyardVerandaX: 170,
  courtyardGuavaTreePos: { x: 310, y: 695 },
  courtyardGoatStakePos: { x: 410, y: 692 },
  courtyardGoatPos: { x: 495, y: 695 },
  courtyardMudPuddlePos: { x: 1260, y: 708 },
  courtyardCngStopPos: { x: 1510, y: 695 },
  courtyardGatePos: { x: 1560, y: 695 },

  // Bridal Room (Scene 7) — নতুন সেগুন কাঠের বাসর ঘর
  bridalDoorPos: { x: 260, y: 695 },
  bridalBedPos: { x: 960, y: 695 },
  bridalBedMattressY: 590,
  bridalSideTablePos: { x: 1360, y: 695 },
  bridalWindowPos: { x: 1540, y: 260 },
} as const;

export interface Project14AmbientConfig {
  useAmbientSceneLayer: boolean;
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  recommendedAtmosphere: string;
}

export type Project14SceneKey =
  | "scene1"
  | "scene2"
  | "scene3"
  | "scene4"
  | "scene5"
  | "scene6"
  | "scene7";

export const AMBIENT_LAYER_MAP: Record<Project14SceneKey, Project14AmbientConfig> = {
  scene1: {
    useAmbientSceneLayer: true,
    setting: "interior-modest",
    mood: "calm",
    wind: 0.2,
    wallY: 500,
    groundY: 695,
    lampPos: { x: 620, y: 240 },
    steamPos: { x: 960, y: 600 },
    fanPos: { x: 470, y: 84 },
    recommendedAtmosphere: "Warm morning window DustMotes + CinematicVignette(0.18)",
  },
  scene2: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.3,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    recommendedAtmosphere: "Bright morning DustMotes + CinematicVignette(0.16)",
  },
  scene3: {
    useAmbientSceneLayer: true,
    setting: "interior-modest",
    mood: "tense",
    wind: 0.2,
    wallY: 500,
    groundY: 695,
    lampPos: { x: 620, y: 240 },
    steamPos: { x: -400, y: -400 },
    fanPos: { x: 470, y: 84 },
    recommendedAtmosphere: "DramaticSpotlight on awkward misunderstandings + CinematicVignette(0.24)",
  },
  scene4: {
    useAmbientSceneLayer: true,
    setting: "interior-modest",
    mood: "tense",
    wind: 0.25,
    wallY: 500,
    groundY: 695,
    lampPos: { x: 620, y: 240 },
    steamPos: { x: -400, y: -400 },
    fanPos: { x: 470, y: 84 },
    recommendedAtmosphere: "SpeedLines on tape pull & reveal + DramaticSpotlight + CinematicVignette(0.28)",
  },
  scene5: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "sad",
    wind: 0.55,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    recommendedAtmosphere: "Light RainOverlay / damp mist + PuddleRipples at (1260,708) + CinematicVignette(0.3)",
  },
  scene6: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.28,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    recommendedAtmosphere: "Golden afternoon DustMotes + warm CinematicVignette(0.18)",
  },
  scene7: {
    // Keep useAmbientSceneLayer false inside BridalRoomBackdrop so night-alley never spawns a sleeping dog indoors
    useAmbientSceneLayer: false,
    setting: "night-alley",
    mood: "hopeful",
    wind: 0.15,
    wallY: 500,
    groundY: 695,
    lampPos: { x: 1360, y: 540 },
    steamPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    recommendedAtmosphere: "MoonlightShaft from (1540,260) + warm FirelightPulse lantern + DustMotes + CinematicVignette(0.22)",
  },
};

// ===========================================================================
// 2. DRAWING ROOM BACKDROP (Scenes 1, 3, 4) — শিকদার বাড়ির বৈঠকখানা
// ===========================================================================

export interface DrawingRoomBackdropProps {
  /** Show cold lemon sharbat pitcher & glasses on the center table (Scene 3 & 4) */
  sharbatOnTable?: boolean;
  /** Show shattered sweet bowl & spilled sweets on floor (Scene 4) */
  bowlDropped?: boolean;
  /** 0..1 amount to part the glass-bead doorway curtain at x=1520 */
  curtainParted?: number;
  /** Omit doorway bead curtain inside backdrop when a scene mounts CurtainForegroundStrip separately */
  hideCurtain?: boolean;
}

/**
 * Center low teak coffee table (`x = 960, y = 695`, tabletop around `y = 650`) with brass sweet platters
 * and optional cold lemon sharbat pitcher. Exported separately so scenes with seated sofa characters
 * (e.g. Scene 3) can layer the coffee table in front of knees/feet.
 */
export const DrawingRoomTableForeground: React.FC<{ sharbatOnTable?: boolean }> = ({
  sharbatOnTable = false,
}) => (
  <g transform="translate(960, 695)">
    {/* Ground contact shadow */}
    <ellipse cx={0} cy={4} rx={176} ry={14} fill="rgba(2, 6, 23, 0.36)" />
    {/* Legs */}
    <rect x={-140} y={-48} width={18} height={48} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
    <rect x={122} y={-48} width={18} height={48} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
    {/* Tabletop (surface at local y = -62 => global y = 633) */}
    <rect x={-162} y={-64} width={324} height={22} rx={6} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
    <rect x={-148} y={-60} width={296} height={8} rx={3} fill="#b45309" opacity={0.6} />

    {/* Brass Platter 1: Pitha & Payesh */}
    <g transform="translate(-82, -68)">
      <ellipse cx={0} cy={4} rx={44} ry={10} fill="#d97706" stroke={OUTLINE} strokeWidth={3.2} />
      <ellipse cx={0} cy={0} rx={38} ry={8} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
      {/* Payesh bowl */}
      <path d="M -22 -4 Q 0 12 22 -4 Z" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.8} />
      <ellipse cx={0} cy={-4} rx={22} ry={6} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.5} />
      <circle cx={-6} cy={-4} r={2.2} fill="#dc2626" />
      <circle cx={6} cy={-5} r={2} fill="#15803d" />
    </g>

    {/* Brass Platter 2: Chomchom & Sandesh */}
    <g transform="translate(18, -68)">
      <ellipse cx={0} cy={4} rx={46} ry={10} fill="#d97706" stroke={OUTLINE} strokeWidth={3.2} />
      <ellipse cx={0} cy={0} rx={40} ry={8} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
      <ellipse cx={-16} cy={-4} rx={9} ry={5.5} fill="#9a3412" stroke={OUTLINE} strokeWidth={2.2} />
      <ellipse cx={0} cy={-6} rx={9} ry={5.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
      <ellipse cx={16} cy={-4} rx={9} ry={5.5} fill="#b45309" stroke={OUTLINE} strokeWidth={2.2} />
      <ellipse cx={-7} cy={-11} rx={8} ry={5} fill="#fde68a" stroke={OUTLINE} strokeWidth={2.2} />
      <ellipse cx={9} cy={-11} rx={8} ry={5} fill="#c2410c" stroke={OUTLINE} strokeWidth={2.2} />
    </g>

    {/* Optional Cold Lemon Sharbat Pitcher & Glass */}
    {sharbatOnTable && (
      <g transform="translate(106, -66)">
        <path
          d="M -14 0 L -11 -42 L 11 -42 L 14 0 Z"
          fill="#fef08a"
          stroke={OUTLINE}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <path d="M 11 -34 Q 24 -30 22 -14 Q 20 -6 13 -6" fill="none" stroke={OUTLINE} strokeWidth={3.2} />
        <rect x={-6} y={-32} width={6} height={6} rx={1} fill="#e0f2fe" />
        <rect x={2} y={-24} width={6} height={6} rx={1} fill="#e0f2fe" />
        <circle cx={-11} cy={-42} r={5.5} fill="#84cc16" stroke={OUTLINE} strokeWidth={2} />
      </g>
    )}
  </g>
);

export const DrawingRoomBackdrop: React.FC<DrawingRoomBackdropProps> = ({
  sharbatOnTable = false,
  bowlDropped = false,
  curtainParted = 0,
  hideCurtain = false,
}) => {
  const frame = useCurrentFrame();
  const gleamShift = (frame % 90) / 90;
  const gleamX = -32 + gleamShift * 64;

  return (
    <g>
      <defs>
        <linearGradient id="p14-dr-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="65%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="p14-dr-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="35%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="p14-dr-sunshaft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Cream / Warm-Ochre Paneled Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p14-dr-wall)" />

      {/* Decorative Wall Molding Panels */}
      {[120, 480, 840, 1200, 1740].map((px) => (
        <rect
          key={px}
          x={px}
          y={135}
          width={140}
          height={340}
          rx={8}
          fill="rgba(255, 255, 255, 0.22)"
          stroke="#d97706"
          strokeWidth={2.5}
          opacity={0.55}
        />
      ))}

      {/* Teak Wood Wainscoting Dado */}
      <rect x={0} y={535} width={1920} height={160} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={535} width={1920} height={18} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
      {Array.from({ length: 14 }, (_, i) => i * 140 + 25).map((wx) => (
        <rect
          key={wx}
          x={wx}
          y={568}
          width={105}
          height={108}
          rx={4}
          fill="#6b2f0e"
          stroke="#451a03"
          strokeWidth={2.5}
        />
      ))}

      {/* Polished Checkered Concrete Floor (`শান বাঁধানো` floor at y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="url(#p14-dr-floor)" stroke={OUTLINE} strokeWidth={4} />
      {/* Subtle floor tile grid lines kept cleanly above y=780 subtitle zone */}
      {Array.from({ length: 13 }, (_, i) => i * 160).map((fx) => (
        <line
          key={fx}
          x1={fx}
          y1={695}
          x2={fx + (fx - 960) * 0.22}
          y2={775}
          stroke="#475569"
          strokeWidth={2}
          opacity={0.45}
        />
      ))}
      <line x1={0} y1={732} x2={1920} y2={732} stroke="#475569" strokeWidth={2} opacity={0.4} />
      {/* Clean dark-muted lower floor margin below y=780 for subtitle readability */}
      <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.28)" />

      {/* Sunlit Wooden Window (x = 620) */}
      <g transform="translate(620, 310)">
        {/* Outside bright morning sky & greenery */}
        <rect x={-90} y={-115} width={180} height={225} fill="#bae6fd" stroke={OUTLINE} strokeWidth={4} />
        <ellipse cx={-25} cy={70} rx={55} ry={40} fill="#22c55e" />
        <ellipse cx={40} cy={60} rx={58} ry={48} fill="#15803d" />
        {/* Iron grill bars */}
        {[-55, -20, 15, 50].map((bx) => (
          <line key={bx} x1={bx} y1={-115} x2={bx} y2={110} stroke={OUTLINE} strokeWidth={4} />
        ))}
        <line x1={-90} y1={-10} x2={90} y2={-10} stroke={OUTLINE} strokeWidth={4} />
        {/* Open teak shutters */}
        <rect x={-136} y={-118} width={46} height={232} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={90} y={-118} width={46} height={232} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        {/* Window sill */}
        <rect x={-104} y={108} width={208} height={18} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        {/* Diagonal warm sunbeam */}
        <polygon points="-90,-115 90,-115 320,385 -40,385" fill="url(#p14-dr-sunshaft)" />
      </g>

      {/* Arched Carved Teak Wall Mirror (x = 290) */}
      <g transform="translate(290, 370)">
        <path
          d="M -84 180 L -84 -90 C -84 -158, 84 -158, 84 -90 L 84 180 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <path
          d="M -68 164 L -68 -84 C -68 -136, 68 -136, 68 -84 L 68 164 Z"
          fill="#bae6fd"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {/* Animated mirror gleam */}
        <clipPath id="p14-mirror-clip">
          <path d="M -66 162 L -66 -84 C -66 -134, 66 -134, 66 -84 L 66 162 Z" />
        </clipPath>
        <g clipPath="url(#p14-mirror-clip)">
          <polygon
            points={`${gleamX - 18},-140 ${gleamX + 12},-140 ${gleamX - 42},170 ${gleamX - 72},170`}
            fill="#ffffff"
            opacity={0.48}
          />
          <polygon
            points={`${gleamX + 22},-140 ${gleamX + 34},-140 ${gleamX - 20},170 ${gleamX - 32},170`}
            fill="#ffffff"
            opacity={0.3}
          />
        </g>
        {/* Teak console shelf beneath mirror */}
        <rect x={-96} y={180} width={192} height={22} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Heavy Carved Teak Sofa (x = 960, y = 695) */}
      <g transform="translate(960, 695)">
        {/* Ground contact shadow */}
        <ellipse cx={0} cy={2} rx={245} ry={16} fill="rgba(2, 6, 23, 0.34)" />
        {/* Teak legs */}
        <rect x={-215} y={-44} width={22} height={44} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={193} y={-44} width={22} height={44} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        {/* Carved teak backrest */}
        <path
          d="M -228 -90 L -228 -182 Q -120 -216 0 -196 Q 120 -216 228 -182 L 228 -90 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Plush burgundy backrest cushion */}
        <rect x={-206} y={-166} width={412} height={82} rx={14} fill="#991b1b" stroke={OUTLINE} strokeWidth={4} />
        {/* Seat cushion (top at local y = -90 => global y = 605) */}
        <rect x={-218} y={-90} width={436} height={46} rx={10} fill="#b91c1c" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Teak armrest scrolls */}
        <rect x={-236} y={-122} width={34} height={82} rx={12} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={202} y={-122} width={34} height={82} rx={12} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Bolster pillows (`তাকিয়া`) */}
        <ellipse cx={-165} cy={-106} rx={36} ry={18} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />
        <ellipse cx={165} cy={-106} rx={36} ry={18} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Center Low Teak Table (x = 960, y = 650..695) with Brass Platters */}
      <DrawingRoomTableForeground sharbatOnTable={sharbatOnTable} />

      {/* Scene 4: Shattered Sweet Bowl & Spilled Sweets on Floor (x = 1210, y = 692) */}
      {bowlDropped && (
        <g transform="translate(1210, 692)">
          {/* Spilled cream/payesh puddle */}
          <ellipse cx={0} cy={6} rx={58} ry={12} fill="#fef3c7" stroke="#d97706" strokeWidth={2.5} />
          {/* Broken ceramic/clay bowl shards */}
          <polygon points="-28,4 -12,-14 -2,2" fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3} />
          <polygon points="10,-10 34,4 14,10" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
          <polygon points="-8,8 8,-4 16,12" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.8} />
          {/* Rolled chomchom sweets */}
          <ellipse cx={-38} cy={10} rx={8} ry={5} fill="#9a3412" stroke={OUTLINE} strokeWidth={2.2} />
          <ellipse cx={36} cy={12} rx={8} ry={5} fill="#b45309" stroke={OUTLINE} strokeWidth={2.2} />
        </g>
      )}

      {/* Doorway Archway at x = 1520 (Latifa stands/peeks here) */}
      <g transform="translate(1520, 695)">
        <rect x={-118} y={-486} width={236} height={486} fill="#451a03" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Darker inner corridor opening */}
        <rect x={-96} y={-462} width={192} height={462} fill="#1e1b4b" opacity={0.86} />
        {/* Hanging Glass-Bead Doorway Curtain (parted cleanly by curtainParted) */}
        {!hideCurtain && (
          <CurtainForegroundStrip curtainParted={curtainParted} x={0} y={0} localOnly={true} />
        )}
      </g>

      {/* Upper Colorful Paper-Frill Festoon Garland (y ≈ 110) */}
      <g>
        <path
          d="M 40 82 Q 480 140 960 95 Q 1440 140 1880 82"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {Array.from({ length: 18 }, (_, i) => {
          const t = (i + 0.5) / 18;
          const fx = 60 + t * 1800;
          const fy = 95 + Math.sin(t * Math.PI * 2) * 18;
          const colors = ["#ef4444", "#f59e0b", "#22c55e", "#0ea5e9", "#a855f7"];
          return (
            <polygon
              key={i}
              points={`${fx - 20},${fy} ${fx + 20},${fy} ${fx},${fy + 38}`}
              fill={colors[i % colors.length]}
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
          );
        })}
      </g>
    </g>
  );
};

/**
 * Foreground bead curtain strip for DrawingRoom doorway (`x = 1520, y = 695`).
 * Scene Animators can mount Latifa between `DrawingRoomBackdrop` and `<CurtainForegroundStrip />`
 * so she realistically peeks from behind the colorful bead curtain!
 */
export const CurtainForegroundStrip: React.FC<{
  curtainParted?: number;
  x?: number;
  y?: number;
  localOnly?: boolean;
}> = ({ curtainParted = 0, x = 1520, y = 695, localOnly = false }) => {
  const part = Math.max(0, Math.min(1, curtainParted));
  const strands = [-82, -62, -42, -22, -2, 18, 38, 58, 78];

  return (
    <g transform={localOnly ? undefined : `translate(${x}, ${y})`}>
      {strands.map((sx, idx) => {
        const pullOffset = idx >= 4 ? part * (36 + (idx - 4) * 9) : -part * 14;
        const beadColor = idx % 3 === 0 ? "#ef4444" : idx % 3 === 1 ? "#fbbf24" : "#22c55e";
        return (
          <g key={sx}>
            <path
              d={`M ${sx} -462 Q ${sx + pullOffset * 0.6} -240 ${sx + pullOffset} -38`}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2.4}
              opacity={0.78}
            />
            {[-420, -350, -280, -210, -140, -70].map((by, bi) => {
              const frac = (by + 462) / 424;
              const bx = sx + pullOffset * Math.pow(frac, 1.2);
              return (
                <circle
                  key={bi}
                  cx={bx}
                  cy={by}
                  r={5}
                  fill={beadColor}
                  stroke={OUTLINE}
                  strokeWidth={1.6}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Foreground bolster cushion strip for `DrawingRoom` sofa (`x = 960, y = 695`)
 * if a character hides Alamgir's yellow measuring tape behind the sofa bolster!
 */
export const SofaForegroundCushion: React.FC<{ x?: number; y?: number }> = ({
  x = 960,
  y = 695,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={-165} cy={-106} rx={36} ry={18} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />
  </g>
);

// ===========================================================================
// 3. SHIKDAR COURTYARD BACKDROP (Scenes 2, 5, 6) — সদর উঠান ও গেট
// ===========================================================================

export interface ShikdarCourtyardBackdropProps {
  weatherMode?: "morning" | "dampMuddy" | "golden";
}

export const ShikdarCourtyardBackdrop: React.FC<ShikdarCourtyardBackdropProps> = ({
  weatherMode = "morning",
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.05) * 3.5;

  const skyTop =
    weatherMode === "dampMuddy"
      ? "#64748b"
      : weatherMode === "golden"
        ? "#f59e0b"
        : "#38bdf8";
  const skyMid =
    weatherMode === "dampMuddy"
      ? "#94a3b8"
      : weatherMode === "golden"
        ? "#fde68a"
        : "#bae6fd";
  const skyLow =
    weatherMode === "dampMuddy"
      ? "#cbd5e1"
      : weatherMode === "golden"
        ? "#fef3c7"
        : "#e0f2fe";

  const groundTop =
    weatherMode === "dampMuddy"
      ? "#78716c"
      : weatherMode === "golden"
        ? "#d97706"
        : "#ca8a04";
  const groundBot =
    weatherMode === "dampMuddy"
      ? "#57534e"
      : weatherMode === "golden"
        ? "#b45309"
        : "#a16207";

  return (
    <g>
      <defs>
        <linearGradient id={`p14-cy-sky-${weatherMode}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="58%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyLow} />
        </linearGradient>
        <linearGradient id={`p14-cy-ground-${weatherMode}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={groundTop} />
          <stop offset="55%" stopColor={groundBot} />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={1920} height={695} fill={`url(#p14-cy-sky-${weatherMode})`} />

      {/* Warm golden sun glow in golden/morning modes */}
      {weatherMode !== "dampMuddy" && (
        <circle
          cx={weatherMode === "golden" ? 1320 : 480}
          cy={weatherMode === "golden" ? 210 : 140}
          r={weatherMode === "golden" ? 95 : 65}
          fill="#fef08a"
          opacity={weatherMode === "golden" ? 0.52 : 0.65}
        />
      )}

      {/* Lush Swaying Green Bamboo Grove Behind Compound Wall */}
      <g transform={`rotate(${sway * 0.35}, 1220, 560)`}>
        {[980, 1035, 1085, 1140, 1210, 1270, 1345, 1410].map((bx, idx) => (
          <g key={bx}>
            <path
              d={`M ${bx} 560 Q ${bx + (idx % 2 === 0 ? 18 : -16)} 320 ${bx + 26} 110`}
              fill="none"
              stroke={weatherMode === "dampMuddy" ? "#14532d" : "#15803d"}
              strokeWidth={11}
              strokeLinecap="round"
            />
            <ellipse
              cx={bx + 24}
              cy={165 + (idx % 3) * 45}
              rx={42}
              ry={18}
              fill={weatherMode === "dampMuddy" ? "#166534" : "#22c55e"}
              opacity={0.85}
            />
          </g>
        ))}
      </g>

      {/* Mid-distance Thatched Outhouse & Banana Palms */}
      <g transform="translate(760, 535)">
        {/* Banana palm leaves */}
        <path d="M -95 0 Q -145 -80 -185 -50 Q -135 -30 -95 0 Z" fill="#16a34a" stroke={OUTLINE} strokeWidth={3} />
        <path d="M -85 -10 Q -110 -105 -55 -125 Q -60 -65 -85 -10 Z" fill="#22c55e" stroke={OUTLINE} strokeWidth={3} />
        {/* Thatched village outhouse */}
        <rect x={-45} y={-68} width={155} height={74} fill="#d6d3d1" stroke={OUTLINE} strokeWidth={3.5} />
        <polygon points="-62,-66 32,-126 128,-66" fill="#a16207" stroke={OUTLINE} strokeWidth={3.8} />
      </g>

      {/* Brick Compound Wall */}
      <rect x={0} y={505} width={1440} height={190} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={492} width={1450} height={18} rx={3} fill="#9a3412" stroke={OUTLINE} strokeWidth={3.5} />
      {/* Subtle brick courses */}
      {[540, 585, 630].map((by) => (
        <line key={by} x1={0} y1={by} x2={1440} y2={by} stroke="#78350f" strokeWidth={2} opacity={0.45} />
      ))}

      {/* Shikdar House Veranda Pillar Hint on Left (x = 0..170) */}
      <g>
        <rect x={0} y={180} width={155} height={515} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
        <rect x={135} y={180} width={34} height={515} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <polygon points="0,120 205,195 0,195" fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Brick Pillared Entrance Gate (x = 1560) with Ornate Iron Grill */}
      <g transform="translate(1560, 695)">
        {/* Open roadway beyond gate */}
        <rect x={-120} y={-240} width={360} height={240} fill="rgba(254, 249, 195, 0.25)" />
        {/* Left Gate Pillar */}
        <rect x={-148} y={-265} width={54} height={265} fill="#b45309" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={-156} y={-282} width={70} height={20} rx={3} fill="#9a3412" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={-121} cy={-295} r={12} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.2} />
        {/* Right Gate Pillar */}
        <rect x={156} y={-265} width={54} height={265} fill="#b45309" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={148} y={-282} width={70} height={20} rx={3} fill="#9a3412" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={183} cy={-295} r={12} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.2} />
        {/* Ornate swung-open iron gate wing */}
        <g transform="translate(-94, 0) skewY(-6)">
          <rect x={0} y={-215} width={74} height={195} fill="none" stroke={OUTLINE} strokeWidth={5} />
          {[18, 36, 54].map((gx) => (
            <line key={gx} x1={gx} y1={-215} x2={gx} y2={-20} stroke={OUTLINE} strokeWidth={4} />
          ))}
          <line x1={0} y1={-115} x2={74} y2={-115} stroke={OUTLINE} strokeWidth={4} />
        </g>
      </g>

      {/* Village Dirt Courtyard & Path Ground (`y = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill={`url(#p14-cy-ground-${weatherMode})`} stroke={OUTLINE} strokeWidth={4} />
      {/* Subtle ground texture patches kept above y=775 */}
      <ellipse cx={640} cy={726} rx={180} ry={14} fill="rgba(15, 23, 42, 0.14)" />
      <ellipse cx={1050} cy={718} rx={140} ry={10} fill="rgba(15, 23, 42, 0.12)" />
      {/* Clean lower band below y=780 for subtitles */}
      <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.34)" />

      {/* Courtyard Guava Tree (x = 310, y = 695) + Wooden Stake (x = 410, y = 692) */}
      <g transform="translate(310, 695)">
        {/* Tree ground shadow */}
        <ellipse cx={12} cy={4} rx={125} ry={16} fill="rgba(2, 6, 23, 0.28)" />
        {/* Gnarled trunk */}
        <path
          d="M -26 0 C -22 -90, -18 -180, -34 -270 L 24 -270 C 12 -180, 14 -90, 26 0 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <path d="M 10 -240 Q 64 -280 95 -310" fill="none" stroke="#78350f" strokeWidth={20} strokeLinecap="round" />
        {/* Multi-lobe guava foliage canopy */}
        <g transform={`rotate(${sway * 0.4}, 0, -280)`}>
          <circle cx={-68} cy={-290} r={78} fill="#15803d" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={68} cy={-295} r={82} fill="#15803d" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={0} cy={-350} r={96} fill="#16a34a" stroke={OUTLINE} strokeWidth={4.2} />
          <circle cx={-18} cy={-275} r={74} fill="#22c55e" />
          {/* Hanging ripe guavas */}
          {[
            { gx: -54, gy: -245 },
            { gx: 26, gy: -240 },
            { gx: 76, gy: -252 },
          ].map((g, i) => (
            <circle key={i} cx={g.gx} cy={g.gy} r={9.5} fill="#bef264" stroke={OUTLINE} strokeWidth={2.5} />
          ))}
        </g>
        {/* Wooden stake driven into ground at world x=410, y=692 (local x=100, y=-3) */}
        <rect x={92} y={-28} width={14} height={32} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Scene 5 Damp Muddy Drain Puddle (x = 1260, y = 708) */}
      {weatherMode === "dampMuddy" && (
        <g transform="translate(1260, 708)">
          {/* Roadside concrete drain curb */}
          <rect x={-195} y={-14} width={390} height={14} rx={4} fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
          {/* Slippery dark mud puddle */}
          <ellipse cx={0} cy={8} rx={158} ry={22} fill="#292524" stroke={OUTLINE} strokeWidth={3.5} />
          <ellipse cx={-12} cy={7} rx={118} ry={15} fill="#451a03" />
          {/* Animated puddle ripples */}
          <ellipse
            cx={12}
            cy={8}
            rx={28 + ((frame * 1.4) % 45)}
            ry={5 + ((frame * 0.25) % 8)}
            fill="none"
            stroke="#a8a29e"
            strokeWidth={2}
            opacity={0.45}
          />
          {/* Mud splash blobs */}
          <circle cx={-145} cy={14} r={6} fill="#451a03" />
          <circle cx={148} cy={12} r={7} fill="#292524" />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 4. YELLOW CNG AUTO-RICKSHAW (Scene 5 Prop)
// ===========================================================================

export interface YellowCngAutoProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  wheelPhase?: number;
  exhaustActive?: boolean;
}

/**
 * Classic green-and-yellow Bangladeshi CNG auto-rickshaw.
 * Anchored at tire contact ground line (local y = 0).
 */
export const YellowCngAuto: React.FC<YellowCngAutoProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  wheelPhase = 0,
  exhaustActive = false,
}) => {
  const frame = useCurrentFrame();
  const dir = flip ? -1 : 1;
  const engineVib = exhaustActive ? Math.sin(frame * 1.4) * 1.6 : 0;

  return (
    <g transform={`translate(${x}, ${y + engineVib}) scale(${dir * scale}, ${scale})`}>
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={2 - engineVib} rx={148} ry={16} fill="rgba(2, 6, 23, 0.36)" />

      {/* Animated Exhaust Smoke Puffs at Rear */}
      {exhaustActive &&
        [0, 1, 2].map((i) => {
          const cycle = ((frame * 2.2 + i * 14) % 42) / 42;
          return (
            <circle
              key={i}
              cx={145 + cycle * 95}
              cy={-28 - cycle * 38}
              r={10 + cycle * 18}
              fill="#cbd5e1"
              opacity={(1 - cycle) * 0.58}
            />
          );
        })}

      {/* Classic Yellow Canvas Hood Roof */}
      <path
        d="M -98 -105 C -88 -195, 18 -206, 118 -178 L 128 -95 L -92 -95 Z"
        fill="#facc15"
        stroke={OUTLINE}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M -50 -190 L -50 -98 M 42 -192 L 42 -98" stroke={OUTLINE} strokeWidth={2.8} opacity={0.45} />

      {/* Driver Silhouette Inside Front Cabin */}
      <g transform="translate(-45, -135)">
        <circle cx={0} cy={0} r={18} fill="#d4986e" stroke={OUTLINE} strokeWidth={3.2} />
        <path d="M -18 -4 C -16 -22, 16 -22, 18 -4 Z" fill="#1e3a8a" stroke={OUTLINE} strokeWidth={2.8} />
        <rect x={-16} y={18} width={32} height={30} rx={6} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Passenger Cabin Opening & Vinyl Side Curtain */}
      <rect x={-10} y={-166} width={96} height={74} rx={8} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.8} />
      {/* Rolled black vinyl curtain */}
      <rect x={-6} y={-166} width={16} height={68} rx={4} fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} />

      {/* Front Curved Windshield */}
      <path
        d="M -118 -96 L -90 -168 L -64 -168 L -84 -96 Z"
        fill="#bae6fd"
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <line x1={-104} y1={-152} x2={-86} y2={-110} stroke="#ffffff" strokeWidth={3} opacity={0.65} />

      {/* Iconic Green Lower Steel Body */}
      <path
        d="M -128 -36 C -132 -88, -110 -105, -72 -105 L 122 -105 C 136 -105, 140 -42, 126 -30 L -120 -30 Z"
        fill="#15803d"
        stroke={OUTLINE}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Yellow safety stripe */}
      <line x1={-114} y1={-66} x2={126} y2={-66} stroke="#facc15" strokeWidth={6} />
      {/* Rear engine louver slots */}
      {[84, 96, 108].map((lx) => (
        <line key={lx} x1={lx} y1={-88} x2={lx} y2={-44} stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" />
      ))}

      {/* Front Round Headlight + Warm Glow */}
      <circle cx={-126} cy={-66} r={12} fill="#fef08a" stroke={OUTLINE} strokeWidth={3.5} />
      <polygon points="-136,-72 -255,-96 -255,-34 -136,-58" fill="#fef08a" opacity={0.22} />

      {/* Front & Rear Tires */}
      {[-88, 92].map((wx) => (
        <g key={wx} transform={`translate(${wx}, -30)`}>
          <circle cx={0} cy={0} r={30} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.2} />
          <circle cx={0} cy={0} r={16} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
          <g transform={`rotate(${wheelPhase})`}>
            <line x1={-14} y1={0} x2={14} y2={0} stroke={OUTLINE} strokeWidth={2.5} />
            <line x1={0} y1={-14} x2={0} y2={14} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
          <circle cx={0} cy={0} r={5} fill="#0f172a" />
        </g>
      ))}
    </g>
  );
};

// ===========================================================================
// 5. BRIDAL ROOM BACKDROP (Scene 7) — নতুন সেগুন কাঠের বাসর ঘর
// ===========================================================================

export interface BridalRoomBackdropProps {
  /** Show Alamgir's yellow measuring tape tossed onto the side table */
  tossedTapeOnTable?: boolean;
}

export const BridalRoomBackdrop: React.FC<BridalRoomBackdropProps> = ({
  tossedTapeOnTable = false,
}) => {
  const frame = useCurrentFrame();
  const twinkle = 0.65 + Math.sin(frame * 0.14) * 0.35;

  return (
    <g>
      <defs>
        <linearGradient id="p14-br-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#451a03" />
          <stop offset="55%" stopColor="#78350f" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="p14-br-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="55%" stopColor="#78350f" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <radialGradient id="p14-br-lantern-glow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Newly Built Polished Teak-Paneled Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p14-br-wall)" />

      {/* Warm Teak Wall Panels */}
      {[110, 440, 770, 1100].map((px) => (
        <rect
          key={px}
          x={px}
          y={110}
          width={240}
          height={470}
          rx={10}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={3.5}
          opacity={0.72}
        />
      ))}

      {/* Warm Golden Lantern Glow Across Room */}
      <circle cx={960} cy={320} r={540} fill="url(#p14-br-lantern-glow)" />

      {/* Hanging Ornate Brass Bridal Lantern */}
      <g transform="translate(960, 0)">
        <line x1={0} y1={0} x2={0} y2={95} stroke={OUTLINE} strokeWidth={4} />
        <polygon points="-24,95 24,95 16,138 -16,138" fill="#fef08a" stroke={OUTLINE} strokeWidth={3.5} />
        <polygon points="-28,95 0,76 28,95" fill="#d97706" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Large Open Carved Wooden Window (x = 1540, y = 260) onto Full-Moon Village Night */}
      <g transform="translate(1540, 290)">
        {/* Starry night sky */}
        <rect x={-165} y={-145} width={330} height={290} fill="#0f172a" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Twinkling stars */}
        {[
          { sx: -115, sy: -95 },
          { sx: -45, sy: -115 },
          { sx: 110, sy: -88 },
          { sx: -95, sy: 15 },
          { sx: 120, sy: 20 },
        ].map((s, idx) => (
          <circle key={idx} cx={s.sx} cy={s.sy} r={3} fill="#fef9c3" opacity={twinkle} />
        ))}
        {/* Glowing Full Moon */}
        <circle cx={42} cy={-54} r={44} fill="#fef08a" opacity={0.22} />
        <circle cx={42} cy={-54} r={30} fill="#fef9c3" />
        {/* Distant village palm silhouettes */}
        <path d="M -165 145 L -165 95 Q -110 78 -60 112 Q 20 88 95 108 L 165 88 L 165 145 Z" fill="#020617" />
        {/* Carved teak shutters & sill */}
        <rect x={-218} y={-148} width={52} height={296} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={166} y={-148} width={52} height={296} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={-182} y={145} width={364} height={22} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Wooden Doorway on Left (x = 260) */}
      <g transform="translate(260, 695)">
        <rect x={-95} y={-445} width={190} height={445} fill="#451a03" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={-75} y={-425} width={150} height={425} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Marigold door garland */}
        <path d="M -82 -420 Q 0 -385 82 -420" fill="none" stroke="#f59e0b" strokeWidth={10} strokeLinecap="round" />
      </g>

      {/* Polished Teak Floor (y = 695) */}
      <rect x={0} y={695} width={1920} height={385} fill="url(#p14-br-floor)" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={780} width={1920} height={300} fill="rgba(2, 6, 23, 0.36)" />

      {/* Central Carved Solid Teak Royal Bed (`খাট` at x = 960, y = 695) */}
      <g transform="translate(960, 695)">
        {/* Ground contact shadow */}
        <ellipse cx={0} cy={4} rx={275} ry={18} fill="rgba(2, 6, 23, 0.42)" />
        {/* Carved Teak Headboard & Canopy Posts */}
        <rect x={-246} y={-285} width={28} height={285} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={218} y={-285} width={28} height={285} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Carved Headboard Arch */}
        <path
          d="M -224 -120 L -224 -240 Q 0 -305 224 -240 L 224 -120 Z"
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Marigold & Jasmine Bridal Garlands across Bed */}
        <path d="M -232 -255 Q -110 -195 0 -235 Q 110 -195 232 -255" fill="none" stroke="#f59e0b" strokeWidth={14} strokeLinecap="round" />
        <path d="M -232 -255 Q -110 -195 0 -235 Q 110 -195 232 -255" fill="none" stroke="#fef3c7" strokeWidth={5} strokeDasharray="6 10" />
        {/* Crimson-Gold Silk Mattress & Bedspread (top at local y = -105 => global y = 590) */}
        <rect x={-232} y={-105} width={464} height={46} rx={10} fill="#dc2626" stroke={OUTLINE} strokeWidth={4.2} />
        <line x1={-230} y1={-76} x2={230} y2={-76} stroke="#fbbf24" strokeWidth={4.5} />
        {/* Teak Bed Frame Apron & Legs */}
        <rect x={-242} y={-62} width={484} height={36} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={-228} y={-26} width={28} height={26} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={200} y={-26} width={28} height={26} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        {/* Pillows & Scattered Rose Petals */}
        <ellipse cx={-172} cy={-114} rx={38} ry={16} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.2} />
        <ellipse cx={172} cy={-114} rx={38} ry={16} fill="#fef3c7" stroke={OUTLINE} strokeWidth={3.2} />
        {[-65, -20, 28, 72].map((px, i) => (
          <ellipse key={px} cx={px} cy={-96 + (i % 2) * 8} rx={7} ry={4} fill="#fb7185" />
        ))}
      </g>

      {/* Carved Teak Side Table (x = 1360, y = 695) */}
      <g transform="translate(1360, 695)">
        <ellipse cx={0} cy={4} rx={78} ry={12} fill="rgba(2, 6, 23, 0.36)" />
        <rect x={-52} y={-82} width={14} height={82} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={38} y={-82} width={14} height={82} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3.8} />
        {/* Tabletop at local y = -84 => global y = 611 */}
        <rect x={-68} y={-92} width={136} height={18} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        {/* Brass rosewater flask */}
        <path d="M 28 -92 L 32 -124 L 40 -124 L 44 -92 Z" fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.8} />
        {/* Tossed yellow measuring tape on table when Latifa tosses it */}
        {tossedTapeOnTable && (
          <g transform="translate(-22, -104) rotate(12)">
            <rect x={-14} y={-14} width={28} height={28} rx={8} fill="#facc15" stroke={OUTLINE} strokeWidth={3} />
            <circle cx={0} cy={0} r={5} fill="#334155" />
            <path d="M 10 4 Q 32 10 42 2" fill="none" stroke="#facc15" strokeWidth={8} strokeLinecap="round" />
            <path d="M 10 4 Q 32 10 42 2" fill="none" stroke={OUTLINE} strokeWidth={2.2} strokeDasharray="4 4" />
          </g>
        )}
      </g>
    </g>
  );
};
