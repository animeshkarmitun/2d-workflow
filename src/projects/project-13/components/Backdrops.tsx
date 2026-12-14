import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";

// ===========================================================================
// 1. SHARED COORDINATES & AMBIENT LAYER MAP (NO COMPETING STRAY DOGS!)
// ===========================================================================

export const PROJECT13_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // Scene 1: শহরের সরু গলি ও টং দোকান (সকাল)
  s1GarbageHeapPos: { x: 195, y: 695 },
  s1TongStallPos: { x: 475, y: 695 },
  s1KettleSteamPos: { x: 528, y: 518 },
  s1OfficeGatePos: { x: 1620, y: 695 },

  // Scene 2: অফিস ভবনের বাইরের খোলা পার্কিং লট (সকাল)
  s2BikeParkingPos: { x: 540, y: 695 },
  s2TongCornerPos: { x: 1245, y: 645 },
  s2OfficeGatePos: { x: 1595, y: 695 },

  // Scene 3: পার্কিং লটের কোণ ও ফুটপাত (গোধূলি বিকেল)
  s3CurbTopY: 660,
  s3CurbEdgeY: 708,
  s3AkashCurbSeatPos: { x: 960, y: 660 },
  s3BhaluOnCurbPos: { x: 1095, y: 660 },
  s3BikeParkedPos: { x: 560, y: 695 },
  s3OfficeGatePos: { x: 1610, y: 695 },

  // Scene 4: ধানমন্ডি লেকের পাড় (মেঘলা বিকেল -> প্রথম বৃষ্টি)
  s4BenchPos: { x: 1120, y: 695 },
  s4BenchSeatY: 635,
  s4RoseDropPos: { x: 870, y: 695 },

  // Scenes 5 & 6: ফ্লাইওভারের নিচের ফুটপাত (ঝড়ের রাত -> ঝিরঝিরে বৃষ্টি)
  s5RailingY: 615,
  s5PillarLeftX: 280,
  s5PillarRightX: 1640,
  s5PuddleCenterPos: { x: 960, y: 722 },
  s5AlleyExitX: 1780,

  // Scene 7: জনমানবহীন ভেজা পিচঢালা রাজপথ (ভোর)
  s7HorizonCenter: { x: 960, y: 500 },
} as const;

export interface Project13AmbientConfig {
  /**
   * Safe `<AmbientSceneLayer>` settings guaranteed NEVER to spawn a background `StrayDog`.
   * Note: in `AmbientLife.tsx`, `"rain-street"` always spawns a `StrayDog`, and
   * `"city-street"` (`mood="calm"`) or `"night-alley"` (`mood="sad"`) also spawn a `StrayDog`.
   * Therefore Scenes 5–7 disable `AmbientSceneLayer` and use `useDirectPrimitives` instead!
   */
  useAmbientSceneLayer: boolean;
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  recommendedPrimitives: readonly string[];
  recommendedAtmosphere: string;
}

export type Project13SceneKey =
  | "scene1"
  | "scene2"
  | "scene3"
  | "scene4"
  | "scene5"
  | "scene6"
  | "scene7";

export const AMBIENT_LAYER_MAP: Record<Project13SceneKey, Project13AmbientConfig> = {
  scene1: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "calm",
    wind: 0.25,
    wallY: 500,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    steamPos: { x: 528, y: 518 },
    recommendedPrimitives: ["DriftingClouds", "FlyingBirds(crows)", "SteamWisps(528,518)"],
    recommendedAtmosphere: "CinematicVignette(0.18) + subtle morning DustMotes",
  },
  scene2: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.3,
    wallY: 500,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    steamPos: { x: 1245, y: 545 },
    recommendedPrimitives: ["DriftingClouds", "FlyingBirds(flock)", "WindLeaves"],
    recommendedAtmosphere: "Warm morning DustMotes + CinematicVignette(0.16)",
  },
  scene3: {
    useAmbientSceneLayer: true,
    // mood="tense" suppresses StrayDog inside "city-street" while keeping vesper birds + wind leaves
    setting: "city-street",
    mood: "tense",
    wind: 0.32,
    wallY: 510,
    groundY: 695,
    lampPos: { x: 1460, y: 265 },
    steamPos: { x: -400, y: -400 },
    recommendedPrimitives: ["FlyingBirds(vesper)", "WindLeaves", "LampMoths(1460,265)"],
    recommendedAtmosphere: "Warm dusk DustMotes + CinematicVignette(0.24)",
  },
  scene4: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "sad",
    wind: 0.65,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedPrimitives: ["DriftingClouds(slate)", "WindLeaves(0.75)", "RainOverlay(end)"],
    recommendedAtmosphere: "LightningFlash(on thunder cue) + RainOverlay fade-in + CinematicVignette(0.36)",
  },
  scene5: {
    // Do NOT mount AmbientSceneLayer("rain-street") — it spawns a competing background StrayDog!
    useAmbientSceneLayer: false,
    setting: "fire-chaos",
    mood: "scary",
    wind: 0.9,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 960, y: 230 },
    steamPos: { x: -400, y: -400 },
    recommendedPrimitives: ["LampMoths(960,230)", "WindLeaves(dark,0.85)"],
    recommendedAtmosphere: "RainOverlay(heavy) + PuddleRipples + LightningFlash + CinematicVignette(0.54)",
  },
  scene6: {
    useAmbientSceneLayer: false,
    setting: "fire-chaos",
    mood: "sad",
    wind: 0.38,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 960, y: 230 },
    steamPos: { x: -400, y: -400 },
    recommendedPrimitives: ["LampMoths(960,230)", "Fireflies(warm,6)"],
    recommendedAtmosphere: "RainOverlay(soft drizzle) + PuddleRipples + warm DramaticSpotlight(on reunion) + CinematicVignette(0.34)",
  },
  scene7: {
    useAmbientSceneLayer: false,
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.2,
    wallY: 500,
    groundY: 695,
    lampPos: { x: 540, y: 215 },
    steamPos: { x: -400, y: -400 },
    recommendedPrimitives: ["FlyingBirds(distant dawn)", "DustMotes(gold)"],
    recommendedAtmosphere: "RainOverlay(very light mist) + warm dawn glow + CinematicVignette(0.22)",
  },
};

// ===========================================================================
// 2. EXPORTED MULTI-PART PROPS
// ===========================================================================

