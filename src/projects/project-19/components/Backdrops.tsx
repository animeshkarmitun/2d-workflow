import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";
import { ParallaxLayer } from "../../../components/CameraRig";

const OUTLINE = "#0f172a";

// ===========================================================================
// 1. SHARED COORDINATES & AMBIENT LAYER MAP
// ===========================================================================

export const PROJECT19_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // 1. OldHomesteadCourtyard (Scenes 1, 2-morning, 3, 8, 9) — পুরান টিনের বসতভিটা
  homesteadHouseRightX: 690,
  homesteadVerandaBenchPos: { x: 420, y: 695 },
  homesteadVerandaSeatY: 618,
  homesteadPillarPos: { x: 610, y: 695 },
  homesteadDoorPos: { x: 250, y: 695 },
  homesteadLeakPotPos: { x: 680, y: 695 },
  homesteadCourtyardMatPos: { x: 960, y: 695 },
  homesteadCourtyardStoolPos: { x: 860, y: 695 },
  homesteadCourtyardStoolSeatY: 635,
  homesteadMangoTreePos: { x: 1480, y: 695 },
  homesteadGatePos: { x: 1690, y: 695 },

  // 2. PastTinRoomInterior (Scene 2) — ২৫ বছর আগের টিনের ঘর
  pastSewingTablePos: { x: 420, y: 695 },
  pastLanternPos: { x: 510, y: 460 },
  pastMatPos: { x: 1020, y: 695 },
  pastMatSurfaceY: 678,
  pastWaterBowlPos: { x: 735, y: 692 },
  pastWindowPos: { x: 1360, y: 270 },
  pastTinTrunkPos: { x: 1560, y: 695 },

  // 3. RafiqHouseInterior (Scenes 4–5) — রফিকের ইট-টিনের বাড়ি
  rafiqFanPos: { x: 960, y: 84 },
  rafiqClockPos: { x: 1280, y: 215 },
  rafiqTablePos: { x: 960, y: 695 },
  rafiqTableTopY: 585,
  rafiqChairLeftPos: { x: 710, y: 695 },
  rafiqChairRightPos: { x: 1210, y: 695 },
  rafiqChairSeatY: 610,
  rafiqDoorwayPos: { x: 1540, y: 695 },
  rahimaChowkiPos: { x: 960, y: 695 },
  rahimaChowkiSeatY: 595,
  rahimaShelfPos: { x: 1350, y: 695 },
  rahimaRoomDoorPos: { x: 270, y: 695 },
  rahimaRoomWindowPos: { x: 1480, y: 270 },

  // 4. SohelDhakaLiving (Scene 4 quick cut) — সোহেলের ঢাকার ২ রুমের বাসা
  dhakaBookshelfPos: { x: 300, y: 695 },
  dhakaSofaPos: { x: 780, y: 695 },
  dhakaSofaSeatY: 605,
  dhakaTablePos: { x: 780, y: 695 },
  dhakaLampPos: { x: 1140, y: 695 },
  dhakaWindowPos: { x: 1460, y: 275 },

  // 5. RubelSmallHut (Scenes 6–7) — রুবেলের ছোট টিন-বাঁশের ঘর
  rubelHoePos: { x: 240, y: 695 },
  rubelDoorPos: { x: 380, y: 695 },
  rubelPorchStepPos: { x: 390, y: 695 },
  rubelPorchSeatY: 642,
  rubelChulaPos: { x: 560, y: 695 },
  rubelCourtyardEdgePos: { x: 1260, y: 695 },
  rubelCotPos: { x: 880, y: 695 },
  rubelCotSurfaceY: 595,
  rubelLanternPos: { x: 1380, y: 465 },

  // 6. VillageClinicBackdrop (Scene 7) — গ্রামের ডাক্তারখানা ও বটগাছ
  clinicDoorPos: { x: 210, y: 695 },
  clinicShelfPos: { x: 410, y: 695 },
  clinicPatientStoolPos: { x: 740, y: 695 },
  clinicStoolSeatY: 622,
  clinicDeskPos: { x: 1140, y: 695 },
  clinicDeskTopY: 585,
  clinicDoctorChairPos: { x: 1360, y: 695 },
  clinicChairSeatY: 610,
  clinicBanyanPos: { x: 960, y: 695 },
  clinicExteriorBenchPos: { x: 640, y: 695 },
  clinicExteriorBenchSeatY: 624,
} as const;

export interface Project19AmbientConfig {
  useAmbientSceneLayer: boolean;
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  recommendedAtmosphere: string;
}

export type Project19SceneKey =
  | "scene1"
  | "scene2Night"
  | "scene2Morning"
  | "scene3"
  | "scene4Rafiq"
  | "scene4Dhaka"
  | "scene5"
  | "scene6"
  | "scene7Clinic"
  | "scene7Night"
  | "scene8"
  | "scene9Rain"
  | "scene9Morning";

export const PROJECT19_AMBIENT: Record<Project19SceneKey, Project19AmbientConfig> = {
  scene1: {
    useAmbientSceneLayer: true,
    setting: "night-alley",
    mood: "sad",
    wind: 0.42,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 560, y: 310 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Dusk riverside Fireflies + cool CinematicVignette(0.32) + ImpactFlash to flashback",
  },
  scene2Night: {
    useAmbientSceneLayer: false,
    setting: "interior-modest",
    mood: "sad",
    wind: 0.25,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 510, y: 440 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "FirelightPulse around lantern (510,440) + RainOverlay outside window + DustMotes",
  },
  scene2Morning: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.3,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 480, y: 635 },
    recommendedAtmosphere:
      "Warm morning DustMotes + CourtyardDuck group + CinematicVignette(0.18)",
  },
  scene3: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "calm",
    wind: 0.32,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Warm afternoon DustMotes under mango tree + subtle CinematicVignette(0.20->0.34)",
  },
  scene4Rafiq: {
    useAmbientSceneLayer: true,
    setting: "interior-modest",
    mood: "tense",
    wind: 0.15,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: 960, y: 84 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "DramaticSpotlight on bill counting & lonely rice plate + CinematicVignette(0.28)",
  },
  scene4Dhaka: {
    useAmbientSceneLayer: false,
    setting: "interior-modest",
    mood: "tense",
    wind: 0.1,
    wallY: 510,
    groundY: 695,
    lampPos: { x: 1140, y: 390 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Warm standing lamp DramaticSpotlight + urban evening CinematicVignette(0.26)",
  },
  scene5: {
    useAmbientSceneLayer: true,
    setting: "interior-modest",
    mood: "sad",
    wind: 0.15,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: 960, y: 84 },
    steamPos: { x: 960, y: 585 },
    recommendedAtmosphere:
      "DramaticSpotlight on back-room chowki + DustMotes + CinematicVignette(0.32)",
  },
  scene6: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "sad",
    wind: 0.35,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 560, y: 615 },
    recommendedAtmosphere:
      "Late afternoon golden DustMotes + stove SteamWisps at (560,615) + CinematicVignette(0.26)",
  },
  scene7Clinic: {
    useAmbientSceneLayer: false,
    setting: "interior-modest",
    mood: "tense",
    wind: 0.2,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Clean dispensary DustMotes + DramaticSpotlight on feverish Rahima",
  },
  scene7Night: {
    useAmbientSceneLayer: false,
    setting: "interior-modest",
    mood: "sad",
    wind: 0.1,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 1380, y: 465 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Warm FirelightPulse lantern at (1380,465) + DramaticSpotlight + DustMotes",
  },
  scene8: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "sad",
    wind: 0.38,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Nostalgic golden DustMotes + gentle WindLeaves + distant paper kite",
  },
  scene9Rain: {
    useAmbientSceneLayer: true,
    setting: "rain-street",
    mood: "sad",
    wind: 0.65,
    wallY: 520,
    groundY: 695,
    lampPos: { x: 560, y: 310 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
    recommendedAtmosphere:
      "Heavy RainOverlay + PuddleRipples at (680,695) + DramaticSpotlight on shame reveal",
  },
  scene9Morning: {
    useAmbientSceneLayer: true,
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.25,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: 960, y: 650 },
    recommendedAtmosphere:
      "Bright warm DustMotes + gentle sunbeams + CinematicVignette(0.16)",
  },
};

