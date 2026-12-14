import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  CurtainForegroundStrip,
  DrawingRoomBackdrop,
  PROJECT14_COORDINATES,
} from "../components/Backdrops";
import {
  AlamgirCharacter,
  LatifaCharacter,
  MakbulCharacter,
  RahelaCharacter,
  TekkaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s4Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s4Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s4Start).toFixed(3));

// Key local timings (Scene 4 starts at s4Start = 407.22s)
const SEG61_END = localSecOf(seg(61).endSec); // 6.62s - Rahela & Latifa enter
const SEG62_START = localSecOf(seg(62).startSec); // 6.97s - Rahela introduces Latifa
const SEG63_START = localSecOf(seg(63).startSec); // 12.95s - Makbul praises Latifa
const SEG64_START = localSecOf(seg(64).startSec); // 18.78s - Alamgir mid-chomchom -> lightbulb
const SEG65_START = localSecOf(seg(65).startSec); // 24.60s - Alamgir "ওহোওও—!"
const SEG66_START = localSecOf(seg(66).startSec); // 29.94s - Alamgir jumps up, grabs tape
const TAPE_ZIP_SEC = localSecOf(seg(67).startSec - 0.55); // 35.50s (s4-tape-measure-zip)
const SEG67_START = localSecOf(seg(67).startSec); // 36.05s - Alamgir kneels & extends tape
const SEG68_START = localSecOf(seg(68).startSec); // 41.47s - Alamgir asks to measure
const SEG69_END = localSecOf(seg(69).endSec); // 49.96s
const SEG70_START = localSecOf(seg(70).startSec); // 50.21s - Latifa leaps back 3 steps
const SEG71_START = localSecOf(seg(71).startSec); // 54.75s - Latifa yells
const SEG72_START = localSecOf(seg(72).startSec); // 60.17s - Rahela explodes
const SEG73_START = localSecOf(seg(73).startSec); // 67.35s - Makbul explodes
const SEG74_START = localSecOf(seg(74).startSec); // 73.42s - Alamgir shrinks & stands up
const SEG75_START = localSecOf(seg(75).startSec); // 78.12s - Alamgir reveals he is carpenter
const RECORD_SCRATCH_SEC = localSecOf(seg(75).endSec - 0.15); // 85.01s
const SEG76_START = localSecOf(seg(76).startSec); // 85.51s - Silence + bowl drops
const BOWL_SHATTER_SEC = localSecOf(seg(76).endSec - 0.8); // 89.75s
const SEG77_START = localSecOf(seg(77).startSec); // 90.90s - Makbul stunned
const SEG78_START = localSecOf(seg(78).startSec); // 97.76s - Tekka panicking in doorway
const SEG79_START = localSecOf(seg(79).startSec); // 106.22s - Latifa laughs

// Frame milestones
const ALAMGIR_HOP_FRAME = Math.round(SEG66_START * FPS);
const TAPE_ZIP_FRAME = Math.round(TAPE_ZIP_SEC * FPS);
const ALAMGIR_KNEEL_FRAME = Math.round((SEG67_START + 0.6) * FPS);
const LATIFA_LEAP_FRAME = Math.round(SEG70_START * FPS);
const RECORD_SCRATCH_FRAME = Math.round(RECORD_SCRATCH_SEC * FPS);
const BOWL_SHATTER_FRAME = Math.round(BOWL_SHATTER_SEC * FPS);

// Stage anchors (horizon y = 695, safely above y = 780 subtitles)
const MAKBUL_X = 560;
const ALAMGIR_SOFA_X = 760;
const ALAMGIR_MEASURE_X = 1145;
const ALAMGIR_STAND_X = 1135;
const LATIFA_CENTER_X = 1305;
const LATIFA_LEAP_X = 1390;
const RAHELA_ESCORT_X = 1435;
const RAHELA_BACK_X = 1495;
const TEKKA_DOOR_X = 1590;

