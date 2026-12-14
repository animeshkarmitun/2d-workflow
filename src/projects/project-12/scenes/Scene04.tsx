import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BambooMachaBackdrop,
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  WrenchProp,
} from "../components/Backdrops";
import {
  KaderCharacter,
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

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s4Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s4Start).toFixed(3)),
  ...extra,
});

// Key local timings derived directly from storyData
const TOOLBOX_CLINK_SEC = Number(
  (seg(52).startSec - 0.2 - SCENE_TIMES.s4Start).toFixed(3)
); // 21.93s
const TOOLBOX_CLINK_FRAME = Math.round(TOOLBOX_CLINK_SEC * FPS);

const WHISPER_START_SEC = Number(
  (seg(61).startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 80.47s
const TEKKA_DASH_START_SEC = Number(
  (SHOT_TIMES.S117.startSec - SCENE_TIMES.s4Start + 0.35).toFixed(3)
); // 109.525s
const TEKKA_DASH_FRAME = Math.round(TEKKA_DASH_START_SEC * FPS);

// All 28 shots (S090..S117)
const SCENE4_SHOTS: CameraShot[] = [
  // seg 49: Shaded bamboo macha, broken radio & toolbox
  s4Shot("S090", { fromZoom: 1.0, toZoom: 1.07, focusX: 960, focusY: 470 }),
  s4Shot("S091", { fromZoom: 1.38, toZoom: 1.5, focusX: 1005, focusY: 505 }),
  // seg 50: Tekka fuming & scratching ground with a twig
  s4Shot("S092", { fromZoom: 1.55, toZoom: 1.66, focusX: 720, focusY: 515 }),
  // seg 51: Tekka vents angrily about velvet-coat Julhas & Member
  s4Shot("S093", { fromZoom: 1.86, toZoom: 1.96, focusX: 705, focusY: 450 }),
  s4Shot("S094", { fromZoom: 1.44, toZoom: 1.52, focusX: 865, focusY: 465 }),
  // seg 52: Kader pulls wrench from toolbox on sfx-toolbox-clink
  s4Shot("S095", {
    fromZoom: 1.62,
    toZoom: 1.74,
    focusX: 900,
    focusY: 495,
    shakeEvents: [
      { startFrame: TOOLBOX_CLINK_FRAME, durationFrames: 6, intensity: 2.8 },
    ],
  }),
  // seg 53: Kader asks if Tekka only looked at the sunglasses
  s4Shot("S096", { fromZoom: 1.86, toZoom: 1.96, focusX: 975, focusY: 445 }),
  s4Shot("S097", { fromZoom: 1.48, toZoom: 1.56, focusX: 840, focusY: 468 }),
  // seg 54: Tekka puzzled — "shoe soles?"
  s4Shot("S098", { fromZoom: 1.86, toZoom: 1.95, focusX: 705, focusY: 452 }),
  // seg 55: Kader's Sherlock reveal — rough nails & soap-wrinkled fingertips
  s4Shot("S099", { fromZoom: 1.88, toZoom: 1.98, focusX: 975, focusY: 445 }),
  s4Shot("S100", { fromZoom: 1.52, toZoom: 1.62, focusX: 845, focusY: 465 }),
  // seg 56: Tekka gasps in realization
  s4Shot("S101", { fromZoom: 1.9, toZoom: 2.02, focusX: 705, focusY: 452 }),
  // seg 57: Kader explains 14-hour underground hotel dishwashing
  s4Shot("S102", { fromZoom: 1.86, toZoom: 1.96, focusX: 975, focusY: 445 }),
  s4Shot("S103", { fromZoom: 1.46, toZoom: 1.56, focusX: 840, focusY: 468 }),
  // seg 58: Tekka realizes the red briefcase holds torn lungis & soap
  s4Shot("S104", { fromZoom: 1.88, toZoom: 1.98, focusX: 705, focusY: 452 }),
  s4Shot("S105", { fromZoom: 1.5, toZoom: 1.58, focusX: 845, focusY: 468 }),
  // seg 59: Kader vows to unmask him before evening
  s4Shot("S106", { fromZoom: 1.86, toZoom: 1.96, focusX: 975, focusY: 445 }),
  s4Shot("S107", { fromZoom: 1.48, toZoom: 1.56, focusX: 840, focusY: 468 }),
  // seg 60: Tekka worries about Moti chasing them with a bamboo stick
  s4Shot("S108", { fromZoom: 1.86, toZoom: 1.96, focusX: 705, focusY: 452 }),
  // seg 61: sfx-comedy-tiptoe-sneak — Kader glances around & leans in close to whisper
  s4Shot("S109", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 805,
    focusY: 455,
    handheldIntensity: 0.4,
  }),
  // seg 62: Kader whispers evening dry-leaves smoke plan
  s4Shot("S110", { fromZoom: 1.92, toZoom: 2.02, focusX: 825, focusY: 448 }),
  s4Shot("S111", { fromZoom: 1.88, toZoom: 1.98, focusX: 745, focusY: 455 }),
  // seg 63: Kader explains yelling "Agun! Agun!" & drain-mud bucket
  s4Shot("S112", { fromZoom: 1.86, toZoom: 1.95, focusX: 810, focusY: 452 }),
  s4Shot("S113", { fromZoom: 1.9, toZoom: 2.0, focusX: 865, focusY: 448 }),
  // seg 64: Tekka giggles mischievously
  s4Shot("S114", { fromZoom: 1.88, toZoom: 1.98, focusX: 740, focusY: 455 }),
  s4Shot("S115", { fromZoom: 1.52, toZoom: 1.62, focusX: 805, focusY: 468 }),
  // seg 65: Kader warns "only smoke, no real fire!" & sends Tekka off
  s4Shot("S116", { fromZoom: 1.88, toZoom: 1.96, focusX: 865, focusY: 448 }),
  s4Shot("S117", {
    fromZoom: 1.54,
    toZoom: 1.05,
    focusX: 860,
    focusY: 475,
    handheldIntensity: 0.65,
  }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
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
  const currentZoom = getActiveZoom(SCENE4_SHOTS, localSec);

  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);

  const tekkaStandY = groundYFor("tekka", PROJECT12_COORDINATES.groundY);
  const kaderStandY = groundYFor("kader", PROJECT12_COORDINATES.groundY);

  // Phase 1: Tekka kneeling beside macha scratching ground with twig (segs 49–50)
  const isTekkaScratching = localSec >= 7.5 && localSec < 13.2;
  const scratchOsc = Math.sin(frame * 0.42);
  const scratchProgress = interpolate(localSec, [8.2, 12.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 2: Whisper conspiracy closeness (seg 61+, ~142px apart to avoid cap/forehead collision)
  const isWhispering = localSec >= WHISPER_START_SEC;
  const isTekkaDashingOut = localSec >= TEKKA_DASH_START_SEC;

  const tekkaBaseX = interpolate(
    localSec,
    [WHISPER_START_SEC, WHISPER_START_SEC + 1.2],
    [705, 728],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const tekkaX = isTekkaDashingOut
    ? interpolate(localSec, [TEKKA_DASH_START_SEC, 111.96], [728, 1980], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : tekkaBaseX;

  const kaderX = interpolate(
    localSec,
    [WHISPER_START_SEC, WHISPER_START_SEC + 1.2],
    [975, 870],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Kader pulls WrenchProp from toolbox at TOOLBOX_CLINK_SEC (21.93s) and returns it after seg 53
  const wrenchPullProgress = interpolate(
    localSec,
    [TOOLBOX_CLINK_SEC - 0.15, TOOLBOX_CLINK_SEC + 0.75],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hasPulledWrench = localSec >= TOOLBOX_CLINK_SEC - 0.15;
  const showWrenchInHand = hasPulledWrench && localSec < 33.2;

  const kaderAntic = computeAnticipation(frame, TOOLBOX_CLINK_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.1,
  });
  const kaderSquash = computeSquashStretch(frame, TOOLBOX_CLINK_FRAME, FPS, 0.13);
  const kaderFollowLag = computeFollowThrough(frame, TOOLBOX_CLINK_FRAME, FPS, {
    amplitude: 5.5,
  });

  // Tekka giggle bounce on seg 64
  const giggleFrame = Math.round(98.8 * FPS);
  const tekkaGiggleSquash = computeSquashStretch(frame, giggleFrame, FPS, 0.12);

  // Compute WrenchProp coordinates smoothly lifting from toolbox (840, 565) into Kader's left-reaching hand
  const kaderHandX = kaderX - 74;
  const kaderHandY = 534 + Math.sin(frame * 0.16) * 2.5;
  const wrenchX = interpolate(
    wrenchPullProgress,
    [0, 1],
    [PROJECT12_COORDINATES.toolboxPos.x - 16, kaderHandX]
  );
  const wrenchY = interpolate(wrenchPullProgress, [0, 1], [568, kaderHandY]);
  const wrenchRot = interpolate(
    wrenchPullProgress,
    [0, 1],
    [-82, -26 + Math.sin(frame * 0.14) * 7]
  );

  // Tekka glance/look & expression state
  const tekkaExpression =
    localSec < 22.0
      ? "angry"
      : localSec >= 33.4 && localSec < 37.5
        ? "shocked"
        : localSec >= 47.0 && localSec < 51.8
          ? "shocked"
          : localSec >= 60.4 && localSec < 64.0
            ? "shocked"
            : localSec >= 75.3 && localSec < 80.4
              ? "scared"
              : localSec >= 89.0 && localSec < 106.4
                ? "relieved"
                : localSec >= 106.4
                  ? "gentle"
                  : "neutral";

  const tekkaGesture = isTekkaDashingOut
    ? "idle"
    : isTekkaScratching
      ? "plead"
      : localSec >= 13.2 && localSec < 22.0
        ? "waveOff"
        : localSec >= 33.4 && localSec < 37.5
          ? "armsOutPanic"
          : localSec >= 47.0 && localSec < 51.8
            ? "handsOnHead"
            : localSec >= 56.0 && localSec < 60.4
              ? "coverFace"
              : localSec >= 60.4 && localSec < 67.0
                ? "armsOutPanic"
                : localSec >= 75.3 && localSec < 80.4
                  ? "plead"
                  : localSec >= 89.0 && localSec < 98.5
                    ? "handOnHeart"
                    : localSec >= 98.5 && localSec < 104.5
                      ? "armsOutPanic"
                      : "idle";

  // Kader glance around at start of seg 61 whisper (80.5..81.7s); flipped rig mirrors lookX (+3 looks left at Tekka)
  const kaderLookX =
    localSec >= WHISPER_START_SEC && localSec < WHISPER_START_SEC + 1.2
      ? Math.sin(frame * 0.5) > 0
        ? -3
        : 3
      : 3;

  const kaderExpression =
    localSec >= 51.8 && localSec < 60.4
      ? "angry"
      : localSec >= 67.0 && localSec < 75.3
        ? "angry"
        : localSec >= 106.4
          ? "angry"
          : "gentle";

  const kaderPointingLeft =
    (localSec >= 37.6 && localSec < 42.3) ||
    (localSec >= 67.0 && localSec < 71.2) ||
    (localSec >= 92.7 && localSec < 96.0) ||
    (localSec >= 106.4 && localSec < 109.5);

  const kaderGesture =
    localSec >= TOOLBOX_CLINK_SEC - 0.15 && localSec < 33.2
      ? "comfortReach"
      : localSec >= 42.3 && localSec < 47.0
        ? "waveOff"
        : localSec >= 51.8 && localSec < 56.1
          ? "waveOff"
          : localSec >= 56.1 && localSec < 60.4
            ? "handOnHeart"
            : isWhispering && !kaderPointingLeft && localSec < 102.5
              ? "comfortReach"
              : localSec >= 102.5 && localSec < 106.4
                ? "waveOff"
                : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: "#365314" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <div style={{ width: 1920, height: 1080, position: "relative" }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            <BambooMachaBackdrop />

            <AmbientSceneLayer
              {...PROJECT12_AMBIENT_MAP.scene4}
              scatterAtFrames={isTekkaDashingOut ? [TEKKA_DASH_FRAME] : []}
              cameraZoom={currentZoom}
              fps={FPS}
            />

            {/* Scratch lines drawn by Tekka's twig on the dirt (y = 695, above subtitle line) */}
            {localSec >= 8.2 && (
              <g opacity={0.78}>
                <path
                  d="M 702 696 Q 732 692 762 698"
                  fill="none"
                  stroke="#451a03"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeDasharray={90}
                  strokeDashoffset={90 * (1 - scratchProgress)}
                />
                <path
                  d="M 712 706 Q 742 702 778 708"
                  fill="none"
                  stroke="#451a03"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeDasharray={90}
                  strokeDashoffset={90 * Math.max(0, 1 - scratchProgress * 1.2)}
                />
              </g>
            )}

            {/* TekkaCharacter (screen-left, looking right at Kader) */}
            <TekkaCharacter
              x={tekkaX}
              y={tekkaStandY}
              pose={
                isTekkaDashingOut
                  ? "sideRun"
                  : isTekkaScratching
                    ? "kneel"
                    : "front"
              }
              walkPhase={
                isTekkaDashingOut ? (localSec - TEKKA_DASH_START_SEC) * 14.5 : 0
              }
              lookX={3}
              lookY={isTekkaScratching ? 2 : 0}
              expression={tekkaExpression}
              gesture={tekkaGesture}
              headTilt={
                isTekkaScratching
                  ? 10
                  : isWhispering && localSec < 98.5
                    ? -8
                    : localSec >= 30.2 && localSec < 33.4
                      ? 7
                      : 0
              }
              bodyLean={
                isTekkaScratching
                  ? 6
                  : localSec >= 42.3 && localSec < 47.0
                    ? 5
                    : localSec >= 60.4 && localSec < 63.7
                      ? -4
                      : isWhispering && localSec < 98.5
                        ? 3
                        : 0
              }
              sweatDrop={
                (localSec >= 47.0 && localSec < 51.8) ||
                (localSec >= 75.3 && localSec < 80.4)
              }
              tremble={localSec >= 47.0 && localSec < 51.8}
              squashX={
                localSec >= 98.8 && localSec < 100.5
                  ? tekkaGiggleSquash.scaleX
                  : 1
              }
              squashY={
                localSec >= 98.8 && localSec < 100.5
                  ? tekkaGiggleSquash.scaleY
                  : 1
              }
              mouthOpen={tekkaMouth}
            />

            {/* Wooden twig extending cleanly from Tekka's kneeling plead hands (y≈590) down to the dirt */}
            {isTekkaScratching && (
              <line
                x1={tekkaX + 12}
                y1={590}
                x2={tekkaX + 36 + scratchOsc * 14}
                y2={698 + Math.abs(scratchOsc) * 3}
                stroke="#451a03"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            )}

            {/* KaderCharacter (screen-right, flipped to face Tekka) */}
            <KaderCharacter
              x={kaderX}
              y={kaderStandY}
              flip={true}
              lookX={kaderLookX}
              expression={kaderExpression}
              pointingRight={kaderPointingLeft}
              gesture={kaderGesture}
              headTilt={
                localSec >= 63.7 && localSec < 67.0
                  ? 4
                  : isWhispering && localSec < 98.5
                    ? 5
                    : -2
              }
              bodyLean={
                isWhispering && localSec < 98.5
                  ? 4
                  : localSec >= 21.8 && localSec < 27.0
                    ? 5
                    : localSec >= 37.6 && localSec < 42.3
                      ? 4
                      : 0
              }
              squashX={
                localSec >= TOOLBOX_CLINK_SEC - 0.3 &&
                localSec < TOOLBOX_CLINK_SEC + 1.2
                  ? kaderAntic.squashX * kaderSquash.scaleX
                  : 1
              }
              squashY={
                localSec >= TOOLBOX_CLINK_SEC - 0.3 &&
                localSec < TOOLBOX_CLINK_SEC + 1.2
                  ? kaderAntic.squashY * kaderSquash.scaleY
                  : 1
              }
              followThroughLag={kaderFollowLag}
              mouthOpen={kaderMouth}
            />

            {/* Heavy Wrench pulled from iron toolbox */}
            {showWrenchInHand && (
              <WrenchProp
                x={wrenchX}
                y={wrenchY}
                scale={0.92}
                rotation={wrenchRot}
              />
            )}
          </svg>

          <SpeedLines
            startFrame={TEKKA_DASH_FRAME}
            durationFrames={8}
            direction="right"
            color="#fef3c7"
            opacity={0.55}
            count={16}
          />

          <DustMotes count={20} color="#fde68a" />
        </div>
      </CameraShotRig>

      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