// ===========================================================================
// 2. OLD HOMESTEAD COURTYARD (Scenes 1, 2-morning, 3, 8, 9) — পুরান বসতভিটা
// ===========================================================================

export interface OldHomesteadCourtyardProps {
  timeOfDay: "dusk" | "sunny" | "lateAfternoon" | "rainyLeak" | "repairedMorning";
  /** Show woven pati mat in courtyard (Scene 3 / Scene 9 morning) */
  showMat?: boolean;
  /** Show low wooden courtyard stool (Scene 8) */
  showStool?: boolean;
  /** Show distant boys/paper kite silhouette across green field (Scene 8) */
  showKiteField?: boolean;
  /** Show earthen pot catching roof drips (defaults true in rainyLeak) */
  showLeakPot?: boolean;
}

export const OldHomesteadCourtyard: React.FC<OldHomesteadCourtyardProps> = ({
  timeOfDay,
  showMat = false,
  showStool = false,
  showKiteField = false,
  showLeakPot,
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.045) * 3;
  const isDusk = timeOfDay === "dusk";
  const isRainy = timeOfDay === "rainyLeak";
  const isGolden = timeOfDay === "lateAfternoon";
  const isRepaired = timeOfDay === "repairedMorning";
  const leakPotVisible = showLeakPot ?? isRainy;

  const skyTop = isDusk
    ? "#1e1b4b"
    : isRainy
      ? "#334155"
      : isGolden
        ? "#d97706"
        : isRepaired
          ? "#0284c7"
          : "#38bdf8";
  const skyMid = isDusk
    ? "#4c1d95"
    : isRainy
      ? "#475569"
      : isGolden
        ? "#fbbf24"
        : isRepaired
          ? "#7dd3fc"
          : "#bae6fd";
  const skyLow = isDusk
    ? "#f59e0b"
    : isRainy
      ? "#94a3b8"
      : isGolden
        ? "#fef3c7"
        : "#e0f2fe";

  const groundTop = isDusk
    ? "#78350f"
    : isRainy
      ? "#57534e"
      : isGolden
        ? "#ca8a04"
        : "#d97706";
  const groundBot = isDusk || isRainy ? "#292524" : "#92400e";

  const tinColor = isRepaired
    ? "#cbd5e1"
    : isRainy || isDusk
      ? "#475569"
      : "#64748b";
  const wallColor = isRepaired
    ? "#fef3c7"
    : isRainy || isDusk
      ? "#94a3b8"
      : "#cbd5e1";
  const shutterColor = isRepaired ? "#2563eb" : "#1d4ed8";

  // Water drip cycle for rainyLeak
  const dripCycle = (frame % 26) / 26;
  const dripY = 290 + dripCycle * 365;

  return (
    <g>
      <defs>
        <linearGradient id={`p19-oh-sky-${timeOfDay}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyLow} />
        </linearGradient>
        <linearGradient id={`p19-oh-ground-${timeOfDay}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={groundTop} />
          <stop offset="52%" stopColor={groundBot} />
          <stop offset="100%" stopColor="#1c1917" />
        </linearGradient>
      </defs>

      {/* Layer 1: Parallax Sky, Distant River & Field Horizon (depth=0.35) */}
      <ParallaxLayer depth={0.35}>
        <rect
          x={-180}
          y={-80}
          width={2280}
          height={780}
          fill={`url(#p19-oh-sky-${timeOfDay})`}
        />

        {/* Sun / Dusk Sun / Crescent Moon */}
        {isDusk ? (
          <g transform="translate(1520, 175)">
            <circle cx={0} cy={0} r={48} fill="#fef3c7" opacity={0.18} />
            <circle cx={0} cy={0} r={24} fill="#fef9c3" />
          </g>
        ) : !isRainy ? (
          <g transform={`translate(${isGolden ? 1580 : 1240}, ${isGolden ? 250 : 150})`}>
            <circle
              cx={0}
              cy={0}
              r={isGolden ? 92 : 66}
              fill="#fef08a"
              opacity={isGolden ? 0.45 : 0.62}
            />
            <circle cx={0} cy={0} r={isGolden ? 44 : 34} fill="#fef9c3" />
          </g>
        ) : null}

        {/* Distant River Ribbon & Green Tree Line */}
        <path
          d="M -180 515 Q 520 495 1120 518 Q 1580 532 2100 508 L 2100 595 L -180 595 Z"
          fill={isDusk ? "#1e293b" : isRainy ? "#334155" : "#0ea5e9"}
          opacity={isDusk || isRainy ? 0.65 : 0.48}
        />
        <path
          d="M -180 508 Q 220 460 540 492 Q 920 452 1340 498 Q 1720 462 2100 495 L 2100 548 L -180 548 Z"
          fill={isDusk || isRainy ? "#0f172a" : "#15803d"}
          opacity={0.72}
        />

        {/* Optional Distant Paper Kite & Playing Children Silhouettes (Scene 8) */}
        {showKiteField && (
          <g>
            {/* Paper kite soaring gently in golden sky */}
            <g transform={`translate(${1160 + Math.sin(frame * 0.06) * 28}, ${185 + Math.cos(frame * 0.08) * 14}) rotate(12)`}>
              <polygon
                points="0,-24 20,0 0,26 -20,0"
                fill="#ef4444"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              <polygon points="0,-24 20,0 0,0" fill="#fbbf24" />
              <path
                d="M 0 26 Q -12 42 8 56 Q -4 68 6 80"
                fill="none"
                stroke="#f8fafc"
                strokeWidth={2}
              />
            </g>
            {/* Kite string down to field */}
            <line
              x1={1160 + Math.sin(frame * 0.06) * 28}
              y1={208 + Math.cos(frame * 0.08) * 14}
              x2={1060}
              y2={530}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth={1.6}
            />
            {/* Tiny distant running boy silhouettes */}
            {[1040, 1110, 1175].map((kx, idx) => (
              <g
                key={kx}
                transform={`translate(${kx + Math.sin(frame * 0.09 + idx) * 16}, 536) scale(0.45)`}
                fill="#1e293b"
                opacity={0.7}
              >
                <circle cx={0} cy={-36} r={10} />
                <rect x={-7} y={-25} width={14} height={24} rx={4} />
                <line x1={-4} y1={-1} x2={-12} y2={16} stroke="#1e293b" strokeWidth={5} />
                <line x1={4} y1={-1} x2={12} y2={16} stroke="#1e293b" strokeWidth={5} />
              </g>
            ))}
          </g>
        )}
      </ParallaxLayer>

      {/* Layer 2: Midground Homestead House, Bamboo Fence & Yard Ground */}
      {/* Distant green field strip */}
      <rect
        x={0}
        y={525}
        width={1920}
        height={170}
        fill={isDusk ? "#14532d" : isRainy ? "#1e293b" : "#22c55e"}
        opacity={0.55}
      />

      {/* Bamboo yard fence on right */}
      <g transform="translate(700, 560)">
        <rect x={0} y={0} width={920} height={135} fill="none" />
        <line x1={0} y1={35} x2={910} y2={35} stroke="#78350f" strokeWidth={8} />
        <line x1={0} y1={95} x2={910} y2={95} stroke="#78350f" strokeWidth={8} />
        {Array.from({ length: 15 }, (_, i) => i * 62 + 12).map((fx) => (
          <rect
            key={fx}
            x={fx}
            y={6}
            width={14}
            height={129}
            rx={3}
            fill="#a16207"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        ))}
      </g>

      {/* Courtyard Dirt Ground (`y = 695`) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill={`url(#p19-oh-ground-${timeOfDay})`}
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse cx={720} cy={728} rx={210} ry={14} fill="rgba(15, 23, 42, 0.14)" />
      <ellipse cx={1280} cy={720} rx={160} ry={12} fill="rgba(15, 23, 42, 0.12)" />
      {/* Clean lower margin below y=780 for BanglaSubtitle */}
      <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.34)" />

      {/* Homestead Tin-Roofed House (Left x = 20..690) */}
      <g>
        {/* House ground contact shadow */}
        <ellipse cx={355} cy={696} rx={360} ry={16} fill="rgba(2, 6, 23, 0.34)" />

        {/* Plinth / Mud-Cement Veranda Base (`দাওয়া`, top at y = 618) */}
        <rect
          x={20}
          y={618}
          width={670}
          height={77}
          fill={isRepaired ? "#cbd5e1" : "#78716c"}
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <line x1={20} y1={636} x2={690} y2={636} stroke={OUTLINE} strokeWidth={2.5} opacity={0.45} />

        {/* Main Tin-and-Brick Back Wall */}
        <rect
          x={40}
          y={275}
          width={530}
          height={343}
          fill={wallColor}
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Corrugated vertical seams on tin wall */}
        {[90, 140, 190, 340, 390, 440, 490, 540].map((tx) => (
          <line
            key={tx}
            x1={tx}
            y1={275}
            x2={tx}
            y2={618}
            stroke="rgba(15, 23, 42, 0.16)"
            strokeWidth={2.5}
          />
        ))}
        {/* Rust patches on old wall when not repaired */}
        {!isRepaired && (
          <g fill="#9a3412" opacity={0.28}>
            <ellipse cx={115} cy={510} rx={28} ry={14} />
            <ellipse cx={505} cy={460} rx={22} ry={16} />
          </g>
        )}

        {/* Wooden House Doorway (x = 250) */}
        <g transform="translate(250, 618)">
          <rect
            x={-56}
            y={-255}
            width={112}
            height={255}
            fill="#451a03"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <rect x={-44} y={-242} width={88} height={242} fill="#1e293b" />
          {/* Swung half-open wooden door leaf */}
          <rect
            x={-44}
            y={-242}
            width={44}
            height={242}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        </g>

        {/* Blue Wooden Shutter Window (x = 455) */}
        <g transform="translate(455, 420)">
          <rect
            x={-56}
            y={-64}
            width={112}
            height={128}
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Iron window bars */}
          {[-28, 0, 28].map((bx) => (
            <line key={bx} x1={bx} y1={-64} x2={bx} y2={64} stroke="#94a3b8" strokeWidth={3.5} />
          ))}
          {/* Open Blue Wooden Shutters */}
          <rect
            x={-92}
            y={-66}
            width={36}
            height={132}
            rx={2}
            fill={shutterColor}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <rect
            x={56}
            y={-66}
            width={36}
            height={132}
            rx={2}
            fill={shutterColor}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        </g>

        {/* Veranda Wooden Bench (x = 420, seat top at y = 618) */}
        <g transform="translate(420, 618)">
          <rect x={-86} y={-20} width={172} height={16} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={-74} y={-4} width={14} height={26} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
          <rect x={60} y={-4} width={14} height={26} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Veranda Wooden Pillar (x = 610) — slightly crooked before repair */}
        <g transform={isRepaired ? "translate(610, 618)" : "translate(610, 618) rotate(-2.2)"}>
          <rect
            x={-14}
            y={-328}
            width={28}
            height={328}
            rx={3}
            fill={isRepaired ? "#92400e" : "#78350f"}
            stroke={OUTLINE}
            strokeWidth={4}
          />
        </g>

        {/* Sloped Corrugated Tin Roof + Veranda Eave */}
        <polygon
          points="0,285 215,155 695,285"
          fill={tinColor}
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Corrugation ribs */}
        {[90, 175, 260, 345, 430, 515, 600].map((rx) => (
          <line
            key={rx}
            x1={rx}
            y1={283}
            x2={rx * 0.42 + 125}
            y2={195}
            stroke="rgba(15,23,42,0.28)"
            strokeWidth={3}
          />
        ))}

        {/* Rusted Leak Hole & Dripping Water into Earthen Pot (Scene 9 Rainy) */}
        {isRainy && (
          <g>
            <ellipse
              cx={676}
              cy={284}
              rx={16}
              ry={7}
              fill="#0f172a"
              stroke="#78350f"
              strokeWidth={2.5}
            />
            {/* Falling water drop */}
            <ellipse cx={680} cy={dripY} rx={4} ry={9} fill="#bae6fd" opacity={0.85} />
          </g>
        )}

        {/* Gleaming sun-sparkle on repaired tin roof */}
        {isRepaired && (
          <g stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.85}>
            <line x1={380} y1={220} x2={460} y2={220} />
            <line x1={420} y1={202} x2={420} y2={238} />
          </g>
        )}
      </g>

      {/* Earthen Water Pot Catching Leak (`x = 680, y = 695`) */}
      {leakPotVisible && (
        <g transform="translate(680, 695)">
          <ellipse cx={0} cy={3} rx={36} ry={9} fill="rgba(2, 6, 23, 0.34)" />
          <ellipse cx={0} cy={-26} rx={32} ry={28} fill="#9a3412" stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={0} cy={-50} rx={22} ry={7} fill="#7c2d12" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={0} cy={-50} rx={16} ry={4.5} fill="#38bdf8" opacity={0.8} />
        </g>
      )}

      {/* Optional Courtyard Low Wooden Stool (`x = 860, seatY = 635`) */}
      {showStool && (
        <g transform="translate(860, 695)">
          <ellipse cx={0} cy={2} rx={48} ry={10} fill="rgba(2, 6, 23, 0.28)" />
          <rect x={-32} y={-52} width={12} height={52} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={20} y={-52} width={12} height={52} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-42} y={-62} width={84} height={14} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
        </g>
      )}

      {/* Optional Woven Pati Mat in Courtyard (`x = 960, y = 695`) */}
      {showMat && (
        <g transform="translate(960, 695)">
          <ellipse cx={0} cy={2} rx={210} ry={14} fill="rgba(2, 6, 23, 0.24)" />
          <polygon
            points="-195,8 195,8 168,-26 -168,-26"
            fill="#eab308"
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <line x1={-172} y1={-9} x2={172} y2={-9} stroke="#dc2626" strokeWidth={4} />
          <line x1={-182} y1={-1} x2={182} y2={-1} stroke="#15803d" strokeWidth={3} />
        </g>
      )}

      {/* Spreading Courtyard Mango Tree (`x = 1480, y = 695`) */}
      <g transform="translate(1480, 695)">
        <ellipse cx={0} cy={4} rx={138} ry={16} fill="rgba(2, 6, 23, 0.28)" />
        <path
          d="M -28 0 C -22 -100, -18 -200, -34 -290 L 26 -290 C 14 -200, 18 -100, 28 0 Z"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <g transform={`rotate(${sway * 0.45}, 0, -295)`}>
          <circle cx={-82} cy={-310} r={88} fill={isDusk ? "#14532d" : "#15803d"} stroke={OUTLINE} strokeWidth={4} />
          <circle cx={82} cy={-315} r={90} fill={isDusk ? "#14532d" : "#15803d"} stroke={OUTLINE} strokeWidth={4} />
          <circle cx={0} cy={-380} r={108} fill={isDusk ? "#166534" : "#16a34a"} stroke={OUTLINE} strokeWidth={4.2} />
          <circle cx={-20} cy={-305} r={78} fill="#22c55e" opacity={isDusk ? 0.35 : 0.72} />
        </g>
      </g>

      {/* Yard Bamboo Gate (`x = 1690, y = 695`) */}
      <g transform="translate(1690, 695)">
        <rect x={-78} y={-195} width={22} height={195} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={68} y={-195} width={22} height={195} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-56} y={-160} width={124} height={145} fill="none" stroke={OUTLINE} strokeWidth={4} />
        {[-24, 8, 40].map((gx) => (
          <line key={gx} x1={gx} y1={-160} x2={gx} y2={-15} stroke="#a16207" strokeWidth={8} />
        ))}
        <line x1={-56} y1={-90} x2={68} y2={-90} stroke="#78350f" strokeWidth={8} />
      </g>

      {/* Layer 3: Foreground 2.5D Edge Silhouettes (depth=1.35) */}
      <ParallaxLayer depth={1.35} blurPx={2.5} opacity={0.28}>
        <path
          d="M -60 720 Q 15 620 65 720 Q 95 650 140 720 Z"
          fill="#020617"
        />
        <path
          d="M 1780 720 Q 1830 630 1875 720 Q 1920 645 1980 720 Z"
          fill="#020617"
        />
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 3. PAST TIN ROOM INTERIOR (Scene 2) — ২৫ বছর আগের টিনের ঘর
// ===========================================================================

