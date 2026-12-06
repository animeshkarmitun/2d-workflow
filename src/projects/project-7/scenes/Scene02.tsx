import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
  interpolatePoses,
} from "../../../lib/cartoonMotion";
import {
  ChutuCharacter,
  MischievousGoat,
  groundYFor,
} from "../components/Cast";
import {
  PROJECT7_COORDINATES,
  PotterCourtyardBackdrop,
  SCENE_AMBIENT_MAP,
} from "../components/Backdrops";
import {
  BambooMacha,
  BrokenPotteryShards,
  BroomProp,
  MudPuddle,
  RedSaluCloth,
  ShantiKolosh,
  StrawBundleAndKiln,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  TIMED_SFX_CUES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s2Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const GROUND_Y = PROJECT7_COORDINATES.groundY;
const MACHA_POS = PROJECT7_COORDINATES.machaPos;
const PUDDLE_POS = PROJECT7_COORDINATES.puddlePos;
const KILN_POS = PROJECT7_COORDINATES.kilnPos;

const MUD_SPLASH_SEC =
  TIMED_SFX_CUES.find((c) => c.id === "s2-mud-splash")?.startSec ?? 109.68;
const CRASH_SEC =
  TIMED_SFX_CUES.find((c) => c.id === "s2-clay-pot-shatter")?.startSec ?? 135.17;
const ELBOW_SLAM_SEC = Number((SHOT_TIMES.S28.startSec + 1.25).toFixed(3));
const KNEEL_DROP_SEC = Number((SHOT_TIMES.S32.startSec + 0.55).toFixed(3));

function computeActiveZoom(shots: CameraShot[], sec: number): number {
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

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const chutuMouth = getCharacterMouth("chutu", globalSec);
  const chutuGroundY = groundYFor("chutu", GROUND_Y);

  const mudSplashLocalFrame = toLocalFrame(MUD_SPLASH_SEC);
  const elbowSlamLocalFrame = toLocalFrame(ELBOW_SLAM_SEC);
  const crashLocalFrame = toLocalFrame(CRASH_SEC);
  const kneelDropLocalFrame = toLocalFrame(KNEEL_DROP_SEC);
  const leapStartLocalFrame = toLocalFrame(SHOT_TIMES.S27.startSec);

  const shakeEvents: ShakeEvent[] = [
    { startFrame: mudSplashLocalFrame, durationFrames: 9, intensity: 12 },
    { startFrame: elbowSlamLocalFrame, durationFrames: 11, intensity: 15 },
    { startFrame: crashLocalFrame, durationFrames: 14, intensity: 20 },
  ];

  const shots: CameraShot[] = [
    // S18: Morning wide — Chutu sweeping while goat sneaks through broken fence
    {
      startSec: toLocalSec(SHOT_TIMES.S18.startSec),
      endSec: toLocalSec(SHOT_TIMES.S18.endSec),
      fromZoom: 1.04,
      toZoom: 1.14,
      focusX: 1120,
      focusY: 495,
    },
    // S19: Medium-right on goat munching dry straw at kiln
    {
      startSec: toLocalSec(SHOT_TIMES.S19.startSec),
      endSec: toLocalSec(SHOT_TIMES.S19.endSec),
      fromZoom: 1.44,
      toZoom: 1.56,
      focusX: 1380,
      focusY: 530,
    },
    // S20: Tight Chutu reaction close-up ("অ্যাঁ?! অ্যাই ছাগইইল্লা!")
    {
      startSec: toLocalSec(SHOT_TIMES.S20.startSec),
      endSec: toLocalSec(SHOT_TIMES.S20.endSec),
      fromZoom: 1.85,
      toZoom: 1.96,
      focusX: 830,
      focusY: 472,
    },
    // S21: Medium chase — Chutu raises broom and charges right
    {
      startSec: toLocalSec(SHOT_TIMES.S21.startSec),
      endSec: toLocalSec(SHOT_TIMES.S21.endSec),
      fromZoom: 1.38,
      toZoom: 1.48,
      focusX: 1160,
      focusY: 495,
      handheldIntensity: 1.8,
    },
    // S22: Goat weaving left past drying pots, Chutu chasing hard
    {
      startSec: toLocalSec(SHOT_TIMES.S22.startSec),
      endSec: toLocalSec(SHOT_TIMES.S22.endSec),
      fromZoom: 1.42,
      toZoom: 1.54,
      focusX: 1120,
      focusY: 515,
      handheldIntensity: 2.2,
    },
    // S23: Chase approaches the mud puddle ("ওরে বাপ রেএএ—!")
    {
      startSec: toLocalSec(SHOT_TIMES.S23.startSec),
      endSec: toLocalSec(SHOT_TIMES.S23.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 965,
      focusY: 520,
      handheldIntensity: 2.5,
    },
    // S24: Mud puddle slip & splash!
    {
      startSec: toLocalSec(SHOT_TIMES.S24.startSec),
      endSec: toLocalSec(SHOT_TIMES.S24.endSec),
      fromZoom: 1.64,
      toZoom: 1.76,
      focusX: 965,
      focusY: 540,
      handheldIntensity: 2.6,
    },
    // S25: Close-up on mud-splattered Chutu groaning in puddle
    {
      startSec: toLocalSec(SHOT_TIMES.S25.startSec),
      endSec: toLocalSec(SHOT_TIMES.S25.endSec),
      fromZoom: 1.86,
      toZoom: 1.96,
      focusX: 965,
      focusY: 512,
    },
    // S26: Chutu scrambles up glaring left at goat ("দাঁড়া শয়তান...")
    {
      startSec: toLocalSec(SHOT_TIMES.S26.startSec),
      endSec: toLocalSec(SHOT_TIMES.S26.endSec),
      fromZoom: 1.52,
      toZoom: 1.64,
      focusX: 905,
      focusY: 495,
    },
    // S27: Chutu leaps through the air toward goat
    {
      startSec: toLocalSec(SHOT_TIMES.S27.startSec),
      endSec: toLocalSec(SHOT_TIMES.S27.endSec),
      fromZoom: 1.44,
      toZoom: 1.56,
      focusX: 880,
      focusY: 495,
      handheldIntensity: 2.4,
    },
    // S28: Goat ducks low; Chutu's elbow slams into BambooMacha post!
    {
      startSec: toLocalSec(SHOT_TIMES.S28.startSec),
      endSec: toLocalSec(SHOT_TIMES.S28.endSec),
      fromZoom: 1.58,
      toZoom: 1.72,
      focusX: 810,
      focusY: 505,
    },
    // S29: Dramatic slow-mo insert — red salu cloth lifts off Shanti Kolosh
    {
      startSec: toLocalSec(SHOT_TIMES.S29.startSec),
      endSec: toLocalSec(SHOT_TIMES.S29.endSec),
      fromZoom: 1.85,
      toZoom: 1.98,
      focusX: 745,
      focusY: 450,
    },
    // S30: Shanti Kolosh tumbles mid-air down to ground -> CRASH!
    {
      startSec: toLocalSec(SHOT_TIMES.S30.startSec),
      endSec: toLocalSec(SHOT_TIMES.S30.endSec),
      fromZoom: 1.76,
      toZoom: 1.62,
      focusX: 795,
      focusY: 555,
    },
    // S31: Tight shocked reaction on Chutu staring left at unobstructed 20 shards
    {
      startSec: toLocalSec(SHOT_TIMES.S31.startSec),
      endSec: toLocalSec(SHOT_TIMES.S31.endSec),
      fromZoom: 1.62,
      toZoom: 1.72,
      focusX: 870,
      focusY: 530,
    },
    // S32: Chutu drops to knees at x=965 beside the scattered shards
    {
      startSec: toLocalSec(SHOT_TIMES.S32.startSec),
      endSec: toLocalSec(SHOT_TIMES.S32.endSec),
      fromZoom: 1.42,
      toZoom: 1.52,
      focusX: 880,
      focusY: 535,
    },
    // S33: Tight emotional close-up on weeping Chutu
    {
      startSec: toLocalSec(SHOT_TIMES.S33.startSec),
      endSec: toLocalSec(SHOT_TIMES.S33.endSec),
      fromZoom: 1.88,
      toZoom: 2.0,
      focusX: 960,
      focusY: 515,
    },
    // S34: Pull back showing Chutu devastated over the 20 shards
    {
      startSec: toLocalSec(SHOT_TIMES.S34.startSec),
      endSec: toLocalSec(SHOT_TIMES.S34.endSec),
      fromZoom: 1.38,
      toZoom: 1.22,
      focusX: 835,
      focusY: 535,
    },
  ];

  const zoom = computeActiveZoom(shots, localSec);

  // Straw bundle shrinks as goat chews in S19..S21
  const strawAmount = interpolate(
    globalSec,
    [SHOT_TIMES.S19.startSec, SHOT_TIMES.S21.startSec],
    [1.0, 0.48],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Mud splash droplets (0 -> 1 over 22 frames right at MUD_SPLASH_SEC)
  const splashProgress =
    globalSec < MUD_SPLASH_SEC
      ? 0
      : interpolate(
          frame,
          [mudSplashLocalFrame, mudSplashLocalFrame + 22],
          [0.05, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

  // Bamboo Macha tilt wobble when Chutu's elbow slams into the post at ELBOW_SLAM_SEC
  const slamRel = frame - elbowSlamLocalFrame;
  const machaTiltDeg =
    slamRel >= 0 && slamRel < 60
      ? Math.sin(slamRel * 0.58) * Math.exp(-slamRel * 0.085) * 9.5
      : globalSec >= ELBOW_SLAM_SEC
        ? -1.2
        : 0;

  // Goat choreography across S18..S34
  const goatPoseData = interpolatePoses(frame, [
    { frame: toLocalFrame(SHOT_TIMES.S18.startSec), values: { x: 1760 } },
    { frame: toLocalFrame(SHOT_TIMES.S18.endSec), values: { x: 1480 } },
    { frame: toLocalFrame(SHOT_TIMES.S19.startSec + 0.8), values: { x: 1415 } },
    { frame: toLocalFrame(SHOT_TIMES.S21.startSec), values: { x: 1410 } },
    { frame: toLocalFrame(SHOT_TIMES.S21.endSec), values: { x: 1350 } },
    { frame: toLocalFrame(SHOT_TIMES.S22.endSec), values: { x: 1005 } },
    { frame: toLocalFrame(SHOT_TIMES.S23.endSec), values: { x: 865 } },
    { frame: toLocalFrame(SHOT_TIMES.S26.endSec), values: { x: 855 } },
    { frame: toLocalFrame(SHOT_TIMES.S28.startSec + 0.4), values: { x: 820 } },
    { frame: toLocalFrame(SHOT_TIMES.S28.endSec), values: { x: 775 } },
    { frame: toLocalFrame(CRASH_SEC), values: { x: 775 } },
    { frame: toLocalFrame(CRASH_SEC + 1.2), values: { x: 1960 } },
    { frame: toLocalFrame(SHOT_TIMES.S34.endSec), values: { x: 1960 } },
  ]);

  let goatPose: React.ComponentProps<typeof MischievousGoat>["pose"] = "idle";
  if (globalSec < SHOT_TIMES.S18.endSec) {
    goatPose = "run";
  } else if (globalSec < SHOT_TIMES.S21.startSec + 0.5) {
    goatPose = "chew";
  } else if (globalSec < SHOT_TIMES.S24.startSec) {
    goatPose = "run";
  } else if (globalSec < SHOT_TIMES.S27.startSec + 0.8) {
    goatPose = "idle";
  } else if (globalSec < SHOT_TIMES.S29.startSec) {
    goatPose = "duck";
  } else if (globalSec < CRASH_SEC) {
    goatPose = "idle";
  } else {
    goatPose = "bolt";
  }
  const goatFlip = globalSec < CRASH_SEC;

  // Chutu choreography across S18..S34
  const chutuBaseX = interpolatePoses(frame, [
    { frame: toLocalFrame(SHOT_TIMES.S18.startSec), values: { x: 600 } },
    { frame: toLocalFrame(SHOT_TIMES.S19.endSec), values: { x: 830 } },
    { frame: toLocalFrame(SHOT_TIMES.S20.endSec), values: { x: 830 } },
    { frame: toLocalFrame(SHOT_TIMES.S21.endSec), values: { x: 1140 } },
    { frame: toLocalFrame(SHOT_TIMES.S22.startSec + 0.7), values: { x: 1190 } },
    { frame: toLocalFrame(SHOT_TIMES.S22.endSec), values: { x: 1090 } },
    { frame: toLocalFrame(SHOT_TIMES.S23.endSec), values: { x: 985 } },
    { frame: toLocalFrame(MUD_SPLASH_SEC), values: { x: 965 } },
    { frame: toLocalFrame(SHOT_TIMES.S26.endSec), values: { x: 965 } },
    { frame: toLocalFrame(SHOT_TIMES.S28.startSec), values: { x: 848 } },
    { frame: toLocalFrame(ELBOW_SLAM_SEC), values: { x: 842 } },
    { frame: toLocalFrame(SHOT_TIMES.S31.startSec), values: { x: 965 } },
    { frame: toLocalFrame(SHOT_TIMES.S34.endSec), values: { x: 965 } },
  ]);

  let chutuX = chutuBaseX.x;
  let chutuY = chutuGroundY;
  let chutuSquashX = 1;
  let chutuSquashY = 1;
  let chutuBodyLean = 0;

  // S24 slip parabola into mud puddle
  const slipStartSec = SHOT_TIMES.S24.startSec + 0.25;
  if (globalSec >= slipStartSec && globalSec < MUD_SPLASH_SEC) {
    const tSlip = (globalSec - slipStartSec) / Math.max(0.1, MUD_SPLASH_SEC - slipStartSec);
    const arc = computeArcPosition(
      tSlip,
      { x: 985, y: chutuGroundY },
      { x: 965, y: chutuGroundY },
      64
    );
    chutuX = arc.x;
    chutuY = arc.y;
    chutuBodyLean = -18;
  }

  // S26 anticipation windup before S27 leap
  const leapWindup = computeAnticipation(frame, leapStartLocalFrame, FPS, {
    windupFrames: 9,
    windupAmount: 1,
    squashAmount: 0.18,
  });
  if (globalSec >= SHOT_TIMES.S26.startSec && globalSec < SHOT_TIMES.S27.endSec) {
    chutuSquashX = leapWindup.squashX;
    chutuSquashY = leapWindup.squashY;
  }

  // S27 parabolic leap toward goat & Macha
  if (globalSec >= SHOT_TIMES.S27.startSec && globalSec < SHOT_TIMES.S28.startSec) {
    const tLeap =
      (globalSec - SHOT_TIMES.S27.startSec) /
      Math.max(0.1, SHOT_TIMES.S28.startSec - SHOT_TIMES.S27.startSec);
    const arc = computeArcPosition(
      tLeap,
      { x: 965, y: chutuGroundY },
      { x: 848, y: chutuGroundY },
      115
    );
    chutuX = arc.x;
    chutuY = arc.y;
  }

  const kneelAntic = computeAnticipation(frame, kneelDropLocalFrame, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.15,
  });

  // Squash-and-stretch on puddle impact, elbow slam, and S32 kneel drop (with anticipation)
  if (globalSec >= MUD_SPLASH_SEC && globalSec < SHOT_TIMES.S26.startSec) {
    const sq = computeSquashStretch(frame, mudSplashLocalFrame, FPS, 0.18);
    chutuSquashX = sq.scaleX;
    chutuSquashY = sq.scaleY;
  } else if (globalSec >= ELBOW_SLAM_SEC && globalSec < SHOT_TIMES.S31.startSec) {
    const sq = computeSquashStretch(frame, elbowSlamLocalFrame, FPS, 0.16);
    chutuSquashX = sq.scaleX;
    chutuSquashY = sq.scaleY;
  } else if (globalSec >= SHOT_TIMES.S32.startSec && globalSec < KNEEL_DROP_SEC) {
    chutuSquashX = kneelAntic.squashX;
    chutuSquashY = kneelAntic.squashY;
  } else if (globalSec >= KNEEL_DROP_SEC) {
    const sq = computeSquashStretch(frame, kneelDropLocalFrame, FPS, 0.18);
    chutuSquashX = sq.scaleX;
    chutuSquashY = sq.scaleY;
  }

  const broomAntic = computeAnticipation(
    frame,
    toLocalFrame(SHOT_TIMES.S21.startSec),
    FPS,
    { windupFrames: 8, squashAmount: 0.14 }
  );
  if (globalSec >= SHOT_TIMES.S20.startSec && globalSec < SHOT_TIMES.S21.startSec + 0.3) {
    chutuSquashX = broomAntic.squashX;
    chutuSquashY = broomAntic.squashY;
  }

  const chutuFollow =
    globalSec >= KNEEL_DROP_SEC
      ? computeFollowThrough(frame, kneelDropLocalFrame, FPS, { amplitude: 9 })
      : globalSec >= ELBOW_SLAM_SEC
        ? computeFollowThrough(frame, elbowSlamLocalFrame, FPS, { amplitude: 8 })
        : globalSec >= MUD_SPLASH_SEC && globalSec < SHOT_TIMES.S26.startSec
          ? computeFollowThrough(frame, mudSplashLocalFrame, FPS, { amplitude: 9 })
          : 0;

  let chutuPose: React.ComponentProps<typeof ChutuCharacter>["pose"] = "front";
  let chutuFlip = false;
  let chutuWalkPhase = 0;
  let chutuExpression: React.ComponentProps<typeof ChutuCharacter>["expression"] = "gentle";
  let chutuGesture: React.ComponentProps<typeof ChutuCharacter>["gesture"] = "idle";
  let chutuLookX = 3;
  let chutuTears = false;
  let chutuTremble = false;
  let chutuSweat = false;
  let chutuHeadTilt = 0;

  if (globalSec < SHOT_TIMES.S20.startSec) {
    chutuPose = "sideWalk";
    chutuWalkPhase = frame * 0.24;
    chutuExpression = "gentle";
    chutuLookX = 3;
  } else if (globalSec < SHOT_TIMES.S21.startSec) {
    chutuPose = "front";
    chutuExpression = globalSec < SHOT_TIMES.S20.startSec + 1.2 ? "shocked" : "angry";
    chutuGesture = "waveOff";
    chutuLookX = 3;
    chutuBodyLean = -6;
  } else if (globalSec < SHOT_TIMES.S22.startSec + 0.7) {
    chutuPose = "sideRun";
    chutuWalkPhase = frame * 0.55;
    chutuExpression = "angry";
    chutuLookX = 3;
  } else if (globalSec < MUD_SPLASH_SEC) {
    chutuPose = "sideRun";
    chutuFlip = true;
    chutuWalkPhase = frame * 0.6;
    chutuExpression = globalSec < SHOT_TIMES.S23.startSec ? "angry" : "scared";
    chutuLookX = 3;
  } else if (globalSec < SHOT_TIMES.S26.startSec) {
    chutuPose = "kneel";
    chutuExpression = "crying";
    chutuGesture = "armsOutPanic";
    chutuLookX = -3;
    chutuSweat = true;
    chutuBodyLean = 6;
  } else if (globalSec < SHOT_TIMES.S27.startSec) {
    chutuPose = "front";
    chutuExpression = "angry";
    chutuGesture = "reachLeft";
    chutuLookX = -3;
    chutuBodyLean = -8;
  } else if (globalSec < SHOT_TIMES.S28.endSec) {
    chutuPose = "sideRun";
    chutuFlip = true;
    chutuWalkPhase = frame * 0.45;
    chutuExpression = globalSec < ELBOW_SLAM_SEC ? "angry" : "shocked";
    chutuLookX = 3;
    chutuSweat = globalSec >= ELBOW_SLAM_SEC;
  } else if (globalSec < KNEEL_DROP_SEC) {
    chutuPose = "front";
    chutuExpression = "scared";
    chutuGesture = "armsOutPanic";
    chutuLookX = -3;
    chutuSweat = true;
    chutuTremble = globalSec >= CRASH_SEC;
    chutuBodyLean = -4;
    chutuHeadTilt = 6;
  } else if (globalSec < SHOT_TIMES.S33.startSec) {
    chutuPose = "kneel";
    chutuFlip = true;
    chutuExpression = "crying";
    chutuGesture = "plead";
    chutuLookX = 3; // Under flip=true, +3 shifts pupils left toward the shards
    chutuTears = true;
    chutuBodyLean = 6;
  } else if (globalSec < SHOT_TIMES.S34.startSec) {
    chutuPose = "kneel";
    chutuFlip = true;
    chutuExpression = "crying";
    chutuGesture = "coverFace";
    chutuLookX = 3;
    chutuTears = true;
    chutuTremble = true;
    chutuHeadTilt = 8;
  } else {
    chutuPose = "kneel";
    chutuFlip = true;
    chutuExpression = "scared";
    chutuGesture = "handsOnHead";
    chutuLookX = 3;
    chutuTears = true;
    chutuTremble = true;
    chutuHeadTilt = 10;
  }

  // Slow-mo Red Salu Cloth & Shanti Kolosh fall choreography (S29..S34)
  const hasPotLeftShelf = globalSec >= SHOT_TIMES.S29.startSec;
  const hasCrashed = globalSec >= CRASH_SEC;

  const saluT =
    globalSec < SHOT_TIMES.S29.startSec
      ? 0
      : interpolate(
          globalSec,
          [SHOT_TIMES.S29.startSec, CRASH_SEC],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
  const saluPos = computeArcPosition(
    saluT,
    { x: 755, y: 455 },
    { x: 680, y: 697 },
    125
  );
  const saluRot = interpolate(saluT, [0, 1], [-8, -28]);

  const koloshFallT =
    globalSec < SHOT_TIMES.S30.startSec
      ? 0
      : interpolate(
          globalSec,
          [SHOT_TIMES.S30.startSec, CRASH_SEC],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
  const koloshPos = computeArcPosition(
    koloshFallT,
    { x: 755, y: 539 },
    { x: 790, y: 692 },
    48
  );
  const koloshRot =
    globalSec < SHOT_TIMES.S30.startSec
      ? interpolate(
          globalSec,
          [SHOT_TIMES.S29.startSec, SHOT_TIMES.S30.startSec],
          [0, 22],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : interpolate(koloshFallT, [0, 1], [22, 215]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS} shakeEvents={shakeEvents}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PotterCourtyardBackdrop timeOfDay="morning" />
          <AmbientSceneLayer
            {...SCENE_AMBIENT_MAP.Scene2_CourtyardMorning}
            mood={hasCrashed ? "sad" : globalSec >= SHOT_TIMES.S24.startSec ? "tense" : "calm"}
            scatterAtFrames={[crashLocalFrame]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Slippery Clay Mud Puddle (`কাদামাটির ডোবা`) */}
          <MudPuddle
            x={PUDDLE_POS.x}
            y={PUDDLE_POS.y}
            splashProgress={splashProgress}
          />

          {/* Unlit Clay Kiln & Straw Stack shrinking as goat chews */}
          <StrawBundleAndKiln
            x={KILN_POS.x}
            y={KILN_POS.y}
            lit={false}
            charredBase={true}
            strawAmount={strawAmount}
          />

          {/* Bamboo Macha (`মাচা`); Shanti Kolosh sits draped until S29 lift-off */}
          <BambooMacha x={MACHA_POS.x} y={MACHA_POS.y} tiltDeg={machaTiltDeg}>
            {!hasPotLeftShelf && (
              <ShantiKolosh x={0} y={0} draped={true} showShadow={false} />
            )}
          </BambooMacha>

          {/* Dropped Yard Broom on ground after puddle slip */}
          {globalSec >= MUD_SPLASH_SEC && (
            <BroomProp x={1055} y={695} scale={0.9} rot={84} />
          )}

          {/* Mutually Exclusive Shanti Kolosh Tumbling vs 20 Shattered Shards + Crumpled Salu */}
          {hasPotLeftShelf && !hasCrashed && (
            <>
              <ShantiKolosh
                x={koloshPos.x}
                y={koloshPos.y}
                rot={koloshRot}
                draped={false}
                showShadow={false}
              />
              <RedSaluCloth
                x={saluPos.x}
                y={saluPos.y}
                rot={saluRot}
                variant="flying"
              />
            </>
          )}

          {hasCrashed && (
            <>
              <BrokenPotteryShards
                x={790}
                y={696}
                variant="scattered"
              />
              <RedSaluCloth
                x={680}
                y={697}
                rot={-8}
                variant="crumpled"
              />
            </>
          )}

          {/* Mischievous Black Goat (`দুষ্টু কালো ছাগল`) */}
          <MischievousGoat
            x={goatPoseData.x}
            y={GROUND_Y}
            flip={goatFlip}
            pose={goatPose}
          />

          {/* Chutu sweeping -> chasing -> slipping in mud -> leaping -> crashing -> weeping */}
          <ChutuCharacter
            x={chutuX}
            y={chutuY}
            pose={chutuPose}
            flip={chutuFlip}
            walkPhase={chutuWalkPhase}
            barefoot={true}
            rolledLungi={true}
            broomInHand={globalSec < MUD_SPLASH_SEC}
            mudSplatter={globalSec >= MUD_SPLASH_SEC}
            expression={chutuExpression}
            gesture={chutuGesture}
            lookX={chutuLookX}
            tears={chutuTears}
            tremble={chutuTremble}
            sweatDrop={chutuSweat}
            bodyLean={chutuBodyLean}
            headTilt={chutuHeadTilt}
            squashX={chutuSquashX}
            squashY={chutuSquashY}
            followThroughLag={chutuFollow}
            mouthOpen={chutuMouth}
          />
        </svg>
      </CameraShotRig>

      {/* Cartoon SpeedLines for dash, slip, leap, and radial shatter burst */}
      <SpeedLines
        startFrame={toLocalFrame(SHOT_TIMES.S21.startSec)}
        durationFrames={5}
        direction="right"
        opacity={0.55}
      />
      <SpeedLines
        startFrame={toLocalFrame(SHOT_TIMES.S22.startSec)}
        durationFrames={5}
        direction="left"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={mudSplashLocalFrame - 4}
        durationFrames={5}
        direction="left"
        color="#fde68a"
        opacity={0.68}
      />
      <SpeedLines
        startFrame={leapStartLocalFrame}
        durationFrames={6}
        direction="left"
        opacity={0.65}
      />
      <SpeedLines
        startFrame={crashLocalFrame}
        durationFrames={6}
        direction="radial"
        color="#fef3c7"
        opacity={0.85}
      />

      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={hasCrashed ? 0.38 : 0.22} />
    </AbsoluteFill>
  );
};