export interface RedHeroHondaBikeProps {
  x: number;
  y: number;
  scale?: number;
  wheelSpin?: number;
  headlightOn?: boolean;
  kickstand?: boolean;
  direction?: 1 | -1;
}

/**
 * Vintage red Hero Honda commuter motorcycle (spoked wheels, red tank with white
 * racing stripe, chrome exhaust, round headlight, seat, handlebars & kickstand).
 * Anchored at tire ground contact center (local y = 0).
 */
export const RedHeroHondaBike: React.FC<RedHeroHondaBikeProps> = ({
  x,
  y,
  scale = 1,
  wheelSpin = 0,
  headlightOn = false,
  kickstand = true,
  direction = 1,
}) => {
  const spokeAngles = [0, 36, 72, 108, 144];
  return (
    <g transform={`translate(${x}, ${y}) scale(${direction * scale}, ${scale})`}>
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={2} rx={122} ry={14} fill="rgba(2, 6, 23, 0.34)" />

      {/* Kickstand */}
      {kickstand && (
        <path
          d="M -18 -26 L -34 1 L -42 2"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      )}

      {/* Headlight beam (when running) */}
      {headlightOn && (
        <polygon
          points="94,-84 360,-150 360,8 94,-64"
          fill="url(#p13-bike-beam)"
          opacity={0.48}
        />
      )}
      <defs>
        <linearGradient id="p13-bike-beam" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Rear & Front Spoked Wheels */}
      {[-74, 76].map((wx, idx) => (
        <g key={idx} transform={`translate(${wx}, -38)`}>
          {/* Tire */}
          <circle cx={0} cy={0} r={38} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.2} />
          {/* Rim */}
          <circle cx={0} cy={0} r={25} fill="none" stroke="#cbd5e1" strokeWidth={4.5} />
          <circle cx={0} cy={0} r={22} fill="none" stroke={OUTLINE} strokeWidth={2} />
          {/* Spinning spokes */}
          <g transform={`rotate(${wheelSpin})`}>
            {spokeAngles.map((ang) => (
              <line
                key={ang}
                x1={-22 * Math.cos((ang * Math.PI) / 180)}
                y1={-22 * Math.sin((ang * Math.PI) / 180)}
                x2={22 * Math.cos((ang * Math.PI) / 180)}
                y2={22 * Math.sin((ang * Math.PI) / 180)}
                stroke="#94a3b8"
                strokeWidth={2}
              />
            ))}
          </g>
          {/* Hub */}
          <circle cx={0} cy={0} r={7.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
      ))}

      {/* Rear Fender & Mudguard */}
      <path
        d="M -112 -52 C -106 -86, -54 -90, -34 -68"
        fill="none"
        stroke="#dc2626"
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d="M -112 -52 C -106 -86, -54 -90, -34 -68"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinecap="round"
      />

      {/* Swingarm & Rear Shock */}
      <line x1={-74} y1={-38} x2={-16} y2={-42} stroke="#475569" strokeWidth={7} strokeLinecap="round" />
      <line x1={-66} y1={-44} x2={-44} y2={-82} stroke="#cbd5e1" strokeWidth={6} strokeLinecap="round" />

      {/* Chrome Exhaust Pipe */}
      <path
        d="M 16 -46 Q 2 -28 -26 -26 L -98 -28 L -102 -38 L -28 -36 Q -4 -38 8 -54 Z"
        fill="#cbd5e1"
        stroke={OUTLINE}
        strokeWidth={3.4}
        strokeLinejoin="round"
      />
      <line x1={-88} y1={-33} x2={-38} y2={-32} stroke="#ffffff" strokeWidth={2.5} opacity={0.7} />

      {/* Engine Block with Cooling Fins */}
      <rect
        x={-22}
        y={-64}
        width={48}
        height={36}
        rx={7}
        fill="#64748b"
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      {[-58, -51, -44].map((fy) => (
        <line key={fy} x1={-16} y1={fy} x2={20} y2={fy} stroke="#cbd5e1" strokeWidth={2.4} />
      ))}
      <circle cx={-4} cy={-38} r={10} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.6} />

      {/* Side Red Tool Cover */}
      <path
        d="M -42 -82 L -2 -82 L -8 -58 L -46 -62 Z"
        fill="#b91c1c"
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* Classic Commuter Black Padded Seat */}
      <path
        d="M -84 -92 Q -46 -88 -8 -90 C 6 -90 8 -76 -6 -74 L -78 -74 C -90 -74 -94 -88 -84 -92 Z"
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />

      {/* Front Mudguard & Telescopic Fork */}
      <path
        d="M 42 -64 C 58 -84, 96 -82, 108 -56"
        fill="none"
        stroke="#dc2626"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <line x1={42} y1={-114} x2={76} y2={-38} stroke="#cbd5e1" strokeWidth={8} strokeLinecap="round" />
      <line x1={42} y1={-114} x2={76} y2={-38} stroke={OUTLINE} strokeWidth={2.5} strokeLinecap="round" />

      {/* Signature Red Teardrop Fuel Tank + White/Gold Stripe */}
      <path
        d="M -10 -90 C 2 -114, 48 -114, 54 -94 C 56 -80, 34 -70, -6 -72 Z"
        fill="#dc2626"
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M -4 -86 L 44 -92"
        stroke="#fef3c7"
        strokeWidth={5.5}
        strokeLinecap="round"
      />
      <path
        d="M 4 -98 Q 22 -106 38 -100"
        fill="none"
        stroke="#fca5a5"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.75}
      />

      {/* Handlebars & Mirror */}
      <path
        d="M 38 -114 L 24 -128 L 8 -124"
        fill="none"
        stroke="#1e293b"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1={32} y1={-126} x2={38} y2={-146} stroke="#64748b" strokeWidth={3} />
      <ellipse cx={39} cy={-148} rx={9} ry={5.5} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />

      {/* Round Chrome Headlight */}
      <g transform="translate(66, -94)">
        <path
          d="M -12 -14 L 4 -16 C 14 -16, 16 14, 4 14 L -12 12 Z"
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        <ellipse
          cx={8}
          cy={-1}
          rx={5}
          ry={12}
          fill={headlightOn ? "#fef08a" : "#e2e8f0"}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
      </g>

      {/* Rear Tail-light */}
      <rect x={-96} y={-88} width={14} height={11} rx={3} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.5} />
    </g>
  );
};