export interface PastTinRoomInteriorProps {
  /** Open tin trunk lid (when Rahima sells/gives away her red sari) */
  trunkOpen?: boolean;
}

export const PastTinRoomInterior: React.FC<PastTinRoomInteriorProps> = ({
  trunkOpen = false,
}) => {
  const frame = useCurrentFrame();
  const flicker = 0.72 + Math.sin(frame * 0.28) * 0.14;

  return (
    <g>
      <defs>
        <linearGradient id="p19-past-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="65%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="p19-past-lantern" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={0.55 * flicker} />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity={0.2 * flicker} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Corrugated Dark Tin Interior Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p19-past-wall)" />
      {Array.from({ length: 24 }, (_, i) => i * 80 + 40).map((wx) => (
        <line
          key={wx}
          x1={wx}
          y1={0}
          x2={wx}
          y2={695}
          stroke="rgba(2, 6, 23, 0.25)"
          strokeWidth={4}
        />
      ))}
      {/* Wooden roof beams */}
      <rect x={0} y={0} width={1920} height={36} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />

      {/* Warm Hurricane Lantern Glow */}
      <circle cx={510} cy={420} r={460} fill="url(#p19-past-lantern)" />

      {/* Mud-Clay Packed Floor (`y = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="#57534e" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={780} width={1920} height={300} fill="rgba(2, 6, 23, 0.4)" />

      {/* Monsoon Rainy Window (x = 1360, y = 270) */}
      <g transform="translate(1360, 270)">
        <rect x={-110} y={-115} width={220} height={230} fill="#0f172a" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Rain streaks outside */}
        {[-70, -25, 20, 65].map((rx, idx) => (
          <line
            key={rx}
            x1={rx}
            y1={-95 + ((frame * 12 + idx * 35) % 90)}
            x2={rx - 14}
            y2={-45 + ((frame * 12 + idx * 35) % 90)}
            stroke="#93c5fd"
            strokeWidth={2.5}
            opacity={0.55}
          />
        ))}
        {/* Wooden window bars */}
        <line x1={-36} y1={-115} x2={-36} y2={115} stroke="#78350f" strokeWidth={6} />
        <line x1={36} y1={-115} x2={36} y2={115} stroke="#78350f" strokeWidth={6} />
        <line x1={-110} y1={0} x2={110} y2={0} stroke="#78350f" strokeWidth={6} />
      </g>

      {/* Wooden Sewing Machine Table (`x = 420, y = 695`) + Hurricane Lantern (`x = 510`) */}
      <g transform="translate(420, 695)">
        <ellipse cx={0} cy={4} rx={150} ry={14} fill="rgba(2, 6, 23, 0.38)" />
        {/* Iron treadle legs */}
        <path d="M -108 -135 L -120 0 M 108 -135 L 120 0" stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
        <line x1={-112} y1={-36} x2={112} y2={-36} stroke="#334155" strokeWidth={6} />
        {/* Wooden Tabletop (y = 545) */}
        <rect x={-136} y={-150} width={272} height={18} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        {/* Classic Black Manual Sewing Machine */}
        <g transform="translate(-32, -150)">
          <rect x={-52} y={-16} width={104} height={16} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
          <path
            d="M 28 -16 L 28 -78 L -42 -78 L -42 -42 L -28 -42 L -28 -62 L 10 -62 L 10 -16 Z"
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <circle cx={38} cy={-64} r={16} fill="none" stroke="#94a3b8" strokeWidth={4.5} />
          <line x1={-36} y1={-42} x2={-36} y2={-20} stroke="#cbd5e1" strokeWidth={2.5} />
        </g>

        {/* Hurricane Lantern on right corner (`x = 510`) */}
        <g transform="translate(90, -150)">
          <ellipse cx={0} cy={-6} rx={18} ry={8} fill="#991b1b" stroke={OUTLINE} strokeWidth={3} />
          <path d="M -12 -14 L -16 -52 L 16 -52 L 12 -14 Z" fill="#fef08a" stroke={OUTLINE} strokeWidth={3} opacity={0.92} />
          <ellipse cx={0} cy={-32} rx={6} ry={10} fill="#f59e0b" />
          <polygon points="-20,-52 0,-70 20,-52" fill="#7f1d1d" stroke={OUTLINE} strokeWidth={3} />
          <path d="M -16 -52 Q 0 -92 16 -52" fill="none" stroke={OUTLINE} strokeWidth={3} />
        </g>
      </g>

      {/* Woven Floor Mat (`x = 1020, y = 695`) with Pillow & Blanket */}
      <g transform="translate(1020, 695)">
        <ellipse cx={0} cy={3} rx={200} ry={14} fill="rgba(2, 6, 23, 0.34)" />
        <polygon
          points="-185,6 185,6 158,-30 -158,-30"
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <line x1={-166} y1={-12} x2={166} y2={-12} stroke="#991b1b" strokeWidth={4} />
        {/* Pillow */}
        <ellipse cx={-105} cy={-24} rx={36} ry={14} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Earthen Bowl of Water for Fever Compress (`x = 735, y = 692`) */}
      <g transform="translate(735, 692)">
        <ellipse cx={0} cy={2} rx={32} ry={8} fill="rgba(2, 6, 23, 0.32)" />
        <path d="M -28 -22 L -18 2 Q 0 8 18 2 L 28 -22 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} />
        <ellipse cx={0} cy={-22} rx={28} ry={7} fill="#38bdf8" stroke={OUTLINE} strokeWidth={2.8} />
      </g>

      {/* Metal Tin Trunk (`ট্রাঙ্ক`, `x = 1560, y = 695`) */}
      <g transform="translate(1560, 695)">
        <ellipse cx={0} cy={4} rx={115} ry={14} fill="rgba(2, 6, 23, 0.36)" />
        <rect x={-96} y={-88} width={192} height={88} rx={4} fill="#334155" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Trunk reinforcement bands */}
        <line x1={-55} y1={-88} x2={-55} y2={0} stroke="#64748b" strokeWidth={6} />
        <line x1={55} y1={-88} x2={55} y2={0} stroke="#64748b" strokeWidth={6} />
        {/* Trunk lid */}
        {trunkOpen ? (
          <g transform="translate(-96, -88) rotate(-65)">
            <rect x={0} y={-22} width={192} height={22} rx={4} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
          </g>
        ) : (
          <rect x={-100} y={-106} width={200} height={22} rx={4} fill="#475569" stroke={OUTLINE} strokeWidth={4.2} />
        )}
        {/* Padlock clasp */}
        <rect x={-10} y={-94} width={20} height={22} rx={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.6} />
      </g>
    </g>
  );
};

