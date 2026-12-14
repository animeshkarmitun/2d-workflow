import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  AmbientSceneLayer,
  FlyingBirds,
} from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_CONFIG,
  HandWithNoteOrDoll,
  PROJECT15_COORDINATES,
  ShalbonDayPlatformBackdrop,
} from "../components/Backdrops";
import {
  KajolCharacter,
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

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s3Start).toFixed(3));

// Exact Scene 3 segment & SFX anchor timings (relative to s3Start = 235.935s)
const KAJOL_STOP_WINDOW_SEC = localSecOf(seg(35).endSec); // ~10.29s
const SHUVRO_LEAVE_WINDOW_SEC = localSecOf(seg(40).endSec - 0.6); // ~35.48s
const SHUVRO_STEPDOWN_START_SEC = localSecOf(seg(41).startSec); // ~36.48s
const SHUVRO_LAND_SEC = localSecOf(seg(41).startSec + 1.8); // ~38.28s
const SHUVRO_STEPDOWN_FRAME = Math.round(SHUVRO_STEPDOWN_START_SEC * FPS);
const SHUVRO_LAND_FRAME = Math.round(SHUVRO_LAND_SEC * FPS);

const KAJOL_POINT_START_SEC = localSecOf(seg(43).startSec); // ~48.79s
const KAJOL_POINT_END_SEC = localSecOf(seg(43).endSec); // ~54.23s
const KAJOL_FLOOD_START_SEC = localSecOf(seg(45).startSec); // ~60.20s
const KAJOL_FLOOD_END_SEC = localSecOf(seg(46).endSec); // ~75.82s

// Guard whistle SFX: seg(47).endSec - 0.1
const WHISTLE_SEC = localSecOf(seg(47).endSec - 0.1); // ~84.14s
const WHISTLE_FRAME = Math.round(WHISTLE_SEC * FPS);

const SHUVRO_PULL_NOTE_SEC = localSecOf(seg(49).startSec + 2.4); // ~94.82s
const CONTACT_APPROACH_START_SEC = localSecOf(seg(50).startSec); // ~97.73s
const CONTACT_HOLD_START_SEC = localSecOf(seg(50).startSec + 0.8); // ~98.53s

// Shot S092 dedicated articulated hand-exchange insert
const S092_START_SEC = localSecOf(SHOT_TIMES.S092.startSec);
const S092_END_SEC = localSecOf(SHOT_TIMES.S092.endSec);

const DOLL_HANDOFF_SEC = localSecOf(seg(51).startSec + 2.5); // ~107.64s

// Train departure SFX: seg(54).endSec - 0.15
const DEPART_SEC = localSecOf(seg(54).endSec - 0.15); // ~127.15s
const DEPART_FRAME = Math.round(DEPART_SEC * FPS);
const BOARD_START_SEC = DEPART_SEC + 0.35;
const BOARD_LAND_SEC = BOARD_START_SEC + 1.15;
const BOARD_START_FRAME = Math.round(BOARD_START_SEC * FPS);
const BOARD_LAND_FRAME = Math.round(BOARD_LAND_SEC * FPS);

// Stage coordinates (keeping y <= 780)
const GROUND_Y = PROJECT15_COORDINATES.groundY; // 692
const SHUVRO_PLATFORM_Y = groundYFor("shuvro", GROUND_Y); // 510
const KAJOL_PLATFORM_Y = groundYFor("kajol", GROUND_Y); // 521
const TRAIN_WIN_X = PROJECT15_COORDINATES.trainWindowCenterX; // 330
const TRAIN_DOOR_X = PROJECT15_COORDINATES.trainDoorwayX; // 540
const KAJOL_AT_WINDOW_X = 435;
const SHUVRO_TALK_X = 540;
const KAJOL_TALK_X = 715; // 175px apart (~1 arm's length)
const SHUVRO_CONTACT_X = 570;
const KAJOL_CONTACT_X = 718; // 148px apart (~148 * scale contact spacing)

