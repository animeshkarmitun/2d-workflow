import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer, SteamWisps } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  OfficeParkingLotBackdrop,
  PROJECT13_COORDINATES,
  RedHeroHondaBike,
  TiffinBoxProp,
} from "../components/Backdrops";
import {
  AkashCharacter,
  BhaluDog,
  DokandarCharacter,
  GuardCharacter,
  groundYFor,
} from "../components/Cast";
import { FPS, SCENE_TIMES, SHOT_TIMES, getCharacterMouth, seg } from "../storyData";

const OUTLINE = "#0f172a";

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s2Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s2Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

// Key Scene 2 local timings (s2Start = 107.130s)
const BHALU_CREEP_START = localSecOf(seg(15).startSec + 1.5); // 13.38s
const DOKANDAR_WARN_START = localSecOf(seg(16).startSec); // 21.02s
const DOKANDAR_WARN_END = localSecOf(seg(16).endSec); // 25.18s
const HELMET_OFF_SEC = localSecOf(seg(19).startSec); // 48.45s
const AKASH_LONELY_START = localSecOf(seg(20).startSec); // 55.35s
const AKASH_LONELY_END = localSecOf(seg(20).endSec); // 60.46s

const TIFFIN_OUT_SEC = localSecOf(seg(21).startSec); // 61.06s
const BUN_TOSS_START = localSecOf(seg(21).endSec - 4.8); // 67.62s
const BUN_TOSS_END = localSecOf(seg(21).endSec - 2.2); // 70.22s
const BUN_LAND_FRAME = Math.round(BUN_TOSS_END * FPS);

const SNIFF_START = localSecOf(seg(22).startSec + 2.0); // 74.77s
const EAT_START = localSecOf(seg(22).startSec + 4.4); // 77.17s
const BUN_GULP_DONE = localSecOf(seg(22).startSec + 6.0); // 78.77s
const TIMID_SIT_START = localSecOf(seg(22).endSec - 1.8); // 79.53s

const TIFFIN_SETDOWN_SEC = localSecOf(seg(23).startSec + 1.8); // 83.83s
const KNEEL_START_SEC = localSecOf(seg(24).startSec); // 87.18s
const KNEEL_START_FRAME = Math.round(KNEEL_START_SEC * FPS);
const PET_START_SEC = localSecOf(seg(24).startSec + 1.4); // 88.58s
const NAME_BHALU_START = localSecOf(seg(25).startSec); // 92.80s
const NAME_BHALU_END = localSecOf(seg(25).endSec); // 99.36s
const NOSE_RUB_START = localSecOf(seg(26).startSec); // 99.96s

// Stage coordinates (all above y = 780)
const BIKE_X = 330; // Shifted left so Bhalu at x=476..528 never overlaps bike front wheel
const AKASH_STAND_X = 645;
const AKASH_KNEEL_PET_X = 620;
const AKASH_KNEEL_PALM_X = 635;
const DOKANDAR_BG_X = PROJECT13_COORDINATES.s2TongCornerPos.x; // 1245
const GUARD_BG_X = 1580;

