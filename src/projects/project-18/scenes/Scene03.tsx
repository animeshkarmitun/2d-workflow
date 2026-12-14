import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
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
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  LandlineHallway1996Backdrop,
  PROJECT18_AMBIENT,
  PROJECT18_COORDINATES,
  RooftopNight1996Backdrop,
  SchoolGate1998Backdrop,
  Veranda1996Backdrop,
  type Project18AmbientKey,
} from "../components/Backdrops";
import {
  Arun,
  Mita,
  Nandini,
  Oyon,
  Rahat,
  type StoryExpression,
  type StoryGesture,
} from "../components/Cast";
import {
  BrassBicycleBell,
  PhoenixBicycle,
  SilverPajeroProp,
} from "../components/Props";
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
  Number((globalSec - SCENE_TIMES.s3Start).toFixed(3));

const localFrameOf = (globalSec: number): number =>
  Math.round(localSecOf(globalSec) * FPS);

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Phase boundary anchors aligned strictly to SHOT_TIMES
const HALLWAY_START_SEC = localSecOf(SHOT_TIMES.S083.startSec);
const MONSOON_START_SEC = localSecOf(SHOT_TIMES.S096.startSec);
const VERANDA_START_SEC = localSecOf(SHOT_TIMES.S106.startSec);
const BELL_CLOSEUP_START_SEC = localSecOf(SHOT_TIMES.S116.startSec);

const HALLWAY_START_FRAME = Math.round(HALLWAY_START_SEC * FPS);
const MONSOON_START_FRAME = Math.round(MONSOON_START_SEC * FPS);
const VERANDA_START_FRAME = Math.round(VERANDA_START_SEC * FPS);
const BELL_CLOSEUP_START_FRAME = Math.round(BELL_CLOSEUP_START_SEC * FPS);

// Dialogue & SFX timing anchors (scene-local seconds / frames)
const SEG29_START = localSecOf(seg(29).startSec);
const SEG30_START = localSecOf(seg(30).startSec);
const SEG32_START = localSecOf(seg(32).startSec);
const SEG33_START = localSecOf(seg(33).startSec);
const SEG34_START = localSecOf(seg(34).startSec);
const SEG35_START = localSecOf(seg(35).startSec);

const SEG37_START = localSecOf(seg(37).startSec);
const SEG38_START = localSecOf(seg(38).startSec);
const SEG39_START = localSecOf(seg(39).startSec);
const SEG40_START = localSecOf(seg(40).startSec);
const SEG41_START = localSecOf(seg(41).startSec);

const SEG43_START = localSecOf(seg(43).startSec);
const SEG44_START = localSecOf(seg(44).startSec);
const SEG45_START = localSecOf(seg(45).startSec);

const PAJERO_BRAKE_FRAME = localFrameOf(seg(36).endSec + 0.25);
const BELL_KRING_FRAME = localFrameOf(seg(38).endSec + 0.05);
const BAG_SLAM_FRAME = VERANDA_START_FRAME + 7;
const BAG_THROW_START_FRAME = VERANDA_START_FRAME + 1;
const LIGHTNING_1_FRAME = MONSOON_START_FRAME + 14;
const LIGHTNING_2_FRAME = VERANDA_START_FRAME + 42;