/** Plastic tiffin box with 2 golden buns & boiled egg (Scene 2) */
export const TiffinBoxProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  open?: boolean;
  hasBuns?: boolean;
  hasEgg?: boolean;
}> = ({ x, y, scale = 1, open = true, hasBuns = true, hasEgg = true }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={14} rx={44} ry={8} fill="rgba(2, 6, 23, 0.26)" />
    {/* Lower translucent container */}
    <rect x={-38} y={-14} width={76} height={28} rx={6} fill="#e0f2fe" stroke={OUTLINE} strokeWidth={3.2} />
    {/* Contents when open */}
    {open && (
      <g>
        {hasBuns && (
          <>
            <ellipse cx={-16} cy={-14} rx={15} ry={10} fill="#d97706" stroke={OUTLINE} strokeWidth={2.6} />
            <ellipse cx={-18} cy={-17} rx={6} ry={3} fill="#fde68a" opacity={0.65} />
            <ellipse cx={8} cy={-14} rx={15} ry={10} fill="#b45309" stroke={OUTLINE} strokeWidth={2.6} />
            <ellipse cx={6} cy={-17} rx={6} ry={3} fill="#fde68a" opacity={0.65} />
          </>
        )}
        {hasEgg && (
          <ellipse cx={25} cy={-13} rx={9} ry={12} fill="#fefce8" stroke={OUTLINE} strokeWidth={2.4} />
        )}
      </g>
    )}
    {/* Lid */}
    <g transform={open ? "translate(-36, -14) rotate(-52)" : "translate(0, -18)"}>
      <rect
        x={open ? 0 : -40}
        y={open ? -10 : 0}
        width={80}
        height={10}
        rx={4}
        fill="#0284c7"
        stroke={OUTLINE}
        strokeWidth={3}
      />
    </g>
  </g>
);

/** Bright orange Bengali tea-biscuit packet (Scene 3) */
export const BiscuitPacketProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <rect x={-26} y={-15} width={52} height={30} rx={4} fill="#ea580c" stroke={OUTLINE} strokeWidth={3} />
    <rect x={-18} y={-10} width={36} height={20} rx={3} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} />
    <circle cx={0} cy={0} r={6} fill="#b45309" />
    <line x1={-24} y1={-15} x2={-24} y2={15} stroke="#facc15" strokeWidth={2.5} strokeDasharray="3 3" />
    <line x1={24} y1={-15} x2={24} y2={15} stroke="#facc15" strokeWidth={2.5} strokeDasharray="3 3" />
  </g>
);

/** Layered crimson red rose with green stem & leaves (Scene 4) */
export const RedRoseProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({ x, y, scale = 1, rotation = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {/* Stem */}
    <path d="M 0 0 Q -4 26 2 56" fill="none" stroke="#15803d" strokeWidth={4.5} strokeLinecap="round" />
    {/* Leaves */}
    <path d="M 0 24 Q -18 16 -22 28 Q -10 34 0 28 Z" fill="#16a34a" stroke={OUTLINE} strokeWidth={2.4} />
    <path d="M 1 36 Q 18 28 22 40 Q 10 46 1 40 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={2.4} />
    {/* Rose blossom */}
    <g transform="translate(0, -6)">
      <path d="M -14 2 C -18 -14, 18 -14, 14 2 C 12 14, -12 14, -14 2 Z" fill="#991b1b" stroke={OUTLINE} strokeWidth={2.8} />
      <path d="M -11 -2 C -12 -14, 10 -14, 11 -2 C 8 9, -8 9, -11 -2 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
      <path d="M -6 -4 Q 0 -10 6 -4 Q 0 4 -6 -4 Z" fill="#ef4444" stroke={OUTLINE} strokeWidth={2} />
      <path d="M -4 -8 Q 0 -11 5 -7" fill="none" stroke="#fca5a5" strokeWidth={2} strokeLinecap="round" />
    </g>
  </g>
);

/** Packaged loaf of white bread with torn plastic wrapper corner (Scene 6) */
export const BreadLoafProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  tornCorner?: boolean;
  halfEaten?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotation = 0,
  tornCorner = true,
  halfEaten = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <ellipse cx={0} cy={20} rx={halfEaten ? 30 : 48} ry={8} fill="rgba(2, 6, 23, 0.3)" />
    {/* Loaf body */}
    <rect
      x={halfEaten ? -24 : -42}
      y={-18}
      width={halfEaten ? 48 : 84}
      height={38}
      rx={10}
      fill="#fef3c7"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    {/* Golden baked crust top */}
    <path
      d={
        halfEaten
          ? "M -24 -4 C -24 -18, 24 -18, 24 -4 L 24 2 L -24 2 Z"
          : "M -42 -4 C -42 -18, 42 -18, 42 -4 L 42 2 L -42 2 Z"
      }
      fill="#d97706"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    {/* Wrapper stripes */}
    {!halfEaten && (
      <g>
        <line x1={-20} y1={-15} x2={-20} y2={18} stroke="#ef4444" strokeWidth={3} opacity={0.75} />
        <line x1={0} y1={-15} x2={0} y2={18} stroke="#ef4444" strokeWidth={3} opacity={0.75} />
        <line x1={20} y1={-15} x2={20} y2={18} stroke="#ef4444" strokeWidth={3} opacity={0.75} />
      </g>
    )}
    {/* Plastic sheen */}
    <rect
      x={halfEaten ? -18 : -34}
      y={4}
      width={halfEaten ? 36 : 68}
      height={11}
      rx={4}
      fill="rgba(255, 255, 255, 0.48)"
    />
    {/* Torn wrapper corner flap */}
    {tornCorner && (
      <polygon
        points="26,-18 44,-22 42,-2 30,-8"
        fill="#fef08a"
        stroke={OUTLINE}
        strokeWidth={2.5}
      />
    )}
  </g>
);

// ===========================================================================
// 3. SIX 3-LAYER STORY BACKDROPS (y = 690-700 horizon, clear above y = 780)
// ===========================================================================

/**
 * Scene 1: শহরের সরু গলি — সকাল
 * Cracked brick walls with peeling posters, tangled overhead cables, open drain,
 * brick & garbage heap (left), steaming tea tong stall (mid-left), office basement gate (right).
 */
