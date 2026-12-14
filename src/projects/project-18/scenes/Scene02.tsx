import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  MotijheelStairs1996Backdrop,
  PROJECT18_AMBIENT,
  PROJECT18_COORDINATES,
  Veranda1996Backdrop,
  WatchStall1996Backdrop,
  type Project18AmbientKey,
} from "../components/Backdrops";
import {
  Arun,
  Mita,
  Oyon,
  Watchmaker,
  type StoryExpression,
  type StoryGesture,
} from "../components/Cast";
import {
  OmegaWatchProp,
  PhoenixBicycle,
  TiffinCarrierProp,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Phase & segment timing anchors (scene-local seconds)
const SEG9_START = localSecOf(seg(9).startSec); // 0.70
const SEG10_START = localSecOf(seg(10).startSec); // 11.66
const SEG11_START = localSecOf(seg(11).startSec); // 24.94
const SEG12_START = localSecOf(seg(12).startSec); // 38.83
const SEG13_START = localSecOf(seg(13).startSec); // 50.88
const SEG14_START = localSecOf(seg(14).startSec); // 67.92
const SEG15_START = localSecOf(seg(15).startSec); // 74.59
const SEG16_START = localSecOf(seg(16).startSec); // 85.95
const SEG17_START = localSecOf(seg(17).startSec); // 94.51

const PHASE_2B_START = localSecOf(SHOT_TIMES["S050"].startSec); // 102.58
const PHASE_2B_FRAME = Math.round(PHASE_2B_START * FPS);
const SEG18_START = localSecOf(seg(18).startSec); // 103.13
const SEG19_START = localSecOf(seg(19).startSec); // 114.03
const SEG20_START = localSecOf(seg(20).startSec); // 123.18
const SEG21_START = localSecOf(seg(21).startSec); // 143.07
const SEG22_START = localSecOf(seg(22).startSec); // 147.82

const PHASE_2C_START = localSecOf(SHOT_TIMES["S063"].startSec); // 162.72
const PHASE_2C_FRAME = Math.round(PHASE_2C_START * FPS);
const SEG23_START = localSecOf(seg(23).startSec); // 163.22
const SEG24_START = localSecOf(seg(24).startSec); // 172.26
const SEG25_START = localSecOf(seg(25).startSec); // 184.68
const SEG26_START = localSecOf(seg(26).startSec); // 191.35
const SEG27_START = localSecOf(seg(27).startSec); // 202.17
const SEG28_START = localSecOf(seg(28).startSec); // 211.13

const COIN_CLINK_FRAME = Math.round(localSecOf(seg(12).endSec + 0.1) * FPS);
const OYON_HAPPY_HOP_FRAME = Math.round((SEG14_START + 0.4) * FPS);
const OYON_RUN_START_SEC = SEG19_START - 0.55;
const OYON_RUN_END_SEC = SEG19_START + 1.65;
const OYON_DASH_FRAME = Math.round(OYON_RUN_START_SEC * FPS);
const OYON_SIT_FRAME = Math.round(OYON_RUN_END_SEC * FPS);
const WATCH_OFF_SEC = SEG24_START + 2.4;
const WATER_GUSH_SEC = localSecOf(seg(27).endSec + 0.15);
const WATER_GUSH_FRAME = Math.round(WATER_GUSH_SEC * FPS);
const RIDE_OFF_START_SEC = localSecOf(SHOT_TIMES["S075"].startSec);

const SCENE2_SHOTS: CameraShot[] = [
  // Phase 2A: Morning Veranda (S025..S049)
  s2Shot("S025", { fromZoom: 1.02, toZoom: 1.12, focusX: 860, focusY: 485, easing: "smooth" }),
  s2Shot("S026", { fromZoom: 1.72, toZoom: 1.88, focusX: 560, focusY: 475, screenTargetX: 700, screenTargetY: 455, easing: "smooth" }),
  s2Shot("S027", { fromZoom: 1.48, toZoom: 1.62, focusX: 980, focusY: 500, easing: "smooth" }),
  s2Shot("S028", { fromZoom: 1.76, toZoom: 1.9, focusX: 1015, focusY: 440, screenTargetX: 1220, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S029", { fromZoom: 1.5, toZoom: 1.62, focusX: 910, focusY: 485, easing: "smooth" }),
  s2Shot("S030", { fromZoom: 1.82, toZoom: 1.96, focusX: 835, focusY: 490, screenTargetX: 720, screenTargetY: 460, easing: "smooth" }),
  s2Shot("S031", { fromZoom: 1.86, toZoom: 2.0, focusX: 835, focusY: 490, screenTargetX: 720, screenTargetY: 460, easing: "smooth" }),
  s2Shot("S032", { fromZoom: 1.48, toZoom: 1.6, focusX: 730, focusY: 485, easing: "smooth" }),
  s2Shot("S033", { fromZoom: 1.78, toZoom: 1.92, focusX: 610, focusY: 465, screenTargetX: 700, screenTargetY: 450, easing: "smooth" }),
  s2Shot("S034", { fromZoom: 1.8, toZoom: 1.94, focusX: 640, focusY: 435, screenTargetX: 700, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S035", { fromZoom: 1.46, toZoom: 1.58, focusX: 800, focusY: 475, easing: "smooth" }),
  s2Shot("S036", { fromZoom: 1.76, toZoom: 1.92, focusX: 985, focusY: 445, screenTargetX: 1200, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S037", { fromZoom: 1.82, toZoom: 1.98, focusX: 975, focusY: 485, screenTargetX: 1180, screenTargetY: 460, easing: "snap" }),
  s2Shot("S038", { fromZoom: 1.48, toZoom: 1.62, focusX: 910, focusY: 495, easing: "smooth" }),
  s2Shot("S039", { fromZoom: 1.55, toZoom: 1.68, focusX: 885, focusY: 515, easing: "smooth" }),
  s2Shot("S040", { fromZoom: 1.76, toZoom: 1.9, focusX: 890, focusY: 505, easing: "smooth" }),
  s2Shot("S041", { fromZoom: 1.84, toZoom: 2.0, focusX: 835, focusY: 490, screenTargetX: 720, screenTargetY: 460, easing: "snap" }),
  s2Shot("S042", { fromZoom: 1.46, toZoom: 1.58, focusX: 890, focusY: 490, easing: "smooth" }),
  s2Shot("S043", { fromZoom: 1.52, toZoom: 1.62, focusX: 1020, focusY: 495, easing: "linear" }),
  s2Shot("S044", { fromZoom: 1.44, toZoom: 1.56, focusX: 1160, focusY: 500, easing: "linear" }),
  s2Shot("S045", { fromZoom: 1.54, toZoom: 1.66, focusX: 880, focusY: 465, easing: "smooth" }),
  s2Shot("S046", { fromZoom: 1.82, toZoom: 1.98, focusX: 805, focusY: 435, screenTargetX: 700, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S047", { fromZoom: 1.48, toZoom: 1.6, focusX: 885, focusY: 460, easing: "smooth" }),
  s2Shot("S048", { fromZoom: 1.78, toZoom: 1.92, focusX: 955, focusY: 445, screenTargetX: 1220, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S049", { fromZoom: 1.42, toZoom: 1.15, focusX: 890, focusY: 480, easing: "smooth" }),

  // Phase 2B: 1:00 PM Motijheel Stairs (S050..S062)
  s2Shot("S050", { fromZoom: 1.04, toZoom: 1.14, focusX: 860, focusY: 475, easing: "smooth" }),
  s2Shot("S051", { fromZoom: 1.52, toZoom: 1.64, focusX: 770, focusY: 465, easing: "smooth" }),
  s2Shot("S052", { fromZoom: 1.8, toZoom: 1.94, focusX: 755, focusY: 435, screenTargetX: 720, screenTargetY: 455, easing: "smooth" }),
  s2Shot("S053", { fromZoom: 1.36, toZoom: 1.48, focusX: 1020, focusY: 500, easing: "linear" }),
  s2Shot("S054", { fromZoom: 1.8, toZoom: 1.94, focusX: 925, focusY: 515, screenTargetX: 1200, screenTargetY: 465, easing: "smooth" }),
  s2Shot("S055", { fromZoom: 1.5, toZoom: 1.62, focusX: 840, focusY: 485, easing: "smooth" }),
  s2Shot("S056", { fromZoom: 1.8, toZoom: 1.94, focusX: 755, focusY: 435, screenTargetX: 700, screenTargetY: 450, easing: "smooth" }),
  s2Shot("S057", { fromZoom: 1.48, toZoom: 1.6, focusX: 840, focusY: 485, easing: "smooth" }),
  s2Shot("S058", { fromZoom: 1.8, toZoom: 1.94, focusX: 925, focusY: 515, screenTargetX: 1200, screenTargetY: 465, easing: "smooth" }),
  s2Shot("S059", { fromZoom: 1.82, toZoom: 1.96, focusX: 925, focusY: 515, screenTargetX: 1200, screenTargetY: 465, easing: "smooth" }),
  s2Shot("S060", { fromZoom: 1.5, toZoom: 1.62, focusX: 840, focusY: 485, easing: "smooth" }),
  s2Shot("S061", { fromZoom: 1.82, toZoom: 1.96, focusX: 755, focusY: 435, screenTargetX: 700, screenTargetY: 450, easing: "smooth" }),
  s2Shot("S062", { fromZoom: 1.45, toZoom: 1.25, focusX: 845, focusY: 495, easing: "smooth" }),

  // Phase 2C: Motijheel Footpath Watch-Repair Stall & Tap (S063..S076)
  s2Shot("S063", { fromZoom: 1.06, toZoom: 1.16, focusX: 950, focusY: 485, easing: "smooth" }),
  s2Shot("S064", { fromZoom: 1.76, toZoom: 1.92, focusX: 1080, focusY: 445, screenTargetX: 1200, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S065", { fromZoom: 1.48, toZoom: 1.6, focusX: 945, focusY: 475, easing: "smooth" }),
  s2Shot("S066", { fromZoom: 1.84, toZoom: 2.04, focusX: 950, focusY: 525, screenTargetX: 960, screenTargetY: 495, easing: "smooth" }),
  s2Shot("S067", { fromZoom: 1.78, toZoom: 1.92, focusX: 815, focusY: 450, screenTargetX: 720, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S068", { fromZoom: 1.78, toZoom: 1.92, focusX: 1080, focusY: 445, screenTargetX: 1200, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S069", { fromZoom: 1.48, toZoom: 1.6, focusX: 945, focusY: 475, easing: "smooth" }),
  s2Shot("S070", { fromZoom: 1.84, toZoom: 1.98, focusX: 815, focusY: 450, screenTargetX: 720, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S071", { fromZoom: 1.5, toZoom: 1.64, focusX: 945, focusY: 475, easing: "smooth" }),
  s2Shot("S072", { fromZoom: 1.78, toZoom: 1.94, focusX: 1080, focusY: 445, screenTargetX: 1200, screenTargetY: 445, easing: "smooth" }),
  s2Shot("S073", { fromZoom: 1.52, toZoom: 1.65, focusX: 945, focusY: 485, easing: "smooth" }),
  s2Shot("S074", { fromZoom: 1.58, toZoom: 1.76, focusX: 1515, focusY: 525, screenTargetX: 960, screenTargetY: 485, easing: "smooth" }),
  s2Shot("S075", { fromZoom: 1.42, toZoom: 1.24, focusX: 1410, focusY: 505, easing: "linear" }),
  s2Shot("S076", { fromZoom: 1.18, toZoom: 1.04, focusX: 1380, focusY: 495, easing: "smooth" }),
];

const AmbientWithZoom: React.FC<{
  configKey: Project18AmbientKey;
  scatterAtFrames: number[];
}> = ({ configKey, scatterAtFrames }) => {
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

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;

  const mitaMouth = getCharacterMouth("mita", globalSec);
  const arunMouth = getCharacterMouth("arun", globalSec);
  const oyonMouth = getCharacterMouth("oyan_small", globalSec);
  const watchmakerMouth = getCharacterMouth("watchmaker", globalSec);

  const phase: "2A" | "2B" | "2C" =
    localSec < PHASE_2B_START ? "2A" : localSec < PHASE_2C_START ? "2B" : "2C";

  // -------------------------------------------------------------------------
  // PHASE 2A: Morning Veranda Choreography (Segs 9..17)
  // -------------------------------------------------------------------------
  const mitaStanding = localSec >= SEG11_START + 9.0;
  const mitaWalksForward = localSec >= SEG15_START + 1.5 && localSec < SEG15_START + 4.8;
  const mitaX = !mitaStanding
    ? PROJECT18_COORDINATES.verandaPirhiX
    : localSec < SEG15_START + 1.5
      ? 640
      : interpolate(localSec, [SEG15_START + 1.5, SEG15_START + 4.8], [640, 800], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const mitaWalkPhase = mitaWalksForward ? (localSec - (SEG15_START + 1.5)) * 7.5 : 0;
  const mitaGesture: StoryGesture = mitaWalksForward
    ? "holdTiffin"
    : localSec < SEG10_START
      ? "holdTiffin"
      : localSec < SEG12_START
        ? "handOnHeart"
        : localSec < SEG15_START + 1.5
          ? "plead"
          : localSec < SEG17_START + 1.2
            ? "holdTiffin"
            : "handOnHeart";
  const mitaExpression: StoryExpression =
    localSec < SEG11_START
      ? "warmSmile"
      : localSec < SEG13_START + 3.0
        ? "sad"
        : localSec < SEG16_START
          ? "calm"
          : "sad";

  const arunKneeling2A = localSec >= SEG13_START + 7.5 && localSec < SEG14_START + 2.0;
  const arunX2A =
    localSec < SEG12_START
      ? 1015
      : localSec < SEG13_START + 7.5
        ? 985
        : arunKneeling2A
          ? 945
          : 955;
  const arunFacing2A: "left" | "right" = localSec < SEG10_START ? "right" : "left";
  const arunGesture2A: StoryGesture =
    localSec < SEG10_START
      ? "wipeBell"
      : localSec < SEG11_START
        ? "comfortReach"
        : localSec < COIN_CLINK_FRAME / FPS - 0.3
          ? "idle"
          : localSec < SEG13_START + 7.5
            ? "holdCoins"
            : arunKneeling2A
              ? "reachLeft"
              : localSec < SEG15_START + 6.5
                ? "comfortReach"
                : localSec < SEG17_START + 1.2
                  ? "holdGlass"
                  : "holdTiffin";
  const arunExpression2A: StoryExpression =
    localSec >= SEG11_START && localSec < SEG13_START ? "calm" : "warmSmile";

  const oyonWalkToTap = localSec >= SEG15_START + 2.2 && localSec < SEG15_START + 5.2;
  const oyonAtTap = localSec >= SEG15_START + 5.2 && localSec < SEG15_START + 8.0;
  const oyonExitRight = localSec >= SEG15_START + 8.0;
  const oyonX2A =
    localSec < SEG15_START + 2.2
      ? 835
      : oyonWalkToTap
        ? interpolate(localSec, [SEG15_START + 2.2, SEG15_START + 5.2], [835, 1410], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : oyonAtTap
          ? 1410
          : interpolate(localSec, [SEG15_START + 8.0, SEG15_START + 10.6], [1410, 1740], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
  const oyonVisible2A = oyonX2A < 1710;
  const oyonY2A =
    localSec < SEG15_START + 2.2
      ? PROJECT18_COORDINATES.verandaFloorY
      : interpolate(localSec, [SEG15_START + 2.2, SEG15_START + 3.2], [672, 695], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const oyonHopSquash =
    frame >= OYON_HAPPY_HOP_FRAME && frame < OYON_HAPPY_HOP_FRAME + 14
      ? computeSquashStretch(frame, OYON_HAPPY_HOP_FRAME, FPS, 0.14)
      : { scaleX: 1, scaleY: 1 };
  const oyonHopY =
    frame >= OYON_HAPPY_HOP_FRAME && frame < OYON_HAPPY_HOP_FRAME + 10
      ? -Math.sin(((frame - OYON_HAPPY_HOP_FRAME) / 10) * Math.PI) * 22
      : 0;

  const coinSquash =
    frame >= COIN_CLINK_FRAME && frame < COIN_CLINK_FRAME + 12
      ? computeSquashStretch(frame, COIN_CLINK_FRAME, FPS, 0.08)
      : { scaleX: 1, scaleY: 1 };

  // -------------------------------------------------------------------------
  // PHASE 2B: 1:00 PM Motijheel Stairs (Segs 18..22)
  // -------------------------------------------------------------------------
  const oyonRunningIn = localSec >= OYON_RUN_START_SEC && localSec < OYON_RUN_END_SEC;
  const oyonSeatedOnStep = localSec >= OYON_RUN_END_SEC;
  const oyonVisible2B = localSec >= OYON_RUN_START_SEC;
  const oyonX2B = oyonRunningIn
    ? interpolate(localSec, [OYON_RUN_START_SEC, OYON_RUN_END_SEC], [1480, 925], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 925;
  const oyonY2B = oyonRunningIn
    ? interpolate(localSec, [OYON_RUN_START_SEC, OYON_RUN_END_SEC], [695, 677], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 677;
  const oyonSitSquash =
    frame >= OYON_SIT_FRAME && frame < OYON_SIT_FRAME + 14
      ? computeSquashStretch(frame, OYON_SIT_FRAME, FPS, 0.12)
      : { scaleX: 1, scaleY: 1 };
  const oyonFollow2B = computeFollowThrough(frame, OYON_SIT_FRAME, FPS, {
    amplitude: 9,
  });

  const oyonHasParatha = localSec >= SEG20_START + 8.0;
  const arunGesture2B: StoryGesture =
    localSec < SEG20_START + 6.5
      ? "holdParatha"
      : localSec < SEG21_START
        ? "comfortReach"
        : localSec < SEG22_START + 4.5
          ? "point"
          : "idle";
  const arunExpression2B: StoryExpression =
    localSec < SEG19_START
      ? "tired"
      : localSec < SEG22_START + 4.0
        ? "warmSmile"
        : "sad";

  // -------------------------------------------------------------------------
  // PHASE 2C: Watch Stall & Municipal Tap (Segs 23..28)
  // -------------------------------------------------------------------------
  const watchRemoved = localSec >= WATCH_OFF_SEC;
  const watchInBox = localSec >= SEG27_START + 1.2;
  const watchmakerGivesCash =
    localSec >= SEG27_START - 0.5 && localSec < SEG27_START + 3.2;
  const arunGetsCash =
    localSec >= SEG27_START + 3.2 && localSec < SEG28_START - 0.4;

  const isTapBeat = localSec >= SEG28_START - 0.4 && localSec < RIDE_OFF_START_SEC;
  const isRidingOff = localSec >= RIDE_OFF_START_SEC;
  const cycleX2C = isRidingOff
    ? interpolate(
        localSec,
        [RIDE_OFF_START_SEC, localSecOf(SCENE_TIMES.s2End)],
        [1335, 1630],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1335;
  const arunX2C = !isTapBeat && !isRidingOff
    ? 815
    : isTapBeat
      ? 1505
      : cycleX2C - 42;
  const arunY2C = isRidingOff ? 642 : 695;
  const rideSpin2C = isRidingOff
    ? (localSec - RIDE_OFF_START_SEC) * 240
    : 0;
  const tapWaterActive =
    localSec >= WATER_GUSH_SEC - 0.2 && localSec < RIDE_OFF_START_SEC;

  const arunGesture2C: StoryGesture = isRidingOff
    ? "holdHandlebars"
    : isTapBeat
      ? "holdKhata"
      : arunGetsCash
        ? "holdCoins"
        : localSec >= SEG26_START && localSec < SEG27_START
          ? "handOnHeart"
          : localSec >= SEG24_START && localSec < WATCH_OFF_SEC
            ? "comfortReach"
            : localSec >= WATCH_OFF_SEC && localSec < SEG25_START
              ? "plead"
              : "idle";

  const arunExpression2C: StoryExpression = isRidingOff
    ? "warmSmile"
    : isTapBeat
      ? "tired"
      : arunGetsCash
        ? "relieved"
        : localSec >= SEG24_START && localSec < SEG26_START
          ? "ashamed"
          : localSec >= SEG26_START
            ? "calm"
            : "sad";

  const watchmakerGesture: StoryGesture = watchmakerGivesCash
    ? "holdCoins"
    : localSec >= SEG24_START && localSec < SEG25_START
      ? "comfortReach"
      : "idle";
  const watchmakerExpression: StoryExpression =
    localSec >= SEG25_START && localSec < SEG27_START
      ? "sad"
      : localSec >= SEG27_START
        ? "warmSmile"
        : "calm";

  return (
    <AbsoluteFill style={{ backgroundColor: "#fef3c7" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <defs>
            {/* Keeps seated Watchmaker cleanly behind the wooden booth counter */}
            <clipPath id="p18-s2-watchbooth-clip">
              <rect x={685} y={240} width={550} height={316} />
            </clipPath>
          </defs>

          {/* =============================================================== */}
          {/* PHASE 2A: 1996 MORNING VERANDA (Segs 9..17, S025..S049)         */}
          {/* =============================================================== */}
          {phase === "2A" && (
            <g>
              <Veranda1996Backdrop
                timeOfDay="morning"
                showStove={true}
                showWaterTap={true}
              />

              <AmbientWithZoom
                configKey="verandaMorning"
                scatterAtFrames={[COIN_CLINK_FRAME]}
              />

              {/* Beloved Phoenix Bicycle parked in courtyard (bell removed into Arun's hand while wiping) */}
              <PhoenixBicycle
                x={1145}
                y={695}
                scale={1.06}
                facing="left"
                condition="polished"
                missingBell={localSec < SEG10_START}
                showChildCrossbarSeat={true}
              />

              {/* Mita (1996) on pirhi packing tiffin, then standing to urge Arun */}
              <Mita
                x={mitaX}
                y={PROJECT18_COORDINATES.verandaFloorY}
                scale={1}
                facing="right"
                pose={
                  !mitaStanding
                    ? "seated"
                    : mitaWalksForward
                      ? "sideWalk"
                      : "threeQuarter"
                }
                seatHeight={30}
                walkPhase={mitaWalkPhase}
                ageVariant="1996"
                gesture={mitaGesture}
                expression={mitaExpression}
                mouthOpen={mitaMouth}
                tears={localSec >= SEG16_START}
                sweatDrop={localSec >= SEG12_START && localSec < SEG14_START}
                bodyLean={mitaStanding ? 5 : 4}
                headTilt={mitaExpression === "sad" ? 6 : -2}
                lookX={3}
                rimLightColor="#fef08a"
                rimLightOpacity={0.3}
              />

              {/* Oyon (10yo) worried about khata, perking up, washing at tap, then exiting cleanly before S046 */}
              {oyonVisible2A && (
                <Oyon
                  x={oyonX2A}
                  y={oyonY2A + oyonHopY}
                  scale={1}
                  facing="right"
                  pose={oyonWalkToTap ? "sideRun" : oyonExitRight ? "sideWalk" : "threeQuarter"}
                  walkPhase={
                    oyonWalkToTap
                      ? (localSec - (SEG15_START + 2.2)) * 11
                      : oyonExitRight
                        ? (localSec - (SEG15_START + 8.0)) * 9
                        : 0
                  }
                  ageVariant="10"
                  outfit="schoolUniform"
                  showSchoolBag={true}
                  gesture={
                    localSec >= SEG11_START && localSec < SEG14_START
                      ? "plead"
                      : localSec >= SEG14_START && localSec < SEG15_START
                        ? "comfortReach"
                        : "idle"
                  }
                  expression={
                    localSec >= SEG14_START
                      ? "joyfulLaugh"
                      : localSec >= SEG11_START
                        ? "sad"
                        : "calm"
                  }
                  mouthOpen={oyonMouth}
                  bodyLean={4}
                  headTilt={localSec >= SEG11_START && localSec < SEG14_START ? 7 : -2}
                  lookX={3}
                  squashX={oyonHopSquash.scaleX}
                  squashY={oyonHopSquash.scaleY}
                />
              )}

              {/* Animated water splash when Oyon washes face at tap */}
              {oyonAtTap && (
                <g transform="translate(1448, 622)">
                  <line
                    x1={0}
                    y1={0}
                    x2={0}
                    y2={68}
                    stroke="#7dd3fc"
                    strokeWidth={4 + Math.sin(frame * 0.9) * 1.4}
                    strokeLinecap="round"
                    opacity={0.78}
                  />
                </g>
              )}

              {/* Arun (1996) wiping cycle -> pocket coins -> kneeling with Oyon -> glass/tiffin */}
              <Arun
                x={arunX2A}
                y={695}
                scale={1.03}
                facing={arunFacing2A}
                pose={arunKneeling2A ? "kneel" : "threeQuarter"}
                ageVariant="1996"
                outfit="shirtLungi"
                showGamcha={true}
                showOmegaWatch={true}
                gesture={arunGesture2A}
                expression={arunExpression2A}
                mouthOpen={arunMouth}
                bodyLean={arunKneeling2A ? 8 : localSec < SEG10_START ? 9 : 4}
                headTilt={arunKneeling2A ? 5 : -2}
                lookX={arunFacing2A === "right" ? 3 : -3}
                squashX={coinSquash.scaleX}
                squashY={coinSquash.scaleY}
                rimLightColor="#fde68a"
                rimLightOpacity={0.32}
              />
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 2B: 1:00 PM MOTIJHEEL STAIRS (Segs 18..22, S050..S062)    */}
          {/* =============================================================== */}
          {phase === "2B" && (
            <g>
              <MotijheelStairs1996Backdrop timeOfDay="noon" />

              <AmbientWithZoom
                configKey="motijheelDay"
                scatterAtFrames={[OYON_DASH_FRAME]}
              />

              {/* Steel tiffin carrier resting on concrete step y=635 beside Arun */}
              <TiffinCarrierProp x={846} y={634} scale={1.05} />

              {/* Arun seated on concrete step (y=637, seatHeight=42 -> feet on y=635 step, hip on y=595 step) */}
              <Arun
                x={755}
                y={637}
                scale={1.04}
                facing="right"
                pose="seated"
                seatHeight={42}
                ageVariant="1996"
                outfit="shirtTrousers"
                showGamcha={false}
                showOmegaWatch={true}
                gesture={arunGesture2B}
                expression={arunExpression2B}
                mouthOpen={arunMouth}
                bodyLean={localSec < SEG19_START ? 8 : 5}
                headTilt={localSec < SEG19_START || localSec >= SEG22_START + 4.5 ? 8 : -2}
                lookX={3}
                rimLightColor="#fef08a"
                rimLightOpacity={0.34}
              />

              {/* Oyon runs up from school, then sits on lower step (y=677, seatHeight=62 -> hip on y=635, feet on y=675) */}
              {oyonVisible2B && (
                <Oyon
                  x={oyonX2B}
                  y={oyonY2B}
                  scale={1}
                  facing="left"
                  pose={
                    oyonRunningIn
                      ? "sideRun"
                      : oyonSeatedOnStep
                        ? "seated"
                        : "threeQuarter"
                  }
                  seatHeight={62}
                  walkPhase={oyonRunningIn ? (localSec - OYON_RUN_START_SEC) * 13 : 0}
                  ageVariant="10"
                  outfit="schoolUniform"
                  showSchoolBag={true}
                  gesture={
                    oyonHasParatha
                      ? "holdParatha"
                      : oyonRunningIn
                        ? "idle"
                        : "comfortReach"
                  }
                  expression={oyonHasParatha ? "joyfulLaugh" : "warmSmile"}
                  mouthOpen={oyonMouth}
                  bodyLean={oyonRunningIn ? 10 : 4}
                  headTilt={-3}
                  lookX={-3}
                  squashX={oyonSitSquash.scaleX}
                  squashY={oyonSitSquash.scaleY}
                  followThroughLag={oyonFollow2B}
                />
              )}
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 2C: WATCH-REPAIR STALL & TAP (Segs 23..28, S063..S076)    */}
          {/* =============================================================== */}
          {phase === "2C" && (
            <g>
              <WatchStall1996Backdrop showWaterTap={true} showCounterWatch={false} />

              <AmbientWithZoom
                configKey="motijheelDay"
                scatterAtFrames={[WATER_GUSH_FRAME]}
              />

              {/* Watchmaker seated behind glass display workbench */}
              <g clipPath="url(#p18-s2-watchbooth-clip)">
                <Watchmaker
                  x={1080}
                  y={695}
                  scale={1.04}
                  facing="left"
                  pose="seated"
                  seatHeight={96}
                  gesture={watchmakerGesture}
                  expression={watchmakerExpression}
                  mouthOpen={watchmakerMouth}
                  bodyLean={5}
                  headTilt={-3}
                  lookX={-3}
                />
              </g>

              {/* Omega Watch placed on glass display counter once Arun removes it */}
              {watchRemoved && (
                <OmegaWatchProp
                  x={950}
                  y={534}
                  scale={0.62}
                  openBox={watchInBox}
                />
              )}

              {/* Phoenix Bicycle parked near tap, then ridden off by Arun */}
              <PhoenixBicycle
                x={cycleX2C}
                y={695}
                scale={1.06}
                facing="right"
                condition="polished"
                hasCarrierBag={isTapBeat || isRidingOff}
                wheelSpinDeg={rideSpin2C}
                showChildCrossbarSeat={true}
              />

              {/* Animated drinking water gush at municipal tap (S074) */}
              {tapWaterActive && (
                <g transform="translate(1544, 625)">
                  <line
                    x1={0}
                    y1={0}
                    x2={0}
                    y2={66}
                    stroke="#7dd3fc"
                    strokeWidth={5 + Math.sin(frame * 1.1) * 1.6}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                  <ellipse
                    cx={0}
                    cy={68}
                    rx={16 + (frame % 8) * 1.8}
                    ry={4}
                    fill="none"
                    stroke="#bae6fd"
                    strokeWidth={2}
                    opacity={0.7}
                  />
                </g>
              )}

              {/* Arun: closer to counter (x=815) facing Watchmaker -> tap -> mounts bicycle at pedal height */}
              <Arun
                x={arunX2C}
                y={arunY2C}
                scale={isRidingOff ? 1 : 1.04}
                facing="right"
                pose={isRidingOff ? "seated" : "threeQuarter"}
                seatHeight={118}
                ageVariant="1996"
                outfit="shirtTrousers"
                showGamcha={false}
                showOmegaWatch={!watchRemoved}
                gesture={arunGesture2C}
                expression={arunExpression2C}
                mouthOpen={arunMouth}
                bodyLean={isRidingOff ? 7 : isTapBeat ? 8 : 5}
                headTilt={localSec >= SEG24_START && localSec < SEG26_START ? 7 : -2}
                lookX={3}
                rimLightColor="#fde68a"
                rimLightOpacity={0.34}
                showShadow={!isRidingOff}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Speed lines when Oyon sprints into Motijheel stairs */}
      {phase === "2B" && (
        <SpeedLines
          startFrame={OYON_DASH_FRAME}
          durationFrames={8}
          direction="left"
          color="#fef08a"
          opacity={0.48}
        />
      )}

      {/* Warm 1996 sunlit dust motes & vignette */}
      <DustMotes count={18} color="#fef3c7" />
      <DramaticSpotlight
        xPct={phase === "2B" ? 80 : 72}
        yPct={24}
        color="rgba(254, 240, 138, 0.16)"
        darkness={0.18}
      />
      <CinematicVignette strength={phase === "2C" ? 0.28 : 0.22} />

      {/* Clean dip curtains bridging location jumps (no cross-fade bleed) */}
      {[PHASE_2B_FRAME, PHASE_2C_FRAME].map((cutFrame) => {
        const rel = frame - cutFrame;
        if (rel < -6 || rel > 6) return null;
        const opacity = interpolate(rel, [-6, 0, 6], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <AbsoluteFill
            key={cutFrame}
            style={{
              backgroundColor: "#020617",
              opacity,
              pointerEvents: "none",
              zIndex: 45,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