// ===========================================================================
// 4. RAFIQ HOUSE INTERIOR (Scenes 4–5) — রফিকের ইট-টিনের বাড়ি
// ===========================================================================

export interface RafiqHouseInteriorProps {
  view?: "diningRoom" | "rahimaCornerRoom";
  /** Festive plates & dishes on dining table for Scene 5 guest meal */
  festiveDishes?: boolean;
  /** Monthly school notebooks & cash bills on dining table for Scene 4 */
  billsOnTable?: boolean;
}

export const RafiqHouseInterior: React.FC<RafiqHouseInteriorProps> = ({
  view = "diningRoom",
  festiveDishes = false,
  billsOnTable = false,
}) => {
  if (view === "rahimaCornerRoom") {
    return (
      <g>
        <defs>
          <linearGradient id="p19-rc-wall" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>

        {/* Modest Dim Back Room Wall */}
        <rect x={0} y={0} width={1920} height={695} fill="url(#p19-rc-wall)" />
        {/* Concrete Floor (`y = 695`) */}
        <rect x={0} y={695} width={1920} height={385} fill="#64748b" stroke={OUTLINE} strokeWidth={4} />
        <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.34)" />

        {/* Wall Clock Showing 3:15 PM (Scene 5) */}
        <g transform="translate(520, 215)">
          <circle cx={0} cy={0} r={44} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4} />
          {/* Hour hand pointing slightly past 3, minute hand pointing at 3 (3:15) */}
          <line x1={0} y1={0} x2={22} y2={6} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={0} y1={0} x2={30} y2={0} stroke="#dc2626" strokeWidth={3} strokeLinecap="round" />
          <circle cx={0} cy={0} r={4} fill={OUTLINE} />
        </g>

        {/* Left Doorway to Main Dining Room (`x = 270, y = 695`) */}
        <g transform="translate(270, 695)">
          <rect x={-105} y={-445} width={210} height={445} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
          <rect x={-85} y={-425} width={170} height={425} fill="#fef3c7" opacity={0.75} />
        </g>

        {/* Barred Back Window (`x = 1480, y = 270`) */}
        <g transform="translate(1480, 270)">
          <rect x={-96} y={-105} width={192} height={210} fill="#bae6fd" stroke={OUTLINE} strokeWidth={4} />
          {[-48, 0, 48].map((bx) => (
            <line key={bx} x1={bx} y1={-105} x2={bx} y2={105} stroke={OUTLINE} strokeWidth={4} />
          ))}
          <line x1={-96} y1={0} x2={96} y2={0} stroke={OUTLINE} strokeWidth={4} />
        </g>

        {/* Simple Wooden Chowki Cot (`x = 960, y = 695`, mattress surface `y = 595`) */}
        <g transform="translate(960, 695)">
          <ellipse cx={0} cy={4} rx={245} ry={16} fill="rgba(2, 6, 23, 0.32)" />
          <rect x={-215} y={-55} width={22} height={55} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          <rect x={193} y={-55} width={22} height={55} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          {/* Wooden chowki frame & thin cotton mattress (top at local y=-100 => global y=595) */}
          <rect x={-226} y={-84} width={452} height={32} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
          <rect x={-218} y={-100} width={436} height={18} rx={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.6} />
          <ellipse cx={-160} cy={-108} rx={36} ry={12} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Small Wooden Side Shelf (`x = 1350, y = 695`) */}
        <g transform="translate(1350, 695)">
          <ellipse cx={0} cy={3} rx={68} ry={10} fill="rgba(2, 6, 23, 0.28)" />
          <rect x={-56} y={-135} width={112} height={135} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-46} y={-85} width={92} height={10} fill="#451a03" />
          {/* Medicine bottle on shelf */}
          <rect x={-22} y={-162} width={16} height={26} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="p19-rf-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="70%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#fcd34d" />
        </linearGradient>
      </defs>

      {/* Cream Painted Brick Interior Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p19-rf-wall)" />
      {/* Wainscoting Dado */}
      <rect x={0} y={530} width={1920} height={165} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      {/* Cement Floor (`y = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="#94a3b8" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.3)" />

      {/* Wall Clock at 3:15 PM (`x = 1280, y = 215`) */}
      <g transform="translate(1280, 215)">
        <circle cx={0} cy={0} r={48} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4.2} />
        <line x1={0} y1={0} x2={24} y2={6} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
        <line x1={0} y1={0} x2={34} y2={0} stroke="#dc2626" strokeWidth={3.2} strokeLinecap="round" />
        <circle cx={0} cy={0} r={4.5} fill={OUTLINE} />
      </g>

      {/* Window on Left (`x = 420, y = 285`) */}
      <g transform="translate(420, 285)">
        <rect x={-105} y={-110} width={210} height={220} fill="#bae6fd" stroke={OUTLINE} strokeWidth={4.2} />
        {[-52, 0, 52].map((bx) => (
          <line key={bx} x1={bx} y1={-110} x2={bx} y2={110} stroke={OUTLINE} strokeWidth={4} />
        ))}
        <line x1={-105} y1={0} x2={105} y2={0} stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Doorway to Rahima's Corner Room (`x = 1540, y = 695`) */}
      <g transform="translate(1540, 695)">
        <rect x={-108} y={-465} width={216} height={465} fill="#451a03" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={-86} y={-442} width={172} height={442} fill="#334155" />
      </g>

      {/* Dining Chairs (`x = 710` & `x = 1210`, seat top `y = 610`) */}
      {[710, 1210].map((cx) => (
        <g key={cx} transform={`translate(${cx}, 695)`}>
          <ellipse cx={0} cy={3} rx={48} ry={10} fill="rgba(2, 6, 23, 0.28)" />
          <rect x={-32} y={-85} width={14} height={85} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={18} y={-85} width={14} height={85} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={-42} y={-90} width={84} height={16} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
          <rect
            x={cx < 960 ? -42 : 26}
            y={-185}
            width={16}
            height={100}
            rx={4}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        </g>
      ))}

      {/* Wooden Dining Table (`x = 960, y = 695`, tabletop `y = 585`) */}
      <g transform="translate(960, 695)">
        <ellipse cx={0} cy={4} rx={215} ry={15} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={-165} y={-105} width={20} height={105} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={145} y={-105} width={20} height={105} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-195} y={-114} width={390} height={22} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />

        {/* Scene 4: School notebooks & cash bills */}
        {billsOnTable && (
          <g transform="translate(0, -114)">
            <rect x={-95} y={-16} width={72} height={16} rx={2} fill="#38bdf8" stroke={OUTLINE} strokeWidth={2.6} />
            <rect x={-82} y={-28} width={64} height={14} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.4} />
            <rect x={28} y={-10} width={36} height={10} rx={2} fill="#84cc16" stroke={OUTLINE} strokeWidth={2.2} />
            <rect x={44} y={-18} width={36} height={10} rx={2} fill="#84cc16" stroke={OUTLINE} strokeWidth={2.2} />
          </g>
        )}

        {/* Scene 5: Festive serving bowls & dishes */}
        {festiveDishes && (
          <g transform="translate(0, -114)">
            <ellipse cx={-92} cy={-4} rx={34} ry={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.6} />
            <path d="M -26 -4 L -18 -26 L 18 -26 L 26 -4 Z" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.8} />
            <ellipse cx={0} cy={-26} rx={22} ry={6} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.4} />
            <ellipse cx={92} cy={-4} rx={32} ry={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.6} />
          </g>
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 5. SOHEL DHAKA LIVING (Scene 4 quick cut) — সোহেলের ঢাকার ২ রুমের বাসা
// ===========================================================================