export const AlleyMorningBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const steamOffset = (frame * 0.9) % 40;

  return (
    <g>
      <defs>
        <linearGradient id="p13-s1-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="p13-s1-road" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>

      {/* Layer 1: Morning Sky & Distant Old Dhaka Buildings */}
      <rect x={0} y={0} width={1920} height={700} fill="url(#p13-s1-sky)" />
      <g opacity={0.78}>
        <rect x={80} y={180} width={220} height={420} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={340} y={130} width={260} height={470} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={680} y={210} width={210} height={390} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={1020} y={150} width={280} height={450} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.5} />
        {/* Rooftop water tanks */}
        <rect x={410} y={96} width={54} height={34} rx={4} fill="#0f172a" />
        <rect x={1110} y={114} width={64} height={36} rx={4} fill="#1e293b" />
      </g>

      {/* Layer 2: Cracked Alley Brick Walls + Peeling Posters */}
      {/* Left weathered compound wall */}
      <g>
        <rect x={0} y={250} width={890} height={420} fill="#b45309" stroke={OUTLINE} strokeWidth={3.5} />
        {/* Exposed plaster patches */}
        <path d="M 60 320 L 210 300 L 240 410 L 90 430 Z" fill="#d6d3d1" opacity={0.75} />
        <path d="M 620 290 L 790 310 L 770 430 L 600 400 Z" fill="#a8a29e" opacity={0.7} />
        {/* Peeling posters */}
        <g transform="translate(120, 340) rotate(-3)">
          <rect x={0} y={0} width={78} height={96} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.4} />
          <text x={39} y={38} textAnchor="middle" fill="#dc2626" fontSize={18} fontWeight="800" fontFamily="Hind Siliguri, sans-serif">
            টু-লেট
          </text>
          <line x1={12} y1={56} x2={66} y2={56} stroke="#334155" strokeWidth={3} />
          <line x1={12} y1={72} x2={54} y2={72} stroke="#334155" strokeWidth={3} />
        </g>
        <g transform="translate(230, 360) rotate(4)">
          <rect x={0} y={0} width={74} height={88} fill="#bae6fd" stroke={OUTLINE} strokeWidth={2.4} />
          <text x={37} y={36} textAnchor="middle" fill="#1e3a8a" fontSize={15} fontWeight="800" fontFamily="Hind Siliguri, sans-serif">
            টিউশনি
          </text>
          <line x1={12} y1={54} x2={62} y2={54} stroke="#334155" strokeWidth={3} />
        </g>
      </g>

      {/* Right Office Compound Wall & Basement Gate ("বেজমেন্ট পার্কিং") */}
      <g>
        <rect x={1260} y={220} width={660} height={450} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={1260} y={220} width={660} height={24} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
        {/* Basement Steel Gate */}
        <g transform="translate(1620, 695)">
          <rect x={-165} y={-360} width={330} height={360} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
          {/* Steel gate bars */}
          {[-130, -90, -50, -10, 30, 70, 110, 145].map((gx) => (
            <rect key={gx} x={gx} y={-330} width={10} height={325} fill="#64748b" stroke={OUTLINE} strokeWidth={2} />
          ))}
          {/* Signboard above gate */}
          <rect x={-130} y={-405} width={260} height={46} rx={6} fill="#1e3a8a" stroke={OUTLINE} strokeWidth={3.5} />
          <text x={0} y={-375} textAnchor="middle" fill="#facc15" fontSize={22} fontWeight="800" fontFamily="Hind Siliguri, sans-serif">
            বেজমেন্ট পার্কিং
          </text>
          {/* Guard Booth */}
          <rect x={-265} y={-230} width={96} height={230} rx={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-250} y={-205} width={66} height={74} fill="#38bdf8" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
      </g>

      {/* Tangled Overhead Electric & Dish Cables */}
      <g>
        <rect x={76} y={40} width={16} height={630} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
        <rect x={1320} y={40} width={16} height={630} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
        {[85, 110, 136, 158].map((cy, idx) => (
          <path
            key={idx}
            d={`M 0 ${cy - 12} Q 420 ${cy + 56 + idx * 8} 880 ${cy + 14} Q 1340 ${cy + 72 - idx * 6} 1920 ${cy}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth={idx % 2 === 0 ? 3.2 : 2.2}
          />
        ))}
        {/* Tangled cable coil near pole */}
        <circle cx={96} cy={128} r={22} fill="none" stroke="#0f172a" strokeWidth={3.5} />
        <circle cx={102} cy={132} r={16} fill="none" stroke="#0f172a" strokeWidth={2.8} />
      </g>

      {/* Layer 3: Ground Roadway + Open Roadside Drain (y = 668..700) */}
      <rect x={0} y={668} width={1920} height={412} fill="url(#p13-s1-road)" />
      {/* Open dark drain along wall base */}
      <rect x={0} y={664} width={1260} height={24} fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={0} y={672} width={1260} height={10} fill="#1e293b" />
      <line x1={0} y1={695} x2={1920} y2={695} stroke="#475569" strokeWidth={2} opacity={0.45} />

      {/* Brick Pile & Garbage Heap (Left foreground, x=195, y=695) */}
      <g transform="translate(195, 695)">
        <ellipse cx={0} cy={4} rx={138} ry={14} fill="rgba(2, 6, 23, 0.34)" />
        {/* Broken brick pile */}
        {[
          { bx: -98, by: -18, r: -12 },
          { bx: -72, by: -26, r: 8 },
          { bx: -84, by: -36, r: -4 },
          { bx: -54, by: -14, r: 16 },
        ].map((b, i) => (
          <rect
            key={i}
            x={b.bx}
            y={b.by}
            width={34}
            height={17}
            rx={2}
            transform={`rotate(${b.r}, ${b.bx + 17}, ${b.by + 8})`}
            fill="#b91c1c"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        ))}
        {/* Garbage heap + black polythene */}
        <path
          d="M -34 2 C -26 -48, 42 -54, 78 -14 C 98 -6, 110 4, 96 6 Z"
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <ellipse cx={16} cy={-26} rx={26} ry={18} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} />
        <ellipse cx={54} cy={-12} rx={20} ry={12} fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Steaming Tong Tea Stall ("টং চায়ের দোকান", x=475, y=695) */}
      <g transform="translate(475, 695)">
        <ellipse cx={0} cy={4} rx={155} ry={15} fill="rgba(2, 6, 23, 0.36)" />
        {/* Bamboo frame posts */}
        <rect x={-126} y={-245} width={14} height={245} fill="#a16207" stroke={OUTLINE} strokeWidth={3.2} />
        <rect x={112} y={-245} width={14} height={245} fill="#a16207" stroke={OUTLINE} strokeWidth={3.2} />
        {/* Corrugated tin slanted roof */}
        <polygon
          points="-148,-240 148,-260 156,-228 -142,-212"
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {/* Stall wooden counter */}
        <rect x={-122} y={-110} width={244} height={110} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={-130} y={-118} width={260} height={16} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} />
        {/* Glass Biscuit & Cake Jars */}
        {[-88, -46, -6].map((jx, idx) => (
          <g key={idx} transform={`translate(${jx}, -142)`}>
            <rect x={-15} y={-18} width={30} height={40} rx={5} fill="rgba(224, 242, 254, 0.72)" stroke={OUTLINE} strokeWidth={2.6} />
            <circle cx={0} cy={4} r={8} fill={idx === 1 ? "#ea580c" : "#eab308"} />
            <rect x={-13} y={-24} width={26} height={7} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
          </g>
        ))}
        {/* Steaming Aluminum Kettle on Stove */}
        <g transform="translate(54, -144)">
          <rect x={-26} y={10} width={52} height={16} rx={3} fill="#334155" stroke={OUTLINE} strokeWidth={2.6} />
          <ellipse cx={0} cy={-2} rx={24} ry={18} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M 20 -6 L 34 -16" stroke="#cbd5e1" strokeWidth={7} strokeLinecap="round" />
          <path d="M -18 -12 Q 0 -32 18 -12" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
          {/* Rising steam wisps */}
          <path
            d={`M 32 ${-22 - steamOffset * 0.6} Q 26 ${-38 - steamOffset * 0.6} 34 ${-54 - steamOffset * 0.6}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={3}
            opacity={0.7 - steamOffset / 60}
            strokeLinecap="round"
          />
        </g>
        {/* Bamboo Bench in front */}
        <rect x={-105} y={-34} width={210} height={14} rx={4} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3} />
        <rect x={-86} y={-20} width={10} height={20} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
        <rect x={76} y={-20} width={10} height={20} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
      </g>
    </g>
  );
};

/**
 * Scene 2: অফিস ভবনের বাইরের খোলা পার্কিং লট — কয়েকদিন পর, সকাল
 * Sunlit corporate parking lot, compound wall, painted parking bay lines, distant office gate & tong corner.
 */
export const OfficeParkingLotBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p13-s2-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="55%" stopColor="#7dd3fc" />
        <stop offset="100%" stopColor="#e0f2fe" />
      </linearGradient>
      <linearGradient id="p13-s2-sun" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Sky */}
    <rect x={0} y={0} width={1920} height={700} fill="url(#p13-s2-sky)" />
    {/* Warm morning sun glow */}
    <circle cx={1580} cy={125} r={190} fill="url(#p13-s2-sun)" />
    <circle cx={1580} cy={125} r={54} fill="#fef08a" opacity={0.85} />

    {/* Distant Corporate Tower & Trees */}
    <rect x={1080} y={95} width={440} height={470} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
    {[130, 190, 250, 310, 370].map((wy) => (
      <rect
        key={wy}
        x={1115}
        y={wy}
        width={370}
        height={32}
        fill="#38bdf8"
        opacity={0.62}
        stroke={OUTLINE}
        strokeWidth={2}
      />
    ))}

    {/* Lush green street trees behind compound wall */}
    {[180, 440, 860, 1780].map((tx, i) => (
      <g key={i} transform={`translate(${tx}, 410)`}>
        <rect x={-14} y={0} width={28} height={150} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <circle cx={0} cy={-36} r={74} fill="#15803d" stroke={OUTLINE} strokeWidth={3.5} />
        <circle cx={-48} cy={-8} r={52} fill="#16a34a" stroke={OUTLINE} strokeWidth={3} />
        <circle cx={48} cy={-12} r={54} fill="#166534" stroke={OUTLINE} strokeWidth={3} />
      </g>
    ))}

    {/* Office Compound Boundary Wall */}
    <rect x={0} y={470} width={1440} height={195} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.5} />
    <rect x={0} y={462} width={1440} height={16} fill="#64748b" stroke={OUTLINE} strokeWidth={2.8} />
    {/* Dappled wall shadow on left where Akash locks bike */}
    <polygon points="0,478 680,478 580,665 0,665" fill="rgba(15, 23, 42, 0.14)" />

    {/* Distant Tong Tea Corner on right-mid */}
    <g transform="translate(1245, 650) scale(0.68)">
      <polygon points="-130,-230 130,-245 135,-215 -125,-200" fill="#475569" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={-110} y={-205} width={220} height={205} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={-118} y={-112} width={236} height={14} fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
    </g>

    {/* Distant Office Main Gate */}
    <g transform="translate(1595, 665)">
      <rect x={-140} y={-270} width={280} height={270} fill="#334155" stroke={OUTLINE} strokeWidth={3.8} />
      {[-105, -65, -25, 15, 55, 95].map((gx) => (
        <rect key={gx} x={gx} y={-250} width={10} height={245} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2} />
      ))}
    </g>

    {/* Sidewalk Curb Strip & Sunlit Asphalt Parking Lot */}
    <rect x={0} y={655} width={1920} height={22} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
    <rect x={0} y={677} width={1920} height={403} fill="#475569" />
    {/* Painted yellow/white parking bay lines */}
    <polygon points="220,692 260,692 140,775 95,775" fill="#facc15" opacity={0.85} />
    <polygon points="620,692 660,692 580,775 535,775" fill="#facc15" opacity={0.85} />
    <polygon points="1040,692 1080,692 1060,775 1015,775" fill="#f8fafc" opacity={0.7} />
    <line x1={0} y1={695} x2={1920} y2={695} stroke="#334155" strokeWidth={2} opacity={0.5} />
  </g>
);