const SCENE3_SHOTS: CameraShot[] = [
  // Phase A: Seg 34–40 — Morning sunlight, Kajol stops below Shuvro's window
  s3Shot("S064", { fromZoom: 1.0, toZoom: 1.09, focusX: 820, focusY: 470 }),
  s3Shot("S065", { fromZoom: 1.12, toZoom: 1.24, focusX: 640, focusY: 480 }),
  s3Shot("S066", { fromZoom: 1.32, toZoom: 1.48, focusX: 405, focusY: 458 }),
  s3Shot("S067", { fromZoom: 1.85, toZoom: 1.94, focusX: TRAIN_WIN_X, focusY: 418 }),
  s3Shot("S068", { fromZoom: 1.86, toZoom: 1.96, focusX: KAJOL_AT_WINDOW_X, focusY: 448 }),
  s3Shot("S069", { fromZoom: 1.50, toZoom: 1.58, focusX: 392, focusY: 450 }),
  s3Shot("S070", { fromZoom: 1.85, toZoom: 1.93, focusX: KAJOL_AT_WINDOW_X, focusY: 452 }),
  s3Shot("S071", { fromZoom: 1.88, toZoom: 1.96, focusX: TRAIN_WIN_X, focusY: 418 }),
  s3Shot("S072", { fromZoom: 1.52, toZoom: 1.60, focusX: 392, focusY: 450 }),
  s3Shot("S073", { fromZoom: 1.45, toZoom: 1.24, focusX: 470, focusY: 475 }),

  // Phase B: Seg 41–47 — Shuvro steps onto platform, 180-deg eyeline conversation
  s3Shot("S074", { fromZoom: 1.24, toZoom: 1.36, focusX: 585, focusY: 515 }),
  s3Shot("S075", { fromZoom: 1.46, toZoom: 1.56, focusX: 628, focusY: 495 }),
  s3Shot("S076", { fromZoom: 1.72, toZoom: 1.84, focusX: SHUVRO_TALK_X, focusY: 472 }),
  s3Shot("S077", { fromZoom: 1.58, toZoom: 1.68, focusX: 645, focusY: 485 }),
  s3Shot("S078", { fromZoom: 1.85, toZoom: 1.93, focusX: KAJOL_TALK_X, focusY: 468 }),
  s3Shot("S079", { fromZoom: 1.48, toZoom: 1.56, focusX: 635, focusY: 490 }),
  s3Shot("S080", { fromZoom: 1.86, toZoom: 1.94, focusX: SHUVRO_TALK_X, focusY: 465 }),
  s3Shot("S081", { fromZoom: 1.50, toZoom: 1.58, focusX: 628, focusY: 490 }),
  s3Shot("S082", { fromZoom: 1.88, toZoom: 1.98, focusX: KAJOL_TALK_X, focusY: 470 }),
  s3Shot("S083", { fromZoom: 1.52, toZoom: 1.60, focusX: 628, focusY: 492 }),
  s3Shot("S084", { fromZoom: 1.85, toZoom: 1.93, focusX: KAJOL_TALK_X, focusY: 470 }),
  s3Shot("S085", { fromZoom: 1.86, toZoom: 1.94, focusX: SHUVRO_TALK_X, focusY: 466 }),
  s3Shot("S086", { fromZoom: 1.46, toZoom: 1.54, focusX: 628, focusY: 492 }),
  s3Shot("S087", { fromZoom: 1.86, toZoom: 1.96, focusX: KAJOL_TALK_X, focusY: 470 }),

  // Phase C: Seg 48–56 — Guard whistle, 10-taka & clay doll contact exchange, departure
  s3Shot("S088", {
    fromZoom: 1.06,
    toZoom: 1.15,
    focusX: 680,
    focusY: 475,
    shakeEvents: [{ startFrame: WHISTLE_FRAME, durationFrames: 12, intensity: 4.5 }],
  }),
  s3Shot("S089", { fromZoom: 1.38, toZoom: 1.48, focusX: 655, focusY: 485 }),
  s3Shot("S090", { fromZoom: 1.72, toZoom: 1.84, focusX: SHUVRO_CONTACT_X, focusY: 470 }),
  s3Shot("S091", { fromZoom: 1.52, toZoom: 1.62, focusX: 644, focusY: 495 }),
  s3Shot("S092", { fromZoom: 1.0, toZoom: 1.06, focusX: 960, focusY: 540 }), // Full-frame hand insert
  s3Shot("S093", { fromZoom: 1.90, toZoom: 1.98, focusX: KAJOL_CONTACT_X, focusY: 468 }),
  s3Shot("S094", { fromZoom: 1.90, toZoom: 1.98, focusX: SHUVRO_CONTACT_X, focusY: 462 }),
  s3Shot("S095", { fromZoom: 1.52, toZoom: 1.60, focusX: 644, focusY: 492 }),
  s3Shot("S096", { fromZoom: 1.86, toZoom: 1.94, focusX: SHUVRO_CONTACT_X, focusY: 462 }),
  s3Shot("S097", { fromZoom: 1.88, toZoom: 1.96, focusX: KAJOL_CONTACT_X, focusY: 468 }),
  s3Shot("S098", { fromZoom: 1.52, toZoom: 1.60, focusX: 644, focusY: 492 }),
  s3Shot("S099", { fromZoom: 1.54, toZoom: 1.42, focusX: 625, focusY: 495 }),
  s3Shot("S100", {
    fromZoom: 1.26,
    toZoom: 1.36,
    focusX: 540,
    focusY: 500,
    handheldIntensity: 1.3,
  }),
  s3Shot("S101", { fromZoom: 1.18, toZoom: 1.04, focusX: 690, focusY: 485 }),
  s3Shot("S102", { fromZoom: 1.55, toZoom: 1.86, focusX: KAJOL_CONTACT_X, focusY: 468 }),
  s3Shot("S103", { fromZoom: 1.86, toZoom: 2.02, focusX: KAJOL_CONTACT_X, focusY: 465 }),
];

function getActiveShotZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ?? shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

/** Dedicated articulated hand-exchange close-up for S092 */
const NoteExchangeInsertView: React.FC<{ localSec: number }> = ({ localSec }) => {
  const progress = interpolate(localSec, [S092_START_SEC, S092_END_SEC], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shuvroHandX = interpolate(progress, [0, 0.72, 1], [670, 825, 835]);
  const kajolHandX = interpolate(progress, [0, 0.72, 1], [1250, 1110, 1102]);
  const noteDropY = interpolate(progress, [0.45, 0.85, 1], [-18, 8, 8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const touchGlow = interpolate(progress, [0.55, 0.85, 1], [0, 0.55, 0.42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="s3InsertBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="55%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="s3TouchGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={touchGlow} />
          <stop offset="100%" stopColor="#fef08a" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Soft sunlit morning platform bokeh */}
      <rect x={0} y={0} width={1920} height={1080} fill="url(#s3InsertBg)" />
      <ellipse cx={420} cy={290} rx={260} ry={180} fill="#fef9c3" opacity={0.35} />
      <ellipse cx={1480} cy={320} rx={300} ry={200} fill="#fde68a" opacity={0.3} />
      <rect x={0} y={640} width={1920} height={440} fill="#92400e" opacity={0.35} />

      {/* Gentle breeze stillness glow at fingertips */}
      <circle cx={960} cy={465} r={240} fill="url(#s3TouchGlow)" />

      {/* Kajol's open palm & bangles on right (flipped left toward center) */}
      <g transform={`translate(${kajolHandX.toFixed(1)}, ${478 + noteDropY * 0.2}) scale(-2.35, 2.35)`}>
        <HandWithNoteOrDoll
          mode="reaching"
          skinTone="#d99f76"
          skinShadow="#bf835a"
          cuffColor="#2563eb"
        />
        {/* Red & yellow clay bangles on Kajol's wrist */}
        <rect x={-36} y={-16} width={6} height={34} rx={3} fill="#dc2626" stroke="#0f172a" strokeWidth={2.2} />
        <rect x={-29} y={-16} width={5} height={34} rx={2.5} fill="#facc15" stroke="#0f172a" strokeWidth={2} />
      </g>

      {/* Shuvro's hand placing the crisp 10-taka note gently into Kajol's palm */}
      <g transform={`translate(${shuvroHandX.toFixed(1)}, ${(448 + noteDropY).toFixed(1)}) scale(2.35)`}>
        <HandWithNoteOrDoll
          mode="note"
          skinTone="#e0ab82"
          skinShadow="#c98f66"
          cuffColor="#7c2d12"
        />
      </g>
    </svg>
  );
};

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const currentZoom = getActiveShotZoom(SCENE3_SHOTS, localSec);

  const shuvroMouth = getCharacterMouth("shuvro", globalSec);
  const kajolMouth = getCharacterMouth("kajol", globalSec);

  // Train departure glide after guard whistle & boarding
  const trainX =
    localSec < DEPART_SEC
      ? 0
      : interpolate(localSec, [DEPART_SEC, localSecOf(SCENE_TIMES.s3End)], [0, -900], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const showGuardFlag = localSec >= WHISTLE_SEC;
  const isNoteInsert = localSec >= S092_START_SEC && localSec < S092_END_SEC;

  // --- Kajol Position & Acting ---
  let kajolX: number = KAJOL_AT_WINDOW_X;
  let kajolPose: "front" | "sideWalk" = "front";
  let kajolWalkCycle = 0;

  if (localSec < KAJOL_STOP_WINDOW_SEC) {
    // Walks in along red-earth platform from right to below Shuvro's window
    const walkT = interpolate(localSec, [0.4, KAJOL_STOP_WINDOW_SEC - 0.6], [0, 1], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    kajolX = interpolate(walkT, [0, 1], [940, KAJOL_AT_WINDOW_X]);
    if (walkT > 0 && walkT < 0.98) {
      kajolPose = "sideWalk";
      kajolWalkCycle = frame * 0.24;
    }
  } else if (
    localSec >= SHUVRO_LEAVE_WINDOW_SEC &&
    localSec < SHUVRO_STEPDOWN_START_SEC + 2.2
  ) {
    // Steps politely to right side of train doorway as Shuvro comes down (180-deg eyeline)
    const shiftT = interpolate(
      localSec,
      [SHUVRO_LEAVE_WINDOW_SEC, SHUVRO_STEPDOWN_START_SEC + 2.0],
      [0, 1],
      { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    kajolX = interpolate(shiftT, [0, 1], [KAJOL_AT_WINDOW_X, KAJOL_TALK_X]);
    if (shiftT > 0.02 && shiftT < 0.96) {
      kajolPose = "sideWalk";
      kajolWalkCycle = frame * 0.22;
    }
  } else if (localSec >= SHUVRO_STEPDOWN_START_SEC + 2.2 && localSec < CONTACT_APPROACH_START_SEC) {
    kajolX = KAJOL_TALK_X;
  } else {
    kajolX = interpolate(
      localSec,
      [CONTACT_APPROACH_START_SEC, CONTACT_HOLD_START_SEC],
      [KAJOL_TALK_X, KAJOL_CONTACT_X],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
  }

  const kajolFollowThrough = computeFollowThrough(frame, WHISTLE_FRAME, FPS, {
    delayFrames: 4,
    amplitude: 9,
  });

  const isKajolPointing =
    localSec >= KAJOL_POINT_START_SEC && localSec <= KAJOL_POINT_END_SEC;
  const isKajolFloodStory =
    localSec >= KAJOL_FLOOD_START_SEC && localSec <= KAJOL_FLOOD_END_SEC;
  const isContactExchange =
    localSec >= CONTACT_HOLD_START_SEC && localSec < DOLL_HANDOFF_SEC;
  const hasKajolGivenDoll = localSec >= DOLL_HANDOFF_SEC;

  let kajolGesture:
    | "idle"
    | "plead"
    | "handOnHeart"
    | "holdHandRight"
    | "waveOff" = "idle";
  if (hasKajolGivenDoll) {
    kajolGesture = "handOnHeart";
  } else if (isContactExchange) {
    kajolGesture = "holdHandRight";
  } else if (localSec >= localSecOf(seg(37).startSec) && localSec <= localSecOf(seg(39).endSec)) {
    kajolGesture = "plead";
  } else if (isKajolFloodStory) {
    kajolGesture = "handOnHeart";
  } else if (localSec >= DEPART_SEC + 1.5) {
    kajolGesture = "handOnHeart";
  }

  const kajolExpression = isKajolFloodStory
    ? "sad"
    : localSec >= WHISTLE_SEC && localSec < WHISTLE_SEC + 1.4
      ? "shocked"
      : "gentle";

  const kajolFacing: "left" | "right" =
    kajolPose === "sideWalk" && kajolX <= KAJOL_AT_WINDOW_X + 20 ? "left" : kajolPose === "sideWalk" ? "right" : "left";

  // --- Shuvro Position & Acting (Mutually Exclusive Phases: Window vs Platform/Train) ---
  const isShuvroInWindow = localSec < SHUVRO_STEPDOWN_START_SEC;
  const isShuvroBoarding = localSec >= BOARD_START_SEC;

  // Window slide-away before stepping down
  const shuvroWindowOffsetX =
    localSec < SHUVRO_LEAVE_WINDOW_SEC
      ? 0
      : interpolate(
          localSec,
          [SHUVRO_LEAVE_WINDOW_SEC, SHUVRO_STEPDOWN_START_SEC],
          [0, 88],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

  // Step-down anticipation + parabolic arc onto platform
  const stepDownAntic = computeAnticipation(frame, SHUVRO_STEPDOWN_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const stepDownArcT = interpolate(
    localSec,
    [SHUVRO_STEPDOWN_START_SEC, SHUVRO_LAND_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const stepDownArc = computeArcPosition(
    stepDownArcT,
    { x: TRAIN_DOOR_X, y: 458 },
    { x: SHUVRO_TALK_X, y: SHUVRO_PLATFORM_Y },
    34
  );
  const stepDownSquash = computeSquashStretch(frame, SHUVRO_LAND_FRAME, FPS, 0.14);

  // Boarding arc back onto moving train footboard
  const boardAntic = computeAnticipation(frame, BOARD_START_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 8,
    squashAmount: 0.12,
  });
  const boardArcT = interpolate(
    localSec,
    [BOARD_START_SEC, BOARD_LAND_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const boardSquash = computeSquashStretch(frame, BOARD_LAND_FRAME, FPS, 0.12);

  let shuvroX: number = TRAIN_WIN_X;
  let shuvroY = 470;
  let shuvroSquashX = 1;
  let shuvroSquashY = 1;

  if (!isShuvroInWindow && !isShuvroBoarding) {
    if (localSec < SHUVRO_LAND_SEC) {
      shuvroX = stepDownArc.x;
      shuvroY = stepDownArc.y + (stepDownAntic.phase === "windup" ? 6 : 0);
      shuvroSquashX = stepDownSquash.scaleX;
      shuvroSquashY = stepDownSquash.scaleY;
    } else if (localSec < CONTACT_APPROACH_START_SEC) {
      shuvroX = SHUVRO_TALK_X;
      shuvroY = SHUVRO_PLATFORM_Y;
      shuvroSquashX = stepDownSquash.scaleX;
      shuvroSquashY = stepDownSquash.scaleY;
    } else if (localSec < BOARD_START_SEC - 0.5) {
      shuvroX = interpolate(
        localSec,
        [CONTACT_APPROACH_START_SEC, CONTACT_HOLD_START_SEC],
        [SHUVRO_TALK_X, SHUVRO_CONTACT_X],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      shuvroY = SHUVRO_PLATFORM_Y;
    } else {
      // Steps back toward train doorway just before hopping onto footboard
      shuvroX = interpolate(
        localSec,
        [BOARD_START_SEC - 0.5, BOARD_START_SEC],
        [SHUVRO_CONTACT_X, TRAIN_DOOR_X + trainX],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      shuvroY =
        SHUVRO_PLATFORM_Y + (boardAntic.phase === "windup" ? 8 : 0);
      shuvroSquashX = boardAntic.squashX;
      shuvroSquashY = boardAntic.squashY;
    }
  } else if (isShuvroBoarding) {
    const footboardPos = computeArcPosition(
      boardArcT,
      { x: TRAIN_DOOR_X + trainX, y: SHUVRO_PLATFORM_Y },
      { x: TRAIN_DOOR_X + trainX, y: 462 },
      38
    );
    shuvroX = footboardPos.x;
    shuvroY = footboardPos.y;
    shuvroSquashX = boardSquash.scaleX;
    shuvroSquashY = boardSquash.scaleY;
  }

  const shuvroFollowThrough = computeFollowThrough(frame, WHISTLE_FRAME, FPS, {
    delayFrames: 2,
    amplitude: 11,
  });

  let shuvroGesture:
    | "idle"
    | "comfortReach"
    | "holdHandRight"
    | "handOnHeart"
    | "waveOff" = "idle";
  if (isShuvroBoarding) {
    shuvroGesture = "waveOff";
  } else if (isContactExchange) {
    shuvroGesture = "holdHandRight";
  } else if (localSec >= SHUVRO_PULL_NOTE_SEC && localSec < CONTACT_HOLD_START_SEC) {
    shuvroGesture = "comfortReach";
  } else if (
    localSec >= localSecOf(seg(42).startSec) &&
    localSec <= localSecOf(seg(42).endSec)
  ) {
    shuvroGesture = "comfortReach";
  } else if (
    localSec >= localSecOf(seg(52).startSec) &&
    localSec < BOARD_START_SEC
  ) {
    shuvroGesture = "handOnHeart";
  }

  const shuvroExpression =
    localSec >= WHISTLE_SEC && localSec < WHISTLE_SEC + 2.2
      ? "shocked"
      : localSec >= KAJOL_FLOOD_START_SEC && localSec <= KAJOL_FLOOD_END_SEC
        ? "sad"
        : isShuvroBoarding
          ? "relieved"
          : "gentle";

  const shuvroHasNote =
    localSec >= SHUVRO_PULL_NOTE_SEC && localSec < DOLL_HANDOFF_SEC - 2.2;
  const shuvroHasDoll = localSec >= DOLL_HANDOFF_SEC;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        {isNoteInsert ? (
          <NoteExchangeInsertView localSec={localSec} />
        ) : (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <clipPath id="s3TrainWinClip">
                <rect x={266} y={368} width={128} height={76} rx={3} />
              </clipPath>
            </defs>

            {/* 1. Golden morning Shalbon platform & red-green train */}
            <ShalbonDayPlatformBackdrop
              timeOfDay="morning"
              showTrain={true}
              trainX={trainX}
              windowShutterOpen={true}
              showBench={true}
              showGuardFlag={showGuardFlag}
            />

            {/* 2. Living morning ambient life (birds scatter right on guard whistle!) */}
            <AmbientSceneLayer
              {...AMBIENT_CONFIG.morningPlatform}
              cameraZoom={currentZoom}
              scatterAtFrames={[WHISTLE_FRAME]}
              fps={FPS}
            />
            <FlyingBirds
              count={5}
              startX={1040}
              endX={1520}
              y={235}
              variant="flock"
              perchBeforeScatter={true}
              scatterAtFrame={WHISTLE_FRAME}
              fps={FPS}
              opacity={0.68}
            />

            {/* 3A. Shuvro framed cleanly inside open train window (Phase A) */}
            {isShuvroInWindow && (
              <g>
                <g clipPath="url(#s3TrainWinClip)">
                  <ShuvroCharacter
                    x={TRAIN_WIN_X + shuvroWindowOffsetX}
                    y={472}
                    scale={0.8}
                    seated={true}
                    showShadow={false}
                    expression={shuvroExpression}
                    mouthOpen={shuvroMouth}
                    lookX={3}
                    lookY={1}
                    headTilt={localSec >= localSecOf(seg(38).startSec) ? 4 : 0}
                    rimLightColor="#fef08a"
                    rimLightOpacity={0.35}
                  />
                </g>
                {/* Wooden window sill rim so shoulders tuck naturally behind frame */}
                <rect
                  x={262}
                  y={442}
                  width={136}
                  height={8}
                  rx={2}
                  fill="#78350f"
                  stroke="#0f172a"
                  strokeWidth={2.6}
                />
              </g>
            )}

            {/* 3B. Shuvro stepping down / standing on platform / boarding departing train */}
            {!isShuvroInWindow && (
              <ShuvroCharacter
                x={shuvroX}
                y={shuvroY}
                scale={isShuvroBoarding ? 0.94 : 1.0}
                seated={isShuvroBoarding}
                showShadow={!isShuvroBoarding}
                hasBag={true}
                holdingNote={shuvroHasNote}
                holdingDoll={shuvroHasDoll}
                expression={shuvroExpression}
                gesture={shuvroGesture}
                mouthOpen={shuvroMouth}
                lookX={isShuvroBoarding ? 3 : 3}
                lookY={localSec >= localSecOf(seg(42).startSec) && localSec <= localSecOf(seg(42).endSec) ? 2 : 0}
                headTilt={
                  localSec >= KAJOL_FLOOD_START_SEC && localSec <= KAJOL_FLOOD_END_SEC
                    ? -5
                    : 0
                }
                bodyLean={isShuvroBoarding ? 8 : isContactExchange ? 4 : 0}
                squashX={shuvroSquashX}
                squashY={shuvroSquashY}
                followThroughLag={shuvroFollowThrough}
                rimLightColor="#fef08a"
                rimLightOpacity={0.4}
              />
            )}

            {/* Re-draw train doorway yellow grab rail over Shuvro's left grip when boarding */}
            {isShuvroBoarding && (
              <line
                x1={482 + trainX}
                y1={360}
                x2={482 + trainX}
                y2={610}
                stroke="#facc15"
                strokeWidth={6}
                strokeLinecap="round"
              />
            )}

            {/* 4. Kajol on red-earth platform (180-deg eyeline: on right, lookX={-3}) */}
            <KajolCharacter
              x={kajolX}
              y={KAJOL_PLATFORM_Y}
              scale={1.0}
              pose={kajolPose}
              facing={kajolFacing}
              walkCycle={kajolWalkCycle}
              carryingShaji={true}
              holdingDoll={!hasKajolGivenDoll}
              holdingNote={hasKajolGivenDoll}
              pointingRight={isKajolPointing}
              expression={kajolExpression}
              gesture={kajolGesture}
              mouthOpen={kajolMouth}
              lookX={kajolFacing === "left" ? 3 : -3}
              lookY={isShuvroInWindow ? -2 : 0}
              bodyLean={isContactExchange ? -3 : 0}
              headTilt={
                isKajolFloodStory
                  ? 6
                  : localSec >= WHISTLE_SEC && localSec < WHISTLE_SEC + 1.5
                    ? -6
                    : 0
              }
              followThroughLag={kajolFollowThrough}
              rimLightColor="#fef08a"
              rimLightOpacity={0.45}
            />
          </svg>
        )}
      </CameraShotRig>

      {/* Subtle wind streaks when the train departs */}
      <SpeedLines
        startFrame={DEPART_FRAME}
        durationFrames={20}
        direction="right"
        color="#fef3c7"
        opacity={0.32}
        count={14}
      />

      <DustMotes count={22} color="#fef3c7" />
      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
