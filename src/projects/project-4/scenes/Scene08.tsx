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
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

function computeShotZoom(shots: CameraShot[], sec: number): number {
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

const s39End = SHOT_TIMES.S39.endSec - SCENE_TIMES.s8Start; // 6.81
const s40End = SHOT_TIMES.S40.endSec - SCENE_TIMES.s8Start; // 11.97
const s41End = SHOT_TIMES.S41.endSec - SCENE_TIMES.s8Start; // 21.32
const s42End = SHOT_TIMES.S42.endSec - SCENE_TIMES.s8Start; // 36.48
const s43End = SHOT_TIMES.S43.endSec - SCENE_TIMES.s8Start; // 38.82
const s44End = SHOT_TIMES.S44.endSec - SCENE_TIMES.s8Start; // 47.72

const SHOTS: CameraShot[] = [
  // S39a: Establishing walk-in — Dadu enters from left down ghat steps toward hunched Montu (0.00..3.65s)
  {
    startSec: 0,
    endSec: 3.65,
    fromZoom: 1.08,
    toZoom: 1.24,
    focusX: 730,
    focusY: 500,
  },
  // S39b: Medium two-shot — Dadu rests cane on step & comforts Montu ("দাদু, আমি সত্যি নেই নাই।") (3.65..6.81s)
  {
    startSec: 3.65,
    endSec: s39End,
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 830,
    focusY: 495,
  },
  // S40: Gentle two-shot — Montu lifts head ("আমি জানি। তোরে একটা কথা জিগাই?") (6.81..11.97s)
  {
    startSec: s39End,
    endSec: s40End,
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 830,
    focusY: 492,
  },
  // S41a: Tea-memory quiz — Dadu counts ("মাস্টার সাব চিনি কয় চামচ খায়?") (11.97..15.00s)
  {
    startSec: s40End,
    endSec: 15.0,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 790,
    focusY: 480,
  },
  // S41b: Montu perks up eagerly ("এক চামচ। রহিম চাচা আদা বেশি খায়।") (15.00..18.70s)
  {
    startSec: 15.0,
    endSec: 18.7,
    fromZoom: 1.56,
    toZoom: 1.65,
    focusX: 885,
    focusY: 492,
  },
  // S41c: Two-shot pride ("সবারটা আমার মনে থাকে।") (18.70..21.32s)
  {
    startSec: 18.7,
    endSec: s41End,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 835,
    focusY: 492,
  },
  // S42a: Dadu shares amused secret ("হাবিব আইজ মাস্টাররে পাঁচ চামচ দিছে!") (21.32..24.80s)
  {
    startSec: s41End,
    endSec: 24.8,
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 785,
    focusY: 482,
  },
  // S42b: Montu's first giggle ("পাঁচ চামচ! হি হি…") -> sheepish confession (24.80..29.90s)
  {
    startSec: 24.8,
    endSec: 29.9,
    fromZoom: 1.66,
    toZoom: 1.76,
    focusX: 885,
    focusY: 495,
  },
  // S42c: Warm tease ("গোবর দিয়াই তো ধান ফলে, বোকা!") (29.90..33.65s)
  {
    startSec: 29.9,
    endSec: 33.65,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 835,
    focusY: 485,
  },
  // S42d: Physical Head Pat ("তোর মাথা খুব ভালো রে, মন্টু।") (33.65..36.48s)
  {
    startSec: 33.65,
    endSec: s42End,
    fromZoom: 1.58,
    toZoom: 1.7,
    focusX: 840,
    focusY: 480,
  },
  // S43: Tight close-up on Montu ("সত্যি কইতাছেন, দাদু?") (36.48..38.82s)
  {
    startSec: s42End,
    endSec: s43End,
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: 895,
    focusY: 512,
  },
  // S44a: Two-shot reassurance ("মিছা কমু ক্যান? কাইল একবার আয়।") (38.82..42.10s)
  {
    startSec: s43End,
    endSec: 42.1,
    fromZoom: 1.45,
    toZoom: 1.32,
    focusX: 845,
    focusY: 492,
  },
  // S44b: Wide sunset pullback ("কইবো না। দেখিস।") (42.10..47.72s)
  {
    startSec: 42.1,
    endSec: s44End,
    fromZoom: 1.32,
    toZoom: 1.06,
    focusX: 900,
    focusY: 495,
  },
];

export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s8Start + localSec;

  const daduMouth = getCharacterMouth("dadu", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS39 = localSec < s39End;
  const isS40 = localSec >= s39End && localSec < s40End;
  const isS41 = localSec >= s40End && localSec < s41End;
  const isS42 = localSec >= s41End && localSec < s42End;
  const isS43 = localSec >= s42End && localSec < s43End;
  const isS44 = localSec >= s43End;

  // Montu sits on ghat Step 3 (x=895, y=538, pose="kneel", scale=1.05, flip={true})
  const montuX = 895;
  const montuY = isS39 ? 540 : 538;

  // Dadu enters from left (340 -> 765) down the brick ghat steps
  const walkDur = 1.85;
  const daduWalking = isS39 && localSec < walkDur;
  const walkProgress = interpolate(localSec, [0, walkDur], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const daduWalkX = 340 + walkProgress * (730 - 340);
  const daduWalkGroundY = 602 + walkProgress * (674 - 602);
  const daduWalkY = Math.round(daduWalkGroundY - 182 * 1.04 * 0.98);

  const daduSettleSpring = spring({
    frame: Math.max(0, frame - Math.round(walkDur * FPS)),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });

  const isDaduHeadPat = isS42 && localSec >= 33.65;
  let daduX = 765;
  let daduY = 492;
  if (isS39) {
    daduX = daduWalking ? daduWalkX : 730 + daduSettleSpring * (765 - 730);
    daduY = daduWalking ? daduWalkY : 492;
  } else if (isS40) {
    daduX = 765;
    daduY = 492;
  } else if (isS41) {
    daduX = 770;
    daduY = 492;
  } else if (isS42) {
    daduX = isDaduHeadPat ? 775 : 770;
    daduY = isDaduHeadPat ? 482 : 488;
  } else {
    daduX = 775;
    daduY = 492;
  }

  // Cane stays in Dadu's hand during entry walk & brief pause, rests on ghat step (708, 626) during comfortReach/handOnHeart beats
  const daduHoldingCane =
    (isS39 && localSec < 3.4) || isS43 || (isS44 && localSec >= 44.5);

  const daduStopFollow = computeFollowThrough(
    frame,
    Math.round(walkDur * FPS),
    FPS,
    { delayFrames: 3, amplitude: 6 }
  );

  // Montu perk-up anticipation at S41b (15.0s) & head-pat squash settle at S42d (33.8s)
  const montuPerkAnt = computeAnticipation(
    frame,
    Math.round(15.0 * FPS),
    FPS,
    { windupFrames: 7, windupAmount: 6, squashAmount: 0.14 }
  );
  const montuPatSquash = computeSquashStretch(
    frame,
    Math.round(33.85 * FPS),
    FPS,
    0.09
  );
  const montuLaughJump = computeSquashStretch(
    frame,
    Math.round(24.95 * FPS),
    FPS,
    0.1
  );

  let daduGesture: React.ComponentProps<typeof DaduCharacter>["gesture"] =
    "idle";
  if (isS39 && localSec >= 3.4) daduGesture = "comfortReach";
  else if (isS40) daduGesture = localSec < 8.8 ? "comfortReach" : "handOnHeart";
  else if (isS41) daduGesture = "handOnHeart";
  else if (isS42) daduGesture = isDaduHeadPat ? "comfortReach" : "handOnHeart";
  else if (isS44 && localSec < 44.5) daduGesture = "handOnHeart";

  const daduHeadTilt = isS39
    ? 5
    : isS40
      ? -3
      : isS41
        ? -4
        : isS42
          ? isDaduHeadPat
            ? 4
            : -6
          : isS44
            ? -2
            : 0;

  const daduBodyLean = isS39
    ? daduWalking
      ? 4
      : 6
    : isS42
      ? isDaduHeadPat
        ? 4 + Math.sin(frame * 0.28) * 1.5
        : -2
      : isS44
        ? 2
        : 0;

  // Montu expression, tears, headTilt, bodyLean & eyeline
  let montuExpression: React.ComponentProps<typeof MontuCharacter>["expression"] =
    "sad";
  let montuTears = false;
  let montuGesture: React.ComponentProps<typeof MontuCharacter>["gesture"] =
    "idle";
  let montuHeadTilt = 12;
  let montuBodyLean = 0;

  if (isS39) {
    montuExpression = "sad";
    montuTears = true;
    montuHeadTilt = 12;
  } else if (isS40) {
    montuTears = localSec < 9.5;
    montuExpression = localSec < 9.5 ? "sad" : "neutral";
    montuHeadTilt = interpolate(localSec, [s39End, s40End - 0.6], [12, 2], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (isS41) {
    const perkedUp = localSec >= 15.0;
    montuExpression = perkedUp ? "relieved" : "neutral";
    montuGesture = perkedUp ? "plead" : "idle";
    montuHeadTilt = perkedUp ? -3 : 2;
  } else if (isS42) {
    if (localSec < 24.8) {
      montuExpression = "neutral";
      montuHeadTilt = -2;
    } else if (localSec < 27.1) {
      // Montu's first laugh ("পাঁচ চামচ! হি হি…")
      const chuckle = Math.sin(frame * 0.6);
      montuExpression = "relieved";
      montuTears = false;
      montuGesture = "plead";
      montuBodyLean = -4 + chuckle * 2.2;
      montuHeadTilt = -5 + chuckle * 2;
    } else if (localSec < 33.65) {
      montuExpression = localSec < 30.8 ? "sad" : "neutral";
      montuHeadTilt = localSec < 30.8 ? 6 : 1;
      montuBodyLean = localSec < 30.8 ? 2 : 0;
    } else {
      montuExpression = "relieved";
      montuHeadTilt = -4;
    }
  } else if (isS43) {
    montuExpression = "relieved";
    montuHeadTilt = -4;
  } else {
    montuExpression = localSec < 44.3 ? "sad" : "relieved";
    montuHeadTilt = localSec < 44.3 ? 4 : -2;
  }

  // Eyeline: Montu is flip={true}, so lookX=3 looks world-LEFT (at Dadu) and lookX=-2 looks world-RIGHT (toward sunset pond)
  const montuLookX = isS44 && localSec >= 44.3 ? -2 : 3;
  const montuLookY = isS43 ? -1 : 0;
  const daduLookX = 3; // flip={false}, looks world-RIGHT at Montu / pond

  const montuSquashX = isS41
    ? montuPerkAnt.squashX
    : isS42
      ? isDaduHeadPat
        ? montuPatSquash.scaleX
        : montuLaughJump.scaleX
      : 1;
  const montuSquashY = isS41
    ? montuPerkAnt.squashY
    : isS42
      ? isDaduHeadPat
        ? montuPatSquash.scaleY
        : montuLaughJump.scaleY
      : 1;
  const montuOffsetY = isS41 ? montuPerkAnt.offset : 0;

  const sunsetGlowOpacity = interpolate(
    localSec,
    [s42End, s44End],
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

          {/* Cane rests cleanly on brick ghat step when Dadu frees his right hand */}
          {!daduHoldingCane && (
            <BambooCaneProp x={708} y={626} scale={0.95} rot={-18} />
          )}

          {/* Render Montu first so Dadu's comforting shoulder/head-pat hand sits visibly in front */}
          <MontuCharacter
            x={montuX}
            y={montuY + montuOffsetY}
            scale={1.05}
            pose="kneel"
            flip={true}
            expression={montuExpression}
            gesture={montuGesture}
            tears={montuTears}
            headTilt={montuHeadTilt}
            bodyLean={montuBodyLean}
            lookX={montuLookX}
            lookY={montuLookY}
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
            pose={daduWalking ? "sideWalk" : "front"}
            walkPhase={daduWalking ? frame * 0.22 : 0}
            withCane={daduHoldingCane}
            expression="gentle"
            gesture={daduGesture}
            headTilt={daduHeadTilt}
            bodyLean={daduBodyLean}
            followThroughLag={isS39 ? daduStopFollow : 0}
            lookX={daduLookX}
            mouthOpen={daduMouth}
            rimLightColor="#fb923c"
            rimLightOpacity={0.3}
          />
        </svg>
        <DustMotes count={18} color="#fde68a" />
      </CameraShotRig>

      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at 78% 36%, rgba(251, 146, 60, ${sunsetGlowOpacity}), transparent 68%)`,
        }}
      />
      <DramaticSpotlight
        xPct={isS43 ? 50 : 48}
        yPct={46}
        color="rgba(253, 224, 71, 0.1)"
        darkness={isS44 ? 0.26 : 0.36}
      />
      <CinematicVignette strength={isS44 ? 0.24 : 0.34} />
    </div>
  );
};