export const SohelDhakaLiving: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p19-dh-wall" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>

    {/* Modern Urban Apartment Wall */}
    <rect x={0} y={0} width={1920} height={695} fill="url(#p19-dh-wall)" />
    {/* Tiled Apartment Floor (`y = 695`) */}
    <rect x={0} y={695} width={1920} height={385} fill="#94a3b8" stroke={OUTLINE} strokeWidth={4} />
    <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.34)" />

    {/* Dhaka Evening Window (`x = 1460, y = 275`) */}
    <g transform="translate(1460, 275)">
      <rect x={-160} y={-130} width={320} height={260} fill="#1e1b4b" stroke={OUTLINE} strokeWidth={4.5} />
      {/* Distant Dhaka apartment skyline with glowing windows */}
      <rect x={-140} y={10} width={68} height={120} fill="#334155" />
      <rect x={-48} y={-30} width={78} height={160} fill="#1e293b" />
      <rect x={54} y={20} width={86} height={110} fill="#334155" />
      {[
        { x: -120, y: 35 },
        { x: -100, y: 65 },
        { x: -24, y: 0 },
        { x: 4, y: 40 },
        { x: 80, y: 48 },
      ].map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={14} height={16} fill="#fde047" opacity={0.85} />
      ))}
      <line x1={0} y1={-130} x2={0} y2={130} stroke="#f8fafc" strokeWidth={5} />
    </g>

    {/* Compact Bookshelf (`x = 300, y = 695`) */}
    <g transform="translate(300, 695)">
      <ellipse cx={0} cy={4} rx={110} ry={12} fill="rgba(2, 6, 23, 0.28)" />
      <rect x={-96} y={-330} width={192} height={330} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
      {[-245, -165, -85].map((sy) => (
        <g key={sy}>
          <rect x={-86} y={sy} width={172} height={12} fill="#451a03" />
          <rect x={-72} y={sy - 44} width={18} height={44} fill="#0284c7" stroke={OUTLINE} strokeWidth={2.2} />
          <rect x={-50} y={sy - 50} width={16} height={50} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.2} />
          <rect x={-30} y={sy - 40} width={20} height={40} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.2} />
        </g>
      ))}
    </g>

    {/* Modern Fabric Sofa (`x = 780, y = 695`, seat top `y = 605`) */}
    <g transform="translate(780, 695)">
      <ellipse cx={0} cy={4} rx={230} ry={15} fill="rgba(2, 6, 23, 0.34)" />
      <rect x={-195} y={-32} width={18} height={32} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={177} y={-32} width={18} height={32} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={-210} y={-168} width={420} height={92} rx={14} fill="#0f766e" stroke={OUTLINE} strokeWidth={4.2} />
      <rect x={-205} y={-90} width={410} height={58} rx={10} fill="#14b8a6" stroke={OUTLINE} strokeWidth={4.2} />
      <rect x={-222} y={-118} width={34} height={86} rx={10} fill="#0f766e" stroke={OUTLINE} strokeWidth={4} />
      <rect x={188} y={-118} width={34} height={86} rx={10} fill="#0f766e" stroke={OUTLINE} strokeWidth={4} />
    </g>

    {/* Standing Floor Lamp (`x = 1140, y = 695`) */}
    <g transform="translate(1140, 695)">
      <ellipse cx={0} cy={3} rx={42} ry={9} fill="rgba(2, 6, 23, 0.28)" />
      <ellipse cx={0} cy={-4} rx={36} ry={8} fill="#334155" stroke={OUTLINE} strokeWidth={3.5} />
      <rect x={-6} y={-310} width={12} height={306} fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
      <polygon points="-44,-290 44,-290 28,-360 -28,-360" fill="#fef08a" stroke={OUTLINE} strokeWidth={3.8} />
    </g>
  </g>
);

