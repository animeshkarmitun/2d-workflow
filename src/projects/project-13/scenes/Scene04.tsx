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
  LightningFlash,
  PuddleRipples,
  RainOverlay,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  DhanmondiLakeBackdrop,
  PROJECT13_COORDINATES,
  RedRoseProp,
} from "../components/Backdrops";
import {
  AkashCharacter,
  NilufarCharacter,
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

// Key local timings (s4Start = 0)
const DISTANT_THUNDER_SEC = Number(
  (seg(41).endSec - 0.3 - SCENE_TIMES.s4Start).toFixed(3)
); // ~11.955s
const DISTANT_THUNDER_FRAME = Math.round(DISTANT_THUNDER_SEC * FPS);

const AKASH_WALK_START_SEC = Number(
  (SHOT_TIMES.S089.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 12.430s
const AKASH_ARRIVE_SEC = Number(
  (SHOT_TIMES.S090.startSec + 1.4 - SCENE_TIMES.s4Start).toFixed(3)
); // 18.602s

const NILUFAR_COLD_SPEAK_SEC = Number(
  (SHOT_TIMES.S093.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 27.745s
const AKASH_SMILE_FADE_SEC = Number(
  (SHOT_TIMES.S095.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 34.485s

const ROSE_DROP_START_SEC = Number(
  (SHOT_TIMES.S099.startSec + 0.35 - SCENE_TIMES.s4Start).toFixed(3)
); // ~53.185s
const ROSE_DROP_END_SEC = ROSE_DROP_START_SEC + 0.95;
const ROSE_LAND_FRAME = Math.round(ROSE_DROP_END_SEC * FPS);

const CONFRONT_START_SEC = Number(
  (SHOT_TIMES.S100.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 56.465s
const NILUFAR_STAND_SEC = Number(
  (SHOT_TIMES.S101.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 60.955s
const NILUFAR_STAND_FRAME = Math.round(NILUFAR_STAND_SEC * FPS);

const NILUFAR_LEAVE_START_SEC = Number(
  (SHOT_TIMES.S111.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 103.135s

const RAIN_START_SEC = Number(
  (SHOT_TIMES.S113.startSec - SCENE_TIMES.s4Start).toFixed(3)
); // 113.320s
const THUNDER_SEC = Number(
  (seg(54).endSec - 0.2 - SCENE_TIMES.s4Start).toFixed(3)
); // ~112.945s
const THUNDER_FRAME = Math.round(THUNDER_SEC * FPS);

const AKASH_STAND_X = 925;
const NILUFAR_BENCH_X = PROJECT13_COORDINATES.s4BenchPos.x; // 1120

const SCENE4_SHOTS: CameraShot[] = [
  // Seg 41 (0..12.430s): Stormy Dhanmondi Lake & cold motionless Nilufar on stone bench
  s4Shot("S086", { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 455 }),
  s4Shot("S087", { fromZoom: 1.24, toZoom: 1.36, focusX: 1080, focusY: 485 }),
  s4Shot("S088", { fromZoom: 1.56, toZoom: 1.66, focusX: 1120, focusY: 505 }),

  // Seg 42 (12.430..21.975s): Akash arrives cheerfully holding fresh red rose
  s4Shot("S089", { fromZoom: 1.18, toZoom: 1.28, focusX: 910, focusY: 500 }),
  s4Shot("S090", { fromZoom: 1.48, toZoom: 1.58, focusX: 1015, focusY: 505 }),

  // Seg 43 (21.975..27.745s): Akash hopeful offering the rose
  s4Shot("S091", { fromZoom: 1.85, toZoom: 1.95, focusX: 925, focusY: 465 }),
  s4Shot("S092", { fromZoom: 1.72, toZoom: 1.84, focusX: 990, focusY: 495 }),

  // Seg 44 (27.745..34.485s): Nilufar tells him coldly ("আকাশ, ফুলটা রাখো")
  s4Shot("S093", { fromZoom: 1.88, toZoom: 1.98, focusX: 1120, focusY: 495 }),
  s4Shot("S094", { fromZoom: 1.48, toZoom: 1.56, focusX: 1020, focusY: 500 }),

  // Seg 45 (34.485..39.545s): Akash's smile fades
  s4Shot("S095", { fromZoom: 1.86, toZoom: 1.98, focusX: 925, focusY: 465 }),

  // Seg 46 (39.545..49.205s): Nilufar breaks the engagement news
  s4Shot("S096", { fromZoom: 1.92, toZoom: 2.02, focusX: 1120, focusY: 495 }),
  s4Shot("S097", { fromZoom: 1.50, toZoom: 1.60, focusX: 1020, focusY: 500 }),

  // Seg 47 (49.205..56.465s): Tight shock close-up + Rose drop insert!
  s4Shot("S098", {
    fromZoom: 1.96,
    toZoom: 2.08,
    focusX: 925,
    focusY: 460,
    handheldIntensity: 0.7,
  }),
  s4Shot("S099", {
    fromZoom: 1.76,
    toZoom: 1.90,
    focusX: 930,
    focusY: 605,
    shakeEvents: [
      { startFrame: ROSE_LAND_FRAME, durationFrames: 5, intensity: 2.5 },
    ],
  }),

  // Seg 48 (56.465..60.955s): Akash stunned ("কী বলছো এসব নিলু?")
  s4Shot("S100", { fromZoom: 1.86, toZoom: 1.96, focusX: 925, focusY: 465 }),

  // Seg 49 (60.955..72.580s): Nilufar stands up harsh & tearful
  s4Shot("S101", { fromZoom: 1.54, toZoom: 1.66, focusX: 1105, focusY: 485 }),
  s4Shot("S102", { fromZoom: 1.90, toZoom: 2.02, focusX: 1120, focusY: 465 }),
  s4Shot("S103", { fromZoom: 1.46, toZoom: 1.56, focusX: 1020, focusY: 495 }),

  // Seg 50 (72.580..82.445s): Father's rejection & Akash's quiet heartbreak
  s4Shot("S104", { fromZoom: 1.88, toZoom: 1.98, focusX: 1120, focusY: 465 }),
  s4Shot("S105", { fromZoom: 1.86, toZoom: 1.96, focusX: 925, focusY: 465 }),

  // Seg 51 (82.445..89.825s): Nilufar tearful yet sharp; Akash folds hands trembling
  s4Shot("S106", { fromZoom: 1.92, toZoom: 2.02, focusX: 1120, focusY: 465 }),
  s4Shot("S107", { fromZoom: 1.48, toZoom: 1.58, focusX: 1015, focusY: 495 }),

  // Seg 52 (89.825..98.315s): Akash's desperate plea ("আমাকে একটু সময় দাও নিলু!")
  s4Shot("S108", {
    fromZoom: 1.90,
    toZoom: 2.04,
    focusX: 925,
    focusY: 465,
    handheldIntensity: 0.45,
  }),
  s4Shot("S109", { fromZoom: 1.52, toZoom: 1.62, focusX: 1015, focusY: 495 }),

  // Seg 53 (98.315..103.135s): Nilufar's final goodbye ("আমাকে মাফ করে দিও আকাশ")
  s4Shot("S110", { fromZoom: 1.86, toZoom: 1.96, focusX: 1120, focusY: 465 }),

  // Seg 54 (103.135..113.320s): Nilufar walks away without looking back
  s4Shot("S111", { fromZoom: 1.38, toZoom: 1.48, focusX: 1180, focusY: 495 }),
  s4Shot("S112", { fromZoom: 1.18, toZoom: 1.08, focusX: 1015, focusY: 495 }),

  // Seg 55 (113.320..126.615s): Thunder & heavy rain hit lonely Akash by fallen rose
  s4Shot("S113", {
    fromZoom: 1.88,
    toZoom: 2.00,
    focusX: 925,
    focusY: 465,
    handheldIntensity: 0.75,
    shakeEvents: [
      { startFrame: THUNDER_FRAME, durationFrames: 12, intensity: 8.5 },
    ],
  }),
  s4Shot("S114", { fromZoom: 1.56, toZoom: 1.36, focusX: 920, focusY: 510 }),
  s4Shot("S115", { fromZoom: 1.36, toZoom: 1.0, focusX: 960, focusY: 495 }),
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

const LAKE_PUDDLE_RIPPLES = [
  { cx: 740, cy: 706, rx: 95, ry: 10, phase: 0.1 },
  { cx: 960, cy: 716, rx: 135, ry: 12, phase: 0.45 },
  { cx: 1210, cy: 708, rx: 105, ry: 10, phase: 0.78 },
];

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE4_SHOTS, localSec);

  const akashMouth = getCharacterMouth("akash", globalSec);
  const nilufarMouth = getCharacterMouth("nilufar", globalSec);

  // Storm buildup: 0.35 -> 0.85 -> 1.0 at seg 55
  const stormLevel =
    localSec < RAIN_START_SEC
      ? interpolate(localSec, [0, 60, RAIN_START_SEC], [0.35, 0.58, 0.86], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  const isRaining = localSec >= RAIN_START_SEC;
  const rainOpacity = isRaining
    ? interpolate(localSec, [RAIN_START_SEC, RAIN_START_SEC + 0.8], [0, 0.68], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const vignetteStrength = interpolate(
    localSec,
    [0, 65, RAIN_START_SEC, RAIN_START_SEC + 1.5],
    [0.26, 0.34, 0.4, 0.48],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Akash arrival walk (seg 42: x 680 -> 925)
  const akashPresent = localSec >= AKASH_WALK_START_SEC;
  const isAkashWalkingIn =
    localSec >= AKASH_WALK_START_SEC && localSec < AKASH_ARRIVE_SEC;
  const akashX = isAkashWalkingIn
    ? interpolate(
        localSec,
        [AKASH_WALK_START_SEC, AKASH_ARRIVE_SEC],
        [680, AKASH_STAND_X],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.quad),
        }
      )
    : AKASH_STAND_X;

  // Akash expression, gesture, and physical state
  const isAkashShocked =
    localSec >= 49.205 && localSec < CONFRONT_START_SEC;
  const isAkashPleading =
    (localSec >= CONFRONT_START_SEC && localSec < 64.0) ||
    (localSec >= 86.135 && localSec < 98.315);
  const isAkashDevastated = localSec >= 98.315;
  const isAkashWet = localSec >= RAIN_START_SEC + 4.0;

  const akashExpression =
    localSec < NILUFAR_COLD_SPEAK_SEC
      ? ("gentle" as const)
      : localSec < AKASH_SMILE_FADE_SEC
        ? ("sad" as const)
        : localSec < 49.205
          ? ("sad" as const)
          : isAkashShocked
            ? ("shocked" as const)
            : ("crying" as const);

  const akashGesture = isAkashWalkingIn
    ? ("idle" as const)
    : localSec < NILUFAR_COLD_SPEAK_SEC
      ? ("comfortReach" as const)
      : isAkashPleading
        ? ("plead" as const)
        : ("idle" as const);

  const akashHeadTilt =
    localSec >= 64.0 && localSec < 86.135
      ? 7
      : isAkashDevastated
        ? 8
        : 0;

  const akashBodyLean = isAkashPleading ? 6 : isAkashDevastated ? 3 : 0;

  // Rose prop tracking: hand-held -> parabolic drop -> resting on stone path
  const akashY = groundYFor("akash"); // 509
  const walkSwingRad =
    ((Math.sin(frame * 0.26) * 26 * 0.65) * Math.PI) / 180;
  const handRosePos = isAkashWalkingIn
    ? {
        x: akashX + (10 - Math.sin(walkSwingRad) * 74) * 1.02,
        y: akashY + (-5 + Math.cos(walkSwingRad) * 74) * 1.02,
        rot: 18,
      }
    : localSec < NILUFAR_COLD_SPEAK_SEC
      ? {
          x: akashX + 112,
          y: akashY + 18,
          rot: 24,
        }
      : {
          x: akashX + 56,
          y: akashY + 66,
          rot: 14,
        };

  const hasRoseDropped = localSec >= ROSE_DROP_START_SEC;
  const dropT = interpolate(
    localSec,
    [ROSE_DROP_START_SEC, ROSE_DROP_END_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const dropArc = computeArcPosition(
    dropT,
    { x: 981, y: 575 },
    { x: 975, y: 690 },
    24
  );
  const roseLandSquash = computeSquashStretch(frame, ROSE_LAND_FRAME, FPS, 0.14);
  const roseRot = hasRoseDropped
    ? interpolate(dropT, [0, 1], [14, 88], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : handRosePos.rot;
  const roseX = hasRoseDropped ? dropArc.x : handRosePos.x;
  const roseY = hasRoseDropped ? dropArc.y : handRosePos.y;

  // Nilufar phases (mutually exclusive: seatedBench -> standing confrontation -> walking off right)
  const isNilufarSeated = localSec < NILUFAR_STAND_SEC;
  const isNilufarConfronting =
    localSec >= NILUFAR_STAND_SEC && localSec < NILUFAR_LEAVE_START_SEC;
  const isNilufarLeaving = localSec >= NILUFAR_LEAVE_START_SEC;

  const nilufarStandFollow = computeFollowThrough(
    frame,
    NILUFAR_STAND_FRAME,
    FPS,
    { delayFrames: 2, amplitude: 5 }
  );
  const nilufarStandSquash = computeSquashStretch(
    frame,
    NILUFAR_STAND_FRAME,
    FPS,
    0.08
  );

  const nilufarExitX = interpolate(
    localSec,
    [NILUFAR_LEAVE_START_SEC, RAIN_START_SEC - 0.5],
    [NILUFAR_BENCH_X, 1680],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    }
  );

  const nilufarStandGesture =
    localSec < 72.58
      ? ("waveOff" as const)
      : localSec < 89.825
        ? ("handOnHeart" as const)
        : localSec < 98.315
          ? ("idle" as const)
          : ("handOnHeart" as const);

  const nilufarStandExpression =
    localSec < 72.58
      ? ("angry" as const)
      : localSec >= 82.445 && localSec < 89.825
        ? ("crying" as const)
        : ("sad" as const);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Dhanmondi Lake Stormy Afternoon -> Monsoon Downpour */}
          <DhanmondiLakeBackdrop stormLevel={stormLevel} />

          {/* 2. Living Lakeside Clouds, Birds (scatter on thunder) & Gusting Leaves */}
          <AmbientSceneLayer
            {...AMBIENT_LAYER_MAP.scene4}
            scatterAtFrames={[DISTANT_THUNDER_FRAME, THUNDER_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* 3. Wet Stone Promenade Puddle Ripples during Monsoon Burst */}
          {isRaining && <PuddleRipples ripples={LAKE_PUDDLE_RIPPLES} />}

          {/* 4. Handbag sitting on stone bench once Nilufar stands up until she shoulders it */}
          {isNilufarConfronting && (
            <g transform={`translate(${NILUFAR_BENCH_X + 54}, ${PROJECT13_COORDINATES.s4BenchSeatY - 12}) scale(0.96)`}>
              <path
                d="M -12 -14 Q 0 -30 12 -14"
                fill="none"
                stroke="#451a03"
                strokeWidth={4}
              />
              <rect
                x={-20}
                y={-14}
                width={40}
                height={30}
                rx={6}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              <rect
                x={-5}
                y={-4}
                width={10}
                height={7}
                rx={2}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={1.8}
              />
            </g>
          )}

          {/* 5. Nilufar (Screen-Right) — mutually exclusive states */}
          {isNilufarSeated && (
            <NilufarCharacter
              seatedBench={true}
              x={NILUFAR_BENCH_X}
              y={PROJECT13_COORDINATES.s4BenchSeatY}
              hasHandbag={true}
              flipX={localSec >= NILUFAR_COLD_SPEAK_SEC}
              expression={localSec < NILUFAR_COLD_SPEAK_SEC ? "sad" : "angry"}
              lookX={3}
              lookY={1}
              headTilt={localSec < NILUFAR_COLD_SPEAK_SEC ? 4 : -2}
              mouthOpen={nilufarMouth}
            />
          )}

          {isNilufarConfronting && (
            <NilufarCharacter
              seatedBench={false}
              x={NILUFAR_BENCH_X}
              y={groundYFor("nilufar")}
              flipX={true}
              hasHandbag={false}
              expression={nilufarStandExpression}
              gesture={nilufarStandGesture}
              tears={localSec >= 68.0}
              lookX={localSec >= 89.825 && localSec < 98.315 ? -3 : 3}
              lookY={1}
              headTilt={localSec >= 72.58 ? -4 : 0}
              bodyLean={localSec < 72.58 ? -3 : 0}
              squashX={nilufarStandSquash.scaleX}
              squashY={nilufarStandSquash.scaleY}
              followThroughLag={nilufarStandFollow}
              mouthOpen={nilufarMouth}
            />
          )}

          {isNilufarLeaving && nilufarExitX < 1660 && (
            <NilufarCharacter
              seatedBench={false}
              x={nilufarExitX}
              y={groundYFor("nilufar")}
              pose="sideWalk"
              flipX={false}
              hasHandbag={true}
              walkPhase={frame * 0.28}
              expression="sad"
              tears={true}
              lookX={3}
            />
          )}

          {/* 6. Akash (Screen-Left) */}
          {akashPresent && (
            <AkashCharacter
              x={akashX}
              y={akashY}
              pose={isAkashWalkingIn ? "sideWalk" : "front"}
              flip={false}
              walkPhase={isAkashWalkingIn ? frame * 0.26 : 0}
              hasTie={true}
              tieLoosened={false}
              hasLaptopBag={false}
              isWet={isAkashWet}
              expression={akashExpression}
              gesture={akashGesture}
              tears={localSec >= CONFRONT_START_SEC}
              tremble={isAkashShocked || isAkashPleading || isAkashWet}
              sweatDrop={isAkashShocked}
              headTilt={akashHeadTilt}
              bodyLean={akashBodyLean}
              lookX={3}
              lookY={hasRoseDropped && localSec < CONFRONT_START_SEC ? 3 : 0}
              mouthOpen={akashMouth}
            />
          )}

          {/* 7. Red Rose Prop (held in Akash's hand -> drops in arc -> lies on wet path) */}
          {akashPresent && (
            <g>
              {hasRoseDropped && dropT >= 0.98 && (
                <ellipse
                  cx={PROJECT13_COORDINATES.s4RoseDropPos.x + 22}
                  cy={694}
                  rx={32}
                  ry={5.5}
                  fill="rgba(2, 6, 23, 0.34)"
                />
              )}
              <g
                transform={
                  hasRoseDropped && dropT >= 0.95
                    ? `translate(${roseX}, ${roseY}) scale(${roseLandSquash.scaleX}, ${roseLandSquash.scaleY}) translate(${-roseX}, ${-roseY})`
                    : undefined
                }
              >
                <RedRoseProp
                  x={roseX}
                  y={roseY}
                  scale={0.92}
                  rotation={roseRot}
                />
              </g>
            </g>
          )}
        </svg>

        {/* Sudden Monsoon Rain & Thunder Flashes (seg 55) */}
        {isRaining && (
          <RainOverlay intensity={84} windAngleDeg={16} opacity={rainOpacity} />
        )}
        <LightningFlash flashFrame={THUNDER_FRAME} />
        <LightningFlash flashFrame={THUNDER_FRAME + 62} />
      </CameraShotRig>

      {/* Darkening Storm Vignette */}
      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};
