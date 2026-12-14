import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
  interpolatePoses,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_CONFIG,
  PROJECT15_COORDINATES,
  ShalbonNightPlatformBackdrop,
} from "../components/Backdrops";
import {
  RamzanMasterCharacter,
  ShuvroCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s5Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s5Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s5Start).toFixed(3));

function getShotZoomAt(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

// Key segment & SFX timings (relative to s5Start = 496.015s)
const TRAIN_ARRIVE_START = localSecOf(seg(75).startSec); // ~4.85s
const BRAKE_SCREECH_SEC = localSecOf(seg(76).endSec - 0.15); // ~18.00s
const BRAKE_FRAME = Math.round(BRAKE_SCREECH_SEC * FPS);
const TRAIN_STOP_SEC = localSecOf(seg(77).startSec + 0.65); // ~19.25s

const LEAP_START_SEC = localSecOf(seg(77).startSec + 0.9); // ~19.50s
const LEAP_LAND_SEC = LEAP_START_SEC + 0.72; // ~20.22s
const LEAP_START_FRAME = Math.round(LEAP_START_SEC * FPS);
const LEAP_LAND_FRAME = Math.round(LEAP_LAND_SEC * FPS);

const CALL_KAJOL_START = localSecOf(seg(78).startSec); // ~25.21s
const CALL_KAJOL_END = localSecOf(seg(78).endSec); // ~28.72s
const GOATS_BEAT_START = localSecOf(seg(80).startSec); // ~35.69s
const GOATS_BEAT_END = localSecOf(seg(80).endSec); // ~42.89s

const RUN_CABIN_START = localSecOf(seg(81).startSec + 1.2); // ~44.59s
const RUN_CABIN_FRAME = Math.round(RUN_CABIN_START * FPS);
const KNOCK_SFX_SEC = localSecOf(seg(81).endSec - 0.1); // ~49.61s
const KNOCK_FRAME = Math.round(KNOCK_SFX_SEC * FPS);

const SHUVRO_CALL_MASTER_START = localSecOf(seg(82).startSec); // ~50.16s
const SHUVRO_CALL_MASTER_END = localSecOf(seg(82).endSec); // ~53.99s
const CABIN_DOOR_OPEN_SEC = localSecOf(seg(83).startSec + 2.8); // ~57.24s
const RAMZAN_GREET_START = localSecOf(seg(84).startSec); // ~58.10s
const RAMZAN_GREET_END = localSecOf(seg(84).endSec); // ~64.74s
const SHUVRO_ASK_START = localSecOf(seg(85).startSec); // ~65.19s
const SHUVRO_ASK_END = localSecOf(seg(85).endSec); // ~73.90s
const RAMZAN_SIGH_START = localSecOf(seg(86).startSec); // ~74.40s
const RAMZAN_TELL_START = localSecOf(seg(87).startSec); // ~82.66s
const RAMZAN_TELL_END = localSecOf(seg(88).endSec); // ~99.51s
const SHUVRO_BROKEN_START = localSecOf(seg(89).startSec); // ~100.06s
const SHUVRO_BROKEN_END = localSecOf(seg(89).endSec); // ~105.82s

const THUNDERSTRUCK_START = localSecOf(seg(90).startSec); // ~106.32s
const CABIN_DOOR_CLOSE_SEC = THUNDERSTRUCK_START + 1.8; // ~108.12s
const SIREN_JERK_SEC = localSecOf(seg(90).endSec - 0.1); // ~120.53s
const SIREN_FRAME = Math.round(SIREN_JERK_SEC * FPS);

const HESITANT_STEP_START = localSecOf(seg(91).startSec); // ~121.13s
const CHAINED_DOUBT_START = localSecOf(seg(92).startSec); // ~131.04s
const WALK_BACK_START = localSecOf(seg(93).startSec); // ~140.63s
const BOARD_TRAIN_SEC = WALK_BACK_START + 4.0; // ~144.63s
const BOARD_FRAME = Math.round(BOARD_TRAIN_SEC * FPS);
const TRAIN_DEPART_END = localSecOf(SCENE_TIMES.s5End) - 0.1; // ~150.10s

const PLATFORM_Y = groundYFor("shuvro", PROJECT15_COORDINATES.groundY); // 510
const FOOTBOARD_Y = groundYFor("shuvro", 648); // 466
const SHUVRO_CABIN_X = 1175;
const RAMZAN_DOOR_X = 1370;

const SCENE5_SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: BRAKE_FRAME, durationFrames: 18, intensity: 7.5 },
  { startFrame: KNOCK_FRAME, durationFrames: 10, intensity: 5.5 },
  { startFrame: SIREN_FRAME, durationFrames: 16, intensity: 6.5 },
];

