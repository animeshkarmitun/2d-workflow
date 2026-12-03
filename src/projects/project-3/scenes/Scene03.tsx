import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import { DaduCharacter, MontuCharacter } from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BambooCaneProp,
  PondGhatBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  getCharacterMouth,
  SCENE_TIMES,
  SHOT_TIMES,
} from "../storyData";

function computeShotZoom(
  shots: CameraShot[],
  sec: number
): number {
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

const s16End = SHOT_TIMES.S16.endSec - SCENE_TIMES.s3Start; // 3.40
const s17End = SHOT_TIMES.S17.endSec - SCENE_TIMES.s3Start; // 9.61
const s18End = SHOT_TIMES.S18.endSec - SCENE_TIMES.s3Start; // 14.37
const s19End = SHOT_TIMES.S19.endSec - SCENE_TIMES.s3Start; // 23.80
const s20End = SHOT_TIMES.S20.endSec - SCENE_TIMES.s3Start; // 29.05
const s21End = SHOT_TIMES.S21.endSec - SCENE_TIMES.s3Start; // 31.39
const s22End = SHOT_TIMES.S22.endSec - SCENE_TIMES.s3Start; // 35.78

const SHOTS: CameraShot[] = [
  // S16: Silent arrival at pond ghat (0.00..3.40s)
  {
    startSec: 0,
    endSec: s16End,
    fromZoom: 1.06,
    toZoom: 1.16,
    focusX: 730,
    focusY: 500,
  },
  // S17a: Dadu sits beside hunched Montu with comforting hand on shoulder (3.40..6.20s)
  {
    startSec: s16End,
    endSec: 6.2,
    fromZoom: 1.32,
    toZoom: 1.44,
    focusX: 830,
    focusY: 500,
  },
  // S17b: Reaction on Montu ("দাদু, আমি কাইল থেইকা আর যামু না।") (6.20..9.61s)
  {
    startSec: 6.2,
    endSec: s17End,
    fromZoom: 1.54,
    toZoom: 1.66,
    focusX: 895,
    focusY: 495,
  },
  // S18: Medium two-shot, Dadu lowers cane gently, Montu lifts head (9.61..14.37s)
  {
    startSec: s17End,
    endSec: s18End,
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 830,
    focusY: 495,
  },
  // S19a: Dadu asks ("মাস্টার সাব চিনি কয় চামচ খায়?") (14.37..17.45s)
  {
    startSec: s18End,
    endSec: 17.45,
    fromZoom: 1.54,
    toZoom: 1.66,
    focusX: 775,
    focusY: 470,
  },
  // S19b: Cut to Montu perking up ("এক চামচ। রহিম চাচা আদা বেশি খায়।") (17.45..20.80s)
  {
    startSec: 17.45,
    endSec: 20.8,
    fromZoom: 1.62,
    toZoom: 1.72,
    focusX: 895,
    focusY: 492,
  },
  // S19c: Two-shot ("সবারটা আমার মনে থাকে।") (20.80..23.80s)
  {
    startSec: 20.8,
    endSec: s19End,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 835,
    focusY: 495,
  },
  // S20a: Dadu praises ("হাবিব নিজেও এইডা পারে না।") (23.80..26.20s)
  {
    startSec: s19End,
    endSec: 26.2,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 835,
    focusY: 485,
  },
  // S20b: Physical Contact Cue — Dadu pats Montu's head ("তোর মাথা খুব ভালো রে, মন্টু।") (26.20..29.05s)
  {
    startSec: 26.2,
    endSec: s20End,
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 840,
    focusY: 480,
  },
  // S21: Tight face close-up on Montu's first shy smile (29.05..31.39s)
  {
    startSec: s20End,
    endSec: s21End,
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: 895,
    focusY: 512,
  },
  // S22: Wide sunset pullback looking toward the pond (31.39..35.78s)
  {
    startSec: s21End,
    endSec: s22End,
    fromZoom: 1.45,
    toZoom: 1.05,
    focusX: 900,
    focusY: 495,
  },
];

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;

  const daduMouth = getCharacterMouth("elder", globalSec);
  const montuMouth = getCharacterMouth("young", globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  // Phase flags (mutually exclusive shot segments)
  const isS16 = localSec < s16End;
  const isS17 = localSec >= s16End && localSec < s17End;
  const isS18 = localSec >= s17End && localSec < s18End;
  const isS19 = localSec >= s18End && localSec < s19End;
  const isS20 = localSec >= s19End && localSec < s20End;
  const isS21 = localSec >= s20End && localSec < s21End;
  const isS22 = localSec >= s21End;

  // Montu sits solidly on Step 3 of the brick ghat (x: 289..973, y: 674..708)
  const montuX = 895;
  const montuY = isS17 ? 540 : 538;

  // Dadu position & posture across S16..S22
  const s16WalkProgress = interpolate(localSec, [0, s16End - 0.15], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const daduWalkX = 320 + s16WalkProgress * (710 - 320);
  // Step down naturally along the brick ghat steps (Step 0 y=598 -> Step 2 y=674)
  const daduWalkGroundY = 598 + s16WalkProgress * (674 - 598);
  const daduWalkY = Math.round(daduWalkGroundY - 182 * 1.04 * 0.98);

  const daduApproachSpring = spring({
    frame: Math.max(0, frame - Math.round(s16End * FPS)),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });

  let daduX = 768;
  let daduY = 508;
  if (isS16) {
    daduX = daduWalkX;
    daduY = daduWalkY;
  } else if (isS17) {
    daduX = 740 + daduApproachSpring * 28; // settles at 768 (~127px from Montu at 895)
    daduY = 508;
  } else if (isS18) {
    daduX = 768;
    daduY = 502;
  } else if (isS19) {
    daduX = 772;
    daduY = 498;
  } else if (isS20) {
    // 120px spacing (775 vs 895) & y=482 so comfortReach hand lands on Montu's crown
    daduX = 775;
    daduY = localSec >= 26.2 ? 482 : 488;
  } else {
    daduX = 775;
    daduY = 492;
  }

  // Perk-up anticipation & squash-stretch on Montu at S19b (17.55s) and pat settle at S20b (26.35s)
  const montuPerkAnticipation = computeAnticipation(
    frame,
    Math.round(17.55 * FPS),
    FPS,
    { windupFrames: 7, windupAmount: 6, squashAmount: 0.14 }
  );
  const montuPatSquash = computeSquashStretch(
    frame,
    Math.round(26.45 * FPS),
    FPS,
    0.09
  );
  const daduStopFollow = computeFollowThrough(
    frame,
    Math.round(s16End * FPS),
    FPS,
    { delayFrames: 3, amplitude: 6 }
  );

  // Dadu gesture & expression
  const isDaduHeadPat = isS20 && localSec >= 26.2;
  const daduHoldingCane = isS16 || isS18;
  let daduGesture: React.ComponentProps<typeof DaduCharacter>["gesture"] = "idle";
  if (isS17) daduGesture = "comfortReach";
  else if (isS19 && localSec < 17.45) daduGesture = "handOnHeart";
  else if (isS20 && !isDaduHeadPat) daduGesture = "handOnHeart";
  else if (isDaduHeadPat) daduGesture = "comfortReach";

  const daduHeadTilt = isS16
    ? 4
    : isS17
      ? 6
      : isS18
        ? -5
        : isS19
          ? -4
          : isDaduHeadPat
            ? 4
            : isS22
              ? -2
              : 0;

  const daduBodyLean = isS16
    ? 4
    : isS17
      ? 7
      : isDaduHeadPat
        ? 4 + Math.sin(frame * 0.28) * 1.8
        : isS22
          ? 2
          : 0;

  // Montu expression, gesture, headTilt, and eyeline
  let montuExpression: React.ComponentProps<typeof MontuCharacter>["expression"] =
    "sad";
  if (isS16) montuExpression = "crying";
  else if (isS17) montuExpression = "sad";
  else if (isS18) montuExpression = localSec < 12.2 ? "sad" : "neutral";
  else if (isS19) montuExpression = localSec < 17.5 ? "neutral" : "relieved";
  else if (isS20)
    montuExpression = isDaduHeadPat
      ? localSec < 27.6
        ? "shocked"
        : "relieved"
      : "relieved";
  else if (isS21 || isS22) montuExpression = "relieved";

  const montuTears = isS16 || isS17 || (isS18 && localSec < 12.0);
  const montuGesture: React.ComponentProps<typeof MontuCharacter>["gesture"] =
    isS19 && localSec >= 17.55 ? "plead" : "idle";

  let montuHeadTilt = 12;
  if (isS16) montuHeadTilt = 14;
  else if (isS17) montuHeadTilt = 12;
  else if (isS18) {
    montuHeadTilt = interpolate(localSec, [s17End, s18End - 0.8], [12, 2], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (isS19) {
    montuHeadTilt = localSec < 17.55 ? 2 : -3;
  } else if (isS20) {
    montuHeadTilt = isDaduHeadPat ? -6 : -2;
  } else if (isS21) {
    montuHeadTilt = -4;
  } else if (isS22) {
    montuHeadTilt = -2;
  }

  const montuLookX = isS16 || isS22 ? 2 : -2;
  const daduLookX = isS16 || isS22 ? 2 : 3;

  const montuSquashX = isS19
    ? montuPerkAnticipation.squashX
    : isS20
      ? montuPatSquash.scaleX
      : 1;
  const montuSquashY = isS19
    ? montuPerkAnticipation.squashY
    : isS20
      ? montuPatSquash.scaleY
      : 1;
  const montuOffsetY = isS19 ? montuPerkAnticipation.offset : 0;

  // Sunset warmth rises slightly in S21–S22
  const sunsetGlowOpacity = interpolate(
    localSec,
    [s20End, s22End],
    [0.04, 0.16],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CameraShotRig shots={SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PondGhatBackdrop />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG04}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Cane resting neatly on brick ghat step whenever Dadu frees his right hand */}
          {!daduHoldingCane && (
            <BambooCaneProp x={708} y={626} scale={0.95} rot={-18} />
          )}

          {/* Render Montu first so Dadu's comforting hand sits visibly in front of Montu's shoulder/head */}
          <MontuCharacter
            x={montuX}
            y={montuY + montuOffsetY}
            scale={1.05}
            pose="kneel"
            expression={montuExpression}
            gesture={montuGesture}
            tears={montuTears}
            headTilt={montuHeadTilt}
            lookX={montuLookX}
            mouthOpen={montuMouth}
            squashX={montuSquashX}
            squashY={montuSquashY}
            rimLightColor="#fb923c"
            rimLightOpacity={0.28}
          />

          <DaduCharacter
            x={daduX}
            y={daduY}
            scale={1.04}
            pose={isS16 ? "sideWalk" : "front"}
            walkPhase={isS16 ? frame * 0.22 : 0}
            withCane={daduHoldingCane}
            expression="gentle"
            gesture={daduGesture}
            headTilt={daduHeadTilt}
            bodyLean={daduBodyLean}
            followThroughLag={isS17 ? daduStopFollow : 0}
            lookX={daduLookX}
            mouthOpen={daduMouth}
            rimLightColor="#fb923c"
            rimLightOpacity={0.3}
          />
        </svg>
        <DustMotes count={18} color="#fde68a" />
      </CameraShotRig>

      {/* Warm golden dusk tint building toward S22 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at 78% 36%, rgba(251, 146, 60, ${sunsetGlowOpacity}), transparent 68%)`,
        }}
      />
      <DramaticSpotlight
        xPct={isS21 ? 50 : 48}
        yPct={46}
        color="rgba(253, 224, 71, 0.1)"
        darkness={isS22 ? 0.26 : 0.38}
      />
      <CinematicVignette strength={isS22 ? 0.24 : 0.34} />
    </div>
  );
};