const SCENE2_SHOTS: CameraShot[] = [
  // Seg 14–15 (0..20.77s): Sunlit parking lot, Akash locking bike, dog creeps out
  s2Shot("S029", { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 475 }),
  s2Shot("S030", { fromZoom: 1.32, toZoom: 1.42, focusX: 1360, focusY: 485 }),
  s2Shot("S031", { fromZoom: 1.44, toZoom: 1.54, focusX: 600, focusY: 500 }),
  s2Shot("S032", { fromZoom: 1.72, toZoom: 1.84, focusX: 620, focusY: 490 }),
  s2Shot("S033", { fromZoom: 1.52, toZoom: 1.64, focusX: 340, focusY: 575 }),

  // Seg 16–18 (20.77..48.00s): Dokandar warns; Akash looks closely at thin ribs & hungry eyes
  s2Shot("S034", { fromZoom: 1.82, toZoom: 1.92, focusX: DOKANDAR_BG_X, focusY: 465 }),
  s2Shot("S035", { fromZoom: 1.44, toZoom: 1.54, focusX: 540, focusY: 515 }),
  s2Shot("S036", { fromZoom: 1.86, toZoom: 1.96, focusX: AKASH_STAND_X, focusY: 440 }),
  s2Shot("S037", { fromZoom: 1.92, toZoom: 2.04, focusX: 435, focusY: 605 }),
  s2Shot("S038", { fromZoom: 1.94, toZoom: 2.06, focusX: 475, focusY: 585 }),
  s2Shot("S039", { fromZoom: 1.85, toZoom: 1.95, focusX: AKASH_STAND_X, focusY: 440 }),

  // Seg 19–21 (48.00..72.595s): Helmet off, empathy, plastic tiffin box & bun arc toss
  s2Shot("S040", { fromZoom: 1.88, toZoom: 2.0, focusX: AKASH_STAND_X, focusY: 440 }),
  s2Shot("S041", { fromZoom: 1.62, toZoom: 1.72, focusX: 615, focusY: 475 }),
  s2Shot("S042", { fromZoom: 1.92, toZoom: 2.04, focusX: AKASH_STAND_X, focusY: 440 }),
  s2Shot("S043", { fromZoom: 1.46, toZoom: 1.54, focusX: 520, focusY: 525 }),
  s2Shot("S044", { fromZoom: 1.86, toZoom: 1.98, focusX: 565, focusY: 530 }),
  s2Shot("S045", { fromZoom: 1.55, toZoom: 1.65, focusX: 560, focusY: 520 }),
  s2Shot("S046", { fromZoom: 1.68, toZoom: 1.8, focusX: 515, focusY: 580 }),

  // Seg 22–23 (72.595..87.005s): Sniff, gulp, timid tail wag, tiffin box set down
  s2Shot("S047", { fromZoom: 1.88, toZoom: 2.0, focusX: 485, focusY: 595 }),
  s2Shot("S048", { fromZoom: 1.82, toZoom: 1.94, focusX: 495, focusY: 595 }),
  s2Shot("S049", { fromZoom: 1.48, toZoom: 1.58, focusX: 560, focusY: 535 }),

  // Seg 24–26 (87.005..112.535s): Kneeling head stroke, naming "Bhalu", wet nose in palm
  s2Shot("S050", { fromZoom: 1.56, toZoom: 1.66, focusX: 575, focusY: 550 }),
  s2Shot("S051", { fromZoom: 1.9, toZoom: 2.04, focusX: 550, focusY: 575 }),
  s2Shot("S052", { fromZoom: 1.86, toZoom: 1.98, focusX: 605, focusY: 485 }),
  s2Shot("S053", { fromZoom: 1.54, toZoom: 1.64, focusX: 575, focusY: 545 }),
  s2Shot("S054", { fromZoom: 1.9, toZoom: 2.04, focusX: 565, focusY: 575 }),
  s2Shot("S055", { fromZoom: 1.88, toZoom: 1.98, focusX: 620, focusY: 495 }),
  s2Shot("S056", { fromZoom: 1.45, toZoom: 1.08, focusX: 590, focusY: 525 }),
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

const HelmetProp: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 0.56,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={22} rx={36} ry={8} fill="rgba(2, 6, 23, 0.25)" />
    <path
      d="M -38 14 C -40 -28, -14 -40, 2 -40 C 20 -40, 42 -24, 38 14 L 18 22 L -28 22 Z"
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    <path
      d="M -26 -24 Q 0 -36 28 -22 L 24 -12 Q 0 -22 -22 -14 Z"
      fill="#1e293b"
      stroke={OUTLINE}
      strokeWidth={2.5}
    />
    <path
      d="M 8 -14 C 24 -14, 36 -4, 34 10 L 14 12 C 14 -2, 10 -8, 4 -10 Z"
      fill="rgba(186, 230, 253, 0.45)"
      stroke={OUTLINE}
      strokeWidth={2.5}
    />
  </g>
);

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE2_SHOTS, localSec);

  const dokandarMouth = getCharacterMouth("dokandar", globalSec);
  const akashMouth = getCharacterMouth("akash", globalSec);

  const dokandarBgY = groundYFor("dokandar", 662, 0.84);
  const guardBgY = groundYFor("guard", 668, 0.88);
  const akashY = groundYFor("akash", PROJECT13_COORDINATES.groundY);

  // ---------------- Background Cast Acting ----------------
  const dokandarWarning =
    localSec >= DOKANDAR_WARN_START && localSec <= DOKANDAR_WARN_END;

  // ---------------- Akash State Machine ----------------
  const helmetOn = localSec < HELMET_OFF_SEC;
  const isKneeling = localSec >= KNEEL_START_SEC;
  const isNoseRub = localSec >= NOSE_RUB_START;

  const kneelAnticipation = computeAnticipation(frame, KNEEL_START_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 6,
    squashAmount: 0.12,
  });
  const kneelSquash = computeSquashStretch(frame, KNEEL_START_FRAME + 2, FPS, 0.1);
  const kneelFollow = computeFollowThrough(frame, KNEEL_START_FRAME + 2, FPS, {
    amplitude: 4,
  });

  const akashX = isNoseRub
    ? AKASH_KNEEL_PALM_X
    : isKneeling
      ? AKASH_KNEEL_PET_X
      : AKASH_STAND_X;

  const akashGesture = isKneeling
    ? localSec >= PET_START_SEC
      ? "holdHandRight"
      : "idle"
    : localSec >= TIFFIN_OUT_SEC && localSec < TIFFIN_SETDOWN_SEC
      ? "holdHandRight"
      : localSec >= HELMET_OFF_SEC && localSec < TIFFIN_OUT_SEC
        ? "handOnHeart"
        : localSec >= 25.5 && localSec < HELMET_OFF_SEC
          ? "idle"
          : "reachLeft";

  const akashExpression =
    localSec >= NAME_BHALU_START
      ? "relieved"
      : localSec >= TIFFIN_SETDOWN_SEC
        ? "gentle"
        : localSec >= HELMET_OFF_SEC
          ? "gentle"
          : localSec >= 26.0
            ? "sad"
            : "neutral";

  // Subtle stroking sway on Akash's bodyLean so his palm gently strokes Bhalu's head
  const strokeSway =
    localSec >= PET_START_SEC && !isNoseRub ? Math.sin(frame * 0.22) * 3.2 : 0;
  const akashBodyLean = isNoseRub
    ? 18
    : isKneeling
      ? 10 + strokeSway
      : kneelAnticipation.offset * 0.4;

  // ---------------- Tossed Bun Piece Parabolic Arc ----------------
  const showTossedBun =
    localSec >= BUN_TOSS_START && localSec < BUN_GULP_DONE;
  const tossT = interpolate(localSec, [BUN_TOSS_START, BUN_TOSS_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bunPos = computeArcPosition(
    tossT,
    { x: 565, y: 552 },
    { x: 520, y: 690 },
    68
  );
  const bunSquash = computeSquashStretch(frame, BUN_LAND_FRAME, FPS, 0.18);

  // ---------------- Bhalu Dog Choreography ----------------
  const showBhalu = localSec >= BHALU_CREEP_START;
  const bhaluCreepX = interpolate(
    localSec,
    [BHALU_CREEP_START, 33.0],
    [160, 440],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bhaluStepToFoodX = interpolate(
    localSec,
    [SNIFF_START, EAT_START],
    [440, 476],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bhaluPetStepX = interpolate(
    localSec,
    [TIMID_SIT_START, KNEEL_START_SEC],
    [476, 528],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bhaluNoseRubX = interpolate(
    localSec,
    [NOSE_RUB_START, NOSE_RUB_START + 1.4],
    [528, 490],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const bhaluX =
    localSec < SNIFF_START
      ? bhaluCreepX
      : localSec < TIMID_SIT_START
        ? bhaluStepToFoodX
        : localSec < NOSE_RUB_START
          ? bhaluPetStepX
          : bhaluNoseRubX;

  const bhaluPose =
    localSec < 32.5
      ? "crouch"
      : localSec < EAT_START
        ? "stand"
        : localSec < TIMID_SIT_START
          ? "eat"
          : localSec < NOSE_RUB_START
            ? "sit"
            : "stand";

  const bhaluMood =
    localSec < 25.0
      ? "alert"
      : localSec < 35.5
        ? "scared"
        : localSec < TIMID_SIT_START
          ? "sad"
          : localSec < PET_START_SEC
            ? "gentle"
            : "happy";

  const bhaluScale = isNoseRub ? 1.14 : isKneeling ? 1.1 : 1.02;
  const bhaluHeadTilt = isNoseRub
    ? -18 + Math.sin(frame * 0.24) * 2.5
    : localSec >= SNIFF_START && localSec < EAT_START
      ? 14
      : localSec >= 35.5 && localSec < 60.0
        ? 8
        : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Sunlit Corporate Parking Lot Backdrop */}
          <OfficeParkingLotBackdrop />

          {/* 2. Ambient Morning Life */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene2.setting}
            mood={AMBIENT_LAYER_MAP.scene2.mood}
            wind={AMBIENT_LAYER_MAP.scene2.wind}
            wallY={AMBIENT_LAYER_MAP.scene2.wallY}
            groundY={AMBIENT_LAYER_MAP.scene2.groundY}
            cameraZoom={currentZoom}
            fps={FPS}
          />
          <SteamWisps
            x={AMBIENT_LAYER_MAP.scene2.steamPos.x}
            y={AMBIENT_LAYER_MAP.scene2.steamPos.y}
            scale={0.75}
          />

          {/* 3. Background Cast: Dokandar & Guard */}
          <DokandarCharacter
            x={DOKANDAR_BG_X}
            y={dokandarBgY}
            scale={0.84}
            flipX={true}
            expression={dokandarWarning ? "shocked" : "gentle"}
            gesture={dokandarWarning ? "waveOff" : "idle"}
            mouthOpen={dokandarMouth}
            headTilt={dokandarWarning ? -5 : 2}
            lookX={3}
            lookY={1}
          />

          <GuardCharacter
            x={GUARD_BG_X}
            y={guardBgY}
            scale={0.88}
            flipX={true}
            expression="neutral"
            gesture={localSec >= PET_START_SEC ? "handOnHeart" : "idle"}
            headTilt={localSec >= PET_START_SEC ? -3 : 0}
            lookX={3}
            lookY={1}
          />

          {/* 4. Parked Red Hero Honda Bike (with helmet resting on seat after seg 19) */}
          <RedHeroHondaBike
            x={BIKE_X}
            y={PROJECT13_COORDINATES.groundY}
            kickstand={true}
            headlightOn={false}
            direction={1}
          />
          {!helmetOn && <HelmetProp x={BIKE_X - 42} y={598} />}

          {/* 5. Tiffin Box on Pavement (after Akash sets it down at seg 23) */}
          {localSec >= TIFFIN_SETDOWN_SEC && (
            <TiffinBoxProp
              x={555}
              y={708}
              scale={0.88}
              open={true}
              hasBuns={true}
              hasEgg={true}
            />
          )}

          {/* 6. Tossed Bun Piece on Parabolic Arc -> Pavement */}
          {showTossedBun && (
            <g
              transform={`translate(${bunPos.x}, ${bunPos.y}) scale(${bunSquash.scaleX}, ${bunSquash.scaleY})`}
            >
              <ellipse cx={0} cy={7} rx={12} ry={4} fill="rgba(2, 6, 23, 0.25)" />
              <ellipse
                cx={0}
                cy={0}
                rx={13}
                ry={9}
                fill="#d97706"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
              <ellipse cx={-2} cy={-3} rx={5} ry={2.4} fill="#fde68a" opacity={0.7} />
            </g>
          )}

          {/* 7. Bhalu rendered before Akash so Akash's foreground hand strokes cleanly over Bhalu's head */}
          {showBhalu && (
            <BhaluDog
              x={bhaluX}
              y={PROJECT13_COORDINATES.groundY}
              scale={bhaluScale}
              direction={1}
              pose={bhaluPose}
              mood={bhaluMood}
              isThin={true}
              wagSpeed={localSec >= TIMID_SIT_START && localSec < PET_START_SEC ? 0.22 : undefined}
              headTilt={bhaluHeadTilt}
            />
          )}

          {/* 8. Akash Hero Character */}
          <AkashCharacter
            x={akashX}
            y={akashY}
            flipX={localSec >= 11.5}
            pose={isKneeling ? "kneel" : "front"}
            helmetOn={helmetOn}
            hasTie={true}
            hasLaptopBag={localSec < KNEEL_START_SEC}
            expression={akashExpression}
            gesture={akashGesture}
            mouthOpen={
              (localSec >= AKASH_LONELY_START && localSec <= AKASH_LONELY_END) ||
              (localSec >= NAME_BHALU_START && localSec <= NAME_BHALU_END)
                ? akashMouth
                : 0
            }
            headTilt={
              isKneeling
                ? 10
                : localSec >= 25.5 && localSec < HELMET_OFF_SEC
                  ? 6
                  : 3
            }
            bodyLean={akashBodyLean}
            squashX={isKneeling ? kneelSquash.scaleX : kneelAnticipation.squashX}
            squashY={isKneeling ? kneelSquash.scaleY : kneelAnticipation.squashY}
            followThroughLag={kneelFollow}
            lookX={localSec >= 11.5 ? 3 : -2}
            lookY={isKneeling ? 2 : 3}
          />

          {/* 9. Open Tiffin Box Held in Akash's Extended Hand (seg 21..23) */}
          {localSec >= TIFFIN_OUT_SEC && localSec < TIFFIN_SETDOWN_SEC && (
            <TiffinBoxProp
              x={567}
              y={562}
              scale={0.82}
              open={true}
              hasBuns={true}
              hasEgg={true}
            />
          )}
        </svg>
      </CameraShotRig>

      <DustMotes count={20} color="#fef3c7" />
      <CinematicVignette strength={0.16} />
    </AbsoluteFill>
  );
};