const SCENE5_SHOTS: CameraShot[] = [
  // Seg 74–76: 3:00 AM misty station & screeching train arrival
  s5Shot("S137", { fromZoom: 1.03, toZoom: 1.1, focusX: 980, focusY: 475 }),
  s5Shot("S138", { fromZoom: 1.12, toZoom: 1.2, focusX: 780, focusY: 465 }),
  s5Shot("S139", { fromZoom: 1.2, toZoom: 1.28, focusX: 1180, focusY: 480 }),
  s5Shot("S140", { fromZoom: 1.38, toZoom: 1.46, focusX: 1150, focusY: 500 }),
  s5Shot("S141", {
    fromZoom: 1.12,
    toZoom: 1.22,
    focusX: 600,
    focusY: 495,
    handheldIntensity: 1.2,
  }),

  // Seg 77–80: Shuvro leaps off, calls Kajol in fog, sees only two huddled goats
  s5Shot("S142", {
    fromZoom: 1.36,
    toZoom: 1.44,
    focusX: 610,
    focusY: 505,
    handheldIntensity: 1.3,
  }),
  s5Shot("S143", { fromZoom: 1.44, toZoom: 1.54, focusX: 695, focusY: 490 }),
  s5Shot("S144", {
    fromZoom: 1.72,
    toZoom: 1.85,
    focusX: 830,
    focusY: 455,
    handheldIntensity: 0.85,
  }),
  s5Shot("S145", { fromZoom: 1.05, toZoom: 1.12, focusX: 960, focusY: 475 }),
  s5Shot("S146", { fromZoom: 1.56, toZoom: 1.64, focusX: 820, focusY: 470 }),
  s5Shot("S147", { fromZoom: 1.55, toZoom: 1.65, focusX: 900, focusY: 605 }),
  s5Shot("S148", { fromZoom: 1.3, toZoom: 1.08, focusX: 920, focusY: 490 }),

  // Seg 81–83: Running to Ramzan Master's wooden cabin & knocking
  s5Shot("S149", {
    fromZoom: 1.34,
    toZoom: 1.44,
    focusX: 1000,
    focusY: 490,
    handheldIntensity: 1.35,
  }),
  s5Shot("S150", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 1260,
    focusY: 485,
    handheldIntensity: 1.1,
  }),
  s5Shot("S151", { fromZoom: 1.72, toZoom: 1.84, focusX: SHUVRO_CABIN_X, focusY: 455 }),
  s5Shot("S152", { fromZoom: 1.54, toZoom: 1.64, focusX: 1420, focusY: 470 }),
  s5Shot("S153", { fromZoom: 1.45, toZoom: 1.54, focusX: 1300, focusY: 475 }),

  // Seg 84–89: Ramzan Master opens door with lantern & breaks the truth
  s5Shot("S154", { fromZoom: 1.78, toZoom: 1.86, focusX: RAMZAN_DOOR_X, focusY: 452 }),
  s5Shot("S155", { fromZoom: 1.48, toZoom: 1.54, focusX: 1295, focusY: 475 }),
  s5Shot("S156", { fromZoom: 1.76, toZoom: 1.86, focusX: SHUVRO_CABIN_X, focusY: 452 }),
  s5Shot("S157", { fromZoom: 1.48, toZoom: 1.56, focusX: 1290, focusY: 475 }),
  s5Shot("S158", { fromZoom: 1.85, toZoom: 1.94, focusX: RAMZAN_DOOR_X, focusY: 448 }),
  s5Shot("S159", { fromZoom: 1.76, toZoom: 1.84, focusX: SHUVRO_CABIN_X, focusY: 452 }),
  s5Shot("S160", { fromZoom: 1.74, toZoom: 1.82, focusX: RAMZAN_DOOR_X, focusY: 452 }),
  s5Shot("S161", { fromZoom: 1.48, toZoom: 1.54, focusX: 1290, focusY: 475 }),
  s5Shot("S162", { fromZoom: 1.78, toZoom: 1.85, focusX: RAMZAN_DOOR_X, focusY: 452 }),
  s5Shot("S163", { fromZoom: 1.88, toZoom: 1.96, focusX: SHUVRO_CABIN_X, focusY: 448 }),
  s5Shot("S164", { fromZoom: 1.94, toZoom: 2.04, focusX: SHUVRO_CABIN_X, focusY: 446 }),
  s5Shot("S165", { fromZoom: 1.46, toZoom: 1.52, focusX: 1290, focusY: 475 }),

  // Seg 90–93: Thunderstruck freeze, hesitant step toward sal forest, slow retreat onto train
  s5Shot("S166", { fromZoom: 1.92, toZoom: 2.0, focusX: 1120, focusY: 448 }),
  s5Shot("S167", { fromZoom: 1.95, toZoom: 2.02, focusX: 1120, focusY: 446 }),
  s5Shot("S168", { fromZoom: 1.14, toZoom: 1.06, focusX: 960, focusY: 485 }),
  s5Shot("S169", { fromZoom: 1.48, toZoom: 1.58, focusX: 1080, focusY: 475 }),
  s5Shot("S170", { fromZoom: 1.82, toZoom: 1.9, focusX: 1060, focusY: 452 }),
  s5Shot("S171", { fromZoom: 1.38, toZoom: 1.24, focusX: 980, focusY: 495 }),
  s5Shot("S172", { fromZoom: 1.84, toZoom: 1.92, focusX: 1060, focusY: 458 }),
  s5Shot("S173", { fromZoom: 1.34, toZoom: 1.22, focusX: 760, focusY: 500 }),
  s5Shot("S174", { fromZoom: 1.14, toZoom: 1.04, focusX: 660, focusY: 495 }),
];

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const currentZoom = getShotZoomAt(SCENE5_SHOTS, localSec);

  const shuvroMouth = getCharacterMouth("shuvro", globalSec);
  const ramzanMouth = getCharacterMouth("ramzan", globalSec);

  // Train arrives from left (-780 -> 0), pauses on platform, then departs left (0 -> -940)
  const trainArriveX = interpolate(
    localSec,
    [TRAIN_ARRIVE_START, TRAIN_STOP_SEC],
    [-780, 0],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const trainDepartX = interpolate(
    localSec,
    [BOARD_TRAIN_SEC + 0.5, TRAIN_DEPART_END],
    [0, -940],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const trainX =
    localSec < BOARD_TRAIN_SEC + 0.5 ? trainArriveX : trainDepartX;

  // Cabin door & Ramzan Master appearance (mutually exclusive timing with clean latch open/close)
  const cabinDoorOpen =
    localSec >= CABIN_DOOR_OPEN_SEC && localSec < CABIN_DOOR_CLOSE_SEC;
  const showRamzan = cabinDoorOpen;

  // Shuvro leap from train doorway onto platform + anticipation + squash/stretch + follow-through
  const leapAnticipation = computeAnticipation(frame, LEAP_START_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const landSquash = computeSquashStretch(frame, LEAP_LAND_FRAME, FPS, 0.16);
  const boardSquash = computeSquashStretch(frame, BOARD_FRAME, FPS, 0.12);
  const shuvroFollowThrough =
    computeFollowThrough(frame, LEAP_LAND_FRAME, FPS, {
      delayFrames: 2,
      amplitude: 8,
    }) +
    computeFollowThrough(frame, KNOCK_FRAME, FPS, {
      delayFrames: 2,
      amplitude: 6,
    });

  const isLeaping =
    localSec >= LEAP_START_SEC && localSec < LEAP_LAND_SEC;
  const leapT = isLeaping
    ? (localSec - LEAP_START_SEC) / (LEAP_LAND_SEC - LEAP_START_SEC)
    : localSec >= LEAP_LAND_SEC
      ? 1
      : 0;
  const leapPos = computeArcPosition(
    leapT,
    { x: 540, y: FOOTBOARD_Y },
    { x: 685, y: PLATFORM_Y },
    52
  );

  // Shuvro horizontal & vertical choreography after landing
  const postLandPose = interpolatePoses(localSec, [
    { frame: LEAP_LAND_SEC, values: { x: 685, y: PLATFORM_Y } },
    { frame: CALL_KAJOL_START, values: { x: 760, y: PLATFORM_Y } },
    { frame: CALL_KAJOL_START + 1.8, values: { x: 960, y: PLATFORM_Y } },
    { frame: CALL_KAJOL_END, values: { x: 825, y: PLATFORM_Y } },
    { frame: GOATS_BEAT_START, values: { x: 765, y: PLATFORM_Y } },
    { frame: RUN_CABIN_START, values: { x: 765, y: PLATFORM_Y } },
    { frame: KNOCK_SFX_SEC - 0.15, values: { x: SHUVRO_CABIN_X, y: PLATFORM_Y } },
    { frame: THUNDERSTRUCK_START, values: { x: SHUVRO_CABIN_X, y: PLATFORM_Y } },
    { frame: THUNDERSTRUCK_START + 1.4, values: { x: 1120, y: PLATFORM_Y } },
    { frame: HESITANT_STEP_START, values: { x: 1120, y: PLATFORM_Y } },
    { frame: HESITANT_STEP_START + 2.4, values: { x: 1060, y: PLATFORM_Y } },
    { frame: WALK_BACK_START, values: { x: 1060, y: PLATFORM_Y } },
    { frame: BOARD_TRAIN_SEC - 0.3, values: { x: 580, y: PLATFORM_Y } },
    { frame: BOARD_TRAIN_SEC, values: { x: 540, y: FOOTBOARD_Y } },
  ]);

  const showShuvro = localSec >= LEAP_START_SEC - 0.35;
  const isBeforeLeap = localSec < LEAP_START_SEC;
  const onDepartingTrain = localSec >= BOARD_TRAIN_SEC;

  const shuvroX = isBeforeLeap
    ? 540 + trainX
    : isLeaping
      ? leapPos.x
      : onDepartingTrain
        ? 540 + trainX
        : postLandPose.x;

  const shuvroY = isBeforeLeap
    ? FOOTBOARD_Y + (leapAnticipation.phase === "windup" ? 8 : 0)
    : isLeaping
      ? leapPos.y
      : postLandPose.y;

  const shuvroRunningToCabin =
    localSec >= RUN_CABIN_START && localSec < KNOCK_SFX_SEC - 0.15;
  const shuvroSearching =
    localSec >= CALL_KAJOL_START && localSec < CALL_KAJOL_END;
  const shuvroWalkingBack =
    localSec >= WALK_BACK_START && localSec < BOARD_TRAIN_SEC;
  const shuvroSteppingForest =
    localSec >= HESITANT_STEP_START && localSec < HESITANT_STEP_START + 2.4;

  const shuvroSearchPauseFront =
    localSec >= CALL_KAJOL_START + 1.35 && localSec < CALL_KAJOL_START + 2.35;
  const shuvroPose = shuvroRunningToCabin
    ? "sideRun"
    : shuvroSearchPauseFront
      ? "front"
      : shuvroSearching || shuvroWalkingBack || shuvroSteppingForest
        ? "sideWalk"
        : "front";

  const shuvroWalkPhase = shuvroRunningToCabin
    ? (frame - RUN_CABIN_FRAME) * 0.5
    : shuvroSearching
      ? (frame - Math.round(CALL_KAJOL_START * FPS)) * 0.34
      : shuvroSteppingForest
        ? (frame - Math.round(HESITANT_STEP_START * FPS)) * 0.2
        : shuvroWalkingBack
          ? (frame - Math.round(WALK_BACK_START * FPS)) * 0.22
          : 0;

  // Facing & 180-deg eyeline consistency
  const shuvroFacingLeft =
    (localSec >= CALL_KAJOL_START + 1.8 && localSec < CALL_KAJOL_END) ||
    (localSec >= HESITANT_STEP_START && localSec < BOARD_TRAIN_SEC);

  const shuvroKnockBeat =
    localSec >= KNOCK_SFX_SEC - 0.2 && localSec < CABIN_DOOR_OPEN_SEC;
  const shuvroHeartbreak =
    localSec >= RAMZAN_TELL_START + 4.5 && localSec < THUNDERSTRUCK_START;
  const shuvroFrozen =
    localSec >= THUNDERSTRUCK_START && localSec < WALK_BACK_START;
  const shuvroBrokenWalk = localSec >= WALK_BACK_START;

  const shuvroExpression = isBeforeLeap || isLeaping
    ? "shocked"
    : shuvroSearching
      ? "scared"
      : localSec >= GOATS_BEAT_START && localSec < RUN_CABIN_START
        ? "sad"
        : shuvroRunningToCabin ||
            shuvroKnockBeat ||
            (localSec >= SHUVRO_CALL_MASTER_START &&
              localSec <= SHUVRO_CALL_MASTER_END)
          ? "scared"
          : localSec >= SHUVRO_ASK_START && localSec < RAMZAN_TELL_START + 4.5
            ? "sad"
            : shuvroHeartbreak ||
                (localSec >= SHUVRO_BROKEN_START &&
                  localSec <= SHUVRO_BROKEN_END)
              ? "crying"
              : shuvroFrozen
                ? "crying"
                : shuvroBrokenWalk
                  ? "ashamed"
                  : "neutral";

  const shuvroGesture = shuvroKnockBeat
    ? "comfortReach"
    : shuvroSearching
      ? "armsOutPanic"
      : localSec >= GOATS_BEAT_START && localSec < RUN_CABIN_START
        ? "handOnHeart"
        : localSec >= SHUVRO_CALL_MASTER_START &&
            localSec <= SHUVRO_CALL_MASTER_END
          ? "plead"
          : localSec >= SHUVRO_ASK_START && localSec < RAMZAN_TELL_START + 4.5
            ? "handOnHeart"
            : localSec >= RAMZAN_TELL_START + 4.5 &&
                localSec < SHUVRO_BROKEN_START
              ? "armsOutPanic"
              : localSec >= SHUVRO_BROKEN_START &&
                  localSec <= SHUVRO_BROKEN_END
                ? "coverFace"
                : localSec >= THUNDERSTRUCK_START &&
                    localSec < HESITANT_STEP_START
                  ? "idle"
                  : localSec >= CHAINED_DOUBT_START &&
                      localSec < WALK_BACK_START
                    ? "handOnHeart"
                    : "idle";

  const shuvroSquashX = isBeforeLeap
    ? leapAnticipation.squashX
    : localSec >= BOARD_TRAIN_SEC
      ? boardSquash.scaleX
      : landSquash.scaleX;
  const shuvroSquashY = isBeforeLeap
    ? leapAnticipation.squashY
    : localSec >= BOARD_TRAIN_SEC
      ? boardSquash.scaleY
      : landSquash.scaleY;

  // Ramzan Master distinct calm / indifferent acting (never twin-acting with Shuvro)
  const ramzanExpression =
    localSec >= RAMZAN_TELL_START && localSec <= RAMZAN_TELL_END
      ? "sad"
      : "neutral";
  const ramzanGesture = "idle";
  const ramzanHeadTilt =
    localSec >= RAMZAN_SIGH_START && localSec < RAMZAN_TELL_START
      ? 6
      : localSec >= RAMZAN_GREET_START && localSec <= RAMZAN_GREET_END
        ? -5
        : 2;

  // Vignette tightens smoothly during heartbreak & frozen silence
  const vignetteStrength = interpolate(
    localSec,
    [0, RAMZAN_TELL_START, THUNDERSTRUCK_START, TRAIN_DEPART_END],
    [0.42, 0.5, 0.7, 0.78],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig
        shots={SCENE5_SHOTS}
        fps={FPS}
        shakeEvents={SCENE5_SHAKE_EVENTS}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Same Midnight Indigo-Slate Shalbon Platform as Scene 1 */}
          <ShalbonNightPlatformBackdrop
            showTrain={true}
            trainX={trainX}
            showGoats={true}
            showBench={true}
            cabinDoorOpen={cabinDoorOpen}
          />

          {/* 2. Living Night Ambient Layer (fireflies, lamp moths, sleeping dog — startled on knock/siren) */}
          <AmbientSceneLayer
            {...AMBIENT_CONFIG.nightPlatform}
            cameraZoom={currentZoom}
            scatterAtFrames={[KNOCK_FRAME, SIREN_FRAME]}
            fps={FPS}
          />

          {/* 3. Ramzan Master emerging with Hurricane Lantern inside open cabin doorway */}
          {showRamzan && (
            <RamzanMasterCharacter
              x={RAMZAN_DOOR_X}
              y={PLATFORM_Y}
              facing="left"
              lookX={3}
              lookY={1}
              holdingLantern={true}
              expression={ramzanExpression}
              gesture={ramzanGesture}
              mouthOpen={ramzanMouth}
              headTilt={ramzanHeadTilt}
              bodyLean={-2}
              rimLightColor="#fbbf24"
              rimLightOpacity={0.55}
              showShadow={true}
            />
          )}

          {/* 4. Shuvro (22-year-old with satchel) */}
          {showShuvro && (
            <ShuvroCharacter
              x={shuvroX}
              y={shuvroY}
              facing={shuvroFacingLeft ? "left" : "right"}
              lookX={3}
              lookY={shuvroBrokenWalk ? 2 : 0}
              pose={shuvroPose}
              walkPhase={shuvroWalkPhase}
              animateOnTwos={shuvroRunningToCabin}
              hasBag={true}
              expression={shuvroExpression}
              gesture={shuvroGesture}
              mouthOpen={shuvroMouth}
              tears={
                localSec >= RAMZAN_TELL_START + 4.0 &&
                localSec < BOARD_TRAIN_SEC
              }
              tremble={
                localSec >= SHUVRO_BROKEN_START &&
                localSec < HESITANT_STEP_START
              }
              sweatDrop={
                shuvroSearching ||
                (localSec >= RUN_CABIN_START && localSec < RAMZAN_TELL_START)
              }
              headTilt={
                shuvroBrokenWalk
                  ? 11
                  : shuvroFrozen
                    ? 6
                    : shuvroKnockBeat
                      ? -4
                      : 0
              }
              bodyLean={
                shuvroBrokenWalk
                  ? 7
                  : shuvroKnockBeat ||
                      (localSec >= SHUVRO_CALL_MASTER_START &&
                        localSec <= SHUVRO_CALL_MASTER_END)
                    ? 5
                    : 0
              }
              squashX={shuvroSquashX}
              squashY={shuvroSquashY}
              followThroughLag={shuvroFollowThrough}
              rimLightColor={cabinDoorOpen ? "#fbbf24" : "#93c5fd"}
              rimLightOpacity={cabinDoorOpen ? 0.45 : 0.36}
              showShadow={!onDepartingTrain && !isLeaping}
            />
          )}
        </svg>
      </CameraShotRig>

      {/* Subtle knock impact & cabin dash speed lines */}
      <SpeedLines
        startFrame={RUN_CABIN_FRAME}
        durationFrames={7}
        direction="right"
        color="#bae6fd"
        opacity={0.42}
      />
      <SpeedLines
        startFrame={KNOCK_FRAME}
        durationFrames={5}
        direction="radial"
        color="#fef08a"
        opacity={0.48}
      />

      {/* Warm lantern spill when Ramzan Master opens cabin door */}
      {cabinDoorOpen && <FirelightPulse intensity={0.14} />}
      {cabinDoorOpen && (
        <DramaticSpotlight
          xPct={68}
          yPct={46}
          color="rgba(251, 191, 36, 0.16)"
          darkness={0.42}
        />
      )}
      {localSec >= THUNDERSTRUCK_START && localSec < WALK_BACK_START && (
        <DramaticSpotlight
          xPct={56}
          yPct={45}
          color="rgba(147, 197, 253, 0.12)"
          darkness={0.58}
        />
      )}

      <DustMotes count={18} color="#cbd5e1" />
      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};