/**
 * Scene 3: পার্কিং লটের কোণ ও ফুটপাত — নিয়মিত বিকেল (গোধূলি)
 * Crimson-amber dusk sky, glass corporate tower reflecting sunset, flickering streetlights,
 * foreground raised stone sidewalk curb (`curbTopY = 660`) for Akash seated pose.
 */
export const OfficeDuskCurbBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const flicker = 0.88 + Math.sin(frame * 0.25) * 0.12;

  return (
    <g>
      <defs>
        <linearGradient id="p13-s3-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#311042" />
          <stop offset="42%" stopColor="#be185d" />
          <stop offset="78%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="p13-s3-glass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="50%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
        <radialGradient id="p13-s3-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.82" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Crimson / Amber Dusk Sky */}
      <rect x={0} y={0} width={1920} height={700} fill="url(#p13-s3-sky)" />

      {/* Tall Glass-Facade Corporate Tower Reflecting Orange Sunset */}
      <g>
        <rect x={160} y={40} width={480} height={580} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={185} y={65} width={430} height={520} fill="url(#p13-s3-glass)" opacity={0.85} />
        {/* Glass mullions */}
        {[240, 320, 400, 480, 560].map((gx) => (
          <line key={gx} x1={gx} y1={65} x2={gx} y2={585} stroke="#0f172a" strokeWidth={3} />
        ))}
        {[120, 185, 250, 315, 380, 445, 510].map((gy) => (
          <line key={gy} x1={185} y1={gy} x2={615} y2={gy} stroke="#0f172a" strokeWidth={3} />
        ))}
      </g>

      {/* Midground Dhaka Street Skyline & Office Gate */}
      <rect x={680} y={290} width={280} height={340} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
      <rect x={1350} y={240} width={570} height={390} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.2} />
      {/* Warm office gate guard booth */}
      <g transform="translate(1610, 645)">
        <rect x={-130} y={-230} width={260} height={230} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.5} />
        {[-95, -55, -15, 25, 65, 105].map((gx) => (
          <rect key={gx} x={gx} y={-215} width={9} height={210} fill="#64748b" />
        ))}
      </g>

      {/* Streetlamps Turning On at Dusk */}
      {[420, 960, 1460].map((lx, idx) => (
        <g key={idx}>
          <rect x={lx - 6} y={260} width={12} height={385} fill="#0f172a" />
          <path d={`M ${lx} 265 Q ${lx + 24} 245 ${lx + 46} 265`} fill="none" stroke="#0f172a" strokeWidth={6} />
          <circle cx={lx + 44} cy={272} r={130} fill="url(#p13-s3-lamp)" opacity={flicker} />
          <ellipse cx={lx + 44} cy={270} rx={14} ry={7} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} />
        </g>
      ))}

      {/* Foreground Raised Concrete Sidewalk Curb (curbTopY = 660, curbEdgeY = 708) */}
      <rect x={0} y={625} width={1920} height={35} fill="#64748b" />
      {/* Top surface of curb at y=660 */}
      <rect x={0} y={655} width={1920} height={18} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
      {/* Vertical stone curb face 660..708 */}
      <rect x={0} y={673} width={1920} height={35} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
      {[180, 460, 780, 1140, 1490, 1790].map((cx) => (
        <line key={cx} x1={cx} y1={655} x2={cx - 8} y2={708} stroke={OUTLINE} strokeWidth={2.2} opacity={0.55} />
      ))}
      {/* Lower street asphalt below curb */}
      <rect x={0} y={708} width={1920} height={372} fill="#1e293b" />
      <line x1={0} y1={738} x2={1920} y2={738} stroke="#f59e0b" strokeWidth={4} strokeDasharray="44 36" opacity={0.38} />
    </g>
  );
};

