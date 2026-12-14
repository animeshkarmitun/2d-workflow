import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  RainOverlay,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  DipToBlack,
  ImpactFlash,
} from "../../../components/SceneTransition";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BashundharaFlatBackdrop,
  GridlockSedan2026Backdrop,
  HospitalErBackdrop,
  PROJECT18_AMBIENT,
  type Project18AmbientKey,
} from "../components/Backdrops";
import {
  Arun,
  Mita,
  Oyon,
  type StoryExpression,
  type StoryGesture,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s5Start).toFixed(3));

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Phase & segment timing anchors in scene-local seconds
const SEG57_START = localSecOf(seg(57).startSec); // 0.75s — Arun asks for 10 mins on roof
const SEG58_START = localSecOf(seg(58).startSec); // 14.43s — Oyon waves him off during Zoom
const SEG59_START = localSecOf(seg(59).startSec); // 26.16s — Arun quietly accepts Friday
const SEG60_START = localSecOf(seg(60).startSec); // 32.94s — Mita screams as Arun collapses
const SEG61_START = localSecOf(seg(61).startSec); // 43.45s — Oyon rushes to Arun
const SEG62_START = localSecOf(seg(62).startSec); // 52.41s — Mita panicking inside gridlocked car
const SEG63_START = localSecOf(seg(63).startSec); // 59.32s — Oyon trapped in 40-lakh car
const SEG64_START = localSecOf(seg(64).startSec); // 75.85s — Oyon runs carrying Arun

// Mutually exclusive sub-phase boundaries (aligned cleanly to shot cuts)
const PHASE_5C_INTERIOR_SEC = localSecOf(SHOT_TIMES.S161.startSec); // 52.010s
const PHASE_5C_EXTERIOR_SEC = localSecOf(SHOT_TIMES.S165.startSec); // 67.385s
const PHASE_5C_ER_SEC = localSecOf(SHOT_TIMES.S170.startSec); // 87.240s

// Exact glass shatter SFX anchor: 669.06s global = 31.99s local
const GLASS_SHATTER_FRAME = Math.round(31.99 * FPS);
const OYON_SPRINT_FRAME = Math.round(43.3 * FPS);
const RUN_SPEED_FRAME = Math.round(PHASE_5C_EXTERIOR_SEC * FPS) + 3;