const SCENE4_SHOTS: CameraShot[] = [
  // Seg 61 (0..6.795s): Rahela escorts shy Latifa through bead curtain into drawing room
  s4Shot("S113", { fromZoom: 1.04, toZoom: 1.12, focusX: 1180, focusY: 470 }),
  s4Shot("S114", { fromZoom: 1.45, toZoom: 1.56, focusX: 1230, focusY: 465 }),

  // Seg 62 (6.795..12.8s): Rahela presents Latifa
  s4Shot("S115", { fromZoom: 1.85, toZoom: 1.95, focusX: RAHELA_ESCORT_X, focusY: 445 }),
  s4Shot("S116", { fromZoom: 1.5, toZoom: 1.62, focusX: 1210, focusY: 460 }),

  // Seg 63 (12.8..18.63s): Makbul beams with pride
  s4Shot("S117", { fromZoom: 1.88, toZoom: 1.98, focusX: MAKBUL_X, focusY: 445 }),
  s4Shot("S118", { fromZoom: 1.48, toZoom: 1.56, focusX: 860, focusY: 470 }),

  // Seg 64 (18.63..24.45s): Alamgir pauses mid-chomchom -> lightbulb moment
  s4Shot("S119", { fromZoom: 1.88, toZoom: 2.02, focusX: ALAMGIR_SOFA_X, focusY: 435 }),
  s4Shot("S120", { fromZoom: 1.95, toZoom: 2.06, focusX: ALAMGIR_SOFA_X, focusY: 420 }),

  // Seg 65 (24.45..29.79s): "ওহোওও—! এই আপুর বিয়ার লাইগাই বুঝি..."
  s4Shot("S121", { fromZoom: 1.52, toZoom: 1.64, focusX: 930, focusY: 455 }),

  // Seg 66 (29.79..35.875s): Alamgir leaps up & pulls yellow measuring tape from cushion
  s4Shot("S122", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 980,
    focusY: 470,
    handheldIntensity: 0.45,
    shakeEvents: [{ startFrame: ALAMGIR_HOP_FRAME, durationFrames: 8, intensity: 4.5 }],
  }),
  s4Shot("S123", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: ALAMGIR_MEASURE_X,
    focusY: 460,
    handheldIntensity: 0.4,
  }),

  // Seg 67 (35.875..41.32s): Tape zips out & Alamgir kneels before Latifa
  s4Shot("S124", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 1225,
    focusY: 505,
    handheldIntensity: 0.55,
    shakeEvents: [{ startFrame: TAPE_ZIP_FRAME, durationFrames: 7, intensity: 4.0 }],
  }),
  s4Shot("S125", { fromZoom: 1.86, toZoom: 1.98, focusX: LATIFA_CENTER_X, focusY: 450 }),

  // Seg 68–69 (41.32..50.085s): Alamgir earnestly tries to measure shoulder/height
  s4Shot("S126", { fromZoom: 1.9, toZoom: 2.02, focusX: ALAMGIR_MEASURE_X, focusY: 495 }),
  s4Shot("S127", { fromZoom: 1.48, toZoom: 1.6, focusX: 1230, focusY: 485 }),

  // Seg 70 (50.085..54.6s): Latifa leaps back clutching brass tray!
  s4Shot("S128", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 1345,
    focusY: 470,
    handheldIntensity: 0.75,
    shakeEvents: [{ startFrame: LATIFA_LEAP_FRAME, durationFrames: 9, intensity: 6.5 }],
  }),

  // Seg 71 (54.6..60.02s): Latifa yells "এই! এইটা কী অসভ্যতা?!"
  s4Shot("S129", { fromZoom: 1.9, toZoom: 2.04, focusX: LATIFA_LEAP_X, focusY: 445 }),
  s4Shot("S130", { fromZoom: 1.5, toZoom: 1.62, focusX: 1410, focusY: 460 }),

  // Seg 72 (60.02..67.2s): Rahela screams "ওরে হারামজাদাআআ—! টেক্কা, ঝাড়ু আন!"
  s4Shot("S131", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: RAHELA_BACK_X,
    focusY: 445,
    handheldIntensity: 0.6,
  }),
  s4Shot("S132", { fromZoom: 1.48, toZoom: 1.6, focusX: 1380, focusY: 465 }),

  // Seg 73 (67.2..73.27s): Makbul turns red and explodes
  s4Shot("S133", {
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: MAKBUL_X,
    focusY: 440,
    handheldIntensity: 0.7,
  }),
  s4Shot("S134", { fromZoom: 1.06, toZoom: 1.14, focusX: 980, focusY: 470 }),

  // Seg 74 (73.27..77.97s): Alamgir shrinks, stands up blinking
  s4Shot("S135", { fromZoom: 1.88, toZoom: 2.0, focusX: ALAMGIR_STAND_X, focusY: 455 }),

  // Seg 75 (77.97..85.335s): "আমি তো কাষ্ঠমিস্ত্রী আলমগীর!" -> record scratch!
  s4Shot("S136", { fromZoom: 1.52, toZoom: 1.64, focusX: 860, focusY: 460 }),
  s4Shot("S137", {
    fromZoom: 1.92,
    toZoom: 2.05,
    focusX: ALAMGIR_STAND_X,
    focusY: 445,
    shakeEvents: [{ startFrame: RECORD_SCRATCH_FRAME, durationFrames: 12, intensity: 9.0 }],
  }),

  // Seg 76 (85.335..90.725s): Dead silence -> Rahela's sweet bowl crashes!
  s4Shot("S138", {
    fromZoom: 1.02,
    toZoom: 1.12,
    focusX: 1050,
    focusY: 485,
    shakeEvents: [{ startFrame: BOWL_SHATTER_FRAME, durationFrames: 10, intensity: 7.5 }],
  }),

  // Seg 77 (90.725..97.61s): Makbul jaw-dropped "তাইলে... মাসুম কই?!"
  s4Shot("S139", { fromZoom: 1.9, toZoom: 2.02, focusX: MAKBUL_X, focusY: 445 }),
  s4Shot("S140", { fromZoom: 1.48, toZoom: 1.58, focusX: 780, focusY: 470 }),

  // Seg 78 (97.61..106.07s): Tekka panicking in doorway
  s4Shot("S141", { fromZoom: 1.88, toZoom: 2.0, focusX: TEKKA_DOOR_X, focusY: 450 }),
  s4Shot("S142", { fromZoom: 1.48, toZoom: 1.58, focusX: 1460, focusY: 470 }),

  // Seg 79 (106.07..112.44s): Latifa giggles in relief & amusement
  s4Shot("S143", { fromZoom: 1.9, toZoom: 2.04, focusX: LATIFA_LEAP_X, focusY: 445 }),
  s4Shot("S144", { fromZoom: 1.12, toZoom: 1.04, focusX: 1020, focusY: 475 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE4_SHOTS, localSec);

  const alamgirMouth = getCharacterMouth("alamgir", globalSec);
  const makbulMouth = getCharacterMouth("makbul", globalSec);
  const rahelaMouth = getCharacterMouth("rahela", globalSec);
  const latifaMouth = getCharacterMouth("latifa", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);

  const makbulY = groundYFor("makbul", PROJECT14_COORDINATES.groundY);
  const alamgirY = groundYFor("alamgir", PROJECT14_COORDINATES.groundY);
  const latifaY = groundYFor("latifa", PROJECT14_COORDINATES.groundY);
  const rahelaY = groundYFor("rahela", PROJECT14_COORDINATES.groundY);
  const tekkaY = groundYFor("tekka", PROJECT14_COORDINATES.groundY);

  // Bead doorway curtain parts for Rahela & Latifa's entrance, then again for Tekka
  const curtainPartEnter = interpolate(
    localSec,
    [0, 1.4, 4.2, 6.2],
    [0.85, 0.9, 0.25, 0.08],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const curtainPartTekka = interpolate(
    localSec,
    [85.2, 86.2, 108.0],
    [0.08, 0.78, 0.75],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const curtainParted = localSec < 85.0 ? curtainPartEnter : curtainPartTekka;

  // ---------------- Latifa Choreography ----------------
  // Seg 61: enters doorway (1490 -> 1305); Seg 70: 6-frame anticipation dip + leap backward (1305 -> 1390)
  const latifaLeapStartFrame = Math.round((SEG70_START + 0.15) * FPS);
  const latifaLandFrame = Math.round((SEG70_START + 1.15) * FPS);
  const latifaLeapAnticipation = computeAnticipation(
    frame,
    latifaLeapStartFrame,
    FPS,
    { windupFrames: 6, windupAmount: 10, squashAmount: 0.16 }
  );
  const latifaEnterProgress = interpolate(localSec, [0.4, SEG61_END - 0.6], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const latifaLeapProgress = interpolate(
    localSec,
    [SEG70_START + 0.15, SEG70_START + 1.15],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const latifaLeapArc = computeArcPosition(
    latifaLeapProgress,
    { x: LATIFA_CENTER_X, y: latifaY },
    { x: LATIFA_LEAP_X, y: latifaY },
    44
  );
  const latifaSquash = computeSquashStretch(frame, latifaLandFrame, FPS, 0.16);
  const latifaFollow = computeFollowThrough(frame, latifaLandFrame, FPS, {
    amplitude: 7,
  });

  const latifaWalkingIn = localSec >= 0.4 && localSec < SEG61_END - 0.6;
  const latifaX =
    localSec < SEG70_START + 0.15
      ? 1490 +
        (LATIFA_CENTER_X - 1490) * latifaEnterProgress +
        latifaLeapAnticipation.offset
      : latifaLeapArc.x;
  const latifaCurrY =
    localSec < SEG70_START + 0.15 ? latifaY : latifaLeapArc.y;
  const latifaSquashX =
    frame < latifaLandFrame
      ? latifaLeapAnticipation.squashX
      : latifaSquash.scaleX;
  const latifaSquashY =
    frame < latifaLandFrame
      ? latifaLeapAnticipation.squashY
      : latifaSquash.scaleY;

  const isFreezeBeat =
    localSec >= RECORD_SCRATCH_SEC && localSec < RECORD_SCRATCH_SEC + 1.3;

  const latifaExpression = isFreezeBeat
    ? "shocked"
    : localSec < SEG67_START
      ? "gentle"
      : localSec < SEG70_START
        ? "shocked"
        : localSec < SEG72_START
          ? "scared"
          : localSec < RECORD_SCRATCH_SEC
            ? "angry"
            : localSec < SEG79_START
              ? "relieved"
              : "gentle";

  const latifaGesture = isFreezeBeat
    ? "plead"
    : localSec < SEG67_START
      ? "idle"
      : localSec < SEG72_START
        ? "handOnHeart"
        : localSec < RECORD_SCRATCH_SEC
          ? "coverFace"
          : localSec < SEG79_START
            ? "idle"
            : "handOnHeart";

  const latifaHeadTilt =
    localSec < SEG67_START
      ? 8
      : localSec < SEG74_START
        ? -4
        : localSec >= SEG79_START
          ? -6
          : 2;

  // ---------------- Rahela Choreography ----------------
  const rahelaEnterProgress = interpolate(localSec, [0.0, SEG61_END - 1.1], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rahelaStepBackProgress = interpolate(
    localSec,
    [SEG70_START, SEG70_START + 0.9],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const rahelaX =
    localSec < SEG70_START
      ? 1460 + (RAHELA_ESCORT_X - 1460) * rahelaEnterProgress
      : RAHELA_ESCORT_X + (RAHELA_BACK_X - RAHELA_ESCORT_X) * rahelaStepBackProgress;
  const rahelaWalking = localSec >= 0.0 && localSec < SEG61_END - 1.1;

  // Mutually exclusive bowl drop switch at BOWL_SHATTER_SEC (89.75s)
  const bowlDropped = localSec >= BOWL_SHATTER_SEC;
  const bowlFalling =
    localSec >= BOWL_SHATTER_SEC - 0.75 && localSec < BOWL_SHATTER_SEC;
  const bowlFallT = interpolate(
    localSec,
    [BOWL_SHATTER_SEC - 0.75, BOWL_SHATTER_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fallingBowlPos = computeArcPosition(
    bowlFallT,
    { x: rahelaX - 38, y: 520 },
    PROJECT14_COORDINATES.drawingRoomShatteredBowlPos,
    55
  );

  const rahelaExpression = isFreezeBeat
    ? "shocked"
    : localSec < SEG70_START
      ? localSec >= SEG62_START && localSec < SEG63_START
        ? "gentle"
        : "neutral"
      : localSec < SEG72_START
        ? "shocked"
        : localSec < RECORD_SCRATCH_SEC
          ? "angry"
          : "shocked";

  // Keep leftWrist down whenever Rahela holds the sweet plate (< BOWL_SHATTER_SEC - 0.75)
  const rahelaHoldingPlate = localSec < BOWL_SHATTER_SEC - 0.75;
  const rahelaGesture = !rahelaHoldingPlate
    ? "coverFace"
    : isFreezeBeat
      ? "idle"
      : localSec >= SEG62_START && localSec < SEG63_START
        ? "comfortReach"
        : localSec >= SEG70_START && localSec < SEG72_START
          ? "handOnHeart"
          : localSec >= SEG72_START && localSec < SEG73_START
            ? "waveOff"
            : localSec >= SEG73_START && localSec < RECORD_SCRATCH_SEC
              ? "handOnHeart"
              : localSec >= RECORD_SCRATCH_SEC
                ? "handOnHeart"
                : "idle";

  // ---------------- Makbul Choreography ----------------
  const makbulExplodeRed = interpolate(
    localSec,
    [SEG71_START, SEG73_START + 0.5, RECORD_SCRATCH_SEC, RECORD_SCRATCH_SEC + 0.6],
    [0, 0.85, 0.85, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const makbulExpression = isFreezeBeat
    ? "shocked"
    : localSec >= SEG63_START && localSec < SEG64_START
      ? "relieved"
      : localSec >= SEG70_START && localSec < SEG71_START
        ? "shocked"
        : localSec >= SEG71_START && localSec < RECORD_SCRATCH_SEC
          ? "angry"
          : localSec >= RECORD_SCRATCH_SEC
            ? "shocked"
            : "neutral";

  const makbulGesture = isFreezeBeat
    ? "armsOutPanic"
    : localSec >= SEG63_START && localSec < SEG64_START
      ? "comfortReach"
      : localSec >= SEG70_START && localSec < SEG72_START
        ? "armsOutPanic"
        : localSec >= SEG72_START && localSec < SEG73_START
          ? "handsOnHead"
          : localSec >= SEG73_START && localSec < RECORD_SCRATCH_SEC
            ? "armsOutPanic"
            : localSec >= RECORD_SCRATCH_SEC
              ? "armsOutPanic"
              : "idle";

  // ---------------- Alamgir Choreography ----------------
  const alamgirHopAnticipation = computeAnticipation(frame, ALAMGIR_HOP_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 16,
    squashAmount: 0.14,
  });
  const alamgirKneelAnticipation = computeAnticipation(
    frame,
    ALAMGIR_KNEEL_FRAME,
    FPS,
    { windupFrames: 7, windupAmount: 10, squashAmount: 0.15 }
  );
  const alamgirKneelSquash = computeSquashStretch(
    frame,
    ALAMGIR_KNEEL_FRAME,
    FPS,
    0.16
  );

  const alamgirStepForward = interpolate(
    localSec,
    [SEG66_START + 0.2, SEG67_START + 0.3],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const alamgirStepBack = interpolate(
    localSec,
    [SEG74_START + 0.4, SEG75_START],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const alamgirX =
    localSec < SEG66_START
      ? ALAMGIR_SOFA_X + alamgirHopAnticipation.offset
      : localSec < SEG74_START
        ? ALAMGIR_SOFA_X + (ALAMGIR_MEASURE_X - ALAMGIR_SOFA_X) * alamgirStepForward
        : ALAMGIR_MEASURE_X + (ALAMGIR_STAND_X - ALAMGIR_MEASURE_X) * alamgirStepBack;

  const isKneeling = localSec >= SEG67_START + 0.6 && localSec < SEG74_START + 0.5;
  const tapeMode: "none" | "tuckedUnderArm" | "inHand" | "extended" =
    localSec < SEG66_START + 1.8
      ? "none"
      : localSec < TAPE_ZIP_SEC
        ? "inHand"
        : localSec < SEG74_START
          ? "extended"
          : "inHand";

  const tapeLengthPx = Math.round(
    interpolate(localSec, [TAPE_ZIP_SEC, SEG67_START + 1.2, SEG69_END], [42, 78, 74], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const alamgirExpression = isFreezeBeat
    ? "shocked"
    : localSec < SEG64_START + 1.0
      ? "shocked"
      : localSec < SEG66_START
        ? "gentle"
        : localSec < SEG70_START
          ? "gentle"
          : localSec < SEG74_START
            ? "shocked"
            : localSec < SEG75_START
              ? "ashamed"
              : localSec < RECORD_SCRATCH_SEC
                ? "shocked"
                : "ashamed";

  const alamgirGesture = isFreezeBeat
    ? "handOnHeart"
    : localSec >= TAPE_ZIP_SEC && localSec < SEG74_START
      ? "comfortReach"
      : localSec >= SEG74_START && localSec < RECORD_SCRATCH_SEC
        ? "plead"
        : localSec >= RECORD_SCRATCH_SEC
          ? "handOnHeart"
          : localSec >= SEG65_START && localSec < SEG66_START
            ? "handOnHeart"
            : "idle";

  const showChomchomInHand = localSec >= SEG64_START - 0.3 && localSec < SEG66_START;
  const showLightbulb = localSec >= SEG64_START + 2.2 && localSec < SEG66_START + 0.3;
  const lightbulbPop = spring({
    frame: Math.max(0, frame - Math.round((SEG64_START + 2.2) * FPS)),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  // ---------------- Tekka Peeking in Doorway (Seg 76–79) ----------------
  const showLatifaAtDoor = localSec < 3.4;
  const showTekka = localSec >= RECORD_SCRATCH_SEC + 0.2;
  const tekkaPeekProgress = interpolate(
    localSec,
    [RECORD_SCRATCH_SEC + 0.2, RECORD_SCRATCH_SEC + 1.2],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const tekkaX = 1650 + (TEKKA_DOOR_X - 1650) * tekkaPeekProgress;

  // ---------------- Lighting Mood ----------------
  const isEntranceBansuri = localSec < SEG64_START;
  const isConfrontation =
    localSec >= SEG70_START && localSec < RECORD_SCRATCH_SEC + 0.5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Drawing Room Backdrop */}
          <DrawingRoomBackdrop
            sharbatOnTable={true}
            bowlDropped={bowlDropped}
            curtainParted={curtainParted}
            hideCurtain={showLatifaAtDoor || showTekka}
          />

          {/* 2. Ambient Life Behind Foreground Actors */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene4.setting}
            mood={AMBIENT_LAYER_MAP.scene4.mood}
            wind={AMBIENT_LAYER_MAP.scene4.wind}
            wallY={AMBIENT_LAYER_MAP.scene4.wallY}
            groundY={AMBIENT_LAYER_MAP.scene4.groundY}
            lampPos={AMBIENT_LAYER_MAP.scene4.lampPos}
            steamPos={AMBIENT_LAYER_MAP.scene4.steamPos}
            fanPos={AMBIENT_LAYER_MAP.scene4.fanPos}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* 3. Cast Layer — strict 180-degree eyeline & clear separation */}
          {/* Makbul (Left anchor, facing right) */}
          <MakbulCharacter
            x={MAKBUL_X}
            y={makbulY}
            flipX={false}
            expression={makbulExpression}
            gesture={makbulGesture}
            pointingRight={localSec >= SEG73_START && localSec < SEG74_START}
            faceRedness={makbulExplodeRed}
            tremble={localSec >= SEG73_START && localSec < SEG74_START}
            sweatDrop={localSec >= RECORD_SCRATCH_SEC && localSec < SEG78_START}
            mouthOpen={makbulMouth}
            bodyLean={
              localSec >= SEG73_START && localSec < SEG74_START
                ? 8
                : localSec >= RECORD_SCRATCH_SEC
                  ? -4
                  : 2
            }
            headTilt={localSec >= SEG63_START && localSec < SEG64_START ? -3 : 0}
            lookX={3}
            lookY={1}
          />

          {/* Alamgir (Center-left, facing right toward Latifa) */}
          <AlamgirCharacter
            x={alamgirX}
            y={alamgirY}
            flipX={false}
            pose={isKneeling ? "kneel" : "front"}
            tapeMode={tapeMode}
            tapeLengthPx={tapeLengthPx}
            expression={alamgirExpression}
            gesture={alamgirGesture}
            mouthOpen={alamgirMouth}
            sweatDrop={localSec >= SEG73_START && localSec < SEG78_START}
            headTilt={
              localSec >= SEG74_START && localSec < RECORD_SCRATCH_SEC
                ? 10
                : isKneeling
                  ? -4
                  : 0
            }
            bodyLean={isKneeling ? 5 : localSec >= SEG74_START ? -3 : 2}
            squashX={
              isKneeling
                ? alamgirKneelSquash.scaleX
                : alamgirHopAnticipation.squashX
            }
            squashY={
              isKneeling
                ? alamgirKneelSquash.scaleY
                : alamgirHopAnticipation.squashY
            }
            followThroughLag={computeFollowThrough(frame, ALAMGIR_KNEEL_FRAME, FPS, {
              amplitude: 5,
            })}
            lookX={3}
            lookY={localSec >= SEG74_START && localSec < SEG75_START ? 3 : 0}
          />

          {/* Chomchom sweet in Alamgir's hand during seg 64–65 */}
          {showChomchomInHand && (
            <g transform={`translate(${alamgirX + 42}, ${alamgirY + 52})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={11}
                ry={7}
                fill="#9a3412"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
              <circle cx={-3} cy={-2} r={2} fill="#fef3c7" />
              <circle cx={4} cy={1} r={1.8} fill="#fef3c7" />
            </g>
          )}

          {/* Cartoon glowing lightbulb over Alamgir's head at seg 64 end -> 65 */}
          {showLightbulb && (
            <g
              transform={`translate(${alamgirX}, ${alamgirY - 148}) scale(${0.65 + lightbulbPop * 0.42})`}
            >
              <circle cx={0} cy={0} r={34} fill="#fef08a" opacity={0.38} />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={Math.cos(rad) * 24}
                    y1={Math.sin(rad) * 24}
                    x2={Math.cos(rad) * 36}
                    y2={Math.sin(rad) * 36}
                    stroke="#facc15"
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                );
              })}
              <path
                d="M -14 4 C -18 -14, 18 -14, 14 4 C 11 12, 8 15, 8 20 L -8 20 C -8 15, -11 12, -14 4 Z"
                fill="#fef08a"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <rect
                x={-7}
                y={20}
                width={14}
                height={8}
                rx={2}
                fill="#94a3b8"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          )}

          {/* Latifa (Center-right, facing left toward Alamgir) */}
          <LatifaCharacter
            x={latifaX}
            y={latifaCurrY}
            flipX={true}
            pose={latifaWalkingIn ? "sideWalk" : "front"}
            walkPhase={latifaWalkingIn ? frame * 0.28 : 0}
            ghomta={true}
            holdingSweetTray={true}
            expression={latifaExpression}
            gesture={latifaGesture}
            mouthOpen={latifaMouth}
            sweatDrop={localSec >= SEG70_START && localSec < SEG74_START}
            headTilt={latifaHeadTilt}
            bodyLean={
              localSec >= SEG70_START && localSec < RECORD_SCRATCH_SEC ? -6 : 2
            }
            squashX={latifaSquashX}
            squashY={latifaSquashY}
            followThroughLag={latifaFollow}
            lookX={3}
            lookY={localSec < SEG67_START ? 2 : 0}
          />

          {/* Rahela (Right of Latifa, facing left) */}
          <RahelaCharacter
            x={rahelaX}
            y={rahelaY}
            flipX={true}
            pose={rahelaWalking ? "sideWalk" : "front"}
            walkPhase={rahelaWalking ? frame * 0.26 : 0}
            holdingSweetPlate={rahelaHoldingPlate}
            aanchalCoverMouth={!rahelaHoldingPlate}
            expression={rahelaExpression}
            gesture={rahelaGesture}
            mouthOpen={rahelaMouth}
            bodyLean={
              localSec >= SEG72_START && localSec < SEG73_START
                ? 6
                : localSec >= RECORD_SCRATCH_SEC
                  ? -4
                  : 0
            }
            headTilt={localSec >= SEG72_START && localSec < SEG73_START ? -4 : 2}
            lookX={3}
            lookY={1}
          />

          {/* Falling sweet bowl arc right before shatter */}
          {bowlFalling && (
            <g transform={`translate(${fallingBowlPos.x}, ${fallingBowlPos.y}) rotate(${bowlFallT * 140})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={24}
                ry={11}
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <ellipse cx={-6} cy={-4} rx={7} ry={4.5} fill="#9a3412" stroke={OUTLINE} strokeWidth={2} />
              <ellipse cx={8} cy={-3} rx={7} ry={4.5} fill="#fde68a" stroke={OUTLINE} strokeWidth={2} />
            </g>
          )}

          {/* Tekka peeking from doorway (x = 1580) during Seg 76–79 */}
          {showTekka && (
            <TekkaCharacter
              x={tekkaX}
              y={tekkaY}
              flipX={true}
              expression={
                localSec >= SEG78_START && localSec < SEG79_START
                  ? "scared"
                  : localSec >= SEG79_START
                    ? "relieved"
                    : "shocked"
              }
              gesture={
                localSec >= SEG78_START && localSec < SEG79_START
                  ? "handsOnHead"
                  : localSec >= SEG79_START
                    ? "handOnHeart"
                    : isFreezeBeat
                      ? "handsOnHead"
                      : "plead"
              }
              sweatDrop={localSec < SEG79_START}
              tremble={localSec >= SEG78_START && localSec < SEG79_START}
              mouthOpen={tekkaMouth}
              bodyLean={localSec >= SEG78_START ? -5 : 3}
              lookX={3}
              lookY={1}
            />
          )}

          {/* Bead curtain foreground strip while Latifa enters or Tekka peeks from doorway */}
          {(showLatifaAtDoor || showTekka) && (
            <CurtainForegroundStrip curtainParted={curtainParted} />
          )}
        </svg>
      </CameraShotRig>

      {/* Cartoon SpeedLines on tape hop, tape zip, Latifa's leap & record scratch */}
      <SpeedLines
        startFrame={ALAMGIR_HOP_FRAME}
        durationFrames={5}
        direction="right"
        color="#fef08a"
        opacity={0.55}
      />
      <SpeedLines
        startFrame={TAPE_ZIP_FRAME}
        durationFrames={6}
        direction="right"
        color="#facc15"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={LATIFA_LEAP_FRAME}
        durationFrames={7}
        direction="right"
        opacity={0.65}
      />
      <SpeedLines
        startFrame={RECORD_SCRATCH_FRAME}
        durationFrames={6}
        direction="radial"
        color="#fef08a"
        opacity={0.7}
      />

      {/* Emotional & Comedic Spotlights */}
      {isEntranceBansuri && (
        <DramaticSpotlight
          xPct={60}
          yPct={48}
          color="rgba(253, 224, 71, 0.22)"
          darkness={0.34}
        />
      )}
      {isConfrontation && (
        <DramaticSpotlight
          xPct={54}
          yPct={45}
          color="rgba(254, 226, 226, 0.14)"
          darkness={0.42}
        />
      )}

      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={isConfrontation ? 0.3 : 0.24} />
    </AbsoluteFill>
  );
};