/**
 * Scene 4: ধানমন্ডি লেকের পাড় — বিষণ্ণ বিকেল থেকে হঠাৎ ঝড়বৃষ্টি
 * Stormy grey-slate sky over Dhanmondi Lake, shimmering rippling lake water,
 * weeping shoreline trees, and foreground stone bench (`benchSeatY = 635`).
 */
export const DhanmondiLakeBackdrop: React.FC<{ stormLevel?: number }> = ({
  stormLevel = 0.45,
}) => {
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, stormLevel));
  const waveShift = Math.sin(frame * 0.08) * 14;

  // Interpolate storm cloud darkness
  const skyTop = s > 0.6 ? "#0f172a" : "#334155";
  const skyBot = s > 0.6 ? "#334155" : "#94a3b8";

  return (
    <g>
      <defs>
        <linearGradient id="p13-s4-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id="p13-s4-lake" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="60%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* Stormy Slate Sky */}
      <rect x={0} y={0} width={1920} height={540} fill="url(#p13-s4-sky)" />

      {/* Heavy Rolling Storm Clouds */}
      <g opacity={0.45 + s * 0.4} fill="#1e293b">
        <ellipse cx={360 + waveShift * 0.4} cy={120} rx={320} ry={75} />
        <ellipse cx={980 - waveShift * 0.3} cy={95} rx={380} ry={85} />
        <ellipse cx={1580 + waveShift * 0.5} cy={135} rx={310} ry={72} />
      </g>

      {/* Far Dhanmondi Shoreline Apartments */}
      <g opacity={0.55}>
        {[120, 310, 520, 780, 1080, 1340, 1620].map((bx, idx) => (
          <rect
            key={idx}
            x={bx}
            y={340 - (idx % 3) * 35}
            width={130}
            height={170 + (idx % 3) * 35}
            fill="#1e293b"
          />
        ))}
      </g>

      {/* Shimmering Dhanmondi Lake Water */}
      <rect x={0} y={485} width={1920} height={165} fill="url(#p13-s4-lake)" />
      {[510, 540, 575, 610].map((wy, idx) => (
        <line
          key={wy}
          x1={120 + idx * 80 + waveShift * (idx % 2 === 0 ? 1 : -1)}
          y1={wy}
          x2={1760 - idx * 60 + waveShift * (idx % 2 === 0 ? 1 : -1)}
          y2={wy}
          stroke="#94a3b8"
          strokeWidth={2.5}
          strokeDasharray="55 45 20 35"
          opacity={0.42}
        />
      ))}

      {/* Lake Concrete Guard Railing */}
      <rect x={0} y={626} width={1920} height={10} fill="#64748b" stroke={OUTLINE} strokeWidth={2.5} />
      {[80, 320, 560, 800, 1040, 1280, 1520, 1760].map((px) => (
        <rect key={px} x={px} y={626} width={14} height={42} fill="#475569" stroke={OUTLINE} strokeWidth={2.4} />
      ))}

      {/* Weeping Lakeside Rain-Trees (Left & Right) */}
      <g transform="translate(185, 675)">
        <path d="M -22 0 Q -12 -180 -34 -330 L 10 -330 Q 22 -180 26 0 Z" fill="#451a03" stroke={OUTLINE} strokeWidth={3.6} />
        <circle cx={-30} cy={-360} r={110} fill="#14532d" stroke={OUTLINE} strokeWidth={3.5} />
        <circle cx={60} cy={-330} r={88} fill="#166534" stroke={OUTLINE} strokeWidth={3.5} />
      </g>
      <g transform="translate(1750, 675)">
        <path d="M -20 0 Q -8 -160 -26 -300 L 14 -300 Q 20 -160 24 0 Z" fill="#451a03" stroke={OUTLINE} strokeWidth={3.6} />
        <circle cx={-20} cy={-330} r={105} fill="#14532d" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Lakeside Promenade Walkway */}
      <rect x={0} y={665} width={1920} height={415} fill="#334155" />
      <rect x={0} y={665} width={1920} height={32} fill="#475569" stroke={OUTLINE} strokeWidth={2.6} />
      <line x1={0} y1={695} x2={1920} y2={695} stroke="#1e293b" strokeWidth={2} opacity={0.4} />

      {/* Lakeside Stone Bench (`x=1120, y=695`, seat top at `benchSeatY = 635`) */}
      <g transform="translate(1120, 695)">
        <ellipse cx={0} cy={4} rx={155} ry={14} fill="rgba(2, 6, 23, 0.36)" />
        {/* Stone legs */}
        <rect x={-115} y={-55} width={28} height={55} fill="#64748b" stroke={OUTLINE} strokeWidth={3.4} />
        <rect x={87} y={-55} width={28} height={55} fill="#64748b" stroke={OUTLINE} strokeWidth={3.4} />
        {/* Backrest */}
        <rect x={-136} y={-118} width={272} height={48} rx={6} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3.6} />
        <line x1={-124} y1={-94} x2={124} y2={-94} stroke="#64748b" strokeWidth={3} />
        {/* Stone Seat Slab (top surface at local y = -60 => global y = 635) */}
        <rect x={-144} y={-60} width={288} height={18} rx={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.8} />
      </g>
    </g>
  );
};