// ===========================================================================
// 6. RUBEL SMALL HUT (Scenes 6–7) — রুবেলের ছোট টিন-বাঁশের ঘর
// ===========================================================================

export interface RubelSmallHutProps {
  variant?: "porchAfternoon" | "nightCot";
}

export const RubelSmallHut: React.FC<RubelSmallHutProps> = ({
  variant = "porchAfternoon",
}) => {
  const frame = useCurrentFrame();
  const emberGlow = 0.65 + Math.sin(frame * 0.22) * 0.22;

  if (variant === "nightCot") {
    return (
      <g>
        <defs>
          <radialGradient id="p19-rb-lantern" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity={0.52 * emberGlow} />
            <stop offset="60%" stopColor="#f59e0b" stopOpacity={0.18 * emberGlow} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dim Bamboo-Woven & Tin Interior Wall */}
        <rect x={0} y={0} width={1920} height={695} fill="#1e293b" />
        {/* Woven bamboo chatai strip lower wall */}
        <rect x={0} y={420} width={1920} height={275} fill="#451a03" stroke={OUTLINE} strokeWidth={4} opacity={0.65} />
        <circle cx={1380} cy={465} r={480} fill="url(#p19-rb-lantern)" />

        {/* Packed Mud Floor (`y = 695`) */}
        <rect x={0} y={695} width={1920} height={385} fill="#44403c" stroke={OUTLINE} strokeWidth={4} />
        <rect x={0} y={780} width={1920} height={300} fill="rgba(2, 6, 23, 0.42)" />

        {/* Narrow Bamboo/Wooden Cot (`x = 880, y = 695`, surface `y = 595`) */}
        <g transform="translate(880, 695)">
          <ellipse cx={0} cy={4} rx={245} ry={16} fill="rgba(2, 6, 23, 0.36)" />
          <rect x={-215} y={-68} width={20} height={68} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          <rect x={195} y={-68} width={20} height={68} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-225} y={-88} width={450} height={26} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
          {/* Quilt & Pillow */}
          <rect x={-214} y={-104} width={428} height={18} rx={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-60} y={-110} width={250} height={20} rx={8} fill="#1e3a8a" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={-158} cy={-112} rx={36} ry={12} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Medicine Stool & Hurricane Lantern (`x = 1380, y = 695`) */}
        <g transform="translate(1380, 695)">
          <ellipse cx={0} cy={3} rx={62} ry={10} fill="rgba(2, 6, 23, 0.3)" />
          <rect x={-48} y={-145} width={96} height={145} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          {/* Lantern */}
          <g transform="translate(0, -145)">
            <ellipse cx={0} cy={-6} rx={18} ry={8} fill="#991b1b" stroke={OUTLINE} strokeWidth={3} />
            <path d="M -12 -14 L -15 -50 L 15 -50 L 12 -14 Z" fill="#fef08a" stroke={OUTLINE} strokeWidth={3} />
            <polygon points="-20,-50 0,-68 20,-50" fill="#7f1d1d" stroke={OUTLINE} strokeWidth={3} />
          </g>
        </g>
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="p19-rb-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>

      {/* Layer 1: Parallax Late Afternoon Sky & Distant Trees */}
      <ParallaxLayer depth={0.35}>
        <rect x={-180} y={-80} width={2280} height={780} fill="url(#p19-rb-sky)" />
        <circle cx={1580} cy={240} r={85} fill="#fef08a" opacity={0.48} />
        <path
          d="M -180 510 Q 380 465 920 505 Q 1450 465 2100 500 L 2100 560 L -180 560 Z"
          fill="#15803d"
          opacity={0.72}
        />
      </ParallaxLayer>

      {/* Courtyard Dirt Ground (`y = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.34)" />

      {/* Modest Bamboo-and-Tin Hut (`x = 20..760`) */}
      <g>
        <ellipse cx={390} cy={696} rx={390} ry={16} fill="rgba(2, 6, 23, 0.34)" />
        {/* Mud plinth porch step (`y = 642`) */}
        <rect x={20} y={642} width={740} height={53} fill="#78716c" stroke={OUTLINE} strokeWidth={4} />
        {/* Woven Bamboo Chatai Wall */}
        <rect x={45} y={295} width={630} height={347} fill="#a16207" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Woven cross-hatch texture lines */}
        {[350, 415, 480, 545].map((wy) => (
          <line key={wy} x1={45} y1={wy} x2={675} y2={wy} stroke="#78350f" strokeWidth={3} opacity={0.5} />
        ))}
        {/* Hut Doorway (`x = 380`) */}
        <g transform="translate(380, 642)">
          <rect x={-52} y={-240} width={104} height={240} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-40} y={-228} width={80} height={228} fill="#1e293b" />
        </g>
        {/* Tin Roof */}
        <polygon
          points="0,305 240,165 765,305"
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
      </g>

      {/* Muddy Hoe Leaning Against Wall (`x = 240, y = 695`) */}
      <g transform="translate(240, 695) rotate(-14)">
        <rect x={-5} y={-145} width={10} height={145} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3.2} />
        <polygon points="-24,-10 24,-10 18,6 -18,6" fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
        <ellipse cx={0} cy={4} rx={12} ry={5} fill="#78350f" />
      </g>

      {/* Clay Earthen Stove `Chula` on Porch (`x = 560, y = 695`) */}
      <g transform="translate(560, 695)">
        <ellipse cx={0} cy={3} rx={58} ry={10} fill="rgba(2, 6, 23, 0.32)" />
        <path
          d="M -46 0 L -38 -52 L 38 -52 L 46 0 Z"
          fill="#78716c"
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Glowing wood-fire opening */}
        <path
          d="M -18 0 C -18 -24, 18 -24, 18 0 Z"
          fill="#f97316"
          stroke={OUTLINE}
          strokeWidth={3}
          opacity={emberGlow}
        />
        {/* Earthen rice cooking pot (`হাড়ি`) on stove */}
        <ellipse cx={0} cy={-68} rx={32} ry={22} fill="#9a3412" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={0} cy={-86} rx={22} ry={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
      </g>
    </g>
  );
};

