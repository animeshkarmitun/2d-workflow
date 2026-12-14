import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  LightningFlash,
  PuddleRipples,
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
  BambooBridgeStormBackdrop,
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
  type Project17AmbientKey,
} from "../components/Backdrops";
import {
  MiniCat,
  Mita,
  groundYFor,
  type MiniPose,
  type MitaExpression,
  type MitaGesture,
  type MitaProps,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s4Start).toFixed(3));

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key segment timing anchors (scene-local seconds)
const SEG29_START = localSecOf(seg(29).startSec);
const SEG30_START = localSecOf(seg(30).startSec);
const SEG31_START = localSecOf(seg(31).startSec);
const SEG31_END = localSecOf(seg(31).endSec);
const SEG32_START = localSecOf(seg(32).startSec);
const SEG33_START = localSecOf(seg(33).startSec);
const SEG34_START = localSecOf(seg(34).startSec);

// Dramatic weather & emotional turning-point anchors (heavy rain & lightning start at seg(31).endSec)
const DISTANT_THUNDER_FRAME = Math.round(3.0 * FPS);
const STORM_BREAK_SEC = SEG31_END;
const STORM_LIGHTNING_FRAME = Math.round((STORM_BREAK_SEC + 0.5) * FPS);
const SECOND_LIGHTNING_FRAME = Math.round((SEG33_START + 2.4) * FPS);

const UMBRELLA_DROP_SEC = SEG34_START + 0.15;
const SPRINT_END_SEC = UMBRELLA_DROP_SEC + 4.4;
const KNEEL_IMPACT_FRAME = Math.round(SPRINT_END_SEC * FPS);
const CRADLE_START_SEC = SPRINT_END_SEC + 1.8;

