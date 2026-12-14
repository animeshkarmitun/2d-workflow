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
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_CONFIG,
  ClayDollProp,
  HandWithNoteOrDoll,
  NanaChandimandapBackdrop,
  PROJECT15_COORDINATES,
  TeaCupProp,
} from "../components/Backdrops";
import {
  CousinCharacter,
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

// Exact Scene 4 segment & SFX anchor timings (relative to s4Start = 381.065s)
const S109_START_SEC = localSecOf(SHOT_TIMES.S109.startSec);
const S109_END_SEC = localSecOf(SHOT_TIMES.S109.endSec);

// Tea cup clink SFX: seg(60).endSec - 0.1 (~26.42s)
const TEA_CLINK_SEC = localSecOf(seg(60).endSec - 0.1);
const TEA_CLINK_FRAME = Math.round(TEA_CLINK_SEC * FPS);
const COUSIN_ENTER_START_SEC = TEA_CLINK_SEC - 1.4;
const COUSIN_HANDOFF_START_SEC = TEA_CLINK_SEC + 0.8;
const COUSIN_HANDOFF_END_SEC = COUSIN_HANDOFF_START_SEC + 2.1;
const COUSIN_STEPBACK_END_SEC = COUSIN_HANDOFF_END_SEC + 1.4;

const COUSIN_EXIT_START_SEC = localSecOf(seg(66).endSec - 1.5);
const COUSIN_EXIT_END_SEC = localSecOf(seg(67).endSec + 0.5);

const SHUVRO_STAND_SEC = localSecOf(seg(68).startSec); // ~71.98s
const SHUVRO_STAND_FRAME = Math.round(SHUVRO_STAND_SEC * FPS);

const S133_START_SEC = localSecOf(SHOT_TIMES.S133.startSec);
const S133_END_SEC = localSecOf(SHOT_TIMES.S133.endSec);
const DOLL_PACKED_SEC = S133_END_SEC - 0.4;

// Stage coordinates (all focal elements strictly above y = 780)
const GROUND_Y = PROJECT15_COORDINATES.groundY; // 692
const DAWA_X = PROJECT15_COORDINATES.dawaBenchX; // 620
const DAWA_SEAT_Y = PROJECT15_COORDINATES.dawaSeatedCharY; // 518
const SHUVRO_STAND_X = 735;
const SHUVRO_STAND_Y = groundYFor("shuvro", GROUND_Y); // 510
const COUSIN_GROUND_Y = groundYFor("cousin", GROUND_Y); // 510
const COUSIN_HANDOFF_X = 770; // 770 - 620 = 150px (~150 * scale contact spacing)
const COUSIN_TALK_X = 880;

const SCENE4_SHOTS: CameraShot[] = [
  // Phase A: Seg 57–60 — Chandimandap, shiuli blossoms, Shuvro tracing clay doll
  s4Shot("S104", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 480 }),
  s4Shot("S105", { fromZoom: 1.12, toZoom: 1.24, focusX: 760, focusY: 495 }),
  s4Shot("S106", { fromZoom: 1.38, toZoom: 1.50, focusX: 1520, focusY: 550 }),
  s4Shot("S107", { fromZoom: 1.44, toZoom: 1.54, focusX: DAWA_X, focusY: 475 }),
  s4Shot("S108", { fromZoom: 1.56, toZoom: 1.68, focusX: DAWA_X, focusY: 465 }),
  s4Shot("S109", { fromZoom: 1.0, toZoom: 1.06, focusX: 960, focusY: 540 }), // Doll tracing insert
  s4Shot("S110", { fromZoom: 1.88, toZoom: 1.96, focusX: DAWA_X, focusY: 448 }),
  s4Shot("S111", { fromZoom: 1.30, toZoom: 1.20, focusX: 740, focusY: 495 }),

  // Phase B: Seg 61–67 — Cousin arrives with steaming tea, playful teasing
  s4Shot("S112", { fromZoom: 1.36, toZoom: 1.50, focusX: 715, focusY: 495 }),
  s4Shot("S113", { fromZoom: 1.82, toZoom: 1.92, focusX: COUSIN_TALK_X, focusY: 465 }),
  s4Shot("S114", { fromZoom: 1.86, toZoom: 1.95, focusX: DAWA_X, focusY: 452 }),
  s4Shot("S115", { fromZoom: 1.48, toZoom: 1.56, focusX: 750, focusY: 495 }),
  s4Shot("S116", { fromZoom: 1.85, toZoom: 1.94, focusX: COUSIN_TALK_X, focusY: 465 }),
  s4Shot("S117", { fromZoom: 1.88, toZoom: 1.96, focusX: DAWA_X, focusY: 452 }),
  s4Shot("S118", { fromZoom: 1.46, toZoom: 1.56, focusX: 750, focusY: 495 }),
  s4Shot("S119", { fromZoom: 1.86, toZoom: 1.94, focusX: DAWA_X, focusY: 452 }),
  s4Shot("S120", { fromZoom: 1.84, toZoom: 1.92, focusX: COUSIN_TALK_X, focusY: 465 }),
  s4Shot("S121", { fromZoom: 1.48, toZoom: 1.58, focusX: 750, focusY: 495 }),
  s4Shot("S122", { fromZoom: 1.32, toZoom: 1.18, focusX: 830, focusY: 505 }),
  s4Shot("S123", { fromZoom: 1.22, toZoom: 1.35, focusX: 700, focusY: 495 }),
  s4Shot("S124", { fromZoom: 1.72, toZoom: 1.85, focusX: DAWA_X, focusY: 458 }),

  // Phase C: Seg 68–73 — Packing the handkerchief-wrapped doll, yearning horizon
  s4Shot("S125", { fromZoom: 1.48, toZoom: 1.58, focusX: 680, focusY: 485 }),
  s4Shot("S126", { fromZoom: 1.88, toZoom: 1.96, focusX: SHUVRO_STAND_X, focusY: 438 }),
  s4Shot("S127", { fromZoom: 1.42, toZoom: 1.54, focusX: 1580, focusY: 540 }),
  s4Shot("S128", { fromZoom: 1.54, toZoom: 1.66, focusX: 1460, focusY: 560 }),
  s4Shot("S129", { fromZoom: 1.90, toZoom: 2.00, focusX: SHUVRO_STAND_X, focusY: 438 }),
  s4Shot("S130", { fromZoom: 1.48, toZoom: 1.56, focusX: 685, focusY: 500 }),
  s4Shot("S131", { fromZoom: 1.88, toZoom: 1.98, focusX: SHUVRO_STAND_X, focusY: 438 }),
  s4Shot("S132", { fromZoom: 1.50, toZoom: 1.60, focusX: 685, focusY: 500 }),
  s4Shot("S133", { fromZoom: 1.0, toZoom: 1.06, focusX: 960, focusY: 540 }), // Handkerchief-wrapped doll insert
  s4Shot("S134", { fromZoom: 1.52, toZoom: 1.62, focusX: 685, focusY: 500 }),
  s4Shot("S135", { fromZoom: 1.88, toZoom: 1.96, focusX: SHUVRO_STAND_X, focusY: 438 }),
  s4Shot("S136", { fromZoom: 1.38, toZoom: 1.08, focusX: 900, focusY: 490 }),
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

/** Leather travel bag resting cleanly on the earthen dawa */
const TravelBagOnDawaProp: React.FC<{
  x: number;
  y: number;
  isOpen?: boolean;
  showWrappedDoll?: boolean;
}> = ({ x, y, isOpen = true, showWrappedDoll = false }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={26} rx={52} ry={8} fill="rgba(2, 6, 23, 0.28)" />
    {/* Bag body */}
    <rect
      x={-48}
      y={-18}
      width={96}
      height={44}
      rx={8}
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    {/* Open flap / zipped top */}
    {isOpen ? (
      <path
        d="M -46 -18 L -32 -34 L 46 -34 L 46 -18 Z"
        fill="#451a03"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
    ) : (
      <rect
        x={-48}
        y={-22}
        width={96}
        height={10}
        rx={4}
        fill="#92400e"
        stroke={OUTLINE}
        strokeWidth={3}
      />
    )}
    {/* Brass straps & buckles */}
    {[-22, 22].map((sx) => (
      <g key={sx}>
        <rect x={sx - 4} y={-18} width={8} height={44} fill="#451a03" stroke={OUTLINE} strokeWidth={2} />
        <rect x={sx - 5} y={-2} width={10} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
      </g>
    ))}
    {/* White cotton handkerchief cradling the clay doll inside corner of bag */}
    {showWrappedDoll && (
      <g transform="translate(22, -26)">
        <path
          d="M -18 8 Q -22 -8 -8 -14 L 14 -14 Q 24 -6 20 10 Z"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={2.4}
        />
        <ClayDollProp x={2} y={-4} scale={0.56} rotation={12} />
      </g>
    )}
  </g>
);

/** Dedicated close-up of Shuvro tracing the painted folk motifs of the clay doll (S109) */
const DollTracingInsertView: React.FC<{ localSec: number }> = ({ localSec }) => {
  const progress = interpolate(localSec, [S109_START_SEC, S109_END_SEC], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fingerX = 955 + Math.sin(progress * Math.PI * 2) * 26;
  const fingerY = 472 + Math.cos(progress * Math.PI * 2) * 10;

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="s4DollInsertBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="65%" stopColor="#d6b285" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#s4DollInsertBg)" />
      <circle cx={1420} cy={240} r={220} fill="#fef9c3" opacity={0.32} />
      <circle cx={420} cy={300} r={190} fill="#fef08a" opacity={0.22} />

      {/* Left hand holding the painted clay doll */}
      <g transform="translate(790, 505) scale(2.4)">
        <HandWithNoteOrDoll
          mode="doll"
          skinTone="#e0ab82"
          skinShadow="#c98f66"
          cuffColor="#7c2d12"
        />
      </g>

      {/* Right index finger gently tracing the doll's yellow-white folk stripe */}
      <g transform={`translate(${fingerX.toFixed(1)}, ${fingerY.toFixed(1)}) rotate(-18) scale(2.1)`}>
        <rect
          x={0}
          y={-9}
          width={58}
          height={18}
          rx={9}
          fill="#e0ab82"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <rect
          x={52}
          y={-14}
          width={44}
          height={28}
          rx={10}
          fill="#7c2d12"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
      </g>
    </svg>
  );
};

/** Dedicated close-up of wrapping the clay doll inside a crisp white cotton handkerchief inside the bag (S133) */
const BagPackingInsertView: React.FC<{ localSec: number }> = ({ localSec }) => {
  const wrapProgress = interpolate(localSec, [S133_START_SEC, S133_END_SEC], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const foldScale = interpolate(wrapProgress, [0, 0.7, 1], [1.18, 0.92, 0.88]);

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="s4PackInsertBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d6b285" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#s4PackInsertBg)" />

      {/* Open leather travel bag corner */}
      <g transform="translate(960, 500)">
        <rect
          x={-410}
          y={-210}
          width={820}
          height={420}
          rx={24}
          fill="#5c2d16"
          stroke={OUTLINE}
          strokeWidth={7}
        />
        <rect
          x={-370}
          y={-175}
          width={740}
          height={350}
          rx={14}
          fill="#3b1d0e"
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Folded clothes inside left side of bag */}
        <rect
          x={-340}
          y={-140}
          width={320}
          height={280}
          rx={12}
          fill="#fef3c7"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <line x1={-340} y1={-40} x2={-20} y2={-40} stroke="#9a3412" strokeWidth={5} />

        {/* Crisp white cotton handkerchief cradling the clay doll in right corner */}
        <g transform={`translate(175, 5) scale(${foldScale.toFixed(3)})`}>
          <polygon
            points="-165,-125 165,-115 175,135 -155,145"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <polygon
            points="-135,-95 135,-90 145,105 -125,115"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth={3}
          />
          <ClayDollProp x={0} y={5} scale={2.45} rotation={-10} showShadow={true} />
          {/* Folding handkerchief corner closing gently over doll */}
          <path
            d={`M -155 145 Q -40 ${125 - wrapProgress * 120} 150 ${110 - wrapProgress * 90} L 175 135 Z`}
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={4}
            opacity={0.92}
          />
        </g>
      </g>
    </svg>
  );
};

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const currentZoom = getActiveShotZoom(SCENE4_SHOTS, localSec);

  const shuvroMouth = getCharacterMouth("shuvro", globalSec);
  const cousinMouth = getCharacterMouth("cousin", globalSec);

  const isDollInsert = localSec >= S109_START_SEC && localSec < S109_END_SEC;
  const isBagPackInsert = localSec >= S133_START_SEC && localSec < S133_END_SEC;

  // --- Cousin Entrance, Contact Handoff, Teasing & Exit ---
  const isCousinVisible =
    localSec >= COUSIN_ENTER_START_SEC && localSec <= COUSIN_EXIT_END_SEC;

  let cousinX = 1120;
  let cousinPose: "front" | "sideWalk" = "front";
  let cousinFacing: "left" | "right" = "left";
  let cousinWalkCycle = 0;

  if (localSec < COUSIN_HANDOFF_START_SEC) {
    const enterT = interpolate(
      localSec,
      [COUSIN_ENTER_START_SEC, COUSIN_HANDOFF_START_SEC],
      [0, 1],
      { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    cousinX = interpolate(enterT, [0, 1], [1080, COUSIN_HANDOFF_X]);
    if (enterT > 0.02 && enterT < 0.96) {
      cousinPose = "sideWalk";
      cousinFacing = "left";
      cousinWalkCycle = frame * 0.24;
    }
  } else if (localSec < COUSIN_HANDOFF_END_SEC) {
    cousinX = COUSIN_HANDOFF_X; // 150px contact distance from Shuvro at x=620
    cousinPose = "front";
  } else if (localSec < COUSIN_STEPBACK_END_SEC) {
    const backT = interpolate(
      localSec,
      [COUSIN_HANDOFF_END_SEC, COUSIN_STEPBACK_END_SEC],
      [0, 1],
      { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    cousinX = interpolate(backT, [0, 1], [COUSIN_HANDOFF_X, COUSIN_TALK_X]);
    if (backT > 0.05 && backT < 0.95) {
      cousinPose = "sideWalk";
      cousinFacing = "right";
      cousinWalkCycle = frame * 0.2;
    }
  } else if (localSec < COUSIN_EXIT_START_SEC) {
    cousinX = COUSIN_TALK_X;
    cousinPose = "front";
  } else {
    const exitT = interpolate(
      localSec,
      [COUSIN_EXIT_START_SEC, COUSIN_EXIT_END_SEC],
      [0, 1],
      { easing: Easing.in(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    cousinX = interpolate(exitT, [0, 1], [COUSIN_TALK_X, 1980]);
    cousinPose = "sideWalk";
    cousinFacing = "right";
    cousinWalkCycle = frame * 0.25;
  }

  const isCousinTeasingPeak =
    localSec >= localSecOf(seg(63).startSec) &&
    localSec <= localSecOf(seg(64).endSec);
  const isCousinSkeptical =
    localSec >= localSecOf(seg(65).startSec + 1.5) &&
    localSec <= localSecOf(seg(65).endSec + 1.2);
  const isTeaClinkReact =
    localSec >= TEA_CLINK_SEC && localSec <= TEA_CLINK_SEC + 1.2;

  const cousinFollowThrough = computeFollowThrough(frame, TEA_CLINK_FRAME, FPS, {
    delayFrames: 2,
    amplitude: 6,
  });

  const cousinGesture:
    | "idle"
    | "holdHandRight"
    | "comfortReach"
    | "waveOff" =
    localSec >= COUSIN_HANDOFF_START_SEC && localSec < COUSIN_HANDOFF_END_SEC
      ? "holdHandRight"
      : isCousinTeasingPeak
        ? "waveOff"
        : localSec >= localSecOf(seg(66).startSec) && localSec < COUSIN_EXIT_START_SEC
          ? "comfortReach"
          : "idle";

  const cousinExpression = isCousinTeasingPeak
    ? "shocked"
    : localSec >= localSecOf(seg(66).startSec)
      ? "gentle"
      : "neutral";

  // --- Shuvro Seated vs Standing (Mutually Exclusive) ---
  const isShuvroSeated = localSec < SHUVRO_STAND_SEC;
  const standAntic = computeAnticipation(frame, SHUVRO_STAND_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const standSquash = computeSquashStretch(frame, SHUVRO_STAND_FRAME + 4, FPS, 0.12);

  const isShuvroReachingTea =
    localSec >= COUSIN_HANDOFF_START_SEC && localSec < COUSIN_HANDOFF_END_SEC;
  const isShuvroAwkward =
    localSec >= localSecOf(seg(62).startSec) &&
    localSec <= localSecOf(seg(65).endSec);
  const showTeaOnDawa = localSec >= COUSIN_HANDOFF_END_SEC - 0.3;

  let shuvroGesture:
    | "idle"
    | "holdHandRight"
    | "waveOff"
    | "handOnHeart" = "idle";
  if (isShuvroReachingTea) {
    shuvroGesture = "holdHandRight";
  } else if (
    localSec >= localSecOf(seg(62).startSec) &&
    localSec <= localSecOf(seg(62).endSec)
  ) {
    shuvroGesture = "waveOff";
  } else if (
    localSec >= localSecOf(seg(65).startSec) &&
    localSec <= localSecOf(seg(65).endSec)
  ) {
    shuvroGesture = "handOnHeart";
  }

  const shuvroExpression = isShuvroAwkward
    ? "ashamed"
    : localSec >= localSecOf(seg(67).startSec) && localSec < SHUVRO_STAND_SEC
      ? "sad"
      : "gentle";

  const shuvroHasDoll = localSec < DOLL_PACKED_SEC;
  const shuvroHasBag = localSec >= localSecOf(seg(72).endSec - 1.2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        {isDollInsert ? (
          <DollTracingInsertView localSec={localSec} />
        ) : isBagPackInsert ? (
          <BagPackingInsertView localSec={localSec} />
        ) : (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* 1. Mud-walled Chandimandap, Dawa, Tulsi Mancha & Shiuli Tree */}
            <NanaChandimandapBackdrop
              flowerScatter={0.85}
              sunlightWarmth={0.85}
            />

            {/* 2. Living courtyard ambient life */}
            <AmbientSceneLayer
              {...AMBIENT_CONFIG.chandimandap}
              cameraZoom={currentZoom}
              fps={FPS}
            />

            {/* 3. Leather travel bag sitting on earthen dawa during Phase C */}
            {!isShuvroSeated && !shuvroHasBag && (
              <TravelBagOnDawaProp
                x={575}
                y={584}
                isOpen={localSec < localSecOf(seg(72).endSec - 2.0)}
                showWrappedDoll={localSec >= DOLL_PACKED_SEC}
              />
            )}

            {/* 4. Steaming tea cup resting beside Shuvro on the dawa ledge */}
            {showTeaOnDawa && (
              <TeaCupProp
                x={642}
                y={596}
                scale={0.9}
                showShadow={true}
                showSteam={true}
              />
            )}

            {/* 5A. Shuvro seated dreamily on earthen dawa (Phase A & B) */}
            {isShuvroSeated && (
              <ShuvroCharacter
                x={DAWA_X}
                y={DAWA_SEAT_Y}
                scale={1.0}
                seated={true}
                showShadow={false}
                holdingDoll={shuvroHasDoll}
                expression={shuvroExpression}
                gesture={shuvroGesture}
                mouthOpen={shuvroMouth}
                sweatDrop={isShuvroAwkward}
                lookX={isCousinVisible ? 3 : 2}
                lookY={localSec < TEA_CLINK_SEC ? 3 : 0}
                headTilt={
                  isShuvroAwkward ? 7 : localSec < TEA_CLINK_SEC ? 6 : 0
                }
                followThroughLag={isTeaClinkReact ? 3 : 0}
                squashX={standAntic.phase === "windup" ? standAntic.squashX : 1}
                squashY={standAntic.phase === "windup" ? standAntic.squashY : 1}
                rimLightColor="#fef08a"
                rimLightOpacity={0.38}
              />
            )}

            {/* 5B. Shuvro standing beside dawa packing & looking toward horizon (Phase C) */}
            {!isShuvroSeated && (
              <ShuvroCharacter
                x={SHUVRO_STAND_X}
                y={
                  SHUVRO_STAND_Y +
                  (standAntic.phase === "windup" ? 8 : 0)
                }
                scale={1.0}
                hasBag={shuvroHasBag}
                holdingDoll={shuvroHasDoll}
                expression="gentle"
                gesture={shuvroHasBag ? "idle" : "handOnHeart"}
                mouthOpen={shuvroMouth}
                lookX={3}
                lookY={0}
                headTilt={-3}
                squashX={standSquash.scaleX}
                squashY={standSquash.scaleY}
                rimLightColor="#fef08a"
                rimLightOpacity={0.42}
              />
            )}

            {/* 6. Cousin walking in with tea tray, teasing, and exiting right */}
            {isCousinVisible && (
              <CousinCharacter
                x={cousinX}
                y={COUSIN_GROUND_Y}
                scale={1.0}
                pose={cousinPose}
                facing={cousinFacing}
                walkCycle={cousinWalkCycle}
                holdingTeaTray={localSec < COUSIN_HANDOFF_END_SEC}
                expression={cousinExpression}
                gesture={cousinGesture}
                mouthOpen={cousinMouth}
                lookX={cousinFacing === "left" ? 3 : -3}
                headTilt={isCousinSkeptical ? 9 : isCousinTeasingPeak ? -5 : 0}
                bodyLean={isCousinTeasingPeak ? -6 : 0}
                followThroughLag={cousinFollowThrough}
                rimLightColor="#fef08a"
                rimLightOpacity={0.38}
              />
            )}
          </svg>
        )}
      </CameraShotRig>

      <DustMotes count={20} color="#fef3c7" />
      <CinematicVignette strength={0.24} />
    </AbsoluteFill>
  );
};