const SCENE3_SHOTS: CameraShot[] = [
  // Phase 3A-i: 1996 Rooftop Load-Shedding (S077-S082)
  s3Shot("S077", {
    fromZoom: 1.02,
    toZoom: 1.12,
    focusX: 920,
    focusY: 485,
    easing: "smooth",
    shakeEvents: [{ startFrame: 2, durationFrames: 8, intensity: 5 }],
  }),
  s3Shot("S078", {
    fromZoom: 1.56,
    toZoom: 1.7,
    focusX: 720,
    focusY: 505,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S079", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 1175,
    focusY: 505,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S080", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 1020,
    focusY: 515,
    easing: "smooth",
  }),
  s3Shot("S081", {
    fromZoom: 1.85,
    toZoom: 1.98,
    focusX: 1175,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S082", {
    fromZoom: 1.38,
    toZoom: 1.24,
    focusX: 1120,
    focusY: 500,
    easing: "linear",
  }),

  // Phase 3A-ii: Downstairs Rotary Phone Ringing & Hallway Call (S083-S095)
  s3Shot("S083", {
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: 1120,
    focusY: 510,
    screenTargetX: 1180,
    easing: "snap",
    handheldIntensity: 0.35,
    shakeEvents: [{ startFrame: HALLWAY_START_FRAME + 2, durationFrames: 14, intensity: 4 }],
  }),
  s3Shot("S084", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 880,
    focusY: 475,
    easing: "linear",
  }),
  s3Shot("S085", {
    fromZoom: 1.85,
    toZoom: 1.98,
    focusX: 955,
    focusY: 445,
    screenTargetX: 1140,
    easing: "smooth",
  }),
  s3Shot("S086", {
    fromZoom: 1.5,
    toZoom: 1.64,
    focusX: 860,
    focusY: 465,
    easing: "smooth",
  }),
  s3Shot("S087", {
    fromZoom: 1.82,
    toZoom: 1.95,
    focusX: 735,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S088", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 850,
    focusY: 465,
    easing: "smooth",
  }),
  s3Shot("S089", {
    fromZoom: 1.86,
    toZoom: 2.0,
    focusX: 955,
    focusY: 440,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s3Shot("S090", {
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 780,
    focusY: 470,
    easing: "smooth",
  }),
  s3Shot("S091", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 955,
    focusY: 440,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S092", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 735,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S093", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 850,
    focusY: 465,
    easing: "smooth",
  }),
  s3Shot("S094", {
    fromZoom: 1.38,
    toZoom: 1.24,
    focusX: 880,
    focusY: 470,
    easing: "smooth",
  }),
  s3Shot("S095", {
    fromZoom: 1.2,
    toZoom: 1.06,
    focusX: 920,
    focusY: 475,
    easing: "smooth",
  }),

  // Phase 3B: 1998 Monsoon School Gate & Silver Pajero (S096-S105)
  s3Shot("S096", {
    fromZoom: 1.04,
    toZoom: 1.15,
    focusX: 960,
    focusY: 495,
    easing: "smooth",
    handheldIntensity: 0.3,
    shakeEvents: [{ startFrame: PAJERO_BRAKE_FRAME, durationFrames: 10, intensity: 7 }],
  }),
  s3Shot("S097", {
    fromZoom: 1.88,
    toZoom: 2.04,
    focusX: 1205,
    focusY: 525,
    screenTargetX: 1220,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: -1.0,
  }),
  s3Shot("S098", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 970,
    focusY: 515,
    easing: "smooth",
  }),
  s3Shot("S099", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 710,
    focusY: 505,
    screenTargetX: 700,
    easing: "snap",
    handheldIntensity: 0.35,
  }),
  s3Shot("S100", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 940,
    focusY: 515,
    easing: "smooth",
  }),
  s3Shot("S101", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 1205,
    focusY: 525,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S102", {
    fromZoom: 1.26,
    toZoom: 1.44,
    focusX: 780,
    focusY: 510,
    easing: "linear",
  }),
  s3Shot("S103", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 830,
    focusY: 485,
    easing: "smooth",
  }),
  s3Shot("S104", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 920,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S105", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 720,
    focusY: 505,
    screenTargetX: 700,
    easing: "smooth",
  }),

  // Phase 3C: Veranda Confrontation & Wet Bell (S106-S116)
  s3Shot("S106", {
    fromZoom: 1.42,
    toZoom: 1.62,
    focusX: 740,
    focusY: 495,
    easing: "snap",
    fromRollDeg: 2.4,
    toRollDeg: 0,
    handheldIntensity: 0.48,
    shakeEvents: [{ startFrame: BAG_SLAM_FRAME, durationFrames: 12, intensity: 11 }],
  }),
  s3Shot("S107", {
    fromZoom: 1.88,
    toZoom: 2.04,
    focusX: 690,
    focusY: 485,
    screenTargetX: 700,
    easing: "snap",
    handheldIntensity: 0.4,
  }),
  s3Shot("S108", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 960,
    focusY: 440,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S109", {
    fromZoom: 1.86,
    toZoom: 2.0,
    focusX: 525,
    focusY: 440,
    screenTargetX: 700,
    easing: "snap",
  }),
  s3Shot("S110", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 650,
    focusY: 465,
    easing: "smooth",
  }),
  s3Shot("S111", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 760,
    focusY: 465,
    easing: "smooth",
  }),
  s3Shot("S112", {
    fromZoom: 1.54,
    toZoom: 1.66,
    focusX: 785,
    focusY: 475,
    easing: "smooth",
  }),
  s3Shot("S113", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 830,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S114", {
    fromZoom: 1.18,
    toZoom: 1.32,
    focusX: 860,
    focusY: 485,
    easing: "linear",
  }),
  s3Shot("S115", {
    fromZoom: 1.64,
    toZoom: 1.82,
    focusX: 1085,
    focusY: 475,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s3Shot("S116", {
    fromZoom: 1.0,
    toZoom: 1.16,
    focusX: 960,
    focusY: 460,
    easing: "smooth",
  }),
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

/**
 * Cel-shaded school backpack dropped onto veranda floor in Phase 3C.
 */
const SlammedSchoolBagProp: React.FC<{ x: number; y: number; rotDeg?: number }> = ({
  x,
  y,
  rotDeg = 0,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotDeg})`}>
    <ellipse cx={0} cy={4} rx={36} ry={8} fill="rgba(2, 6, 23, 0.34)" />
    <rect
      x={-28}
      y={-32}
      width={56}
      height={34}
      rx={9}
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    <rect
      x={-18}
      y={-22}
      width={36}
      height={16}
      rx={4}
      fill="#fbbf24"
      stroke={OUTLINE}
      strokeWidth={2.2}
    />
    <path
      d="M -22 -28 Q -32 -36 -18 -38 M 22 -28 Q 32 -36 18 -38"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={3}
      strokeLinecap="round"
    />
  </g>
);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const totalFrames = SCENE_FRAMES.s3End - SCENE_FRAMES.s3Start;

  // Mouth activities synced to global voice segments
  const nandiniMouth = getCharacterMouth("nandini", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const arunMouth = getCharacterMouth("arun", globalSec);
  const oyonMouth = getCharacterMouth("oyan_small", globalSec);
  const rahatMouth = getCharacterMouth("rahat", globalSec);

  // Mutually exclusive sub-phase flags (zero cross-fade bleed)
  const isRooftop = localSec < HALLWAY_START_SEC;
  const isHallway =
    localSec >= HALLWAY_START_SEC && localSec < MONSOON_START_SEC;
  const isMonsoon =
    localSec >= MONSOON_START_SEC && localSec < VERANDA_START_SEC;
  const isVeranda =
    localSec >= VERANDA_START_SEC && localSec < BELL_CLOSEUP_START_SEC;
  const isBellCloseup = localSec >= BELL_CLOSEUP_START_SEC;

  // -------------------------------------------------------------------------
  // Phase 3A-i: Rooftop Load-Shedding acting
  // -------------------------------------------------------------------------
  const oyonRooftopRising = localSec >= SEG30_START + 5.2;
  const oyonRooftopX = oyonRooftopRising
    ? interpolate(localSec, [SEG30_START + 5.2, HALLWAY_START_SEC], [835, 1520], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 835;
  const oyonRooftopWalkPhase = oyonRooftopRising
    ? (localSec - (SEG30_START + 5.2)) * 8.8
    : 0;

  // -------------------------------------------------------------------------
  // Phase 3A-ii: Landline Hallway acting
  // -------------------------------------------------------------------------
  const phonePickedUp = localSec >= SEG32_START + 1.4;
  const mitaHallwayRunning =
    localSec >= HALLWAY_START_SEC + 1.6 && localSec < SEG32_START + 1.4;
  const mitaHallwayX = mitaHallwayRunning
    ? interpolate(
        localSec,
        [HALLWAY_START_SEC + 1.6, SEG32_START + 1.4],
        [460, 955],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : localSec < HALLWAY_START_SEC + 1.6
      ? 460
      : 955;
  const mitaHallwayWalk = mitaHallwayRunning
    ? (localSec - (HALLWAY_START_SEC + 1.6)) * 9.5
    : 0;

  const arunHallwayEntering =
    localSec >= SEG32_START + 2.0 && localSec < SEG33_START + 0.8;
  const arunHallwayX =
    localSec < SEG32_START + 2.0
      ? 420
      : arunHallwayEntering
        ? interpolate(localSec, [SEG32_START + 2.0, SEG33_START + 0.8], [420, 735], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 735;
  const arunHallwayWalk = arunHallwayEntering
    ? (localSec - (SEG32_START + 2.0)) * 7.5
    : 0;

  const oyonHallwayEntering =
    localSec >= SEG32_START + 2.4 && localSec < SEG33_START + 1.8;
  const oyonHallwayX =
    localSec < SEG32_START + 2.4
      ? 380
      : oyonHallwayEntering
        ? interpolate(localSec, [SEG32_START + 2.4, SEG33_START + 1.8], [380, 575], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 575;
  const oyonHallwayWalk = oyonHallwayEntering
    ? (localSec - (SEG32_START + 2.4)) * 8.2
    : 0;
  const oyonHallwayGesture: StoryGesture = oyonHallwayEntering
    ? "idle"
    : localSec < SEG34_START + 4.5
      ? "comfortReach"
      : localSec < SEG35_START + 2.2
        ? "handOnHeart"
        : "idle";
  const oyonHallwayExpr: StoryExpression =
    localSec >= SEG34_START + 8.0 && localSec < SEG35_START + 0.8
      ? "shocked"
      : localSec >= SEG35_START + 0.8 && localSec < SEG35_START + 3.6
        ? "sad"
        : "warmSmile";
  const oyonHallwayHeadTilt =
    localSec >= SEG34_START + 8.0 && localSec < SEG35_START + 3.6
      ? 4
      : -6;
  const oyonHallwayLean = oyonHallwayEntering
    ? 6
    : localSec < SEG34_START + 8.0
      ? 8
      : 3;

  // -------------------------------------------------------------------------
  // Phase 3B: 1998 Monsoon School Gate acting
  // -------------------------------------------------------------------------
  const pajeroEnterX = interpolate(
    localSec,
    [MONSOON_START_SEC, MONSOON_START_SEC + 1.8],
    [1680, PROJECT18_COORDINATES.schoolPajeroX],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const pajeroLeaving = localSec >= SEG39_START + 2.2;
  const pajeroX = pajeroLeaving
    ? interpolate(
        localSec,
        [SEG39_START + 2.2, SEG40_START + 0.5],
        [PROJECT18_COORDINATES.schoolPajeroX, 2180],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : pajeroEnterX;
  const pajeroWindowOpen = interpolate(
    localSec,
    [MONSOON_START_SEC + 1.2, MONSOON_START_SEC + 2.2],
    [0.12, 0.94],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Arun arriving on Phoenix bicycle in Seg 39-40, then stepping close (`855` vs `720`) for contact
  const arunRidingIn = localSec >= SEG39_START + 0.6 && localSec < SEG40_START + 0.8;
  const arunSteppingToOyon =
    localSec >= SEG40_START + 0.8 && localSec < SEG40_START + 3.0;
  const arunBicyclePresent = localSec >= SEG39_START + 0.6;
  const cycleRideX = arunRidingIn
    ? interpolate(localSec, [SEG39_START + 0.6, SEG40_START + 0.8], [160, 975], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 975;
  const cycleWheelSpin = arunRidingIn ? (localSec - (SEG39_START + 0.6)) * 320 : 0;

  // Arun moves to x=855 (~135px from Oyon at x=720) so comfortReach connects cleanly
  const arunMonsoonX = arunRidingIn
    ? cycleRideX - 36
    : arunSteppingToOyon
      ? interpolate(localSec, [SEG40_START + 0.8, SEG40_START + 3.0], [935, 855], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 855;
  const arunMonsoonWalkPhase = arunSteppingToOyon
    ? (localSec - (SEG40_START + 0.8)) * 7.0
    : 0;
  const oyonMonsoonX = 720;
  const arunMonsoonGesture: StoryGesture = arunRidingIn
    ? "holdHandlebars"
    : localSec >= SEG40_START + 3.0 && localSec < SEG41_START
      ? "comfortReach"
      : "idle";

  // -------------------------------------------------------------------------
  // Phase 3C: Veranda Confrontation & Wet Bag Slam
  // -------------------------------------------------------------------------
  const bagAntic = computeAnticipation(frame, BAG_SLAM_FRAME, FPS, {
    windupFrames: 6,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const bagSlamSquash =
    frame >= BAG_SLAM_FRAME && frame < BAG_SLAM_FRAME + 16
      ? computeSquashStretch(frame, BAG_SLAM_FRAME, FPS, 0.15)
      : { scaleX: 1, scaleY: 1 };
  const bagInAir =
    frame >= BAG_THROW_START_FRAME && frame < BAG_SLAM_FRAME;
  const bagSlammed = frame >= BAG_SLAM_FRAME;
  const bagArcT = bagInAir
    ? (frame - BAG_THROW_START_FRAME) /
      Math.max(1, BAG_SLAM_FRAME - BAG_THROW_START_FRAME)
    : 1;
  const bagPos = computeArcPosition(
    bagArcT,
    { x: 670, y: 545 },
    { x: 805, y: 668 },
    72
  );
  const bagSlamFollow = computeFollowThrough(frame, BAG_SLAM_FRAME, FPS, {
    amplitude: 10,
  });

  // Arun stepping forward to console Oyon (`~125px` contact spacing: 825 vs 700)
  const arunVerandaX =
    localSec < SEG44_START
      ? 960
      : localSec < SEG45_START
        ? interpolate(localSec, [SEG44_START, SEG44_START + 3.2], [960, 825], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(localSec, [SEG45_START, SEG45_START + 2.8], [825, 1020], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
  const arunVerandaWalking =
    (localSec >= SEG44_START && localSec < SEG44_START + 3.2) ||
    (localSec >= SEG45_START && localSec < SEG45_START + 2.8);
  const arunVerandaWalkPhase = arunVerandaWalking ? localSec * 7.5 : 0;

  const arunVerandaGesture: StoryGesture =
    localSec >= SEG45_START + 2.4
      ? "wipeBell"
      : localSec >= SEG44_START + 3.0 && localSec < SEG45_START
        ? "comfortReach"
        : localSec >= SEG44_START && localSec < SEG44_START + 2.8
          ? "waveOff"
          : "idle";

  const arunVerandaFacing: "left" | "right" =
    localSec >= SEG45_START + 1.4 ? "right" : "left";

  // Mita & Oyon exit indoors in Seg 45
  const verandaExiting = localSec >= SEG45_START;
  const mitaVerandaX = verandaExiting
    ? interpolate(localSec, [SEG45_START, SEG45_START + 3.2], [530, 330], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : localSec >= SEG43_START
      ? interpolate(localSec, [SEG43_START, SEG43_START + 1.2], [480, 530], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 480;
  const oyonVerandaX = verandaExiting
    ? interpolate(localSec, [SEG45_START + 0.3, SEG45_START + 3.5], [700, 330], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 700;

  const mitaVerandaVisible = mitaVerandaX > 350;
  const oyonVerandaVisible = oyonVerandaX > 350;

  const mitaVerandaGesture: StoryGesture = verandaExiting
    ? "idle"
    : localSec >= SEG43_START && localSec < SEG44_START
      ? "point"
      : localSec >= SEG44_START
        ? "handOnHeart"
        : "coverFace";

  const oyonVerandaGesture: StoryGesture = verandaExiting
    ? "idle"
    : localSec < SEG43_START
      ? "waveOff"
      : "idle";

  const oyonVerandaExpression: StoryExpression =
    localSec < SEG43_START ? "angry" : "ashamed";
  const mitaVerandaExpression: StoryExpression =
    localSec < SEG43_START
      ? "shocked"
      : localSec < SEG44_START
        ? "angry"
        : "sad";

  // Macro close-up hand wiping motion in S116
  const wipeOsc = Math.sin((frame - BELL_CLOSEUP_START_FRAME) * 0.24) * 14;
  const bellWipeSpring = spring({
    frame: Math.max(0, frame - BELL_CLOSEUP_START_FRAME),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* ===============================================================
              SUB-PHASE 3A-i: 1996 LOAD-SHEDDING ROOFTOP
             =============================================================== */}
          {isRooftop && (
            <g>
              <RooftopNight1996Backdrop loadShedding={true} />
              <AmbientWithZoom
                configKey="rooftopNight"
                scatterAtFrames={[2]}
              />

              {/* Nandini seated left on shitalpati mat facing right */}
              <Nandini
                x={650}
                y={672}
                facing="right"
                pose="seated"
                seatHeight={0}
                lookX={2}
                mouthOpen={nandiniMouth}
                gesture={
                  localSec >= SEG29_START && localSec < SEG30_START
                    ? "handOnHeart"
                    : "idle"
                }
                expression="warmSmile"
                headTilt={localSec >= SEG30_START ? -4 : 3}
                bodyLean={4}
                rimLightColor="#fbbf24"
                rimLightOpacity={0.28}
              />

              {/* Young Oyon (10yo) seated at mat center, then rising to fetch Baba */}
              {oyonRooftopX < 1500 && (
                <Oyon
                  x={oyonRooftopX}
                  y={672}
                  ageVariant="10"
                  facing="right"
                  pose={oyonRooftopRising ? "sideWalk" : "seated"}
                  seatHeight={0}
                  walkPhase={oyonRooftopWalkPhase}
                  lookX={2}
                  gesture="idle"
                  expression="warmSmile"
                  headTilt={oyonRooftopRising ? 0 : -5}
                  bodyLean={oyonRooftopRising ? 4 : -2}
                  rimLightColor="#fbbf24"
                  rimLightOpacity={0.25}
                />
              )}

              {/* Mita (1996) seated right facing left */}
              <Mita
                x={1185}
                y={672}
                ageVariant="1996"
                facing="left"
                pose="seated"
                seatHeight={0}
                lookX={2}
                mouthOpen={mitaMouth}
                gesture={
                  localSec >= SEG30_START
                    ? "point"
                    : "idle"
                }
                expression={localSec >= SEG30_START ? "warmSmile" : "calm"}
                headTilt={-3}
                bodyLean={4}
                rimLightColor="#fbbf24"
                rimLightOpacity={0.32}
              />
            </g>
          )}

          {/* ===============================================================
              SUB-PHASE 3A-ii: 1996 DOWNSTAIRS LANDLINE HALLWAY
             =============================================================== */}
          {isHallway && (
            <g>
              <LandlineHallway1996Backdrop
                ringing={!phonePickedUp}
                phoneOffHook={phonePickedUp}
              />
              <AmbientWithZoom
                configKey="hallwayModest"
                scatterAtFrames={[HALLWAY_START_FRAME + 2]}
              />

              {/* Young Oyon hurrying in behind father and reacting eagerly to the overseas call */}
              {localSec >= SEG32_START + 2.4 && (
                <Oyon
                  x={oyonHallwayX}
                  y={695}
                  ageVariant="10"
                  facing="right"
                  pose={oyonHallwayEntering ? "sideWalk" : "threeQuarter"}
                  walkPhase={oyonHallwayWalk}
                  lookX={2}
                  gesture={oyonHallwayGesture}
                  expression={oyonHallwayExpr}
                  headTilt={oyonHallwayHeadTilt}
                  bodyLean={oyonHallwayLean}
                  rimLightColor="#fbbf24"
                  rimLightOpacity={0.25}
                />
              )}

              {/* Arun (1996) holding glowing hurricane lantern beside Mita */}
              {localSec >= SEG32_START + 2.0 && (
                <Arun
                  x={arunHallwayX}
                  y={695}
                  ageVariant="1996"
                  outfit="shirtLungi"
                  facing="right"
                  pose={arunHallwayEntering ? "sideWalk" : "threeQuarter"}
                  walkPhase={arunHallwayWalk}
                  lookX={2}
                  mouthOpen={arunMouth}
                  gesture="holdLantern"
                  expression={
                    localSec >= SEG35_START ? "relieved" : "warmSmile"
                  }
                  headTilt={localSec >= SEG35_START ? -4 : 2}
                  bodyLean={4}
                  rimLightColor="#fbbf24"
                  rimLightOpacity={0.38}
                />
              )}

              {/* Mita (1996) rushing in & speaking emotionally on rotary phone */}
              {localSec >= HALLWAY_START_SEC + 1.5 && (
                <Mita
                  x={mitaHallwayX}
                  y={695}
                  ageVariant="1996"
                  facing="right"
                  pose={mitaHallwayRunning ? "sideRun" : "threeQuarter"}
                  walkPhase={mitaHallwayWalk}
                  lookX={2}
                  mouthOpen={mitaMouth}
                  gesture={
                    phonePickedUp
                      ? "holdPhone"
                      : mitaHallwayRunning
                        ? "idle"
                        : "reachLeft"
                  }
                  expression={
                    localSec >= SEG34_START + 8.0
                      ? "sad"
                      : localSec >= SEG34_START
                        ? "warmSmile"
                        : "shocked"
                  }
                  tears={localSec >= SEG34_START + 4.5 && localSec < SEG35_START}
                  headTilt={phonePickedUp ? -5 : 2}
                  bodyLean={mitaHallwayRunning ? 8 : 3}
                  rimLightColor="#fbbf24"
                  rimLightOpacity={0.42}
                />
              )}
            </g>
          )}

          {/* ===============================================================
              SUB-PHASE 3B: 1998 MONSOON SCHOOL GATE & SILVER PAJERO
             =============================================================== */}
          {isMonsoon && (
            <g>
              <SchoolGate1998Backdrop />
              <PuddleRipples
                ripples={[
                  { cx: 960, cy: 732, rx: 210, ry: 14, phase: 0.1 },
                  { cx: 1420, cy: 726, rx: 170, ry: 11, phase: 0.55 },
                ]}
              />
              <AmbientWithZoom
                configKey="schoolMonsoon"
                scatterAtFrames={[PAJERO_BRAKE_FRAME, BELL_KRING_FRAME]}
              />

              {/* Oyon (12yo) drenched under corrugated tin shed */}
              <Oyon
                x={oyonMonsoonX}
                y={695}
                ageVariant="12"
                outfit="schoolUniform"
                showSchoolBag={true}
                wet={true}
                facing="right"
                pose="threeQuarter"
                lookX={localSec >= SEG41_START ? -2 : 2}
                mouthOpen={oyonMouth}
                gesture={
                  localSec >= SEG38_START && localSec < SEG39_START
                    ? "point"
                    : localSec >= SEG41_START
                      ? "waveOff"
                      : "idle"
                }
                expression={
                  localSec >= SEG41_START
                    ? "ashamed"
                    : localSec >= SEG38_START && localSec < SEG40_START
                      ? "angry"
                      : "sad"
                }
                headTilt={localSec >= SEG41_START ? 11 : -3}
                bodyLean={localSec >= SEG38_START && localSec < SEG40_START ? 6 : 3}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.28}
              />

              {/* Silver Pajero SUV + Rahat mocking through rolled-down window */}
              {pajeroX < 2140 && (
                <g>
                  <defs>
                    <clipPath id="p18-pajero-window-clip">
                      <rect
                        x={pajeroX - 78 * 1.08}
                        y={695 - 180 * 1.08}
                        width={96 * 1.08}
                        height={58 * 1.08}
                        rx={4}
                      />
                    </clipPath>
                  </defs>
                  <SilverPajeroProp
                    x={pajeroX}
                    y={695}
                    scale={1.08}
                    facing="left"
                    windowOpen={pajeroWindowOpen}
                  />
                  {/* Rahat framed cleanly inside the open passenger window */}
                  <g clipPath="url(#p18-pajero-window-clip)">
                    <Rahat
                      x={pajeroX - 28}
                      y={688}
                      scale={0.68}
                      facing="left"
                      pose="seated"
                      seatHeight={96}
                      lookX={2}
                      mouthOpen={rahatMouth}
                      gesture="waveOff"
                      expression={
                        localSec >= SEG37_START + 9.0 && localSec < SEG38_START
                          ? "joyfulLaugh"
                          : "smug"
                      }
                      showShadow={false}
                      headTilt={-4}
                      bodyLean={4}
                    />
                  </g>
                </g>
              )}

              {/* Drenched Arun (1996) arriving on rusty Phoenix bicycle with gamcha */}
              {arunBicyclePresent && (
                <g>
                  <PhoenixBicycle
                    x={arunRidingIn ? cycleRideX : 975}
                    y={695}
                    scale={0.95}
                    facing={arunRidingIn ? "right" : "left"}
                    condition="rusty"
                    wheelSpinDeg={cycleWheelSpin}
                    bellRingFrame={BELL_KRING_FRAME}
                    showChildCrossbarSeat={true}
                  />
                  <Arun
                    x={arunMonsoonX}
                    y={695}
                    ageVariant="1996"
                    outfit="shirtTrousers"
                    showOmegaWatch={false}
                    showGamcha={true}
                    wet={true}
                    facing={arunRidingIn ? "right" : "left"}
                    pose={arunSteppingToOyon ? "sideWalk" : "threeQuarter"}
                    walkPhase={arunMonsoonWalkPhase}
                    lookX={2}
                    mouthOpen={arunMouth}
                    gesture={arunMonsoonGesture}
                    expression={localSec >= SEG41_START ? "sad" : "warmSmile"}
                    headTilt={localSec >= SEG41_START ? 8 : 3}
                    bodyLean={arunRidingIn ? 10 : 6}
                    rimLightColor="#93c5fd"
                    rimLightOpacity={0.32}
                  />
                </g>
              )}
            </g>
          )}

          {/* ===============================================================
              SUB-PHASE 3C: VERANDA CONFRONTATION & WET BICYCLE BELL
             =============================================================== */}
          {isVeranda && (
            <g>
              <Veranda1996Backdrop
                timeOfDay="rain"
                showStove={false}
                showWaterTap={true}
              />
              <AmbientWithZoom
                configKey="verandaRain"
                scatterAtFrames={[BAG_SLAM_FRAME, LIGHTNING_2_FRAME]}
              />

              {/* Rusty Phoenix Bicycle parked against veranda pillar */}
              <PhoenixBicycle
                x={1145}
                y={695}
                scale={0.94}
                facing="left"
                condition="rusty"
                showChildCrossbarSeat={true}
              />

              {/* Flying / slammed school bag prop */}
              {bagInAir && (
                <SlammedSchoolBagProp
                  x={bagPos.x}
                  y={bagPos.y}
                  rotDeg={interpolate(bagArcT, [0, 1], [-18, 24])}
                />
              )}
              {bagSlammed && (
                <SlammedSchoolBagProp
                  x={805}
                  y={672}
                  rotDeg={10 + bagSlamFollow * 0.4}
                />
              )}

              {/* Mita (1996) scolding Oyon then softening */}
              {mitaVerandaVisible && (
                <Mita
                  x={mitaVerandaX}
                  y={672}
                  ageVariant="1996"
                  facing={verandaExiting ? "left" : "right"}
                  pose={verandaExiting ? "sideWalk" : "threeQuarter"}
                  walkPhase={verandaExiting ? localSec * 8.2 : 0}
                  lookX={2}
                  mouthOpen={mitaMouth}
                  gesture={mitaVerandaGesture}
                  expression={mitaVerandaExpression}
                  headTilt={localSec >= SEG44_START ? 6 : -3}
                  bodyLean={localSec >= SEG43_START && localSec < SEG44_START ? 7 : 3}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.28}
                />
              )}

              {/* Oyon (12yo) slamming wet bag with anticipation + squash-stretch */}
              {oyonVerandaVisible && (
                <Oyon
                  x={oyonVerandaX}
                  y={672}
                  ageVariant="12"
                  outfit="schoolUniform"
                  showSchoolBag={!bagInAir && !bagSlammed}
                  wet={true}
                  facing={verandaExiting ? "left" : "right"}
                  pose={verandaExiting ? "sideWalk" : "threeQuarter"}
                  walkPhase={verandaExiting ? localSec * 8.2 : 0}
                  lookX={localSec >= SEG43_START ? -2 : 2}
                  mouthOpen={oyonMouth}
                  gesture={oyonVerandaGesture}
                  expression={oyonVerandaExpression}
                  headTilt={localSec >= SEG43_START ? 10 : -4}
                  bodyLean={
                    bagAntic.phase === "windup"
                      ? -6
                      : localSec < SEG43_START
                        ? 8
                        : 4
                  }
                  squashX={
                    bagAntic.phase === "windup"
                      ? bagAntic.squashX
                      : bagSlamSquash.scaleX
                  }
                  squashY={
                    bagAntic.phase === "windup"
                      ? bagAntic.squashY
                      : bagSlamSquash.scaleY
                  }
                  followThroughLag={bagSlamFollow}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.28}
                />
              )}

              {/* Arun (1996) calming Mita, consoling Oyon, then wiping wet bell */}
              <Arun
                x={arunVerandaX}
                y={672}
                ageVariant="1996"
                outfit="shirtTrousers"
                showOmegaWatch={false}
                showGamcha={true}
                wet={true}
                facing={arunVerandaFacing}
                pose={arunVerandaWalking ? "sideWalk" : "threeQuarter"}
                walkPhase={arunVerandaWalkPhase}
                lookX={2}
                mouthOpen={arunMouth}
                gesture={arunVerandaGesture}
                expression="sad"
                tears={localSec >= SEG45_START}
                headTilt={localSec >= SEG45_START ? 10 : 6}
                bodyLean={localSec >= SEG45_START ? 7 : 4}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.32}
              />
            </g>
          )}

          {/* ===============================================================
              FINAL BEAT (S116): MACRO CLOSE-UP ON WET RUSTY BICYCLE BELL
             =============================================================== */}
          {isBellCloseup && (
            <g>
              {/* Soft rainy dusk veranda backdrop blurred via atmospheric wash */}
              <rect x={-180} y={-120} width={2280} height={1320} fill="#1e293b" />
              <rect x={-180} y={-120} width={2280} height={1320} fill="#0f172a" opacity={0.45} />
              <circle cx={960} cy={460} r={390} fill="#38bdf8" opacity={0.1} />

              {/* Curved chrome bicycle handlebar detail (above y=780 subtitle safe zone) */}
              <path
                d="M 280 570 Q 740 480 1120 505 Q 1340 520 1560 615"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={34}
                strokeLinecap="round"
              />
              <path
                d="M 280 570 Q 740 480 1120 505 Q 1340 520 1560 615"
                fill="none"
                stroke="#94a3b8"
                strokeWidth={22}
                strokeLinecap="round"
              />
              <path
                d="M 1280 535 Q 1420 562 1560 615"
                fill="none"
                stroke="#1e293b"
                strokeWidth={28}
                strokeLinecap="round"
              />

              {/* Hero rusty BrassBicycleBell with wet raindrops */}
              <BrassBicycleBell
                x={960}
                y={465}
                scale={3.1}
                condition="rusty"
                wetDrops={true}
              />

              {/* Arun's hand & red gamcha gently wiping rain off the brass dome */}
              <g
                transform={`translate(${1035 + wipeOsc * bellWipeSpring}, ${425 + Math.abs(wipeOsc) * 0.25}) rotate(-14)`}
              >
                <path
                  d="M -42 -28 Q 10 -46 58 -18 L 66 28 Q 12 40 -36 16 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={4.2}
                />
                <path
                  d="M -28 -12 L 46 -4 M -22 10 L 44 16"
                  stroke="#fef3c7"
                  strokeWidth={3.5}
                  opacity={0.75}
                />
                <path
                  d="M 24 -34 C 52 -38, 78 -18, 72 8 C 66 24, 34 26, 18 12 Z"
                  fill="#e3b38d"
                  stroke={OUTLINE}
                  strokeWidth={4}
                />
              </g>
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Atmospheric rain, lightning, impacts, and mood vignettes */}
      {(isMonsoon || isVeranda || isBellCloseup) && (
        <RainOverlay
          intensity={isMonsoon ? 68 : isVeranda ? 52 : 34}
          windAngleDeg={14}
          opacity={isBellCloseup ? 0.42 : 0.56}
        />
      )}

      {isMonsoon && <LightningFlash flashFrame={LIGHTNING_1_FRAME} />}
      {isVeranda && <LightningFlash flashFrame={LIGHTNING_2_FRAME} />}

      {/* Bag slam speed lines & impact flash */}
      {isVeranda && (
        <>
          <SpeedLines
            startFrame={BAG_SLAM_FRAME}
            durationFrames={5}
            direction="radial"
            color="#e0f2fe"
            opacity={0.62}
          />
          <ImpactFlash startFrame={BAG_SLAM_FRAME} durationFrames={6} peakOpacity={0.48} />
        </>
      )}

      {/* Warm golden-amber 1996 atmosphere in Phase 3A vs cool rainy 1998 tone in 3B-3C */}
      {(isRooftop || isHallway) && (
        <>
          <FirelightPulse intensity={isHallway ? 0.16 : 0.12} />
          <DustMotes count={18} color="#fde68a" />
          <CinematicVignette strength={0.48} />
        </>
      )}
      {(isMonsoon || isVeranda || isBellCloseup) && (
        <CinematicVignette strength={isBellCloseup ? 0.56 : 0.36} />
      )}

      {/* Load-shedding initial spark flash */}
      <ImpactFlash startFrame={1} durationFrames={5} color="#fef08a" peakOpacity={0.5} />

      {/* Clean non-ghosting dip curtain at 1996 night -> 1998 monsoon cut */}
      {(() => {
        const cutAlpha = interpolate(
          frame,
          [MONSOON_START_FRAME - 6, MONSOON_START_FRAME, MONSOON_START_FRAME + 6],
          [0, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        return cutAlpha > 0.01 ? (
          <AbsoluteFill
            style={{
              backgroundColor: "#020617",
              opacity: cutAlpha,
              pointerEvents: "none",
              zIndex: 45,
            }}
          />
        ) : null;
      })()}

      {/* Smooth curtain in/out for Scene 3 */}
      <DipToBlack totalFrames={totalFrames} fadeInFrames={8} fadeOutFrames={10} />
    </AbsoluteFill>
  );
};