/**
 * Scenes 5 & 6: শহরের ফ্লাইওভারের নিচের ফুটপাত — ঝড়ের রাত / ঝিরঝিরে বৃষ্টি
 * Towering concrete flyover underside & columns, metal pedestrian railing, wet muddy puddles,
 * sweeping distant car headlights along lower traffic lane, sodium streetlamp glow.
 */
export const FlyoverRainBackdrop: React.FC<{ drizzleMode?: boolean }> = ({
  drizzleMode = false,
}) => {
  const frame = useCurrentFrame();
  // Speeding blurred headlights sweeping horizontally every ~72 frames
  const car1Progress = (frame % 78) / 78;
  const car1X = interpolate(car1Progress, [0, 1], [-280, 2220]);
  const car2Progress = ((frame + 36) % 94) / 94;
  const car2X = interpolate(car2Progress, [0, 1], [2220, -280]);

  return (
    <g>
      <defs>
        <linearGradient id="p13-s5-night" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="65%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="p13-s5-sodium" cx="50%" cy="20%" r="70%">
          <stop offset="0%" stopColor={drizzleMode ? "#fde68a" : "#fbbf24"} stopOpacity="0.52" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p13-s5-headlight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0" />
          <stop offset="70%" stopColor="#fef08a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Dark Rainy Night Background */}
      <rect x={0} y={0} width={1920} height={700} fill="url(#p13-s5-night)" />

      {/* Distant blurred city buildings */}
      <g opacity={0.42}>
        {[60, 260, 480, 740, 1040, 1320, 1580].map((bx, idx) => (
          <rect
            key={idx}
            x={bx}
            y={220 - (idx % 3) * 40}
            width={165}
            height={380 + (idx % 3) * 40}
            fill="#1e293b"
          />
        ))}
      </g>

      {/* Towering Concrete Flyover Columns (x=280 and x=1640) */}
      {[280, 1640].map((px) => (
        <g key={px}>
          <rect x={px - 76} y={145} width={152} height={545} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
          <rect x={px + 28} y={145} width={48} height={545} fill="rgba(2, 6, 23, 0.25)" />
          {/* Rainwater damp streaks down column */}
          <line x1={px - 42} y1={170} x2={px - 42} y2={660} stroke="#0f172a" strokeWidth={4} opacity={0.35} />
          <line x1={px + 10} y1={190} x2={px + 10} y2={670} stroke="#0f172a" strokeWidth={3} opacity={0.3} />
        </g>
      ))}

      {/* Massive Concrete Flyover Deck Underside Overhead */}
      <g>
        <rect x={0} y={0} width={1920} height={155} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
        <rect x={0} y={132} width={1920} height={28} fill="#334155" stroke={OUTLINE} strokeWidth={3.5} />
        {/* Structural underside girders */}
        {[180, 520, 860, 1200, 1540, 1840].map((gx) => (
          <rect key={gx} x={gx} y={0} width={22} height={132} fill="#0f172a" opacity={0.48} />
        ))}
      </g>

      {/* Sodium Streetlamp Under Flyover Edge */}
      <g>
        <circle cx={960} cy={360} r={420} fill="url(#p13-s5-sodium)" />
        <rect x={954} y={155} width={12} height={72} fill="#0f172a" />
        <ellipse cx={960} cy={228} rx={26} ry={10} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Distant Dark Alley Entrance on Far Right (where Bhalu vanishes/returns) */}
      <g transform="translate(1780, 685)">
        <rect x={-95} y={-270} width={190} height={270} fill="#020617" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Metal Pedestrian Railing / Road Divider (`railingY = 615..688`) */}
      <g>
        <rect x={0} y={615} width={1920} height={10} fill="#64748b" stroke={OUTLINE} strokeWidth={2.8} />
        <rect x={0} y={648} width={1920} height={8} fill="#475569" stroke={OUTLINE} strokeWidth={2.4} />
        {[110, 310, 510, 710, 910, 1110, 1310, 1510, 1710].map((rx) => (
          <rect key={rx} x={rx} y={612} width={12} height={76} fill="#475569" stroke={OUTLINE} strokeWidth={2.6} />
        ))}
      </g>

      {/* Wet Muddy Footpath & Lower Traffic Road */}
      <rect x={0} y={685} width={1920} height={58} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} />
      <rect x={0} y={743} width={1920} height={337} fill="#0f172a" />

      {/* Speeding Blurred Car Headlights / Taillights on Lower Road */}
      <g opacity={drizzleMode ? 0.42 : 0.86}>
        {/* Car 1 Left -> Right (Warm headlights) */}
        <g transform={`translate(${car1X}, 758)`}>
          <polygon points="-220,-18 20,-8 20,10 -220,24" fill="url(#p13-s5-headlight)" />
          <ellipse cx={16} cy={0} rx={22} ry={8} fill="#fef9c3" />
        </g>
        {/* Car 2 Right -> Left (Red taillights streak) */}
        <g transform={`translate(${car2X}, 772)`}>
          <ellipse cx={0} cy={0} rx={75} ry={7} fill="#ef4444" opacity={0.55} />
          <ellipse cx={-26} cy={0} rx={16} ry={6} fill="#fca5a5" opacity={0.8} />
        </g>
      </g>

      {/* Wet Muddy Puddles Reflecting Yellow Neon */}
      <g>
        <ellipse cx={620} cy={712} rx={125} ry={12} fill="#0c4a6e" opacity={0.62} stroke="#0f172a" strokeWidth={2} />
        <ellipse cx={960} cy={720} rx={165} ry={14} fill="#1e3a8a" opacity={0.55} stroke="#0f172a" strokeWidth={2} />
        <ellipse cx={960} cy={720} rx={92} ry={6} fill="#fbbf24" opacity={0.34} />
        <ellipse cx={1360} cy={714} rx={110} ry={11} fill="#0c4a6e" opacity={0.58} stroke="#0f172a" strokeWidth={2} />
      </g>

      {/* Soft rising ground mist in drizzleMode (Scene 6) */}
      {drizzleMode && (
        <ellipse
          cx={960}
          cy={690}
          rx={860}
          ry={48}
          fill="#94a3b8"
          opacity={0.14}
        />
      )}
    </g>
  );
};