const SCENE5_SHOTS: CameraShot[] = [
  // Phase 5A: Bashundhara Living Room — Arun asks for 10 minutes, Oyon dismisses him
  s5Shot("S148", {
    fromZoom: 1.04,
    toZoom: 1.12,
    focusX: 920,
    focusY: 485,
    easing: "smooth",
  }),
  s5Shot("S149", {
    fromZoom: 1.56,
    toZoom: 1.72,
    focusX: 1180,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S150", {
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 930,
    focusY: 470,
    easing: "smooth",
  }),
  s5Shot("S151", {
    fromZoom: 1.66,
    toZoom: 1.84,
    focusX: 700,
    focusY: 465,
    screenTargetX: 700,
    easing: "snap",
  }),
  s5Shot("S152", {
    fromZoom: 1.46,
    toZoom: 1.54,
    focusX: 930,
    focusY: 465,
    easing: "smooth",
  }),
  s5Shot("S153", {
    fromZoom: 1.78,
    toZoom: 1.92,
    focusX: 1180,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S154", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1165,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S155", {
    fromZoom: 1.52,
    toZoom: 1.68,
    focusX: 1140,
    focusY: 495,
    easing: "snap",
    fromRollDeg: 0,
    toRollDeg: 2.6,
    shakeEvents: [
      { startFrame: GLASS_SHATTER_FRAME, durationFrames: 14, intensity: 14 },
    ],
  }),

  // Phase 5B: Collapse, glass shatter & Mita screaming for Oyon
  s5Shot("S156", {
    fromZoom: 1.45,
    toZoom: 1.62,
    focusX: 1085,
    focusY: 515,
    easing: "snap",
    fromRollDeg: 2.2,
    toRollDeg: 0,
    handheldIntensity: 0.65,
  }),
  s5Shot("S157", {
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: 1015,
    focusY: 495,
    screenTargetX: 720,
    easing: "smooth",
    handheldIntensity: 0.55,
  }),
  s5Shot("S158", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 1080,
    focusY: 520,
    easing: "smooth",
    handheldIntensity: 0.45,
  }),
  s5Shot("S159", {
    fromZoom: 1.32,
    toZoom: 1.54,
    focusX: 1040,
    focusY: 515,
    easing: "linear",
    handheldIntensity: 0.6,
  }),
  s5Shot("S160", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 1145,
    focusY: 510,
    easing: "smooth",
    handheldIntensity: 0.5,
  }),

  // Phase 5C-1: Gridlocked White Sedan Interior & Rusty Bell on Dashboard
  s5Shot("S161", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 1215,
    focusY: 515,
    screenTargetX: 980,
    easing: "smooth",
    handheldIntensity: 0.42,
  }),
  s5Shot("S162", {
    fromZoom: 1.68,
    toZoom: 1.84,
    focusX: 560,
    focusY: 545,
    screenTargetX: 720,
    easing: "snap",
    handheldIntensity: 0.52,
  }),
  s5Shot("S163", {
    fromZoom: 1.08,
    toZoom: 1.18,
    focusX: 960,
    focusY: 485,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),
  s5Shot("S164", {
    fromZoom: 1.88,
    toZoom: 2.04,
    focusX: 1085,
    focusY: 635,
    screenTargetY: 480,
    easing: "smooth",
    handheldIntensity: 0.3,
  }),

  // Phase 5C-2: Oyon abandons car & sprints carrying Arun in the rain
  s5Shot("S165", {
    fromZoom: 1.18,
    toZoom: 1.34,
    focusX: 980,
    focusY: 500,
    easing: "snap",
    handheldIntensity: 0.72,
  }),
  s5Shot("S166", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 1140,
    focusY: 495,
    easing: "linear",
    handheldIntensity: 0.8,
  }),
  s5Shot("S167", {
    fromZoom: 1.62,
    toZoom: 1.78,
    focusX: 1260,
    focusY: 485,
    screenTargetX: 760,
    easing: "linear",
    handheldIntensity: 0.82,
  }),
  s5Shot("S168", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 1360,
    focusY: 465,
    screenTargetX: 720,
    easing: "smooth",
    fromRollDeg: -1.8,
    toRollDeg: -1.2,
    handheldIntensity: 0.75,
  }),
  s5Shot("S169", {
    fromZoom: 1.42,
    toZoom: 1.24,
    focusX: 1460,
    focusY: 480,
    easing: "smooth",
    handheldIntensity: 0.65,
  }),

  // Phase 5C-3: Hospital ER Red Neon — Oyon clutching rusty bell
  s5Shot("S170", {
    fromZoom: 1.08,
    toZoom: 1.2,
    focusX: 930,
    focusY: 460,
    easing: "smooth",
  }),
  s5Shot("S171", {
    fromZoom: 1.86,
    toZoom: 2.02,
    focusX: 870,
    focusY: 480,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s5Shot("S172", {
    fromZoom: 1.62,
    toZoom: 1.36,
    focusX: 910,
    focusY: 470,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{
  configKey: Project18AmbientKey;
  scatterAtFrames?: number[];
}> = ({ configKey, scatterAtFrames = [] }) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT18_AMBIENT[configKey]}
      cameraZoom={zoom}
      scatterAtFrames={scatterAtFrames}
      fps={FPS}
    />
  );
};

/**
 * Sleek modern laptop & side-desk prop for Oyon's remote Zoom meeting in Phase 5A/5B.
 */
const LaptopMeetingDeskProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={2} rx={52} ry={8} fill="rgba(2, 6, 23, 0.24)" />
    {/* Minimalist metal C-table */}
    <rect x={-4} y={-88} width={10} height={88} fill="#334155" stroke="#0f172a" strokeWidth={2.8} />
    <rect x={-36} y={-4} width={72} height={8} rx={3} fill="#1e293b" stroke="#0f172a" strokeWidth={2.6} />
    <rect x={-52} y={-96} width={104} height={12} rx={4} fill="#78350f" stroke="#0f172a" strokeWidth={3} />
    {/* Open Silver Laptop */}
    <polygon
      points="-32,-96 24,-96 34,-103 -22,-103"
      fill="#cbd5e1"
      stroke="#0f172a"
      strokeWidth={2.4}
    />
    <polygon
      points="14,-99 38,-146 -12,-146 -26,-99"
      fill="#0f172a"
      stroke="#0f172a"
      strokeWidth={3}
    />
    {/* Glowing Zoom meeting grid */}
    <polygon points="11,-103 32,-141 -8,-141 -21,-103" fill="#1e293b" />
    <rect x={-8} y={-137} width={14} height={11} rx={1.5} fill="#38bdf8" opacity={0.85} />
    <rect x={9} y={-137} width={14} height={11} rx={1.5} fill="#94a3b8" opacity={0.75} />
    <rect x={-12} y={-122} width={14} height={11} rx={1.5} fill="#cbd5e1" opacity={0.7} />
    <rect x={5} y={-122} width={14} height={11} rx={1.5} fill="#38bdf8" opacity={0.65} />
  </g>
);

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const totalFrames = SCENE_FRAMES.s5End - SCENE_FRAMES.s5Start;

  const arunMouth = getCharacterMouth("arun", globalSec);
  const oyonMouth = getCharacterMouth("oyan_big", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);

  // Mutually exclusive sub-phase flags (zero cross-fade ghosting)
  const isFlatPhase = localSec < PHASE_5C_INTERIOR_SEC;
  const isInteriorPhase =
    localSec >= PHASE_5C_INTERIOR_SEC && localSec < PHASE_5C_EXTERIOR_SEC;
  const isExteriorRunPhase =
    localSec >= PHASE_5C_EXTERIOR_SEC && localSec < PHASE_5C_ER_SEC;
  const isHospitalErPhase = localSec >= PHASE_5C_ER_SEC;

  // -------------------------------------------------------------------------
  // Phase 5A / 5B Choreography (Bashundhara Flat)
  // -------------------------------------------------------------------------
  const hasCollapsed = frame >= GLASS_SHATTER_FRAME;
  const arunAntic = computeAnticipation(frame, GLASS_SHATTER_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const arunSquash =
    frame >= GLASS_SHATTER_FRAME && frame < GLASS_SHATTER_FRAME + 16
      ? computeSquashStretch(frame, GLASS_SHATTER_FRAME, FPS, 0.14)
      : { scaleX: arunAntic.squashX, scaleY: arunAntic.squashY };
  const arunFollow = computeFollowThrough(frame, GLASS_SHATTER_FRAME, FPS, {
    amplitude: 9,
  });

  // Water glass: intact on table -> Arun reaches & lifts -> parabolic drop -> shattered on marble
  const glassReachStart = SEG59_START + 3.1; // ~29.26s
  const glassDropStart = 31.45;
  const glassDropEnd = 31.99;
  const showTableGlass = localSec < glassReachStart;
  const showFallingGlass =
    localSec >= glassDropStart && frame < GLASS_SHATTER_FRAME;
  const glassArc = computeArcPosition(
    (localSec - glassDropStart) / Math.max(0.05, glassDropEnd - glassDropStart),
    { x: 1125, y: 506 },
    { x: 1140, y: 696 },
    18
  );

  // Arun position & acting in flat (x=1155 leaves wide separation for Mita collapse)
  const arunFlatX =
    localSec < SEG59_START
      ? 1210
      : localSec < glassReachStart
        ? interpolate(localSec, [SEG59_START, glassReachStart], [1210, 1155], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 1155;
  const arunFlatGesture: StoryGesture = hasCollapsed
    ? "clutchChest"
    : localSec >= glassReachStart
      ? "holdGlass"
      : localSec >= SEG59_START
        ? "handOnHeart"
        : localSec < SEG58_START
          ? "plead"
          : "idle";
  const arunFlatExpr: StoryExpression = hasCollapsed
    ? "pain"
    : localSec >= SEG58_START
      ? "sad"
      : "tired";

  // Mita rushes to x=995 during coverFace, then closes to x=1025 on comfortReach (130px contact)
  const mitaVisibleInFlat = localSec >= 32.15;
  const mitaRushEnd = 34.6;
  const mitaIsRunning = localSec >= 32.15 && localSec < mitaRushEnd;
  const mitaFlatX = mitaIsRunning
    ? interpolate(localSec, [32.15, mitaRushEnd], [805, 995], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : localSec < 37.5
      ? 995
      : interpolate(localSec, [37.5, 38.4], [995, 1025], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const mitaFlatWalk = mitaIsRunning ? (localSec - 32.15) * 12 : 0;
  const mitaFlatGesture: StoryGesture = mitaIsRunning
    ? "coverFace"
    : localSec < 37.5
      ? "coverFace"
      : "comfortReach";

  // Oyon in flat: seated on sofa (x=680, y=695), gesturing/typing at laptop -> waveOff -> sprints to Arun
  const oyonStandsUp = localSec >= 34.5;
  const oyonSprintStart = 43.25;
  const oyonSprintEnd = 46.1;
  const oyonIsSprinting =
    localSec >= oyonSprintStart && localSec < oyonSprintEnd;
  const oyonFlatX =
    localSec < oyonSprintStart
      ? 680
      : oyonIsSprinting
        ? interpolate(localSec, [oyonSprintStart, oyonSprintEnd], [680, 1280], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 1280;
  const oyonFlatWalk = oyonIsSprinting ? (localSec - oyonSprintStart) * 14 : 0;
  const oyonFlatPose = !oyonStandsUp
    ? "seated"
    : oyonIsSprinting
      ? "sideRun"
      : localSec >= oyonSprintEnd
        ? "kneel"
        : "threeQuarter";
  const oyonFlatFacing = localSec >= oyonSprintEnd ? "left" : "right";
  const oyonZoomCycle = Math.floor(localSec / 3.2) % 3;
  const oyonLaptopGesture: StoryGesture =
    oyonZoomCycle === 0
      ? "point"
      : oyonZoomCycle === 1
        ? "holdPhone"
        : "handOnHeart";
  const oyonFlatGesture: StoryGesture =
    localSec >= oyonSprintEnd
      ? "plead"
      : oyonIsSprinting
        ? "idle"
        : oyonStandsUp
          ? "coverFace"
          : localSec >= SEG58_START && localSec < SEG59_START
            ? "waveOff"
            : oyonLaptopGesture;
  const oyonFlatExpr: StoryExpression =
    localSec >= oyonSprintStart
      ? "panicking"
      : oyonStandsUp
        ? "shocked"
        : localSec >= SEG58_START && localSec < SEG59_START
          ? "angry"
          : "calm";

  // -------------------------------------------------------------------------
  // Phase 5C-2 Exterior Run Choreography (carrying Arun toward red ER glow)
  // -------------------------------------------------------------------------
  const runT = isExteriorRunPhase
    ? interpolate(
        localSec,
        [PHASE_5C_EXTERIOR_SEC, PHASE_5C_ER_SEC],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const oyonRunX = interpolate(runT, [0, 1], [890, 1490]);
  const oyonRunWalk = isExteriorRunPhase
    ? (localSec - PHASE_5C_EXTERIOR_SEC) * 14.5
    : 0;
  const runBounce = isExteriorRunPhase ? Math.abs(Math.sin(oyonRunWalk)) * -5 : 0;
  const erRedBeaconPulse = 0.25 + Math.sin(frame * 0.28) * 0.14;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <CameraShotRig shots={SCENE5_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <defs>
            {/* Clips seated characters cleanly behind the luxury sedan dashboard */}
            <clipPath id="p18-s5-sedan-cabin">
              <path d="M 60 75 L 1860 75 L 1860 668 Q 960 606 60 668 Z" />
            </clipPath>
          </defs>

          {/* =============================================================== */}
          {/* PHASE 5A & 5B: BASHUNDHARA LUXURY LIVING ROOM                   */}
          {/* =============================================================== */}
          {isFlatPhase && (
            <g>
              <BashundharaFlatBackdrop
                room="livingRoom"
                shatteredGlass={hasCollapsed}
              />
              <AmbientWithZoom
                configKey="bashundharaFlat"
                scatterAtFrames={[GLASS_SHATTER_FRAME]}
              />

              {/* Oyon's laptop side desk next to the sofa */}
              <LaptopMeetingDeskProp x={812} y={695} />

              {/* Intact water glass on dining table before collapse */}
              {showTableGlass && (
                <g transform="translate(1118, 595)">
                  <polygon
                    points="-8,-26 8,-26 6,0 -6,0"
                    fill="#e0f2fe"
                    fillOpacity={0.85}
                    stroke="#0f172a"
                    strokeWidth={2.4}
                  />
                  <polygon
                    points="-6.5,-13 6.5,-13 5.2,-1 -5.2,-1"
                    fill="#38bdf8"
                    fillOpacity={0.55}
                  />
                </g>
              )}

              {/* Falling water glass arc right before shattering */}
              {showFallingGlass && (
                <g
                  transform={`translate(${glassArc.x}, ${glassArc.y}) rotate(${(frame - Math.round(glassDropStart * FPS)) * 18})`}
                >
                  <polygon
                    points="-8,-14 8,-14 6,12 -6,12"
                    fill="#e0f2fe"
                    fillOpacity={0.88}
                    stroke="#0f172a"
                    strokeWidth={2.4}
                  />
                </g>
              )}

              {/* Oyon (Age 40): absorbed in Zoom -> dismissive waveOff -> rushes to Arun */}
              <Oyon
                x={oyonFlatX}
                y={695}
                ageVariant="40"
                outfit="corporateSuit"
                facing={oyonFlatFacing}
                pose={oyonFlatPose}
                seatHeight={96}
                walkPhase={oyonFlatWalk}
                gesture={oyonFlatGesture}
                expression={oyonFlatExpr}
                mouthOpen={oyonMouth}
                lookX={oyonFlatFacing === "left" ? -3 : 3}
                sweatDrop={localSec >= oyonSprintStart}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
                bodyLean={
                  oyonIsSprinting
                    ? 9
                    : localSec >= oyonSprintEnd
                      ? 8
                      : localSec < SEG58_START
                        ? 3
                        : -2
                }
                headTilt={localSec < SEG58_START ? 5 : localSec >= oyonSprintEnd ? 6 : 0}
              />

              {/* Arun (Age 2026): frail near table -> clutches chest & collapses */}
              <Arun
                x={arunFlatX}
                y={695}
                ageVariant="2026"
                outfit="panjabi"
                showOmegaWatch={true}
                facing="left"
                pose={hasCollapsed ? "kneel" : "threeQuarter"}
                gesture={arunFlatGesture}
                expression={arunFlatExpr}
                mouthOpen={arunMouth}
                tremble={hasCollapsed}
                sweatDrop={hasCollapsed}
                lookX={-3}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
                bodyLean={hasCollapsed ? 4 : 6}
                headTilt={hasCollapsed ? 10 : 5}
                squashX={arunSquash.scaleX}
                squashY={arunSquash.scaleY}
                followThroughLag={arunFollow}
              />

              {/* Mita (Age 2026): rushes in screaming & comforts Arun */}
              {mitaVisibleInFlat && (
                <Mita
                  x={mitaFlatX}
                  y={695}
                  ageVariant="2026"
                  showShawl={true}
                  facing="right"
                  pose={mitaIsRunning ? "sideRun" : "kneel"}
                  walkPhase={mitaFlatWalk}
                  gesture={mitaFlatGesture}
                  expression={localSec < 37.5 ? "panicking" : "crying"}
                  mouthOpen={mitaMouth}
                  tears={true}
                  tremble={!mitaIsRunning}
                  lookX={3}
                  rimLightColor="#fde68a"
                  rimLightOpacity={0.35}
                  bodyLean={mitaIsRunning ? 8 : 7}
                  headTilt={4}
                />
              )}
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 5C-1: GRIDLOCKED WHITE SEDAN INTERIOR (Seg 62 - Seg 63)    */}
          {/* =============================================================== */}
          {isInteriorPhase && (
            <g>
              <GridlockSedan2026Backdrop
                variant="interior"
                wiperPhase={frame * 0.2}
                bellOnDash={true}
              />

              {/* Cabin characters masked cleanly behind the leather dashboard */}
              <g clipPath="url(#p18-s5-sedan-cabin)">
                {/* Oyon panicking at the raised steering wheel (hands align cleanly with y=625 rim) */}
                <Oyon
                  x={545}
                  y={786}
                  ageVariant="40"
                  outfit="corporateSuit"
                  facing="right"
                  pose="seated"
                  seatHeight={96}
                  gesture="steerWheel"
                  expression={localSec >= SEG63_START ? "panicking" : "angry"}
                  mouthOpen={oyonMouth}
                  sweatDrop={true}
                  tremble={localSec >= SEG63_START}
                  lookX={2}
                  bodyLean={4}
                  headTilt={-2}
                  showShadow={false}
                />

                {/* Frail Arun slumped in the passenger seat */}
                <Arun
                  x={1175}
                  y={768}
                  ageVariant="2026"
                  outfit="panjabi"
                  facing="right"
                  pose="seated"
                  seatHeight={96}
                  gesture="clutchChest"
                  expression="pain"
                  tremble={true}
                  sweatDrop={true}
                  bodyLean={8}
                  headTilt={11}
                  lookX={0}
                  showShadow={false}
                />

                {/* Mita beside Arun inside frame without poking his neck */}
                <Mita
                  x={1315}
                  y={758}
                  ageVariant="2026"
                  showShawl={true}
                  facing="left"
                  pose="seated"
                  seatHeight={96}
                  gesture={localSec < SEG62_START + 2.8 ? "handOnHeart" : "comfortReach"}
                  expression="panicking"
                  mouthOpen={mitaMouth}
                  tears={true}
                  tremble={true}
                  lookX={-3}
                  bodyLean={3}
                  headTilt={4}
                  showShadow={false}
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 5C-2: ABANDONED CAR — SPRINTING WITH ARUN IN RAIN         */}
          {/* =============================================================== */}
          {isExteriorRunPhase && (
            <g>
              <GridlockSedan2026Backdrop variant="exterior" />
              <AmbientWithZoom
                configKey="gridlockNight"
                scatterAtFrames={[RUN_SPEED_FRAME]}
              />

              {/* Red hospital beacon glow beckoning from ahead on screen-right */}
              <circle
                cx={1890}
                cy={320}
                r={260}
                fill="#ef4444"
                opacity={erRedBeaconPulse}
              />

              {/* Mita hurrying behind Oyon through the wet traffic */}
              {localSec < SEG64_START + 2.5 && (
                <Mita
                  x={Math.max(460, oyonRunX - 185)}
                  y={695}
                  ageVariant="2026"
                  showShawl={true}
                  facing="right"
                  pose="sideRun"
                  walkPhase={oyonRunWalk + 1.1}
                  gesture="coverFace"
                  expression="panicking"
                  tears={true}
                  wet={true}
                  lookX={3}
                  bodyLean={7}
                  rimLightColor="#f87171"
                  rimLightOpacity={0.35}
                />
              )}

              {/* Oyon sprinting while cradling Arun across his arms */}
              <Oyon
                x={oyonRunX}
                y={695}
                ageVariant="40"
                outfit="corporateSuit"
                facing="right"
                pose="sideRun"
                walkPhase={oyonRunWalk}
                gesture="carryFather"
                expression="crying"
                mouthOpen={oyonMouth}
                tears={true}
                sweatDrop={true}
                wet={true}
                lookX={3}
                bodyLean={8}
                rimLightColor="#f87171"
                rimLightOpacity={0.45}
              />

              {/* Arun cradled horizontally across Oyon's outstretched arms with clear head separation */}
              <g
                transform={`translate(${oyonRunX + 52}, ${650 + runBounce}) rotate(82 0 -110)`}
              >
                <Arun
                  x={0}
                  y={0}
                  scale={0.84}
                  ageVariant="2026"
                  outfit="panjabi"
                  facing="left"
                  pose="seated"
                  seatHeight={96}
                  gesture="clutchChest"
                  expression="pain"
                  tremble={true}
                  wet={true}
                  bodyLean={-6}
                  headTilt={8}
                  showShadow={false}
                  rimLightColor="#f87171"
                  rimLightOpacity={0.45}
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 5C-3: HOSPITAL ER RED NEON — CLUTCHING THE RUSTY BELL     */}
          {/* =============================================================== */}
          {isHospitalErPhase && (
            <g>
              <HospitalErBackdrop />
              <AmbientWithZoom configKey="hospitalErNight" />

              {/* Oyon kneeling in rain clutching his father's rusty brass bell */}
              <Oyon
                x={840}
                y={695}
                ageVariant="40"
                outfit="corporateSuit"
                facing="right"
                pose="kneel"
                gesture="holdBell"
                expression="crying"
                tears={true}
                wet={true}
                tremble={true}
                lookX={2}
                bodyLean={8}
                headTilt={11}
                rimLightColor="#f87171"
                rimLightOpacity={0.74}
              />

              {/* Mita standing right beside Oyon at 140px contact spacing */}
              <Mita
                x={980}
                y={695}
                ageVariant="2026"
                showShawl={true}
                facing="left"
                pose="threeQuarter"
                gesture="comfortReach"
                expression="crying"
                tears={true}
                wet={true}
                lookX={-2}
                bodyLean={6}
                headTilt={7}
                rimLightColor="#f87171"
                rimLightOpacity={0.68}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Monsoon rain in Phase 5C (masked to windshield during car interior) */}
      {(isInteriorPhase || isExteriorRunPhase || isHospitalErPhase) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            clipPath: isInteriorPhase ? "inset(0 0 38% 0)" : undefined,
          }}
        >
          <RainOverlay
            intensity={isExteriorRunPhase ? 78 : 62}
            windAngleDeg={14}
            opacity={isInteriorPhase ? 0.44 : 0.56}
          />
        </div>
      )}

      {/* Glass shatter impact flash & speed lines */}
      <SpeedLines
        startFrame={GLASS_SHATTER_FRAME}
        durationFrames={6}
        direction="radial"
        color="#e0f2fe"
        opacity={0.62}
      />
      <ImpactFlash
        startFrame={GLASS_SHATTER_FRAME}
        durationFrames={6}
        color="#fef2f2"
        peakOpacity={0.56}
      />

      {/* Oyon sprint speed lines in living room & on rain road */}
      <SpeedLines
        startFrame={OYON_SPRINT_FRAME}
        durationFrames={7}
        direction="right"
        color="#f8fafc"
        opacity={0.54}
      />
      <SpeedLines
        startFrame={RUN_SPEED_FRAME}
        durationFrames={8}
        direction="right"
        color="#bae6fd"
        opacity={0.58}
      />

      {/* Subtle red ER emergency wash in Phase 5C-3 */}
      {isHospitalErPhase && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(circle at 50% 28%, rgba(239, 68, 68, 0.16) 0%, transparent 64%)",
          }}
        />
      )}

      <CinematicVignette
        strength={
          isHospitalErPhase
            ? 0.54
            : isExteriorRunPhase || isInteriorPhase
              ? 0.48
              : 0.28
        }
      />

      {/* Clean dip to black at Scene 5 -> Scene 6 morning transition */}
      <DipToBlack totalFrames={totalFrames} fadeInFrames={0} fadeOutFrames={14} />
    </AbsoluteFill>
  );
};