const SCENE4_SHOTS: CameraShot[] = [
  // Seg 28 (S086..S089): Establishing dusk bamboo grove & rickety bridge; Mita arrives with basket
  s4Shot("S086", {
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 960,
    focusY: 485,
    easing: "smooth",
    shakeEvents: [
      { startFrame: DISTANT_THUNDER_FRAME, durationFrames: 10, intensity: 6 },
    ],
  }),
  s4Shot("S087", {
    fromZoom: 1.38,
    toZoom: 1.5,
    focusX: 860,
    focusY: 470,
    easing: "linear",
  }),
  s4Shot("S088", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 540,
    focusY: 495,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s4Shot("S089", {
    fromZoom: 1.56,
    toZoom: 1.7,
    focusX: 430,
    focusY: 560,
    screenTargetX: 740,
    easing: "smooth",
  }),

  // Seg 29 (S090..S092): Mita sets Mini down on left-bank grass & points away
  s4Shot("S090", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 455,
    focusY: 490,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s4Shot("S091", {
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: 360,
    focusY: 645,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s4Shot("S092", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 430,
    focusY: 530,
    easing: "smooth",
  }),

  // Seg 30 (S093..S095): Mini rubs against Mita's saree; Mita forces cold sternness
  s4Shot("S093", {
    fromZoom: 1.65,
    toZoom: 1.8,
    focusX: 410,
    focusY: 605,
    screenTargetX: 840,
    easing: "smooth",
  }),
  s4Shot("S094", {
    fromZoom: 1.78,
    toZoom: 1.92,
    focusX: 475,
    focusY: 485,
    screenTargetX: 1180,
    easing: "smooth",
    handheldIntensity: 0.25,
  }),
  s4Shot("S095", {
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 415,
    focusY: 550,
    easing: "smooth",
  }),

  // Seg 31 (S096..S098): Mita hardens heart & crosses bridge; heavy monsoon storm breaks at seg(31).endSec
  s4Shot("S096", {
    fromZoom: 1.38,
    toZoom: 1.5,
    focusX: 620,
    focusY: 495,
    easing: "linear",
  }),
  s4Shot("S097", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 880,
    focusY: 465,
    easing: "linear",
  }),
  s4Shot("S098", {
    fromZoom: 1.24,
    toZoom: 1.12,
    focusX: 760,
    focusY: 500,
    easing: "snap",
    fromRollDeg: -2.0,
    toRollDeg: 0,
    handheldIntensity: 0.48,
    shakeEvents: [
      { startFrame: STORM_LIGHTNING_FRAME, durationFrames: 14, intensity: 14 },
    ],
  }),

  // Seg 32 (S099..S102): Heavy downpour hits Mini soaked in tall grass; Mita wavers on bridge
  s4Shot("S099", {
    fromZoom: 1.78,
    toZoom: 1.92,
    focusX: PROJECT17_COORDINATES.bridgeMitaMidX + 40,
    focusY: 435,
    screenTargetX: 1220,
    easing: "smooth",
    handheldIntensity: 0.42,
  }),
  s4Shot("S100", {
    fromZoom: 1.84,
    toZoom: 1.98,
    focusX: 360,
    focusY: 645,
    screenTargetX: 700,
    easing: "smooth",
    handheldIntensity: 0.4,
  }),
  s4Shot("S101", {
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 1120,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
    handheldIntensity: 0.36,
  }),
  s4Shot("S102", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 360,
    focusY: 645,
    screenTargetX: 700,
    easing: "smooth",
    handheldIntensity: 0.34,
  }),

  // Seg 33 (S103..S106): Emotional turning point — tight close-ups on Mini's eyes & Mita weeping
  s4Shot("S103", {
    fromZoom: 1.82,
    toZoom: 1.98,
    focusX: 1145,
    focusY: 430,
    screenTargetX: 1220,
    easing: "smooth",
    handheldIntensity: 0.32,
    shakeEvents: [
      { startFrame: SECOND_LIGHTNING_FRAME, durationFrames: 12, intensity: 10 },
    ],
  }),
  s4Shot("S104", {
    fromZoom: 1.92,
    toZoom: 2.04,
    focusX: 360,
    focusY: 645,
    screenTargetX: 700,
    easing: "smooth",
    handheldIntensity: 0.3,
  }),
  s4Shot("S105", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 1145,
    focusY: 428,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s4Shot("S106", {
    fromZoom: 1.24,
    toZoom: 1.15,
    focusX: 750,
    focusY: 505,
    easing: "smooth",
  }),

  // Seg 34 (S107..S110): Mita drops umbrella, sprints back, kneels & cradles Mini safely in pallu
  s4Shot("S107", {
    fromZoom: 1.48,
    toZoom: 1.64,
    focusX: 1040,
    focusY: 465,
    easing: "snap",
    fromRollDeg: 2.0,
    toRollDeg: 0,
    handheldIntensity: 0.5,
  }),
  s4Shot("S108", {
    fromZoom: 1.42,
    toZoom: 1.56,
    focusX: 600,
    focusY: 520,
    easing: "linear",
    handheldIntensity: 0.45,
  }),
  s4Shot("S109", {
    fromZoom: 1.66,
    toZoom: 1.84,
    focusX: 410,
    focusY: 580,
    screenTargetX: 900,
    easing: "snap",
    shakeEvents: [
      { startFrame: KNEEL_IMPACT_FRAME, durationFrames: 12, intensity: 11 },
    ],
  }),
  s4Shot("S110", {
    fromZoom: 1.72,
    toZoom: 1.4,
    focusX: 455,
    focusY: 510,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{
  configKey: Project17AmbientKey;
  scatterAtFrames?: number[];
}> = ({ configKey, scatterAtFrames }) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT17_AMBIENT_CONFIG[configKey]}
      cameraZoom={zoom}
      scatterAtFrames={scatterAtFrames}
      fps={FPS}
    />
  );
};

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const totalFrames = SCENE_FRAMES.s4End - SCENE_FRAMES.s4Start;

  const mitaMouth = getCharacterMouth("mita", globalSec);
  const isStorm = localSec >= STORM_BREAK_SEC;

  // Mita X, Pose, Expression & Gesture progression
  let mitaX = 1360;
  let mitaFacing: "left" | "right" = "left";
  let mitaPose: MitaProps["pose"] = "threeQuarter";
  let mitaWalk = 0;
  let mitaGesture: MitaGesture = "comfortReach";
  let mitaExpression: MitaExpression = "angry";
  let mitaHoldingUmbrella = false;
  let mitaCradlingPallu = false;

  if (localSec < SEG29_START) {
    // Seg 28: Arriving across bamboo bridge carrying covered wicker basket
    mitaX = interpolate(localSec, [0, SEG29_START - 0.5], [1380, 455], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    mitaFacing = "left";
    mitaPose = mitaX > 460 ? "sideWalk" : "threeQuarter";
    mitaWalk = mitaX > 460 ? localSec * 8.5 : 0;
    mitaGesture = "comfortReach";
    mitaExpression = "concerned";
  } else if (localSec < SEG30_START) {
    // Seg 29: Kneels briefly to place Mini on grass, then points coldly toward market
    mitaX = 455;
    mitaFacing = "left";
    mitaPose = localSec < SEG29_START + 2.6 ? "kneel" : "threeQuarter";
    mitaGesture = localSec < SEG29_START + 2.6 ? "comfortReach" : "scoldPoint";
    mitaExpression = "angry";
  } else if (localSec < SEG31_START) {
    // Seg 30: Mini rubs Mita's saree; Mita steps back sternly
    mitaX = interpolate(
      localSec,
      [SEG30_START + 3.0, SEG30_START + 5.5],
      [455, 485],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mitaFacing = "left";
    mitaPose = "threeQuarter";
    mitaGesture = localSec < SEG30_START + 8.0 ? "waveOff" : "idle";
    mitaExpression = "angry";
  } else if (localSec < SEG32_START) {
    // Seg 31: Hardens heart, opens umbrella & walks across bridge toward bridgeMitaMidX
    mitaX = interpolate(
      localSec,
      [SEG31_START, SEG32_START + 2.5],
      [485, PROJECT17_COORDINATES.bridgeMitaMidX],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mitaFacing = "right";
    mitaPose = "sideWalk";
    mitaWalk = (localSec - SEG31_START) * 7.5;
    mitaHoldingUmbrella = true;
    mitaExpression = "sad";
  } else if (localSec < SEG33_START) {
    // Seg 32: Heavy rain pours; Mita pauses wavering near bridge midpoint
    mitaX = interpolate(
      localSec,
      [SEG32_START, SEG32_START + 4.5],
      [PROJECT17_COORDINATES.bridgeMitaMidX, 1145],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mitaFacing = "right";
    mitaPose = mitaX < 1140 ? "sideWalk" : "threeQuarter";
    mitaWalk = mitaX < 1140 ? (localSec - SEG31_START) * 6.5 : 0;
    mitaHoldingUmbrella = true;
    mitaExpression = "scared";
  } else if (localSec < UMBRELLA_DROP_SEC) {
    // Seg 33: Turns back looking at shivering Mini, tears streaming
    mitaX = 1145;
    mitaFacing = "left";
    mitaPose = "threeQuarter";
    mitaHoldingUmbrella = true;
    mitaExpression = "crying";
  } else if (localSec < SPRINT_END_SEC) {
    // Seg 34A: Drops umbrella and sprints back across bridge!
    mitaX = interpolate(
      localSec,
      [UMBRELLA_DROP_SEC, SPRINT_END_SEC],
      [1145, 455],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mitaFacing = "left";
    mitaPose = "sideRun";
    mitaWalk = (localSec - UMBRELLA_DROP_SEC) * 14.5;
    mitaGesture = "armsOutPanic";
    mitaExpression = "crying";
  } else if (localSec < CRADLE_START_SEC) {
    // Seg 34B: Drops to knees beside Mini (95px contact distance)
    mitaX = 455;
    mitaFacing = "left";
    mitaPose = "kneel";
    mitaGesture = "comfortReach";
    mitaExpression = "tenderCry";
  } else {
    // Seg 34C: Wraps & cradles Mini safely inside saree pallu (mutually exclusive with standalone MiniCat)
    mitaX = 455;
    mitaFacing = "left";
    mitaPose = localSec < CRADLE_START_SEC + 4.2 ? "kneel" : "threeQuarter";
    mitaCradlingPallu = true;
    mitaExpression = "tenderCry";
  }

  // Smooth ground/bridge-deck elevation: bank is y=695, bridge deck [500..1420] is y=635
  const mitaGroundY = interpolate(
    mitaX,
    [480, 515, 1395, 1430],
    [695, 635, 635, 695],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Wicker basket carried in Seg 28, resting on bank after Seg 29
  const carryingBasket = localSec < SEG29_START + 0.6;
  const basketX = carryingBasket ? mitaX - 36 : 515;
  const basketY = carryingBasket ? mitaGroundY - 62 : 695;

  // Dropped umbrella arc after UMBRELLA_DROP_SEC
  const umbrellaDropped = localSec >= UMBRELLA_DROP_SEC;
  const umbrellaDropT = interpolate(
    localSec,
    [UMBRELLA_DROP_SEC, UMBRELLA_DROP_SEC + 0.75],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const umbrellaPos = computeArcPosition(
    umbrellaDropT,
    { x: 1105, y: 440 },
    { x: 1215, y: 633 },
    34
  );
  const umbrellaRot = interpolate(umbrellaDropT, [0, 1], [0, -72]);

  // MiniCat visibility & choreography (hidden in basket before SEG29_START, inside pallu after CRADLE_START_SEC)
  const miniOnGrassVisible =
    localSec >= SEG29_START + 0.4 && localSec < CRADLE_START_SEC;
  let miniX: number = PROJECT17_COORDINATES.bridgeMiniGrassX;
  let miniPose: MiniPose = "sitting";
  let miniWalk = 0;

  if (localSec >= SEG30_START && localSec < SEG30_START + 4.8) {
    miniX = interpolate(
      localSec,
      [SEG30_START, SEG30_START + 2.0],
      [360, 405],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    miniPose = miniX < 402 ? "walking" : "rubbingLeg";
    miniWalk = miniX < 402 ? (localSec - SEG30_START) * 6 : 0;
  } else if (localSec >= SEG30_START + 4.8 && localSec < SEG31_START) {
    miniX = interpolate(
      localSec,
      [SEG30_START + 4.8, SEG30_START + 7.2],
      [405, 360],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    miniPose = miniX > 362 ? "walking" : "crouchedShiver";
    miniWalk = miniX > 362 ? (localSec - SEG30_START) * 6 : 0;
  } else if (localSec >= SEG31_START) {
    miniX = PROJECT17_COORDINATES.bridgeMiniGrassX;
    miniPose = "crouchedShiver";
  }

  // Periodic sad meow mouth pulse in rain
  const miniMeowPulse =
    isStorm &&
    ((localSec >= SEG31_END && localSec < SEG31_END + 2.0) ||
      (localSec >= SEG32_START + 13.8 && localSec < SEG32_START + 16.0))
      ? 0.55 + Math.sin(frame * 0.45) * 0.35
      : 0;

  // Squash & follow-through on Mita's kneeling drop
  const sprintAntic = computeAnticipation(
    frame,
    Math.round(UMBRELLA_DROP_SEC * FPS),
    FPS,
    { windupFrames: 6, squashAmount: 0.1 }
  );
  const kneelSquash = computeSquashStretch(frame, KNEEL_IMPACT_FRAME, FPS, 0.14);
  const kneelFollow = computeFollowThrough(frame, KNEEL_IMPACT_FRAME, FPS, {
    amplitude: 10,
  });

  const mitaSquashX =
    localSec >= SPRINT_END_SEC
      ? kneelSquash.scaleX
      : localSec < UMBRELLA_DROP_SEC + 0.5
        ? sprintAntic.squashX
        : 1;
  const mitaSquashY =
    localSec >= SPRINT_END_SEC
      ? kneelSquash.scaleY
      : localSec < UMBRELLA_DROP_SEC + 0.5
        ? sprintAntic.squashY
        : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <BambooBridgeStormBackdrop
            weather={isStorm ? "heavyStorm" : "gatheringClouds"}
          />

          <AmbientWithZoom
            configKey={isStorm ? "bambooBridgeStorm" : "bambooBridgeDusk"}
            scatterAtFrames={[DISTANT_THUNDER_FRAME, STORM_LIGHTNING_FRAME]}
          />

          {/* Rain puddles on both muddy riverbanks once storm breaks */}
          {isStorm && (
            <PuddleRipples
              ripples={[
                { cx: 280, cy: 698, rx: 85, ry: 12, phase: 0.1 },
                { cx: 430, cy: 715, rx: 64, ry: 9, phase: 0.45 },
                { cx: 1520, cy: 702, rx: 92, ry: 13, phase: 0.7 },
              ]}
            />
          )}

          {/* Wicker basket carried by Mita & resting on left bank */}
          <g transform={`translate(${basketX}, ${basketY})`}>
            {!carryingBasket && (
              <ellipse cx={0} cy={4} rx={36} ry={8} fill="#0f172a" opacity={0.25} />
            )}
            <path
              d="M -32 -32 L -24 0 L 24 0 L 32 -32 Z"
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <path
              d="M -28 -20 H 28 M -26 -10 H 26"
              stroke="#78350f"
              strokeWidth={2}
            />
            <path
              d="M -22 -32 Q 0 -54 22 -32"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={3.4}
            />
          </g>

          {/* Dropped umbrella resting on bridge deck after Mita sprints back */}
          {umbrellaDropped && (
            <g
              transform={`translate(${umbrellaPos.x}, ${umbrellaPos.y}) rotate(${umbrellaRot})`}
            >
              <line
                x1={0}
                y1={12}
                x2={0}
                y2={-88}
                stroke="#0f172a"
                strokeWidth={5.5}
                strokeLinecap="round"
              />
              <path
                d="M -78 -82 Q 0 -138 78 -82 Q 38 -90 0 -82 Q -38 -90 -78 -82 Z"
                fill="#1e293b"
                stroke="#0f172a"
                strokeWidth={3.6}
              />
            </g>
          )}

          {/* MiniCat on left-bank grass (hidden inside basket before SEG29, inside pallu after CRADLE_START_SEC) */}
          {miniOnGrassVisible && (
            <MiniCat
              x={miniX}
              y={PROJECT17_COORDINATES.groundY}
              facing="right"
              stage="kitten"
              pose={miniPose}
              walkPhase={miniWalk}
              mouthOpen={miniMeowPulse}
              wetMuddy={isStorm || localSec >= SEG30_START}
              earFlatten={localSec >= SEG30_START + 4.5 ? 0.92 : 0.35}
              tailAngle={localSec >= SEG30_START + 4.5 ? -34 : 10}
              tremble={isStorm}
            />
          )}

          {/* Mita */}
          <Mita
            x={mitaX}
            y={groundYFor("mita", mitaGroundY)}
            facing={mitaFacing}
            pose={mitaPose}
            walkPhase={mitaWalk}
            outfit="rainIndigo"
            wetSaree={isStorm}
            holdingUmbrella={mitaHoldingUmbrella}
            cradleMiniPallu={mitaCradlingPallu}
            expression={mitaExpression}
            gesture={mitaGesture}
            mouthOpen={mitaMouth}
            tears={localSec >= SEG33_START}
            tremble={
              (isStorm && localSec < UMBRELLA_DROP_SEC) ||
              localSec >= CRADLE_START_SEC
            }
            headTilt={
              localSec >= SEG33_START
                ? 7
                : localSec >= SEG29_START && localSec < SEG31_START
                  ? 4
                  : 0
            }
            bodyLean={
              mitaPose === "sideRun"
                ? 8
                : localSec >= CRADLE_START_SEC
                  ? 5
                  : 0
            }
            lookX={mitaFacing === "left" ? -2 : 2}
            squashX={mitaSquashX}
            squashY={mitaSquashY}
            followThroughLag={kneelFollow}
          />
        </svg>
      </CameraShotRig>

      {/* Monsoon rain & lightning storm atmosphere starting at seg(31).endSec */}
      {isStorm && (
        <RainOverlay intensity={86} windAngleDeg={16} opacity={0.68} />
      )}
      <LightningFlash flashFrame={STORM_LIGHTNING_FRAME} />
      <LightningFlash flashFrame={SECOND_LIGHTNING_FRAME} />
      <ImpactFlash
        startFrame={STORM_LIGHTNING_FRAME}
        durationFrames={5}
        color="#e0f2fe"
        peakOpacity={0.42}
      />

      {/* Sprint speed lines as Mita rushes back to rescue Mini */}
      <SpeedLines
        startFrame={Math.round((UMBRELLA_DROP_SEC + 0.3) * FPS)}
        durationFrames={8}
        direction="left"
        color="#bae6fd"
        opacity={0.68}
      />

      <CinematicVignette strength={isStorm ? 0.48 : 0.32} />
      <DipToBlack totalFrames={totalFrames} fadeOutFrames={10} />
    </AbsoluteFill>
  );
};