/**
 * Scene 7: জনমানবহীন ভেজা পিচঢালা রাজপথ — সমাপ্তি
 * Wide deserted pre-dawn avenue, glowing streetlamps receding in perspective,
 * mirror-like wet asphalt reflections, peaceful misty golden-blue dawn horizon.
 */
export const WetAvenueOutroBackdrop: React.FC = () => {
  const lampPairs = [
    { xLeft: 210, xRight: 1710, yBase: 695, h: 380, r: 110 },
    { xLeft: 460, xRight: 1460, yBase: 635, h: 270, r: 80 },
    { xLeft: 660, xRight: 1260, yBase: 585, h: 185, r: 55 },
    { xLeft: 800, xRight: 1120, yBase: 545, h: 120, r: 36 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id="p13-s7-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="48%" stopColor="#1e3a8a" />
          <stop offset="82%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="p13-s7-road" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="35%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="p13-s7-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Pre-Dawn Peaceful Horizon Sky */}
      <rect x={0} y={0} width={1920} height={540} fill="url(#p13-s7-sky)" />
      {/* Warm dawn sun-glow on horizon */}
      <ellipse cx={960} cy={520} rx={480} ry={120} fill="#fef08a" opacity={0.34} />

      {/* Distant Dhaka City Silhouette */}
      <g opacity={0.55} fill="#0f172a">
        <rect x={40} y={280} width={220} height={240} />
        <rect x={310} y={320} width={180} height={200} />
        <rect x={540} y={390} width={150} height={130} />
        <rect x={1230} y={385} width={160} height={135} />
        <rect x={1440} y={310} width={190} height={210} />
        <rect x={1680} y={260} width={220} height={260} />
      </g>

      {/* Wide Mirror-Like Wet Avenue Perspective */}
      <rect x={0} y={515} width={1920} height={565} fill="url(#p13-s7-road)" />
      {/* Sidewalk curbs converging toward horizon (960, 515) */}
      <polygon points="0,710 920,515 900,515 0,665" fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
      <polygon points="1920,710 1000,515 1020,515 1920,665" fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
      {/* Center dashed road divider in perspective */}
      {[
        { y1: 530, y2: 550, w: 3 },
        { y1: 570, y2: 605, w: 5 },
        { y1: 635, y2: 685, w: 8 },
        { y1: 720, y2: 790, w: 11 },
      ].map((d, idx) => (
        <line
          key={idx}
          x1={960}
          y1={d.y1}
          x2={960}
          y2={d.y2}
          stroke="#e2e8f0"
          strokeWidth={d.w}
          opacity={0.45}
        />
      ))}

      {/* Mirror Reflections on Wet Asphalt */}
      <ellipse cx={960} cy={650} rx={210} ry={130} fill="#fef08a" opacity={0.14} />

      {/* Perspective Streetlamps + Wet Pavement Light Streaks */}
      {lampPairs.map((lp, idx) => (
        <g key={idx}>
          {/* Left lamp */}
          <rect x={lp.xLeft - 4} y={lp.yBase - lp.h} width={8} height={lp.h} fill="#0f172a" />
          <path
            d={`M ${lp.xLeft} ${lp.yBase - lp.h} Q ${lp.xLeft + 24} ${lp.yBase - lp.h - 14} ${lp.xLeft + 40} ${lp.yBase - lp.h + 4}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth={5}
          />
          <circle cx={lp.xLeft + 40} cy={lp.yBase - lp.h + 8} r={lp.r} fill="url(#p13-s7-lamp)" />
          <ellipse cx={lp.xLeft + 40} cy={lp.yBase - lp.h + 6} rx={10} ry={5} fill="#fef08a" />
          {/* Wet reflection streak */}
          <ellipse
            cx={lp.xLeft + 40}
            cy={lp.yBase + 26}
            rx={14}
            ry={lp.r * 0.45}
            fill="#fbbf24"
            opacity={0.22}
          />

          {/* Right lamp */}
          <rect x={lp.xRight - 4} y={lp.yBase - lp.h} width={8} height={lp.h} fill="#0f172a" />
          <path
            d={`M ${lp.xRight} ${lp.yBase - lp.h} Q ${lp.xRight - 24} ${lp.yBase - lp.h - 14} ${lp.xRight - 40} ${lp.yBase - lp.h + 4}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth={5}
          />
          <circle cx={lp.xRight - 40} cy={lp.yBase - lp.h + 8} r={lp.r} fill="url(#p13-s7-lamp)" />
          <ellipse cx={lp.xRight - 40} cy={lp.yBase - lp.h + 6} rx={10} ry={5} fill="#fef08a" />
          <ellipse
            cx={lp.xRight - 40}
            cy={lp.yBase + 26}
            rx={14}
            ry={lp.r * 0.45}
            fill="#fbbf24"
            opacity={0.22}
          />
        </g>
      ))}
    </g>
  );
};
