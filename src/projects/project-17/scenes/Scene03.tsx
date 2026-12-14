import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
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
  CourtyardBackdrop,
  KitchenAndLivingBackdrop,
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
  type Project17AmbientKey,
} from "../components/Backdrops";
import {
  Anirban,
  MiniCat,
  Mita,
  Rimi,
  Thamma,
  groundYFor,
  type AnirbanGesture,
  type MiniPose,
  type MitaGesture,
  type RimiGesture,
  type ThammaGesture,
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
  Number((globalSec - SCENE_TIMES.s3Start).toFixed(3));

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Mutually exclusive location beat boundaries (in scene-local seconds)
const BEAT2_START = localSecOf(SHOT_TIMES.S067.startSec); // Clay-Stove Kitchen (segs 21..23)
const BEAT3_START = localSecOf(SHOT_TIMES.S075.startSec); // Courtyard Clothesline (segs 24..27)

// Key segment timing anchors (scene-local seconds)
const SEG16_START = localSecOf(seg(16).startSec);
const SEG17_START = localSecOf(seg(17).startSec);
const SEG17_END = localSecOf(seg(17).endSec);
const SEG18_START = localSecOf(seg(18).startSec);
const SEG19_START = localSecOf(seg(19).startSec);
const SEG20_START = localSecOf(seg(20).startSec);

const SEG21_START = localSecOf(seg(21).startSec);
const SEG22_START = localSecOf(seg(22).startSec);
const SEG23_START = localSecOf(seg(23).startSec);

const SEG24_START = localSecOf(seg(24).startSec);
const SEG24_END = localSecOf(seg(24).endSec);
const SEG25_START = localSecOf(seg(25).startSec);
const SEG26_START = localSecOf(seg(26).startSec);
const SEG27_START = localSecOf(seg(27).startSec);

// Slapstick impact timing anchors synced to storyData.ts SFX cues
const PAPER_LEAP_START = SEG17_END - 0.55;
const PAPER_LEAP_END = SEG17_END + 0.15;
const PAPER_IMPACT_SEC = SEG17_END; // matches s3-newspaper-tear
const PAPER_IMPACT_FRAME = Math.round(PAPER_IMPACT_SEC * FPS);

const LID_KNOCK_SEC = SEG22_START + 0.05; // matches s3-pot-lid-clatter
const LID_KNOCK_FRAME = Math.round(LID_KNOCK_SEC * FPS);

const SAREE_SPLASH_SEC = SEG24_END - 0.1; // matches s3-mud-squelch
const SAREE_SPLASH_FRAME = Math.round(SAREE_SPLASH_SEC * FPS);

const SCENE3_SHOTS: CameraShot[] = [
  // Beat 1 — Morning Living Table (S055..S066, segs 16..20)
  // Seg 16 (S055..S057): Narrator intro
  s3Shot("S055", {
    fromZoom: 1.04,
    toZoom: 1.14,
    focusX: 960,
    focusY: 490,
    easing: "smooth",
  }),
  s3Shot("S056", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 1120,
    focusY: 610,
    screenTargetX: 1200,
    easing: "linear",
  }),
  s3Shot("S057", {
    fromZoom: 1.56,
    toZoom: 1.72,
    focusX: 820,
    focusY: 515,
    screenTargetX: 700,
    easing: "smooth",
  }),

  // Seg 17 (S058..S059): Anirban sips tea & Mini sneaks/tears paper at seg(17).endSec
  s3Shot("S058", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 745,
    focusY: 465,
    screenTargetX: 680,
    easing: "smooth",
  }),
  s3Shot("S059", {
    fromZoom: 1.42,
    toZoom: 1.78,
    focusX: 910,
    focusY: 505,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 0,
    handheldIntensity: 0.42,
    shakeEvents: [
      { startFrame: PAPER_IMPACT_FRAME, durationFrames: 12, intensity: 14 },
    ],
  }),

  // Seg 18 (S060..S062): Anirban tea stain shock
  s3Shot("S060", {
    fromZoom: 1.72,
    toZoom: 1.92,
    focusX: 745,
    focusY: 465,
    screenTargetX: 680,
    easing: "snap",
    fromRollDeg: -2.2,
    toRollDeg: 0,
    handheldIntensity: 0.45,
  }),
  s3Shot("S061", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 880,
    focusY: 520,
    easing: "smooth",
  }),
  s3Shot("S062", {
    fromZoom: 1.68,
    toZoom: 1.84,
    focusX: 760,
    focusY: 480,
    screenTargetX: 680,
    easing: "smooth",
    handheldIntensity: 0.3,
  }),

  // Seg 19 (S063..S064): Rimi laughs at Mini's newspaper hat
  s3Shot("S063", {
    fromZoom: 1.65,
    toZoom: 1.8,
    focusX: 1190,
    focusY: 530,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S064", {
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: 1030,
    focusY: 565,
    screenTargetX: 1180,
    easing: "snap",
  }),

  // Seg 20 (S065..S066): Anirban scolds
  s3Shot("S065", {
    fromZoom: 1.62,
    toZoom: 1.86,
    focusX: 780,
    focusY: 475,
    screenTargetX: 680,
    easing: "snap",
    fromRollDeg: 1.8,
    toRollDeg: 0,
  }),
  s3Shot("S066", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 930,
    focusY: 520,
    easing: "smooth",
  }),

  // Beat 2 — Clay-Stove Kitchen (S067..S074, segs 21..23)
  // Seg 21 (S067..S068): Mita fries 4 Rohu fish & steps out; Mini sneaks
  s3Shot("S067", {
    fromZoom: 1.05,
    toZoom: 1.15,
    focusX: 980,
    focusY: 500,
    easing: "smooth",
  }),
  s3Shot("S068", {
    fromZoom: 1.46,
    toZoom: 1.64,
    focusX: 840,
    focusY: 595,
    screenTargetX: 760,
    easing: "linear",
  }),

  // Seg 22 (S069..S071): Pot lid clatters & Mini steals 2 fish; Mita rushes back
  s3Shot("S069", {
    fromZoom: 1.55,
    toZoom: 1.9,
    focusX: 1080,
    focusY: 535,
    easing: "snap",
    fromRollDeg: -2.2,
    toRollDeg: 0,
    handheldIntensity: 0.45,
    shakeEvents: [
      { startFrame: LID_KNOCK_FRAME, durationFrames: 12, intensity: 13 },
    ],
  }),
  s3Shot("S070", {
    fromZoom: 1.38,
    toZoom: 1.52,
    focusX: 690,
    focusY: 595,
    easing: "linear",
  }),
  s3Shot("S071", {
    fromZoom: 1.68,
    toZoom: 1.84,
    focusX: 1180,
    focusY: 485,
    screenTargetX: 1220,
    easing: "snap",
    handheldIntensity: 0.35,
  }),

  // Seg 23 (S072..S074): Thamma laughs heartily
  s3Shot("S072", {
    fromZoom: 1.65,
    toZoom: 1.82,
    focusX: 560,
    focusY: 475,
    screenTargetX: 680,
    easing: "smooth",
  }),
  s3Shot("S073", {
    fromZoom: 1.38,
    toZoom: 1.5,
    focusX: 920,
    focusY: 520,
    easing: "smooth",
  }),
  s3Shot("S074", {
    fromZoom: 1.68,
    toZoom: 1.8,
    focusX: 560,
    focusY: 475,
    screenTargetX: 680,
    easing: "smooth",
  }),

  // Beat 3 — Courtyard Clothesline (S075..S085, segs 24..27)
  // Seg 24 (S075..S076): Mita hangs white saree & mud squelch at end
  s3Shot("S075", {
    fromZoom: 1.06,
    toZoom: 1.18,
    focusX: 930,
    focusY: 485,
    easing: "smooth",
  }),
  s3Shot("S076", {
    fromZoom: 1.44,
    toZoom: 1.82,
    focusX: 940,
    focusY: 495,
    easing: "snap",
    fromRollDeg: 2.0,
    toRollDeg: 0,
    handheldIntensity: 0.42,
    shakeEvents: [
      { startFrame: SAREE_SPLASH_FRAME, durationFrames: 12, intensity: 13 },
    ],
  }),

  // Seg 25 (S077..S079): Mita shouts & decides to send Mini away
  s3Shot("S077", {
    fromZoom: 1.78,
    toZoom: 1.94,
    focusX: 1060,
    focusY: 480,
    screenTargetX: 1220,
    easing: "smooth",
    handheldIntensity: 0.32,
  }),
  s3Shot("S078", {
    fromZoom: 1.54,
    toZoom: 1.72,
    focusX: 820,
    focusY: 485,
    easing: "snap",
  }),
  s3Shot("S079", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 890,
    focusY: 485,
    easing: "smooth",
  }),

  // Seg 26 (S080..S082): Thamma pleads gently
  s3Shot("S080", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 520,
    focusY: 490,
    screenTargetX: 680,
    easing: "smooth",
  }),
  s3Shot("S081", {
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 860,
    focusY: 490,
    easing: "smooth",
  }),
  s3Shot("S082", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 520,
    focusY: 490,
    screenTargetX: 680,
    easing: "smooth",
  }),

  // Seg 27 (S083..S085): Mita resolves firmly
  s3Shot("S083", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 900,
    focusY: 495,
    easing: "smooth",
  }),
  s3Shot("S084", {
    fromZoom: 1.74,
    toZoom: 1.9,
    focusX: 1080,
    focusY: 475,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S085", {
    fromZoom: 1.32,
    toZoom: 1.18,
    focusX: 890,
    focusY: 490,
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

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const totalFrames = SCENE_FRAMES.s3End - SCENE_FRAMES.s3Start;

  // Lip-sync mouths driven strictly by globalSec
  const anirbanMouth = getCharacterMouth("anirban", globalSec);
  const rimiMouth = getCharacterMouth("rimi", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const thammaMouth = getCharacterMouth("thamma", globalSec);

  // Mutually exclusive location beats
  const isBeat1 = localSec < BEAT2_START;
  const isBeat2 = localSec >= BEAT2_START && localSec < BEAT3_START;
  const isBeat3 = localSec >= BEAT3_START;

  // =========================================================================
  // BEAT 1 CHOREOGRAPHY — Living Table Newspaper & Tea Splash (segs 16..20)
  // =========================================================================
  const paperTorn = localSec >= PAPER_IMPACT_SEC;
  const teaSpilled = localSec >= SEG18_START + 0.25;
  const isSippingTea =
    !paperTorn && localSec >= SEG17_START + 0.4 && localSec < SEG17_START + 3.8;

  const miniBeat1LeapT = interpolate(
    localSec,
    [PAPER_LEAP_START, PAPER_LEAP_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const miniBeat1Arc = computeArcPosition(
    miniBeat1LeapT,
    { x: 1080, y: 562 },
    { x: 785, y: 562 },
    155
  );
  const miniBeat1Antic = computeAnticipation(
    frame,
    Math.round(PAPER_LEAP_START * FPS),
    FPS,
    { windupFrames: 7, squashAmount: 0.16 }
  );
  const miniBeat1LandSquash = computeSquashStretch(
    frame,
    Math.round(PAPER_LEAP_END * FPS),
    FPS,
    0.16
  );

  let mini1X = 1140;
  let mini1Y = 695;
  let mini1Pose: MiniPose = "tiptoe";
  let mini1Facing: "left" | "right" = "left";
  let mini1Walk = 0;

  if (localSec < SEG17_START + 3.2) {
    mini1X = interpolate(localSec, [SEG16_START, SEG17_START + 3.2], [1360, 1135], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    mini1Y = 695;
    mini1Pose = "tiptoe";
    mini1Walk = localSec * 8.5;
  } else if (localSec < PAPER_LEAP_START) {
    const hopT = interpolate(
      localSec,
      [SEG17_START + 3.2, SEG17_START + 4.1],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const hopArc = computeArcPosition(
      hopT,
      { x: 1135, y: 695 },
      { x: 1080, y: 562 },
      95
    );
    mini1X = hopArc.x;
    mini1Y = hopArc.y;
    mini1Pose = hopT < 0.96 ? "midAirLeap" : "crouchedShiver";
  } else if (localSec < PAPER_LEAP_END) {
    mini1X = miniBeat1Arc.x;
    mini1Y = miniBeat1Arc.y;
    mini1Pose = "midAirLeap";
  } else {
    const postHopT = interpolate(
      localSec,
      [PAPER_LEAP_END, PAPER_LEAP_END + 0.9],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const postArc = computeArcPosition(
      postHopT,
      { x: 785, y: 562 },
      { x: 1020, y: 695 },
      95
    );
    mini1X = postHopT < 1 ? postArc.x : 1020;
    mini1Y = postHopT < 1 ? postArc.y : 695;
    mini1Pose = postHopT < 0.95 ? "midAirLeap" : "sitting";
    mini1Facing = "left";
  }

  const anirban1Squash = computeSquashStretch(frame, PAPER_IMPACT_FRAME, FPS, 0.12);
  const anirban1Follow = computeFollowThrough(frame, PAPER_IMPACT_FRAME, FPS, {
    amplitude: 9,
  });
  const anirban1Gesture: AnirbanGesture = !paperTorn
    ? isSippingTea
      ? "comfortReach"
      : "idle"
    : localSec >= SEG20_START
      ? "scoldPoint"
      : localSec >= SEG18_START + 3.5
        ? "handsOnHead"
        : "armsOutPanic";

  const rimi1Gesture: RimiGesture =
    localSec >= SEG19_START && localSec < SEG20_START ? "clap" : "idle";

  // =========================================================================
  // BEAT 2 CHOREOGRAPHY — Clay-Stove Kitchen Fish Heist (segs 21..23)
  // =========================================================================
  const b2Rel = localSec - BEAT2_START;
  const lidKnockedOff = localSec >= LID_KNOCK_SEC;
  const fishStolen = localSec >= LID_KNOCK_SEC + 0.8;
  const fishCount: 4 | 2 | 0 = fishStolen ? 2 : 4;

  // Mita finishes frying 4 Rohu fish, walks right to backyard pump, rushes back in seg(22)
  let mita2X = 1315;
  let mita2Facing: "left" | "right" = "left";
  let mita2Pose: "threeQuarter" | "sideWalk" | "sideRun" = "threeQuarter";
  let mita2Walk = 0;
  let mita2Gesture: MitaGesture = "idle";

  if (localSec < SEG21_START + 4.8) {
    mita2X = 1315;
    mita2Facing = "left";
    mita2Pose = "threeQuarter";
    mita2Gesture = "comfortReach";
  } else if (localSec < SEG22_START - 0.5) {
    mita2X = interpolate(
      localSec,
      [SEG21_START + 4.8, SEG21_START + 8.6],
      [1315, 1620],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mita2Facing = "right";
    mita2Pose = "sideWalk";
    mita2Walk = b2Rel * 8.5;
  } else if (localSec < SEG22_START + 2.6) {
    mita2X = interpolate(
      localSec,
      [SEG22_START - 0.3, SEG22_START + 2.2],
      [1620, 1260],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mita2Facing = "left";
    mita2Pose = mita2X > 1270 ? "sideRun" : "threeQuarter";
    mita2Walk = mita2X > 1270 ? b2Rel * 13 : 0;
    mita2Gesture = "scoldPoint";
  } else {
    mita2X = 1260;
    mita2Facing = "left";
    mita2Pose = "threeQuarter";
    mita2Gesture = localSec < SEG23_START ? "scoldPoint" : "handsOnHead";
  }

  // Mini steals fish: sneaks from left -> leaps at stove pot lid -> grabs 2 fish -> dashes left
  const mini2LeapT = interpolate(
    localSec,
    [LID_KNOCK_SEC - 0.45, LID_KNOCK_SEC + 0.5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mini2Arc = computeArcPosition(
    mini2LeapT,
    { x: 960, y: 695 },
    { x: 1150, y: 522 },
    110
  );
  const mini2SnatchT = interpolate(
    localSec,
    [LID_KNOCK_SEC + 0.5, LID_KNOCK_SEC + 1.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mini2SnatchArc = computeArcPosition(
    mini2SnatchT,
    { x: 1150, y: 522 },
    { x: 880, y: 615 },
    95
  );

  let mini2X = 460;
  let mini2Y = 695;
  let mini2Facing: "left" | "right" = "right";
  let mini2Pose: MiniPose = "tiptoe";
  let mini2Walk = 0;

  if (localSec < LID_KNOCK_SEC - 0.45) {
    mini2X = interpolate(
      localSec,
      [BEAT2_START, LID_KNOCK_SEC - 0.6],
      [440, 960],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mini2Y = 695;
    mini2Facing = "right";
    mini2Pose = "tiptoe";
    mini2Walk = b2Rel * 7.5;
  } else if (localSec < LID_KNOCK_SEC + 0.5) {
    mini2X = mini2Arc.x;
    mini2Y = mini2Arc.y;
    mini2Facing = "right";
    mini2Pose = "midAirLeap";
  } else if (localSec < LID_KNOCK_SEC + 1.2) {
    mini2X = mini2SnatchArc.x;
    mini2Y = mini2SnatchArc.y;
    mini2Facing = "left";
    mini2Pose = "midAirLeap";
  } else {
    mini2X =
      localSec < LID_KNOCK_SEC + 6.8
        ? interpolate(
            localSec,
            [LID_KNOCK_SEC + 1.2, LID_KNOCK_SEC + 6.8],
            [880, 360],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : interpolate(
            localSec,
            [LID_KNOCK_SEC + 6.8, LID_KNOCK_SEC + 9.4],
            [360, 175],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
    mini2Y = 695;
    mini2Facing = "left";
    mini2Pose = "walking";
    mini2Walk = b2Rel * 15;
  }

  const mini2Visible = mini2X > 200;
  const mita2Squash = computeSquashStretch(frame, LID_KNOCK_FRAME, FPS, 0.1);
  const thamma2Gesture: ThammaGesture =
    localSec >= SEG23_START ? "waveOff" : "idle";

  // =========================================================================
  // BEAT 3 CHOREOGRAPHY — Courtyard Clothesline & Departure Decision (segs 24..27)
  // =========================================================================
  const sareeMuddy = localSec >= SAREE_SPLASH_SEC;
  const mini3LeapT = interpolate(
    localSec,
    [SAREE_SPLASH_SEC - 0.65, SAREE_SPLASH_SEC + 0.45],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mini3Arc = computeArcPosition(
    mini3LeapT,
    { x: 1180, y: 695 },
    { x: 940, y: 492 },
    125
  );
  const mini3DropT = interpolate(
    localSec,
    [SAREE_SPLASH_SEC + 0.45, SAREE_SPLASH_SEC + 1.15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mini3DropArc = computeArcPosition(
    mini3DropT,
    { x: 940, y: 492 },
    { x: 780, y: 695 },
    65
  );

  let mini3X = 1320;
  let mini3Y = 695;
  let mini3Pose: MiniPose = "walking";
  let mini3Facing: "left" | "right" = "left";
  let mini3Walk = 0;

  if (localSec < SAREE_SPLASH_SEC - 0.65) {
    mini3X = interpolate(
      localSec,
      [BEAT3_START + 2.5, SAREE_SPLASH_SEC - 0.7],
      [1420, 1180],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mini3Y = 695;
    mini3Pose = "walking";
    mini3Walk = (localSec - BEAT3_START) * 9;
  } else if (localSec < SAREE_SPLASH_SEC + 0.45) {
    mini3X = mini3Arc.x;
    mini3Y = mini3Arc.y;
    mini3Pose = "midAirLeap";
  } else if (localSec < SAREE_SPLASH_SEC + 1.15) {
    mini3X = mini3DropArc.x;
    mini3Y = mini3DropArc.y;
    mini3Pose = "midAirLeap";
  } else if (localSec < SEG26_START) {
    mini3X = interpolate(
      localSec,
      [SAREE_SPLASH_SEC + 1.15, SEG26_START - 0.2],
      [780, 620],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    mini3Y = 695;
    mini3Pose = "crouchedShiver";
    mini3Facing = "right";
  } else {
    mini3X = 620;
    mini3Y = 695;
    mini3Pose = "crouchedShiver";
    mini3Facing = "right";
  }

  const mitaHoldingMuddySaree =
    sareeMuddy && localSec >= SEG25_START && localSec < SEG25_START + 5.2;
  const mita3Gesture: MitaGesture = !sareeMuddy
    ? localSec >= SEG24_START + 2.0
      ? "comfortReach"
      : "idle"
    : mitaHoldingMuddySaree
      ? "comfortReach"
      : localSec >= SEG27_START
        ? "waveOff"
        : "scoldPoint";
  const mita3Squash = computeSquashStretch(frame, SAREE_SPLASH_FRAME, FPS, 0.12);
  const mita3Follow = computeFollowThrough(frame, SAREE_SPLASH_FRAME, FPS, {
    amplitude: 9,
  });

  const anirban3Present = localSec >= SEG25_START + 3.5;
  const anirban3X = anirban3Present
    ? interpolate(
        localSec,
        [SEG25_START + 3.5, SEG25_START + 5.4],
        [430, 745],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 430;
  const anirban3Walking = anirban3X < 740;

  const thamma3Gesture: ThammaGesture =
    localSec >= SEG26_START && localSec < SEG27_START
      ? "plead"
      : "comfortReach";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* =============================================================== */}
          {/* BEAT 1: LIVING TABLE                                            */}
          {/* =============================================================== */}
          {isBeat1 && (
            <g>
              <KitchenAndLivingBackdrop
                mode="livingTable"
                teaSpilled={teaSpilled}
              />
              <AmbientWithZoom
                configKey="livingTable"
                scatterAtFrames={[PAPER_IMPACT_FRAME]}
              />

              {/* Ceramic teacup on tabletop / near Anirban before spill */}
              {!teaSpilled && (
                <g transform="translate(865, 553)">
                  <path
                    d="M -12 -14 L 12 -14 L 9 2 Q 0 6 -9 2 Z"
                    fill="#f8fafc"
                    stroke={OUTLINE}
                    strokeWidth={2.5}
                  />
                  <path
                    d="M 11 -11 Q 19 -11 18 -4 Q 17 0 10 0"
                    fill="none"
                    stroke={OUTLINE}
                    strokeWidth={2.5}
                  />
                </g>
              )}

              {/* Torn newspaper shreds scattered on table after Mini's leap */}
              {paperTorn && (
                <g>
                  <polygon
                    points="810,554 838,546 848,562 818,568"
                    fill="#f8fafc"
                    stroke={OUTLINE}
                    strokeWidth={2.2}
                  />
                  <polygon
                    points="885,556 912,548 920,564 892,570"
                    fill="#e2e8f0"
                    stroke={OUTLINE}
                    strokeWidth={2.2}
                  />
                  <polygon
                    points="842,684 868,678 876,692 848,695"
                    fill="#f8fafc"
                    stroke={OUTLINE}
                    strokeWidth={2}
                  />
                </g>
              )}

              <Anirban
                x={PROJECT17_COORDINATES.livingChairX}
                y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="seated"
                seatHeight={96}
                outfit={teaSpilled ? "teaStained" : "homePanjabi"}
                holdingNewspaper={!paperTorn && !isSippingTea}
                expression={
                  localSec >= SEG20_START
                    ? "angry"
                    : paperTorn
                      ? "shocked"
                      : "happyInnocent"
                }
                gesture={anirban1Gesture}
                mouthOpen={anirbanMouth}
                sweatDrop={paperTorn && localSec < SEG20_START}
                tremble={localSec >= SEG18_START && localSec < SEG19_START}
                bodyLean={paperTorn ? -5 : 2}
                headTilt={paperTorn ? -4 : 3}
                lookX={2}
                squashX={anirban1Squash.scaleX}
                squashY={anirban1Squash.scaleY}
                followThroughLag={anirban1Follow}
              />

              <Rimi
                x={1210}
                y={groundYFor("rimi", PROJECT17_COORDINATES.groundY)}
                facing="left"
                pose="threeQuarter"
                outfit="home"
                expression="happyInnocent"
                gesture={rimi1Gesture}
                mouthOpen={rimiMouth}
                bodyLean={localSec >= SEG19_START ? -4 : 0}
                headTilt={localSec >= SEG19_START ? -5 : 2}
                lookX={-2}
              />

              <MiniCat
                x={mini1X}
                y={mini1Y}
                facing={mini1Facing}
                stage="kitten"
                pose={mini1Pose}
                walkPhase={mini1Walk}
                paperScrapHat={paperTorn}
                tailAngle={paperTorn ? 38 : 20}
                squashX={
                  localSec < PAPER_LEAP_START
                    ? miniBeat1Antic.squashX
                    : miniBeat1LandSquash.scaleX
                }
                squashY={
                  localSec < PAPER_LEAP_START
                    ? miniBeat1Antic.squashY
                    : miniBeat1LandSquash.scaleY
                }
              />
            </g>
          )}

          {/* =============================================================== */}
          {/* BEAT 2: CLAY-STOVE KITCHEN                                      */}
          {/* =============================================================== */}
          {isBeat2 && (
            <g>
              <KitchenAndLivingBackdrop
                mode="clayKitchen"
                lidKnockedOff={lidKnockedOff}
                fishCount={fishCount}
              />
              <AmbientWithZoom
                configKey="clayKitchen"
                scatterAtFrames={[LID_KNOCK_FRAME]}
              />

              {/* Thamma laughing from left doorway */}
              <Thamma
                x={560}
                y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="threeQuarter"
                holdingPaanBox={true}
                chewingPaan={true}
                expression="amusedSmile"
                gesture={thamma2Gesture}
                mouthOpen={thammaMouth}
                headTilt={localSec >= SEG23_START ? -5 : 2}
                lookX={2}
              />

              {/* Mita by the clay stove / rushing back */}
              {mita2X < 1605 && (
                <Mita
                  x={mita2X}
                  y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
                  facing={mita2Facing}
                  pose={mita2Pose}
                  walkPhase={mita2Walk}
                  outfit="homeTeal"
                  holdingFishPlate={localSec >= SEG22_START + 2.2 && localSec < SEG23_START}
                  expression={localSec >= SEG22_START ? "angry" : "happyInnocent"}
                  gesture={mita2Gesture}
                  mouthOpen={mitaMouth}
                  sweatDrop={localSec >= SEG22_START && localSec < SEG23_START}
                  tremble={localSec >= SEG22_START && localSec < SEG23_START}
                  lookX={mita2Facing === "left" ? -2 : 2}
                  squashX={mita2Squash.scaleX}
                  squashY={mita2Squash.scaleY}
                />
              )}

              {/* MiniCat dashing off with 2 fried Rohu fish */}
              {mini2Visible && (
                <MiniCat
                  x={mini2X}
                  y={mini2Y}
                  facing={mini2Facing}
                  stage="kitten"
                  pose={mini2Pose}
                  walkPhase={mini2Walk}
                  holdingFish={fishStolen}
                  tailAngle={34}
                />
              )}
            </g>
          )}

          {/* =============================================================== */}
          {/* BEAT 3: COURTYARD CLOTHESLINE & BRIDGE DECISION                 */}
          {/* =============================================================== */}
          {isBeat3 && (
            <g>
              <CourtyardBackdrop
                timeOfDay="morning"
                showClothesline
                sareeMuddy={sareeMuddy}
              />
              <AmbientWithZoom
                configKey="courtyardMorning"
                scatterAtFrames={[SAREE_SPLASH_FRAME]}
              />

              {/* Thamma pleading from left veranda edge */}
              <Thamma
                x={495}
                y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="threeQuarter"
                holdingPaanBox={true}
                chewingPaan={localSec < SEG26_START}
                expression={localSec >= SEG26_START ? "sad" : "amusedSmile"}
                gesture={thamma3Gesture}
                mouthOpen={thammaMouth}
                headTilt={localSec >= SEG26_START ? 6 : 0}
                lookX={2}
              />

              {/* Anirban arriving in tea-stained panjabi */}
              {anirban3Present && (
                <Anirban
                  x={anirban3X}
                  y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
                  facing="right"
                  pose={anirban3Walking ? "sideWalk" : "threeQuarter"}
                  walkPhase={anirban3Walking ? (localSec - SEG25_START - 3.5) * 9 : 0}
                  outfit="teaStained"
                  expression="concerned"
                  gesture={localSec >= SEG27_START ? "plead" : "handsOnHead"}
                  mouthOpen={anirbanMouth}
                  bodyLean={4}
                  lookX={2}
                />
              )}

              {/* Mita fuming over her muddy white saree */}
              <Mita
                x={1085}
                y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
                facing="left"
                pose="threeQuarter"
                outfit="homeTeal"
                holdingWhiteSaree={mitaHoldingMuddySaree}
                expression={sareeMuddy ? "angry" : "happyInnocent"}
                gesture={mita3Gesture}
                mouthOpen={mitaMouth}
                tremble={sareeMuddy && localSec < SEG26_START}
                sweatDrop={sareeMuddy && localSec < SEG26_START}
                headTilt={sareeMuddy ? -4 : 2}
                lookX={-2}
                squashX={mita3Squash.scaleX}
                squashY={mita3Squash.scaleY}
                followThroughLag={mita3Follow}
              />

              {/* Muddy MiniCat crouching after ruining saree */}
              <MiniCat
                x={mini3X}
                y={mini3Y}
                facing={mini3Facing}
                stage="kitten"
                pose={mini3Pose}
                walkPhase={mini3Walk}
                wetMuddy
                earFlatten={sareeMuddy ? 0.65 : 0}
                tailAngle={sareeMuddy ? -22 : 25}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Slapstick speed lines & impact flashes */}
      <SpeedLines
        startFrame={Math.round(PAPER_LEAP_START * FPS)}
        durationFrames={6}
        direction="left"
        color="#fef08a"
        opacity={0.75}
      />
      <ImpactFlash
        startFrame={PAPER_IMPACT_FRAME}
        durationFrames={5}
        color="#ffffff"
        peakOpacity={0.48}
      />
      <SpeedLines
        startFrame={LID_KNOCK_FRAME}
        durationFrames={6}
        direction="left"
        color="#fed7aa"
        opacity={0.72}
      />
      <SpeedLines
        startFrame={SAREE_SPLASH_FRAME}
        durationFrames={6}
        direction="left"
        color="#fef3c7"
        opacity={0.7}
      />

      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={0.24} />
      <DipToBlack totalFrames={totalFrames} fadeOutFrames={10} />
    </AbsoluteFill>
  );
};