// ===========================================================================
// 7. VILLAGE CLINIC BACKDROP (Scene 7) — গ্রামের ডাক্তারখানা ও বটগাছ
// ===========================================================================

export interface VillageClinicBackdropProps {
  variant?: "dispensaryInterior" | "banyanOutside";
}

export const VillageClinicBackdrop: React.FC<VillageClinicBackdropProps> = ({
  variant = "dispensaryInterior",
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.04) * 2.5;

  if (variant === "banyanOutside") {
    return (
      <g>
        <defs>
          <linearGradient id="p19-vc-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="60%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
        </defs>

        <ParallaxLayer depth={0.35}>
          <rect x={-180} y={-80} width={2280} height={780} fill="url(#p19-vc-sky)" />
          <path
            d="M -180 515 Q 480 480 1060 515 Q 1580 485 2100 512 L 2100 570 L -180 570 Z"
            fill="#15803d"
            opacity={0.75}
          />
        </ParallaxLayer>

        {/* Rural Dirt Road (`y = 695`) */}
        <rect x={0} y={695} width={1920} height={385} fill="#ca8a04" stroke={OUTLINE} strokeWidth={4} />
        <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.32)" />

        {/* Dispensary Clinic Edge on Left (`x = 0..240`) */}
        <g>
          <rect x={0} y={240} width={230} height={455} fill="#ecfdf5" stroke={OUTLINE} strokeWidth={4.2} />
          <polygon points="0,240 270,240 0,155" fill="#dc2626" stroke={OUTLINE} strokeWidth={4} />
          <rect x={48} y={335} width={112} height={48} rx={4} fill="#ffffff" stroke={OUTLINE} strokeWidth={3} />
          <line x1={104} y1={345} x2={104} y2={373} stroke="#dc2626" strokeWidth={7} />
          <line x1={90} y1={359} x2={118} y2={359} stroke="#dc2626" strokeWidth={7} />
        </g>

        {/* Huge Spreading Village Banyan Tree (`বটগাছ`, `x = 960, y = 695`) */}
        <g transform="translate(960, 695)">
          <ellipse cx={0} cy={5} rx={235} ry={18} fill="rgba(2, 6, 23, 0.28)" />
          <path
            d="M -54 0 C -42 -110, -34 -220, -56 -320 L 56 -320 C 34 -220, 42 -110, 54 0 Z"
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          {/* Hanging aerial banyan roots */}
          {[-145, -108, 112, 154].map((rx) => (
            <line
              key={rx}
              x1={rx}
              y1={-285}
              x2={rx + 4}
              y2={0}
              stroke="#78350f"
              strokeWidth={10}
              strokeLinecap="round"
            />
          ))}
          <g transform={`rotate(${sway * 0.4}, 0, -330)`}>
            <circle cx={-135} cy={-340} r={115} fill="#15803d" stroke={OUTLINE} strokeWidth={4.2} />
            <circle cx={135} cy={-340} r={115} fill="#15803d" stroke={OUTLINE} strokeWidth={4.2} />
            <circle cx={0} cy={-410} r={138} fill="#16a34a" stroke={OUTLINE} strokeWidth={4.5} />
            <circle cx={-30} cy={-320} r={100} fill="#22c55e" opacity={0.68} />
          </g>
        </g>

        {/* Rustic Wooden Bench Under Banyan (`x = 640, seatY = 624`) */}
        <g transform="translate(640, 695)">
          <ellipse cx={0} cy={3} rx={115} ry={12} fill="rgba(2, 6, 23, 0.3)" />
          <rect x={-96} y={-62} width={16} height={62} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={80} y={-62} width={16} height={62} fill="#78350f" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-108} y={-74} width={216} height={16} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Lime-washed Cream/Mint Dispensary Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="#ecfdf5" />
      <rect x={0} y={530} width={1920} height={165} fill="#a7f3d0" stroke={OUTLINE} strokeWidth={3.8} />
      {/* Floor (`y = 695`) */}
      <rect x={0} y={695} width={1920} height={385} fill="#94a3b8" stroke={OUTLINE} strokeWidth={4} />
      <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.3)" />

      {/* Clinic Doorway (`x = 210, y = 695`) */}
      <g transform="translate(210, 695)">
        <rect x={-95} y={-445} width={190} height={445} fill="#78350f" stroke={OUTLINE} strokeWidth={4.2} />
        <rect x={-78} y={-425} width={156} height={425} fill="#bae6fd" opacity={0.55} />
      </g>

      {/* Wooden Medicine Shelf (`x = 410, y = 475`) */}
      <g transform="translate(410, 475)">
        <rect x={-96} y={-230} width={192} height={230} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        {[-165, -95, -25].map((sy) => (
          <g key={sy}>
            <rect x={-86} y={sy} width={172} height={10} fill="#451a03" />
            <rect x={-68} y={sy - 34} width={16} height={34} rx={2} fill="#b45309" stroke={OUTLINE} strokeWidth={2} />
            <rect x={-44} y={sy - 28} width={18} height={28} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
            <rect x={-16} y={sy - 36} width={16} height={36} rx={2} fill="#0284c7" stroke={OUTLINE} strokeWidth={2} />
            <rect x={16} y={sy - 30} width={28} height={30} rx={2} fill="#ef4444" stroke={OUTLINE} strokeWidth={2} />
          </g>
        ))}
      </g>

      {/* Health Awareness Red-Cross Wall Chart (`x = 920, y = 240`) */}
      <g transform="translate(920, 240)">
        <rect x={-74} y={-90} width={148} height={180} rx={4} fill="#ffffff" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={-12} y={-55} width={24} height={68} fill="#dc2626" />
        <rect x={-34} y={-33} width={68} height={24} fill="#dc2626" />
        <line x1={-48} y1={35} x2={48} y2={35} stroke="#64748b" strokeWidth={4} />
        <line x1={-48} y1={54} x2={34} y2={54} stroke="#94a3b8" strokeWidth={4} />
      </g>

      {/* Patient Wooden Stool (`x = 740, seatY = 622`) */}
      <g transform="translate(740, 695)">
        <ellipse cx={0} cy={3} rx={44} ry={10} fill="rgba(2, 6, 23, 0.28)" />
        <rect x={-26} y={-64} width={12} height={64} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
        <rect x={14} y={-64} width={12} height={64} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
        <rect x={-38} y={-74} width={76} height={14} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
      </g>

      {/* Doctor's Wooden Desk (`x = 1140, y = 695`, tabletop `y = 585`) */}
      <g transform="translate(1140, 695)">
        <ellipse cx={0} cy={4} rx={155} ry={14} fill="rgba(2, 6, 23, 0.34)" />
        <rect x={-125} y={-105} width={18} height={105} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={107} y={-105} width={18} height={105} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-145} y={-114} width={290} height={20} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
        {/* Prescription pad & pen */}
        <rect x={-64} y={-122} width={68} height={8} rx={2} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.4} />
        <rect x={42} y={-144} width={22} height={30} rx={3} fill="#0284c7" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Doctor's Chair (`x = 1360, seatY = 610`) */}
      <g transform="translate(1360, 695)">
        <ellipse cx={0} cy={3} rx={48} ry={10} fill="rgba(2, 6, 23, 0.28)" />
        <rect x={-32} y={-84} width={14} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={18} y={-84} width={14} height={84} fill="#451a03" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={-42} y={-90} width={84} height={16} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
        <rect x={26} y={-185} width={16} height={100} rx={4} fill="#451a03" stroke={OUTLINE} strokeWidth={3.8} />
      </g>
    </g>
  );
};
